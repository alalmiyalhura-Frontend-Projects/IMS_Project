/**
 * Glob patterns for discovering translation files
 * Supports JSON, JavaScript, and TypeScript modules
 */
export const TRANSLATION_FILE_PATTERNS = {
  /**
   * Include patterns for finding translation files
   */
  include: ['**/i18n/**/*.{json,js,ts}'] as const,

  /**
   * Exclude patterns to skip common directories
   * Avoids node_modules, dist, and build artifacts
   */
  exclude: [
    '**/node_modules/**',
    '**/dist/**',
    '**/.next/**',
    '**/build/**',
    '**/.turbo/**',
    '**/coverage/**',
    '**/out/**',
  ] as const,
};

/**
 * File extension constants
 * Used to identify and parse translation files
 */
export const TRANSLATION_FILE_EXTENSIONS = {
  /**
   * JSON files
   * Most common format for translation files
   */
  JSON: '.json',

  /**
   * JavaScript files
   * Can export translation objects
   */
  JAVASCRIPT: '.js',

  /**
   * TypeScript files
   * Can export translation objects with types
   */
  TYPESCRIPT: '.ts',

  /**
   * TypeScript JSX files
   * Can be used for translations if needed
   */
  TSX: '.tsx',

  /**
   * JavaScript JSX files
   * Can be used for translations if needed
   */
  JSX: '.jsx',
} as const;

/**
 * Regex patterns for parsing file names
 * Extracts language code and namespace from file paths
 */
export const FILE_NAME_PATTERNS = {
  /**
   * Match language codes (e.g., 'en', 'ar', 'es', 'fr')
   * Format: two lowercase letters optionally followed by dash and region
   * Examples: 'en', 'en-US', 'zh-CN'
   */
  languageCode: /^([a-z]{2}(?:-[A-Z]{2})?)/,

  /**
   * Match namespace from filename
   * Extracts part before language code or extension
   * Examples: 'common.en.json' -> 'common', 'auth.en.ts' -> 'auth'
   */
  namespace: /^([a-z-]+)(?:\.\|_)?/i,

  /**
   * Match file extension
   */
  extension: /\.(json|js|ts|tsx|jsx)$/i,
} as const;
