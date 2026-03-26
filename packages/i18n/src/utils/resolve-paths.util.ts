import { resolve, isAbsolute } from 'path';

/**
 * Resolve absolute path from either absolute or relative path
 * If path is already absolute, returns it as-is
 * Otherwise resolves relative to basePath
 *
 * @param path - Path to resolve (absolute or relative)
 * @param basePath - Base path for relative resolution
 * @returns Absolute path
 *
 * @example
 * ```typescript
 * resolvePath('/absolute/path') // '/absolute/path'
 * resolvePath('relative/path', '/base') // '/base/relative/path'
 * ```
 */
export function resolvePath(path: string, basePath: string = process.cwd()): string {
  /**
   * If path is already absolute, return as-is
   */
  if (isAbsolute(path)) {
    return path;
  }

  /**
   * Resolve relative to basePath
   */
  return resolve(basePath, path);
}

/**
 * Normalize multiple paths to a consistent format
 * Useful for normalizing glob patterns
 *
 * @param paths - Array of paths to normalize
 * @returns Array of normalized paths
 *
 * @example
 * ```typescript
 * normalizePaths(['./src', 'dist/', './build']) // resolved absolute paths
 * ```
 */
export function normalizePaths(paths: string[]): string[] {
  /**
   * Map each path through resolution
   */
  return paths.map((p) => resolvePath(p));
}
