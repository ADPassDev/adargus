// Serve one R2 object over HTTP the way a static file server would.
// Ported from adpasssync-site/src/lib/r2-serve.ts, with Hono's Context replaced
// by the plain Request so this Worker needs no router dependency.
//
// Caching: Cloudflare's CDN does not cache these responses. A Worker runs in
// front of the cache, and a Response it builds from an R2 binding is only
// stored if the Worker puts it in the Cache API or has Workers Cache turned on;
// neither is used here. So every request is served from R2 through this
// Worker. R2 has no egress fees, just one Class B operation per head()/get().
// The Cache-Control headers only matter to browsers and to shared caches
// between clients and Cloudflare (corporate proxies).
//
// Byte ranges, so `curl -C -`, BITS and download managers can resume a large
// download instead of restarting it: a GET with a single `Range: bytes=` spec
// gets a 206 with Content-Range; a malformed or out-of-bounds byte range gets a
// 416 with `Content-Range: bytes */<size>`; If-Range is honoured, so resuming
// after the object has been replaced gets a full 200 of the new one.
// Multi-range requests and other range units get the full 200 (RFC 9110 lets a
// server ignore Range).
//
// Conditional GET and HEAD: an If-None-Match (or, without one,
// If-Modified-Since) that matches the stored object gets a 304 with no body.

export type ServeOptions = {
  contentType: string;
  cacheControl: string;
  /** Content-Disposition on 200, 206 and HEAD responses; none when unset. */
  contentDisposition?: string;
  /** The response when there's no object at the key, including one deleted mid-request. */
  notFound: () => Response;
};

type RangeRequest =
  | { kind: 'none' }
  | { kind: 'invalid' }
  | { kind: 'from'; first: number; last?: number } // bytes=first-last, bytes=first-
  | { kind: 'suffix'; length: number }; // bytes=-length

type ByteRange = { offset: number; length: number };

function header(req: Request, name: string): string | undefined {
  return req.headers.get(name) ?? undefined;
}

function parseRange(value: string | undefined): RangeRequest {
  if (value === undefined) return { kind: 'none' };
  const eq = value.indexOf('=');
  if (eq < 0 || value.slice(0, eq).trim().toLowerCase() !== 'bytes') {
    return { kind: 'none' };
  }
  // Empty list elements are legal (RFC 9110 §5.6.1), e.g. "bytes=0-99,".
  const specs = value
    .slice(eq + 1)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (specs.length > 1) return { kind: 'none' };
  const m = /^(\d*)-(\d*)$/.exec(specs[0] ?? '');
  if (!m) return { kind: 'invalid' };
  const [, first = '', last = ''] = m;
  if (first === '') {
    return last === '' ? { kind: 'invalid' } : { kind: 'suffix', length: Number(last) };
  }
  if (last !== '' && Number(last) < Number(first)) return { kind: 'invalid' };
  return { kind: 'from', first: Number(first), last: last === '' ? undefined : Number(last) };
}

// Resolve a range against the object size (RFC 9110 §14.1.2); null means
// unsatisfiable. A last-pos past the end is clamped, and a suffix longer than
// the object selects all of it.
function resolveRange(range: RangeRequest, size: number): ByteRange | null {
  switch (range.kind) {
    case 'from': {
      if (range.first >= size) return null;
      const last = Math.min(range.last ?? size - 1, size - 1);
      return { offset: range.first, length: last - range.first + 1 };
    }
    case 'suffix': {
      if (range.length === 0) return null;
      const length = Math.min(range.length, size);
      return { offset: size - length, length };
    }
    default:
      return null;
  }
}

// If-Range (RFC 9110 §13.1.5): apply Range only if the client's validator
// still matches the stored object (strong comparison for entity-tags).
function ifRangeMatches(ifRange: string | undefined, obj: R2Object): boolean {
  if (ifRange === undefined) return true;
  const value = ifRange.trim();
  if (value.startsWith('"') || value.startsWith('W/')) return value === obj.httpEtag;
  const date = Date.parse(value);
  return (
    !Number.isNaN(date) && Math.floor(date / 1000) === Math.floor(obj.uploaded.getTime() / 1000)
  );
}

