// adargus.com Worker.
//
// The Astro site in dist/ is served as static assets. Only /api/* and
// /downloads/* reach this code (run_worker_first in wrangler.jsonc); every
// other path is a static file, or dist/404.html.
//
// Product downloads live in the R2 bucket bound as RELEASES, written only by
// scripts/publish-assess-release.ps1:
//
//   assess/latest.json                         mutable manifest, uploaded last
//   assess/v<version>/adx-<version>-<rid>.zip  immutable, one per architecture
//   assess/v<version>/SHA256SUMS               immutable
//
// Routes (GET and HEAD):
//
//   /api/assess/latest                       the manifest (version, files, sizes, sha256)
//   /downloads/assess/latest/<rid>           302 to the current zip for win-x64 / win-arm64
//   /downloads/assess/latest/SHA256SUMS      302 to the current checksum file
//   /downloads/assess/v<version>/<file>      the file itself (ranges, 304s), cached as immutable
//
// Published versions are never overwritten, so their URLs are safe to cache
// forever; "latest" is a short-lived redirect read from the manifest.

import { serveR2Object } from './r2-serve';

export interface Env {
  ASSETS: Fetcher;
  RELEASES: R2Bucket;
}

const PRODUCT = 'assess';
const MANIFEST_KEY = `${PRODUCT}/latest.json`;
const RIDS = ['win-x64', 'win-arm64'] as const;
type Rid = (typeof RIDS)[number];

// Versions are SemVer with an optional pre-release tag, e.g. 0.1.0-beta.12.
const VERSION_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?$/;
// File names inside a version directory: no slashes, no leading dot.
const FILE_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const SHA256_RE = /^[0-9a-f]{64}$/;

type ManifestFile = { name: string; size: number; sha256: string };
type Manifest = {
  product: string;
  version: string;
  channel: string;
  released: string;
  files: Record<Rid, ManifestFile>;
  sums: string;
};

const LATEST_CACHE = 'public, max-age=60';
const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';

function jsonError(status: number, error: string, detail?: string): Response {
  return Response.json(detail ? { error, detail } : { error }, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

function isManifestFile(f: unknown): f is ManifestFile {
  if (typeof f !== 'object' || f === null) return false;
  const o = f as Record<string, unknown>;
  return (
    typeof o.name === 'string' &&
    FILE_RE.test(o.name) &&
    typeof o.size === 'number' &&
    Number.isSafeInteger(o.size) &&
    o.size > 0 &&
    typeof o.sha256 === 'string' &&
    SHA256_RE.test(o.sha256)
  );
}

// The manifest is written by our own script, but it still decides which keys
// get read and where we redirect, so check it before trusting it.
function parseManifest(text: string): Manifest | null {
  let m: unknown;
  try {
    m = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof m !== 'object' || m === null) return null;
  const o = m as Record<string, unknown>;
  if (o.product !== PRODUCT) return null;
  if (typeof o.version !== 'string' || !VERSION_RE.test(o.version)) return null;
  if (typeof o.sums !== 'string' || !FILE_RE.test(o.sums)) return null;
  if (typeof o.files !== 'object' || o.files === null) return null;
  const files = o.files as Record<string, unknown>;
  if (!RIDS.every((rid) => isManifestFile(files[rid]))) return null;
  return m as Manifest;
}

async function readManifest(env: Env): Promise<{ text: string; manifest: Manifest } | Response> {
  const obj = await env.RELEASES.get(MANIFEST_KEY);
  if (!obj) return jsonError(404, 'not_published', `no ${PRODUCT} release has been published yet`);
  const text = await obj.text();
  const manifest = parseManifest(text);
  if (!manifest) return jsonError(500, 'bad_manifest', `${MANIFEST_KEY} failed validation`);
  return { text, manifest };
}

function contentTypeFor(name: string): string {
  if (name.endsWith('.zip')) return 'application/zip';
  if (name.endsWith('.json')) return 'application/json; charset=utf-8';
  return 'text/plain; charset=utf-8';
}

async function handleLatestManifest(req: Request, env: Env): Promise<Response> {
  const result = await readManifest(env);
  if (result instanceof Response) return result;
  return new Response(req.method === 'HEAD' ? null : result.text, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': LATEST_CACHE,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

async function handleLatestRedirect(env: Env, url: URL, target: string): Promise<Response> {
  const result = await readManifest(env);
  if (result instanceof Response) return result;
  const { manifest } = result;
  let name: string;
  if (target === 'SHA256SUMS') name = manifest.sums;
  else if ((RIDS as readonly string[]).includes(target)) name = manifest.files[target as Rid].name;
  else return jsonError(404, 'not_found', `unknown download "${target}"`);
  const location = new URL(`/downloads/${PRODUCT}/v${manifest.version}/${name}`, url.origin);
  return new Response(null, {
    status: 302,
    headers: { Location: location.toString(), 'Cache-Control': LATEST_CACHE },
  });
}

async function handleVersionedFile(req: Request, env: Env, version: string, name: string): Promise<Response> {
  const key = `${PRODUCT}/v${version}/${name}`;
  return serveR2Object(req, env.RELEASES, key, {
    contentType: contentTypeFor(name),
    cacheControl: IMMUTABLE_CACHE,
    contentDisposition: name.endsWith('.zip') ? `attachment; filename="${name}"` : undefined,
    notFound: () => jsonError(404, 'not_found', `no file ${name} in version ${version}`),
  });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;
    const isApi = path.startsWith('/api/');
    const isDownload = path.startsWith('/downloads/');
    if (!isApi && !isDownload) return env.ASSETS.fetch(req);

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    if (path === `/api/${PRODUCT}/latest` || path === `/api/${PRODUCT}/latest.json`) {
      return handleLatestManifest(req, env);
    }

    const parts = path.split('/').filter(Boolean); // ['downloads', 'assess', ...]
    if (isDownload && parts.length === 4 && parts[1] === PRODUCT) {
      const [, , dir, file] = parts as [string, string, string, string];
      if (dir === 'latest') return handleLatestRedirect(env, url, file);
      const version = dir.startsWith('v') ? dir.slice(1) : '';
      if (VERSION_RE.test(version) && FILE_RE.test(file)) {
        return handleVersionedFile(req, env, version, file);
      }
    }

    return jsonError(404, 'not_found');
  },
} satisfies ExportedHandler<Env>;
