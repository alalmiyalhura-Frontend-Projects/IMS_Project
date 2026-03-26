import { Logger } from '@vivtel/logger';

import { createI18nInstance } from '@utils/i18n-instance.util';
import type { I18nProvider, I18nextConfig } from '@interfaces';

/**
 * Generic Framework-Agnostic i18n Provider
 * Implements the I18nProvider interface for framework-independent usage
 * Can be extended or wrapped for framework-specific implementations (React, Refine, Vue, etc.)
 */

/**
 * Create a generic i18n provider instance
 * Initializes i18next and returns provider with translate, changeLocale, getLocale methods
 *
 * @param config - Complete i18next configuration
 * @returns I18nProvider instance ready for use
 *
 * @example
 * ```typescript
 * const config = { lng: 'en', resources: { ... } };
 * const provider = createI18nProvider(config);
 * const text = provider.translate('greeting');
 * await provider.changeLocale('ar');
 * ```
 */
export function createI18nProvider(config: I18nextConfig): I18nProvider {
  /**
   * Logger instance
   */
  const logger = Logger.make('@vivtel/i18n');

  /**
   * Initialize i18next instance
   */
  const i18nInstance = createI18nInstance(config);

  /**
   * Create and return provider implementation
   */
  const provider: I18nProvider = {
    /**
     * Translate a key with optional parameters
     * @param key - Translation key to look up
     * @param options - Optional interpolation values or i18next options
     * @param defaultMessage - Fallback message if translation not found
     * @returns Translated string
     */
    translate(key: string, options?: Record<string, any>, defaultMessage?: string): string {
      try {
        /**
         * Call i18next.t with provided options
         */
        const result = options ? i18nInstance.t(key, options) : i18nInstance.t(key);
        /**
         * Return result or default message if empty
         * Convert to string in case result is a React node
         */
        return String(result || defaultMessage || key);
      } catch (error: Error | any) {
        logger.error(`[i18n] Translation error for key "${key}":`, error);
        return defaultMessage || key;
      }
    },

    /**
     * Change the current language
     * @param language - Language code to switch to
     * @param options - Optional configuration
     * @returns Promise that resolves when language is changed
     */
    async changeLocale(language: string, options?: Record<string, any>): Promise<void> {
      try {
        /**
         * Change language in i18next
         */
        await i18nInstance.changeLanguage(language);
        /**
         * Persist to localStorage if enabled
         */
        if (options?.persist !== false && typeof localStorage !== 'undefined') {
          localStorage.setItem('i18nextLng', language);
        }
      } catch (error: Error | any) {
        logger.error(`[i18n] Error changing language to "${language}":`, error);
        throw error;
      }
    },

    /**
     * Get the currently active language
     * @returns Current language code
     */
    getLocale(): string {
      return i18nInstance.language || 'en';
    },

    /**
     * Get all available languages
     * @returns Array of language codes
     */
    getLanguages: (): string[] => {
      /**
       * Extract from configuration
       */
      return (config.preload as string[]) || [config.lng || 'en'];
    },

    /**
     * Add translation resources at runtime
     * @param language - Language code
     * @param namespace - Namespace name
     * @param resources - Translation key-value pairs
     */
    addResources: (language: string, namespace: string, resources: Record<string, any>): void => {
      try {
        i18nInstance.addResources(language, namespace, resources);
      } catch (error: Error | any) {
        logger.error(`[i18n] Error adding resources for ${language}:${namespace}:`, error);
      }
    },

    /**
     * Listen for language changes
     * @param callback - Function to call when language changes
     * @param language - Optional specific language to listen for
     */
    LanguageChanged: (callback: (language: string) => void, language?: string): void => {
      /**
       * Register listener for language change event
       */
      i18nInstance.on('languageChanged', (lng: string) => {
        /**
         * If specific language filter provided, only call if matches
         */
        if (!language || lng === language) {
          callback(lng);
        }
      });
    },
  };

  /**
   * Return configured provider
   */
  return provider;
}
