/**
 * Options for searching the filesystem using glob patterns.
 * Primarily used for discovering component files.
 */
export interface SearchGlobOptions {
  /**
   * Root directory to begin scanning from.
   */
  rootPath: string;
}
