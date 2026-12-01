# Moving adargus.com from Pages to a Worker

adargus.com used to be the Cloudflare Pages project `adargus`. It is now the Worker `adargus-site`
(wrangler.jsonc): the same Astro build served as static assets, plus `worker/index.ts` for
`/api/*` and `/downloads/*`, which serve AD Argus Assess releases from the R2 bucket `adargus-releases`.
This is the ADPassSync pattern (adpasssync-site/wrangler.jsonc).

## One-time cutover (in this order)

1. **CI token.** The `CLOUDFLARE_API_TOKEN` repository secret needs *Workers Scripts: Edit* and
   *Workers Routes: Edit* (account), and *Zone: Read* for adargus.com. The old Pages-only token
   cannot deploy a Worker.
2. **Bucket.** `npx wrangler r2 bucket create adargus-releases`
3. **First release.** `pwsh scripts/publish-assess-release.ps1 -ReleaseDir <signed release folder> -Version <x.y.z>`
   (run with `-DryRun` first). Until a release is published, the download buttons answer
   `404 {"error":"not_published"}`.
4. **Trial deploy without the domains.** `npm run build`, then `npx wrangler deploy --env staging`,
   and check `https://adargus-site-staging.<account>.workers.dev/` and its `/products/`,
   `/api/assess/latest` and `/downloads/assess/latest/win-x64`.
5. **Move the domains.** In the dashboard, Pages → `adargus` → Custom domains: remove
   `adargus.com` and `www.adargus.com`. The site is down from here until step 6 finishes, so do
   6 straight away.
6. `npm run deploy` (or merge to main and let CI deploy). Wrangler attaches both custom domains to
   the Worker and issues their certificates.
7. Check `https://adargus.com/`, `/products/#assess`, a knowledge-center page, a made-up path
   (should be the 404 page), and a download.
8. After a few days on the Worker, delete the Pages project `adargus`.

Rollback: remove the custom domains from the Worker (Workers → adargus-site → Settings → Domains),
re-add them to the Pages project, and run `npx wrangler pages deploy dist --project-name=adargus --branch=main`.

## Each Assess release

Only `scripts/publish-assess-release.ps1`. It uploads the zips and SHA256SUMS under
`assess/v<version>/` and then `assess/latest.json`; the Products page follows the manifest, so no
site change or deploy is needed.
