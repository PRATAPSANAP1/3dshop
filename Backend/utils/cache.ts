import { Request, Response, NextFunction } from 'express';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const MAX_CACHE_ENTRIES = 500;
const store = new Map<string, CacheEntry<unknown>>();

/**
 * Retrieves a cached value by key if it exists and has not expired.
 */
export function getCache<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value as T;
}

/**
 * Stores a value in the in-memory TTL cache with bounded capacity.
 */
export function setCache<T>(key: string, value: T, ttlMs: number = 60_000): void {
  if (store.size >= MAX_CACHE_ENTRIES && !store.has(key)) {
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) {
      store.delete(oldestKey);
    }
  }
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

/**
 * Invalidates all cache entries whose key starts with any of the given prefixes.
 */
export function invalidateCachePrefix(...prefixes: string[]): void {
  for (const key of store.keys()) {
    if (prefixes.some((p) => key.startsWith(p))) {
      store.delete(key);
    }
  }
}

/**
 * Clears the entire in-memory cache.
 */
export function clearCache(): void {
  store.clear();
}

/**
 * Express middleware that caches JSON GET responses in memory and sets
 * HTTP Cache-Control headers for browser/CDN caching.
 */
export function cacheMiddleware(prefix: string, ttlMs: number = 60_000) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') return next();

    const cacheKey = `${prefix}:${req.originalUrl}`;
    const cached = getCache<unknown>(cacheKey);
    if (cached !== null) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', `public, max-age=${Math.floor(ttlMs / 1000)}, stale-while-revalidate=60`);
      return res.json(cached);
    }

    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        setCache(cacheKey, body, ttlMs);
        res.setHeader('X-Cache', 'MISS');
        res.setHeader('Cache-Control', `public, max-age=${Math.floor(ttlMs / 1000)}, stale-while-revalidate=60`);
      }
      return originalJson(body);
    }) as any;

    return next();
  };
}