// Conditional GET/HEAD (RFC 9110 §13.1.2, §13.1.3). If-None-Match takes
// precedence over If-Modified-Since and compares weakly.
function notModified(req: Request, obj: R2Object): boolean {
  const ifNoneMatch = header(req, 'If-None-Match');
  if (ifNoneMatch !== undefined) {
    if (ifNoneMatch.trim() === '*') return true;
    const tags = ifNoneMatch.match(/(?:W\/)?"[^"]*"/g) ?? [];
    return tags.some((tag) => tag.replace(/^W\//, '') === obj.httpEtag);
  }
  const ifModifiedSince = header(req, 'If-Modified-Since');
  if (ifModifiedSince === undefined) return false;
  const date = Date.parse(ifModifiedSince);
  return (
    !Number.isNaN(date) && Math.floor(obj.uploaded.getTime() / 1000) <= Math.floor(date / 1000)
  );
}

function notModifiedResponse(obj: R2Object, opts: ServeOptions): Response {
  return new Response(null, {
    status: 304,
    headers: {
      'Cache-Control': opts.cacheControl,
      ETag: obj.httpEtag,
      'Last-Modified': obj.uploaded.toUTCString(),
    },
  });
}

function objectHeaders(obj: R2Object, opts: ServeOptions, contentLength: number): Headers {
  const headers = new Headers();
  headers.set('Content-Type', opts.contentType);
  headers.set('Cache-Control', opts.cacheControl);
  headers.set('Content-Length', String(contentLength));
  headers.set('Accept-Ranges', 'bytes');
  headers.set('ETag', obj.httpEtag);
  headers.set('Last-Modified', obj.uploaded.toUTCString());
  headers.set('X-Content-Type-Options', 'nosniff');
  if (opts.contentDisposition) headers.set('Content-Disposition', opts.contentDisposition);
  return headers;
}

async function serveFull(bucket: R2Bucket, key: string, opts: ServeOptions): Promise<Response> {
  const obj = await bucket.get(key);
  if (!obj) return opts.notFound();
  return new Response(obj.body, { status: 200, headers: objectHeaders(obj, opts, obj.size) });
}

/**
 * Stream the R2 object at `key` with the right headers, honouring conditional
 * requests, and Range on GET. Answers GET and HEAD.
 */
export async function serveR2Object(
  req: Request,
  bucket: R2Bucket,
  key: string,
  opts: ServeOptions,
): Promise<Response> {
  // Range is defined for GET only (RFC 9110 §14.2), so HEAD always describes
  // the whole object, and head() never opens a read of the object.
  if (req.method === 'HEAD') {
    const meta = await bucket.head(key);
    if (!meta) return opts.notFound();
    if (notModified(req, meta)) return notModifiedResponse(meta, opts);
    return new Response(null, { status: 200, headers: objectHeaders(meta, opts, meta.size) });
  }

  const range = parseRange(header(req, 'Range'));
  const conditional =
    header(req, 'If-None-Match') !== undefined || header(req, 'If-Modified-Since') !== undefined;
  if (range.kind === 'none' && !conditional) return serveFull(bucket, key, opts);

  // Read the metadata first, then fetch exactly those bytes pinned with onlyIf
  // to the version just checked, so a read racing an upload never splices two
  // versions. If the pin fails, start over against the new version.
  for (let attempt = 0; attempt < 2; attempt++) {
    const meta = await bucket.head(key);
    if (!meta) return opts.notFound();
    if (notModified(req, meta)) return notModifiedResponse(meta, opts);
    if (range.kind === 'none' || meta.size === 0 || !ifRangeMatches(header(req, 'If-Range'), meta)) {
      return serveFull(bucket, key, opts);
    }
    const byteRange = resolveRange(range, meta.size);
    if (!byteRange) {
      return Response.json(
        { error: 'range_not_satisfiable', detail: `object is ${meta.size} bytes` },
        { status: 416, headers: { 'Content-Range': `bytes */${meta.size}`, 'Accept-Ranges': 'bytes' } },
      );
    }

    const obj = await bucket.get(key, { range: byteRange, onlyIf: { etagMatches: meta.etag } });
    if (!obj) return opts.notFound();
    if ('body' in obj) {
      const { offset, length } = byteRange;
      const headers = objectHeaders(obj, opts, length);
      headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${obj.size}`);
      return new Response(obj.body, { status: 206, headers });
    }
  }
  return serveFull(bucket, key, opts);
}
