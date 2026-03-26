import { NamespaceStrategy } from '@enums';
import type { I18nPluginOptions, I18nextConfig } from '@interfaces';

/**
 * Default plugin configuration values
 * Used when user doesn't provide specific configuration options
 * All defaults are conservative and production-ready
 * Only includes plugin-specific options (not all i18next options)
 */
export const DEFAULT_PLUGIN_OPTIONS: Partial<I18nPluginOptions> = {
  /**
   * Default language: English
   * Fallback language when user's language is not available
   */
  defaultLanguage: 'en',

  /**
   * Supported languages: English only by default
   * Users must explicitly specify their supported languages
   */
  languages: ['en'],

  /**
   * Resource path: Current working directory
   * Searches for translation files relative to project root
   */
  resourcesPath: "",

  /**
   * Include patterns: Glob for i18n folder
   */
  include: ['**/i18n/**/*.{json,js,ts}'],

  /**
   * Exclude patterns: Common directories to skip
   * Avoids scanning node_modules, dist, build artifacts
   */
  exclude: ['**/node_modules/**', '**/dist/**', '**/.next/**', '**/build/**', '**/.turbo/**'],

  /**
   * Enable HMR based on environment
   * Production: false, Development: true (auto-detected)
   */
  enableHMR: process.env.NODE_ENV !== 'production',

  /**
   * Generate TypeScript definitions by default
   * Provides type-safe translation key autocomplete
   */
  typeGeneration: true,

  /**
   * Output directory for generated types
   * Placed in .vivtel/i18n/types for organization
   */
  typeOutputDir: '.vivtel/i18n/types',

  /**
   * Default namespace for translations
   * Used when namespace is not explicitly specified
   */
  defaultNamespace: 'translation',

  /**
   * HTTP backend disabled by default
   * Users can enable to load translations from server/CDN
   */
  useHttpBackend: false,

  /**
   * No backend URL by default
   * Must be provided if useHttpBackend is enabled
   */
  backendUrl: '',

  /**
   * Enable browser language detector by default
   * Auto-detects user's language from browser/localStorage
   */
  useBrowserLanguageDetector: true,

  /**
   * Namespace strategy: overwrite by default
   * Last discovered file wins for duplicate namespaces
   */
  namespaceStrategy: NamespaceStrategy.OVERWRITE,
};

/**
 * Default i18next initialization configuration
 * Used as base configuration before user options are merged
 */
export const DEFAULT_I18NEXT_CONFIG: I18nextConfig = {
  /**
   * Default language
   */
  lng: 'en',

  /**
   * Fallback language if detected language not available
   */
  fallbackLng: 'en',

  /**
   * Namespaces to load
   */
  ns: ['translation'],

  /**
   * Default namespace
   */
  defaultNS: 'translation',

  /**
   * Initialize immediately
   */
  initImmediate: true,

  /**
   * Interpolation settings
   * Escape values to prevent XSS
   */
  interpolation: {
    escapeValue: false, // React already escapes by default
    prefix: '{{',
    suffix: '}}',
    formatSeparator: ',',
  },

  /**
   * Key separator for nested keys
   */
  keySeparator: '.',

  /**
   * Namespace separator
   */
  nsSeparator: ':',

  /**
   * React-i18next configuration
   */
  react: {
    useSuspense: true,
    bindI18n: 'languageChanged',
    bindI18nStore: 'added removed',
  },
};
