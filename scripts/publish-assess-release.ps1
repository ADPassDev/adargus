#Requires -Version 7.0
<#
.SYNOPSIS
    Publish a signed AD Argus Assess release to the adargus.com download bucket (R2).

.DESCRIPTION
    Takes the owner-signed release folder that AD Argus Assess's sign-release step leaves
    (artifacts/release/v<version>/publish/<rid>/adx.exe), zips each architecture's adx.exe, and
    uploads to the R2 bucket the site Worker serves (worker/index.ts):

        assess/v<version>/adx-<version>-win-x64.zip     immutable
        assess/v<version>/adx-<version>-win-arm64.zip   immutable
        assess/v<version>/SHA256SUMS                    immutable
        assess/latest.json                              mutable, uploaded LAST

    latest.json goes last, so it never names a version whose files are not there yet. The
    Products page download buttons (/downloads/assess/latest/<rid>) follow it at once; no site
    change or deploy is needed for a release.

    Refuses to publish when:
      - the version is not SemVer, or a version directory already exists in the bucket
        (published files are immutable; there is no overwrite switch)
      - an adx.exe is missing, its Authenticode signature is not Valid, it has no timestamp,
        or its signer thumbprint is not one of -SignerThumbprint (ADR-0009 pin)
      - an adx.exe's ProductVersion does not start with -Version
      - a zip is over 300 MiB (wrangler's single-upload limit)

    -DryRun builds the zips and the manifest and prints every wrangler command, but uploads
    nothing. It still reads the bucket to check the version is new.

    Prerequisites: 'npm install' in this repo (wrangler is resolved from node_modules), a
    wrangler login with R2 write access, and the bucket created once:
        npx wrangler r2 bucket create adargus-releases

.EXAMPLE
    pwsh scripts/publish-assess-release.ps1 -ReleaseDir 'E:\GitHub\AD Argus Assess\artifacts\release\v0.1.0-beta.12' -Version 0.1.0-beta.12 -DryRun
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)] [string] $ReleaseDir,
    [Parameter(Mandatory)] [string] $Version,
    [ValidateSet('beta', 'stable')] [string] $Channel = 'beta',
    [string] $Bucket = 'adargus-releases',
    # Public values from AD Argus Assess build/signing.json (ADR-0009). Keep in step with it.
    [string[]] $SignerThumbprint = @('FCA7C208AE8EE9CE56A1ACE97AF32D7D8FFAFFFE'),
    [string] $StagingDir,
    [switch] $DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$Product = 'assess'
$Rids = @('win-x64', 'win-arm64')
$MaxUploadBytes = 300MB
$SiteDir = Split-Path -Parent $PSScriptRoot

if ($Version -notmatch '^\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?$') {
    throw "Version '$Version' is not SemVer (for example 0.1.0-beta.12)."
}
$ReleaseDir = (Resolve-Path -LiteralPath $ReleaseDir).Path
if (-not $StagingDir) { $StagingDir = Join-Path ([IO.Path]::GetTempPath()) "adargus-assess-$Version" }

if (-not (Test-Path -LiteralPath (Join-Path $SiteDir 'node_modules\.bin\wrangler.cmd'))) {
    throw "wrangler is not installed in $SiteDir. Run 'npm install' there first."
}

