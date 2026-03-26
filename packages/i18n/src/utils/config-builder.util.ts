import { Logger } from '@vivtel/logger';
import { extname } from 'path';
import { readFileSync } from 'fs';

import { mergeDeep } from './merge-deep.util';
import { DEFAULT_I18NEXT_CONFIG } from '@constants/default-config.constant';
import type { FileMap, I18nextConfig, I18nPluginOptions, TranslationResources } from '@interfaces';

/**
 * Config Builder Utility
 * Builds complete i18next configuration from discovered translation files
 * Loads and parses translation resources, merges them, and returns ready-to-use config
 */

/**
 * Build complete i18next configuration from file map
 * Loads translation files, parses them, and generates final i18next config
 * Handles JSON, JavaScript, and TypeScript files
 *
 * @param fileMap - Map of discovered translation files organized by language and namespace
 * @param options - Plugin options containing configuration preferences
 * @returns Complete I18nextConfig ready for i18next.init()
 *
 * @example
 * ```typescript
 * const fileMap = { en: { translation: '/path/to/en.json' } };
 * const config = await buildI18nextConfig(fileMap, options);
 * // Can now call i18next.init(config)
 * ```
 */
export async function buildI18nextConfig(
  fileMap: FileMap,
  options: I18nPluginOptions
): Promise<I18nextConfig> {
  /**
   * Logger instance
   */
  const logger = Logger.make('@vivtel/i18n');

  /**
   * Clone default configuration as base
   * Ensures we start with safe defaults
   */
  const config: I18nextConfig = JSON.parse(JSON.stringify(DEFAULT_I18NEXT_CONFIG));

  /**
   * Initialize resources object
   * Will contain all translations organized by language and namespace
   */
  const resources: TranslationResources = {};

  /**
   * Load and parse all translation files
   * Store results in resources object
   */
  for (const languageCode in fileMap) {
    if (Object.prototype.hasOwnProperty.call(fileMap, languageCode)) {
      /**
       * Initialize language in resources
       */
      resources[languageCode] = {};

      /**
       * Get namespace files for this language
       */
      const namespaceFiles = fileMap[languageCode];

      /**
       * Load each namespace file
       */
      for (const namespace in namespaceFiles) {
        if (Object.prototype.hasOwnProperty.call(namespaceFiles, namespace)) {
          /**
           * Get file path(s) - can be string or array for MERGE strategy
           */
          const filePathOrPaths = namespaceFiles[namespace];

          try {
            let translations: Record<string, any>;

            /**
             * Handle array of file paths (MERGE strategy)
             */
            if (Array.isArray(filePathOrPaths)) {
              translations = {};
              for (const filePath of filePathOrPaths) {
                const fileTranslations = await loadTranslationFile(filePath);
                // Deep merge translations
                mergeDeep(translations, fileTranslations);
                logger.debug(`[i18n] Merged ${languageCode}:${namespace} from ${filePath}`);
              }
            } else {
              /**
               * Single file path
               */
              translations = await loadTranslationFile(filePathOrPaths || '');
              logger.debug(`[i18n] Loaded ${languageCode}:${namespace} from ${filePathOrPaths}`);
            }

            /**
             * Store in resources
             */
            resources[languageCode][namespace] = translations;
          } catch (error: Error | any) {
            const filePath = Array.isArray(filePathOrPaths)
              ? filePathOrPaths.join(', ')
              : filePathOrPaths;
            logger.error(`[i18n] Error loading translation file(s) ${filePath}:`, error);
            throw error;
          }
        }
      }
    }
  }

  /**
   * Add loaded resources to config
   */
  config.resources = resources;

  /**
   * Collect all unique namespaces
   * Used for ns configuration
   */
  const allNamespaces = new Set<string>();
  for (const language in resources) {
    for (const namespace in resources[language]) {
      allNamespaces.add(namespace);
    }
  }
  config.ns = Array.from(allNamespaces);

  /**
   * List of plugin-specific options that should not be passed to i18next
   * These are consumed by the plugin itself
   */
  const pluginSpecificOptions = new Set([
    'defaultLanguage',
    'languages',
    'resourcesPath',
    'include',
    'exclude',
    'enableHMR',
    'typeGeneration',
    'typeOutputDir',
    'defaultNamespace',
    'useHttpBackend',
    'backendUrl',
    'useBrowserLanguageDetector',
  ]);

  /**
   * Extract i18next options from plugin options
   * All options except plugin-specific ones are i18next options
   */
  const i18nextOptions: Record<string, any> = {};
  for (const key in options) {
    if (!pluginSpecificOptions.has(key) && options[key as keyof I18nPluginOptions] !== undefined) {
      i18nextOptions[key] = options[key as keyof I18nPluginOptions];
    }
  }

  /**
   * Handle plugin-specific option aliases
   * These map to i18next options with different names
   */
  if (options.defaultLanguage) {
    config.lng = options.defaultLanguage;
    // Also set fallbackLng if not explicitly provided
    if (!i18nextOptions.fallbackLng) {
      config.fallbackLng = options.defaultLanguage;
    }
  }

  if (options.languages && options.languages.length > 0) {
    // Map to supportedLngs if not explicitly provided
    if (!i18nextOptions.supportedLngs) {
      config.supportedLngs = options.languages;
    }
    // Also set preload if not explicitly provided
    if (!i18nextOptions.preload) {
      config.preload = options.languages;
    }
  }

  if (options.defaultNamespace) {
    // Map to defaultNS if not explicitly provided
    if (!i18nextOptions.defaultNS) {
      config.defaultNS = options.defaultNamespace;
    }
  }

  /**
   * Merge all i18next options from root level
   * These override defaults and plugin aliases
   */
  mergeDeep(config, i18nextOptions);

  /**
   * Configure HTTP backend if enabled
   */
  if (options.useHttpBackend && options.backendUrl) {
    config.backend = {
      loadPath: options.backendUrl + '/locales/{{lng}}/{{ns}}.json',
      ...config.backend, // Preserve any backend config from i18next options
    };
  }

  /**
   * Configure browser language detector if enabled
   * Only if detection wasn't explicitly configured
   */
  if (options.useBrowserLanguageDetector && !config.detection) {
    config.detection = {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    };
  }

  /**
   * Log final config if debug enabled
   */
  logger.debug('[i18n] Final config:', { config: JSON.stringify(config, null, 2) });

  /**
   * Return complete configuration
   */
  return config;
}

