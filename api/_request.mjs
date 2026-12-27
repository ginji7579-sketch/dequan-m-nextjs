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

export const GUEST_ID_RE = /^guest-[A-Za-z0-9-]{16,64}$/;
