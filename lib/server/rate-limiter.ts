/**
 * In-memory rate limiter using globalThis so state survives hot-module reloads
 * in Next.js development mode.
 *
 * Each key tracks a sliding window of request timestamps.
 */

interface RateLimitEntry {
  timestamps: number[];
}

const globalForRL = globalThis as unknown as {
  _rateLimitStore: Map<string, RateLimitEntry>;
};

if (!globalForRL._rateLimitStore) {
  globalForRL._rateLimitStore = new Map();
}

const store = globalForRL._rateLimitStore;

export interface RateLimitResult {
  allowed: boolean;
  /** Remaining requests in the current window */
  remaining: number;
  /** Seconds until the oldest request expires (reset time) */
  retryAfterSeconds: number;
}

/**
 * Check and record a rate limit hit.
 *
 * @param key         Unique identifier (e.g. `"login:192.168.1.1"`)
 * @param maxRequests Maximum requests allowed in the window
 * @param windowMs    Window size in milliseconds
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  // Bypass rate limiting in local development to make testing easier
  if (process.env.NODE_ENV !== "production") {
    return { allowed: true, remaining: 999, retryAfterSeconds: 0 };
  }

  const now = Date.now();
  const entry = store.get(key) ?? { timestamps: [] };

  // Prune timestamps outside the window
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0];
    const retryAfterSeconds = Math.ceil((oldest + windowMs - now) / 1000);
    store.set(key, entry);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, retryAfterSeconds),
    };
  }

  entry.timestamps.push(now);
  store.set(key, entry);

  return {
    allowed: true,
    remaining: maxRequests - entry.timestamps.length,
    retryAfterSeconds: 0,
  };
}

/**
 * Clear the rate limit state for a key (e.g. after successful auth).
 */
export function clearRateLimit(key: string): void {
  store.delete(key);
}