/**
 * Load translation data from file
 * Supports JSON, JavaScript, and TypeScript files
 * For JS/TS files, expects default export to be the translations object
 *
 * @param filePath - Absolute path to translation file
 * @returns Parsed translation object
 * @throws Error if file cannot be read or parsed
 *
 * @internal
 */
async function loadTranslationFile(filePath: string): Promise<Record<string, any>> {
  /**
   * Get file extension
   */
  const ext = extname(filePath).toLowerCase();

  try {
    /**
     * Handle JSON files
     */
    if (ext === '.json') {
      /**
       * Read and parse JSON file
       */
      const content = readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    }

    /**
     * Handle JavaScript and TypeScript files
     */
    if (ext === '.js' || ext === '.ts') {
      /**
       * Dynamically import the module
       * Use createRequire for CommonJS or import() for ES modules
       */
      try {
        /**
         * Try ES module import first
         */
        const module = await import(/* @vite-ignore */ `file://${filePath}`);

        /**
         * Return default export or the module itself
         */
        return module.default || module;
      } catch (importError) {
        /**
         * If ES import fails, try reading as JSON
         * Some TS/JS files might contain JSON-like content
         */
        const content = readFileSync(filePath, 'utf-8');
        /**
         * Try to parse as JSON
         */
        return JSON.parse(content);
      }
    }

    /**
     * Unsupported file type
     */
    throw new Error(`Unsupported translation file format: ${ext}`);
  } catch (error: Error | any) {
    /**
     * Re-throw with more context
     */
    throw new Error(
      `Failed to load translation file ${filePath}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
