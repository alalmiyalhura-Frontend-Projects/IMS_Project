/**
 * Schema Cache Utility
 * 
 * Manages caching of UI schemas with ETag support for efficient data fetching.
 * Implements in-memory caching with TTL (Time To Live) and automatic cleanup.
 * 
 * Features:
 * - ETag-based cache validation
 * - Automatic expiry and cleanup
 * - Memory-efficient storage
 * - Type-safe operations
 * 
 * @module sdui/utils/schemaCache
 */

import { UISchema, SchemaCacheEntry } from '../core/types';

/**
 * Default cache TTL in milliseconds (1 hour)
 */
const DEFAULT_CACHE_TTL = 60 * 60 * 1000;

/**
 * In-memory cache storage
 * 
 * Key format: `{resource}:{scene}`
 */
const cache = new Map<string, SchemaCacheEntry>();

/**
 * Generate cache key from resource and scene
 * 
 * @param resource - Resource name
 * @param scene - Scene type
 * @returns Cache key
 * 
 * @example
 * ```ts
 * const key = getCacheKey('users', 'list'); // 'users:list'
 * ```
 */
export function getCacheKey(resource: string, scene: string): string {
  return `${resource}:${scene}`;
}

/**
 * Get cached schema if available and not expired
 * 
 * @param resource - Resource name
 * @param scene - Scene type
 * @returns Cached schema or null if not found/expired
 * 
 * @example
 * ```ts
 * const schema = getFromCache('users', 'list');
 * if (schema) {
 *   // Use cached schema
 * }
 * ```
 */
export function getFromCache(
  resource: string,
  scene: string
): SchemaCacheEntry | null {
  const key = getCacheKey(resource, scene);
  const entry = cache.get(key);

  if (!entry) {
    return null;
  }

  // Check if expired
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }

  return entry;
}

/**
 * Store schema in cache with ETag and expiry
 * 
 * @param resource - Resource name
 * @param scene - Scene type
 * @param schema - UI schema to cache
 * @param etag - ETag from server response
 * @param ttl - Time to live in milliseconds (optional)
 * 
 * @example
 * ```ts
 * setInCache('users', 'list', schema, 'abc123', 3600000);
 * ```
 */
export function setInCache(
  resource: string,
  scene: string,
  schema: UISchema,
  etag: string,
  ttl: number = DEFAULT_CACHE_TTL
): void {
  const key = getCacheKey(resource, scene);
  const now = Date.now();

  const entry: SchemaCacheEntry = {
    schema,
    etag,
    timestamp: now,
    expiresAt: now + ttl,
  };

  cache.set(key, entry);
}

/**
 * Get ETag for cached schema
 * 
 * Used for conditional requests (If-None-Match header)
 * 
 * @param resource - Resource name
 * @param scene - Scene type
 * @returns ETag or null if not cached
 * 
 * @example
 * ```ts
 * const etag = getETag('users', 'list');
 * // Use in request header: If-None-Match: etag
 * ```
 */
export function getETag(resource: string, scene: string): string | null {
  const entry = getFromCache(resource, scene);
  return entry?.etag || null;
}

/**
 * Invalidate cached schema
 * 
 * Removes schema from cache, forcing a fresh fetch on next request
 * 
 * @param resource - Resource name
 * @param scene - Scene type (optional, if not provided, clears all scenes for resource)
 * 
 * @example
 * ```ts
 * // Clear specific scene
 * invalidateCache('users', 'list');
 * 
 * // Clear all scenes for resource
 * invalidateCache('users');
 * ```
 */
export function invalidateCache(resource: string, scene?: string): void {
  if (scene) {
    const key = getCacheKey(resource, scene);
    cache.delete(key);
  } else {
    // Clear all scenes for this resource
    const prefix = `${resource}:`;
    for (const key of cache.keys()) {
      if (key.startsWith(prefix)) {
        cache.delete(key);
      }
    }
  }
}

/**
 * Clear all cached schemas
 * 
 * Useful for logout or when switching users
 * 
 * @example
 * ```ts
 * clearAllCache();
 * ```
 */
export function clearAllCache(): void {
  cache.clear();
}

/**
 * Get cache statistics
 * 
 * Returns information about current cache state
 * 
 * @returns Cache statistics
 * 
 * @example
 * ```ts
 * const stats = getCacheStats();
 * console.log(`Cache size: ${stats.size}, Expired: ${stats.expired}`);
 * ```
 */
export function getCacheStats(): {
  size: number;
  expired: number;
  entries: Array<{ key: string; expiresIn: number }>;
} {
  const now = Date.now();
  let expired = 0;
  const entries: Array<{ key: string; expiresIn: number }> = [];

  for (const [key, entry] of cache.entries()) {
    if (now > entry.expiresAt) {
      expired++;
    }
    entries.push({
      key,
      expiresIn: Math.max(0, entry.expiresAt - now),
    });
  }

  return {
    size: cache.size,
    expired,
    entries,
  };
}

/**
 * Cleanup expired cache entries
 * 
 * Should be called periodically to free memory
 * 
 * @returns Number of entries removed
 * 
 * @example
 * ```ts
 * // Run cleanup every 5 minutes
 * setInterval(() => {
 *   const removed = cleanupExpiredCache();
 *   console.log(`Cleaned up ${removed} expired entries`);
 * }, 5 * 60 * 1000);
 * ```
 */
export function cleanupExpiredCache(): number {
  const now = Date.now();
  let removed = 0;

  for (const [key, entry] of cache.entries()) {
    if (now > entry.expiresAt) {
      cache.delete(key);
      removed++;
    }
  }

  return removed;
}

/**
 * Check if schema is cached and valid
 * 
 * @param resource - Resource name
 * @param scene - Scene type
 * @returns True if cached and not expired
 * 
 * @example
 * ```ts
 * if (isCached('users', 'list')) {
 *   // Use cached data
 * } else {
 *   // Fetch from server
 * }
 * ```
 */
export function isCached(resource: string, scene: string): boolean {
  return getFromCache(resource, scene) !== null;
}

// Auto-cleanup expired entries every 5 minutes
if (typeof window !== 'undefined') {
  setInterval(() => {
    cleanupExpiredCache();
  }, 5 * 60 * 1000);
}
