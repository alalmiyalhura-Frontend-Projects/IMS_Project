/**
 * Generic, framework-agnostic i18n provider interface
 * Defines the core interface that all i18n providers must implement
 * Can be extended for framework-specific implementations (React, Refine, Vue, etc.)
 *
 * @example
 * ```typescript
 * const provider: I18nProvider = {
 *   translate: (key, options) => i18next.t(key, options),
 *   changeLocale: (lang) => i18next.changeLanguage(lang),
 *   getLocale: () => i18next.language,
 * };
 * ```
 */

export interface I18nProvider {
  /**
   * Translate a given key with optional parameters
   *
   * @param key - The translation key to look up (e.g., 'auth.login', 'common.button.save')
   * @param options - Optional configuration for the translation
   *   - Can include interpolation values, namespace override, etc.
   * @param defaultMessage - Fallback message if translation key is not found
   *
   * @returns The translated string or the key itself if not found
   *
   * @example
   * ```typescript
   * provider.translate('greeting') // 'Hello'
   * provider.translate('welcome', { name: 'John' }) // 'Welcome John'
   * provider.translate('missing.key', {}, 'Default text') // 'Default text'
   * ```
   */
  translate(key: string, options?: Record<string, any>, defaultMessage?: string): string;

  /**
   * Change the current language/locale
   *
   * @param language - The language code to switch to (e.g., 'en', 'ar', 'es')
   * @param options - Optional configuration for the language change
   *   - Can include whether to persist to localStorage, trigger events, etc.
   *
   * @returns Promise that resolves when the language has been changed
   *
   * @example
   * ```typescript
   * await provider.changeLocale('ar') // Switch to Arabic
   * await provider.changeLocale('en', { persist: true }) // Persist to storage
   * ```
   */
  changeLocale(language: string, options?: Record<string, any>): Promise<void>;

  /**
   * Get the currently active language/locale code
   *
   * @returns The current language code (e.g., 'en', 'ar', 'es')
   *
   * @example
   * ```typescript
   * const currentLang = provider.getLocale() // 'en'
   * ```
   */
  getLocale(): string;

  /**
   * Optional: Get all available languages
   * Useful for language switcher UI components
   *
   * @returns Array of available language codes
   *
   * @example
   * ```typescript
   * const languages = provider.getLanguages?.() // ['en', 'ar', 'es']
   * ```
   */
  getLanguages?(): string[];

  /**
   * Optional: Add new translation resources at runtime
   * Useful for dynamically loading namespaces or language packs
   *
   * @param language - The language code to add resources for
   * @param namespace - The namespace name
   * @param resources - The translation key-value pairs to add
   *
   * @example
   * ```typescript
   * provider.addResources?.('en', 'auth', {
   *   'login': 'Login',
   *   'logout': 'Logout'
   * });
   * ```
   */
  addResources?(language: string, namespace: string, resources: Record<string, any>): void;

  /**
   * Optional: Add a callback function that fires when language changes
   * Useful for updating UI or triggering side effects
   *
   * @param callback - Function to call when language changes
   * @param language - Optional specific language to listen for changes
   *
   * @example
   * ```typescript
   * provider.onLanguageChanged?.((newLang) => {
   *   logger.log(`Language changed to: ${newLang}`);
   * });
   * ```
   */
  LanguageChanged?(callback: (language: string) => void, language?: string): void;
}
