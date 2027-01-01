// Shared request helpers: client IP (from the connection / proxy headers,
// never from the request body) and a simple in-memory rate limit.
// Note: serverless instances each keep their own counters, so this is a
// basic abuse brake, not a hard global limit.
export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded || '')
    .split(',')[0]
    .trim();
  const realIp = req.headers?.['x-real-ip'];
  const ip = first || (Array.isArray(realIp) ? realIp[0] : realIp) || req.socket?.remoteAddress || '';
  return String(ip).replace(/^::ffff:/, '').slice(0, 64);
}

const buckets = new Map();
export function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  const bucket = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (bucket.length >= limit) {
    buckets.set(key, bucket);
    return false;
  }
  bucket.push(now);
  buckets.set(key, bucket);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (!v.length || now - v[v.length - 1] >= windowMs) buckets.delete(k);
    }
  }
  return true;
}

// Guest ids are `guest-` + crypto.randomUUID() (36 chars) in the browser.
// Require at least 32 chars so short, guessable ids (e.g. the old
// Math.random()+Date.now() fallback, ~19 chars) are no longer accepted
// server-side: those browsers simply stop syncing a guest cart / being
// counted as a visitor, and checkout mints a fresh server-side guest uid.
// This does not stop someone who already knows another guest's full id
// from reusing it — that needs a signed guest token or Firebase App Check
// (TODO, not enabled here).
export const GUEST_ID_RE = /^guest-[A-Za-z0-9-]{32,64}$/;

// Same-origin check for browser calls. These APIs never send CORS headers,
// so cross-origin pages already cannot read responses or pass a JSON
// preflight; this additionally rejects cross-site POSTs outright
// (CSRF-style abuse from another site in the visitor's browser).
// Normal use is unaffected: the site fetches its own /api/* paths, so the
// Origin host always equals the Host header — on www.dequan-m.com,
// preview deployments and localhost alike, with no domain allowlist to
// maintain. Requests with no Origin/Referer (non-browser clients) are
// allowed through to the rate limiter; CORS cannot stop those anyway.
export function isSameOriginRequest(req) {
  const fetchSite = req.headers?.['sec-fetch-site'];
  if (fetchSite === 'cross-site') return false;
  const host = String(req.headers?.host || '').toLowerCase();
  const origin = req.headers?.origin;
  if (origin) {
    if (origin === 'null' || !host) return false;
    try {
      return new URL(origin).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }
  const referer = req.headers?.referer || req.headers?.referrer;
  if (referer && host) {
    try {
      return new URL(referer).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }
  return true;
}
