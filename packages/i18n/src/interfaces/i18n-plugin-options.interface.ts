import type { I18nextOptions } from '@types';
import { NamespaceStrategy } from '@enums';

/**
 * Configuration options for the @vivtel/i18n Vite plugin
 * Combines plugin-specific settings with all i18next configuration options
 * All i18next options are available directly at the root level
 *
 * @example
 * ```typescript
 * const options: I18nPluginOptions = {
 *   // Plugin-specific options
 *   defaultLanguage: 'en',
 *   languages: ['en', 'ar', 'es'],
 *   resourcesPath: 'src',
 *   typeGeneration: true,
 *
 *   // i18next options (directly at root level)
 *   fallbackLng: 'en',
 *   ns: ['translation', 'common'],
 *   interpolation: { escapeValue: false },
 * };
 * ```
 */
export interface I18nPluginOptions extends Partial<I18nextOptions> {
  // ============================================================
  // PLUGIN-SPECIFIC OPTIONS
  // ============================================================

  /**
   * Default language to use if no language is detected
   * Alias for i18next's `lng` option
   * @default 'en'
   */
  defaultLanguage?: string;

  /**
   * List of supported language codes (e.g., 'en', 'ar', 'es')
   * Used for filtering discovered translation files
   * Alias for i18next's `supportedLngs` option
   * @default []
   */
  languages?: string[];

  /**
   * Root directory path to search for translation files
   * Can be absolute or relative to project root
   * @default process.cwd()
   */
  resourcesPath?: string;

  /**
   * Glob patterns to include when searching for translation files
   * Supports glob wildcards and arrays of patterns
   */
  include?: string | string[];

  /**
   * Glob patterns to exclude when searching for translation files
   */
  exclude?: string | string[];

  /**
   * Whether to enable HMR (Hot Module Replacement) for translation files
   * Useful during development for instant translation updates
   * @default true in dev, false in production
   */
  enableHMR?: boolean;

  /**
   * Whether to generate TypeScript definition files (.d.ts)
   * Provides type-safe translation key autocompletion
   * @default true
   */
  typeGeneration?: boolean;

  /**
   * Output directory for generated type definition files
   * @default './src/types/i18n'
   */
  typeOutputDir?: string;

  /**
   * Namespace configuration for translations
   * Allows organizing translations into logical groups
   * Alias for i18next's `defaultNS` option
   * @default 'translation'
   */
  defaultNamespace?: string;

  /**
   * Strategy for handling duplicate namespaces across modules
   * @default NamespaceStrategy.OVERWRITE
   * @see NamespaceStrategy enum for available options
   */
  namespaceStrategy?: NamespaceStrategy;

  /**
   * Whether to enable HTTP backend for loading translations
   * Allows loading translations from server/CDN dynamically
   * @default false
   */
  useHttpBackend?: boolean;

  /**
   * Backend URL for loading translations (if useHttpBackend is true)
   * @example 'https://api.example.com/translations'
   */
  backendUrl?: string;

  /**
   * Whether to use browser language detector
   * Auto-detects user's preferred language from browser/localStorage
   * @default true
   */
  useBrowserLanguageDetector?: boolean;
}
