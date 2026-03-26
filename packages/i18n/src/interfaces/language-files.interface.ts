/**
 * Represents all namespace files for a specific language
 * Can be a single file path or an array of paths (for MERGE strategy)
 *
 * @example
 * ```typescript
 * const enFiles: LanguageFiles = {
 *   'translation': '/app/src/i18n/en.json',
 *   'common': '/app/src/i18n/common/en.json',
 *   'auth': '/app/src/features/auth/i18n/en.json',
 *   // MERGE strategy example:
 *   'validation': [
 *     '/app/src/i18n/en/validation.json',
 *     '/app/src/modules/blog/i18n/en/validation.json',
 *   ],
 * };
 * ```
 */
export interface LanguageFiles {
  /**
   * Map of namespace names to their absolute file path(s)
   * - string: Single file path
   * - string[]: Array of file paths (for MERGE strategy)
   * Default namespace is typically 'translation'
   *
   * @example
   * ```typescript
   * {
   *   'translation': '/absolute/path/to/en.json',
   *   'common': '/absolute/path/to/common/en.json',
   *   'merged': [
   *     '/path/to/file1.json',
   *     '/path/to/file2.json'
   *   ]
   * }
   * ```
   */
  [namespace: string]: string | string[];
}
