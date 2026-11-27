import "server-only";

const hits = new Map<string, number[]>();

/**
 * Small in-memory limiter. It slows down casual abuse on one server instance;
 * put a shared limiter (for example Upstash) in front before heavy traffic.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}
