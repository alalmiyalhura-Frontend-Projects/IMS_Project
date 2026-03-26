/**
 * @vivtel/i18n - Comprehensive i18n Vite Plugin with i18next
 * Main entry point exporting all public APIs
 */

/**
 * Export all interfaces
 */
export type {
  FileMap,
  I18nProvider,
  LanguageFiles,
  I18nextConfig,
  I18nPluginOptions,
  NamespaceResources,
  RefineI18nProvider,
  TranslationResources,
} from './interfaces';

/**
 * Export all types
 */
export type {
  LanguageCode,
  ResourceType,
  I18nextOptions,
  TranslationKey,
  ResourceObject,
  TranslationNamespace,
} from './types';

export { createLanguageCode, createNamespace, createTranslationKey } from './types';

/**
 * Export all enums
 */
export { NamespaceStrategy } from './enums';

/**
 * Export all constants
 * Note: DEFAULT_PLUGIN_OPTIONS and DEFAULT_I18NEXT_CONFIG are NOT exported
 * because they contain Node.js references (process.cwd(), process.env)
 * They are only available in the /plugin export for build-time use
 */
export {
  FILE_NAME_PATTERNS,
  TRANSLATION_FILE_PATTERNS,
  TRANSLATION_FILE_EXTENSIONS,
} from './constants';

/**
 * Export client-safe utilities ONLY
 * Server-side utilities (using Node.js APIs) are in '/plugin' export
 */
export { __, t, trans } from './utils/translator.util';
export { mergeDeep, deepClone } from './utils/merge-deep.util';
export { createI18nInstance, getI18nInstance, isI18nInitialized } from './utils/i18n-instance.util';

/**
 * Export all providers
 */
export { createI18nProvider, refineI18nProvider, createRefineI18nProvider } from './providers';