# Runs wrangler from the site directory. Throws on a non-zero exit. With -AllowFailure, returns
# $null instead of throwing (used for reads where "not found" is an expected answer).
function Invoke-Wrangler {
    param([string[]] $Arguments, [switch] $Upload, [switch] $AllowFailure)
    $display = 'wrangler ' + (($Arguments | ForEach-Object { if ($_ -match '\s') { "`"$_`"" } else { $_ } }) -join ' ')
    if ($Upload -and $DryRun) { Write-Host "[dry-run] $display"; return '' }
    Write-Host "> $display"
    Push-Location $SiteDir
    try {
        $output = & npx --no-install wrangler @Arguments 2>&1 | Out-String
        if ($LASTEXITCODE -ne 0) {
            if ($AllowFailure) { return $null }
            throw "wrangler failed (exit $LASTEXITCODE):`n$output"
        }
        return $output
    }
    finally { Pop-Location }
}

# The bucket must exist: a missing bucket must not read as "nothing published yet".
$bucketList = Invoke-Wrangler -Arguments @('r2', 'bucket', 'list')
if ($bucketList -notmatch "(?m)^name:\s+$([regex]::Escape($Bucket))\s*$") {
    throw "R2 bucket '$Bucket' was not found on this wrangler account. Create it once with: npx wrangler r2 bucket create $Bucket"
}

# Published files are immutable: refuse a version whose directory already has its SHA256SUMS.
$sumsKey = "$Product/v$Version/SHA256SUMS"
$existing = Invoke-Wrangler -Arguments @('r2', 'object', 'get', "$Bucket/$sumsKey", '--pipe', '--remote') -AllowFailure
if ($null -ne $existing) {
    throw "$Bucket/$sumsKey already exists: v$Version is published and its files are immutable. Publish a new version."
}

$latest = Invoke-Wrangler -Arguments @('r2', 'object', 'get', "$Bucket/$Product/latest.json", '--pipe', '--remote') -AllowFailure
if ($null -ne $latest) {
    $current = ($latest | ConvertFrom-Json -ErrorAction SilentlyContinue)?.version
    Write-Host "Currently published: v$current"
}
else {
    Write-Host 'No release published yet: this is the first.'
}

# Check every binary before building anything.
$exes = @{}
foreach ($rid in $Rids) {
    $exe = Join-Path $ReleaseDir "publish\$rid\adx.exe"
    if (-not (Test-Path -LiteralPath $exe)) { throw "Missing $exe" }
    $sig = Get-AuthenticodeSignature -LiteralPath $exe
    if ($sig.Status -ne 'Valid') { throw "$rid adx.exe signature is $($sig.Status), not Valid. Publish only the owner-signed release." }
    if ($null -eq $sig.TimeStamperCertificate) { throw "$rid adx.exe signature has no timestamp." }
    if ($SignerThumbprint -notcontains $sig.SignerCertificate.Thumbprint) {
        throw "$rid adx.exe is signed by $($sig.SignerCertificate.Thumbprint), which is not a pinned signer."
    }
    $pv = (Get-Item -LiteralPath $exe).VersionInfo.ProductVersion
    if (-not ($pv -eq $Version -or $pv.StartsWith("$Version+"))) {
        throw "$rid adx.exe ProductVersion is '$pv', not $Version."
    }
    Write-Host "OK  $rid adx.exe: signature Valid (pinned signer, timestamped), version $pv"
    $exes[$rid] = $exe
}

# Zip each adx.exe on its own: the zip is what people download, and it keeps the ARM64 build
# under wrangler's 300 MiB single-upload limit.
if (Test-Path -LiteralPath $StagingDir) { Remove-Item -LiteralPath $StagingDir -Recurse -Force }
New-Item -ItemType Directory -Path $StagingDir | Out-Null
$files = [ordered]@{}
$sumLines = @()
foreach ($rid in $Rids) {
    $name = "adx-$Version-$rid.zip"
    $zip = Join-Path $StagingDir $name
    Write-Host "Zipping $rid -> $name"
    Compress-Archive -LiteralPath $exes[$rid] -DestinationPath $zip -CompressionLevel Optimal
    $size = (Get-Item -LiteralPath $zip).Length
    if ($size -gt $MaxUploadBytes) { throw "$name is $size bytes, over the 300 MiB wrangler upload limit." }
    $sha = (Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash.ToLowerInvariant()
    $files[$rid] = [ordered]@{ name = $name; size = $size; sha256 = $sha }
    $sumLines += "$sha  $name"
}
$sumsPath = Join-Path $StagingDir 'SHA256SUMS'
# LF line endings and no BOM, so `sha256sum -c SHA256SUMS` works as well as Get-FileHash.
[IO.File]::WriteAllText($sumsPath, (($sumLines -join "`n") + "`n"), [Text.UTF8Encoding]::new($false))

$manifest = [ordered]@{
    product  = $Product
    version  = $Version
    channel  = $Channel
    released = [DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ssZ')
    files    = $files
    sums     = 'SHA256SUMS'
}
$manifestPath = Join-Path $StagingDir 'latest.json'
[IO.File]::WriteAllText($manifestPath, ($manifest | ConvertTo-Json -Depth 5), [Text.UTF8Encoding]::new($false))
Write-Host "`nlatest.json:"
Get-Content -LiteralPath $manifestPath | Write-Host

# Upload: version files first, the manifest last.
foreach ($rid in $Rids) {
    $f = $files[$rid]
    Invoke-Wrangler -Upload -Arguments @('r2', 'object', 'put', "$Bucket/$Product/v$Version/$($f.name)",
        '--file', (Join-Path $StagingDir $f.name), '--content-type', 'application/zip', '--remote') | Out-Null
}
Invoke-Wrangler -Upload -Arguments @('r2', 'object', 'put', "$Bucket/$sumsKey",
    '--file', $sumsPath, '--content-type', 'text/plain; charset=utf-8', '--remote') | Out-Null
Invoke-Wrangler -Upload -Arguments @('r2', 'object', 'put', "$Bucket/$Product/latest.json",
    '--file', $manifestPath, '--content-type', 'application/json; charset=utf-8', '--remote') | Out-Null

if ($DryRun) {
    Write-Host "`nDRY RUN: nothing uploaded. Zips and manifest are in $StagingDir"
}
else {
    Write-Host "`nPUBLISHED v$Version to $Bucket. The site Worker's /downloads/assess/latest/* links now point at it."
    Remove-Item -LiteralPath $StagingDir -Recurse -Force
}
