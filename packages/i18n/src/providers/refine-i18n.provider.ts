import { createI18nProvider } from './i18n.provider';
import type { I18nextConfig, RefineI18nProvider } from '@interfaces';

/**
 * Refine-Specific i18n Provider Adapter
 * Wraps the generic i18n provider to work seamlessly with Refine.dev
 * Satisfies Refine's i18nProvider interface requirements
 */

/**
 * Create Refine-compatible i18n provider
 * Wraps generic provider and adapts it for Refine.dev integration
 *
 * @param config - Complete i18next configuration
 * @returns RefineI18nProvider instance compatible with Refine
 *
 * @example
 * ```typescript
 * import { Refine } from '@refinedev/core';
 * import { createRefineI18nProvider } from '@vivtel/i18n';
 *
 * const config = { lng: 'en', resources: { ... } };
 * const provider = createRefineI18nProvider(config);
 *
 * export default function App() {
 *   return (
 *     <Refine i18nProvider={provider} {...otherProps}>
 *       {children}
 *     </Refine>
 *   );
 * }
 * ```
 */
export function createRefineI18nProvider(config: I18nextConfig): RefineI18nProvider {
  /**
   * Create generic provider
   */
  const genericProvider = createI18nProvider(config);

  /**
   * Create Refine-adapted provider
   */
  const refineProvider: RefineI18nProvider = {
    /**
     * Translate method - called by Refine for UI strings
     * @param key - Translation key
     * @param options - Optional i18next options
     * @param defaultMessage - Fallback message
     * @returns Translated string
     */
    translate(key: string, options?: Record<string, any>, defaultMessage?: string): string {
      /**
       * Forward to generic provider
       */
      return genericProvider.translate(key, options, defaultMessage);
    },

    /**
     * Change locale - called when user changes language
     * @param language - Language code
     * @param options - Optional configuration
     * @returns Promise that resolves when language is changed
     */
    async changeLocale(language: string, options?: Record<string, any>): Promise<void> {
      /**
       * Forward to generic provider with persistence
       */
      await genericProvider.changeLocale(language, { persist: true, ...options });
    },

    /**
     * Get current locale
     * @returns Current language code
     */
    getLocale(): string {
      /**
       * Forward to generic provider
       */
      return genericProvider.getLocale();
    },

    /**
     * Get all available languages
     * @returns Array of language codes
     */
    getLanguages(): string[] {
      /**
       * Forward to generic provider
       */
      return genericProvider.getLanguages?.() || [];
    },

    /**
     * Add resources at runtime
     * @param language - Language code
     * @param namespace - Namespace name
     * @param resources - Translation key-value pairs
     */
    addResources(language: string, namespace: string, resources: Record<string, any>): void {
      /**
       * Forward to generic provider
       */
      genericProvider.addResources?.(language, namespace, resources);
    },

    /**
     * Listen for language changes
     * @param callback - Callback function
     * @param language - Optional language filter
     */
    LanguageChanged(callback: (language: string) => void, language?: string): void {
      /**
       * Forward to generic provider
       */
      genericProvider.LanguageChanged?.(callback, language);
    },
  };

  /**
   * Return Refine provider
   */
  return refineProvider;
}

/**
 * Default Refine i18n provider
 * Pre-configured for Refine.dev with minimal setup
 */
export const refineI18nProvider = createRefineI18nProvider({
  lng: 'en',
  fallbackLng: 'en',
  resources: { en: { translation: {} } },
});
