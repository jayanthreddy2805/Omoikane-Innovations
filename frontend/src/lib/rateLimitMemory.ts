const DEFAULT_WINDOW_MS = 60_000;
const MAX_TRACKED_IPS = 5_000;
const stores = new Map();

export function resolveClientIp(request) {
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp.slice(0, 64);
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwarded) return forwarded.slice(0, 64);
  return 'unknown';
}

/**
 * Shared sliding-window in-memory per-IP rate limiter for Next.js API routes.
 */
export function consumeRateLimit(namespace, clientIp, maxRequests, windowMs = DEFAULT_WINDOW_MS) {
  let buckets = stores.get(namespace);
  if (!buckets) {
    buckets = new Map();
    stores.set(namespace, buckets);
  }
  const now = Date.now();
  if (buckets.size >= MAX_TRACKED_IPS) {
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) buckets.delete(key);
      else buckets.set(key, fresh);
    }
    if (buckets.size >= MAX_TRACKED_IPS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey) buckets.delete(oldestKey);
    }
  }
  const active = (buckets.get(clientIp) || []).filter((t) => now - t < windowMs);
  if (active.length >= maxRequests) {
    buckets.set(clientIp, active);
    return false;
  }
  active.push(now);
  buckets.set(clientIp, active);
  return true;
}

