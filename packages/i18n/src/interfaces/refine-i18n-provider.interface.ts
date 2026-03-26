import type { I18nProvider } from './i18n-provider.interface';

/**
 * Refine.dev-specific i18n provider interface
 * Extends the generic I18nProvider with Refine-specific requirements
 * Used with Refine's i18nProvider configuration option
 *
 * @see https://refine.dev/docs/i18n/i18n-provider/
 *
 * @example
 * ```typescript
 * import { Refine } from '@refinedev/core';
 * import { refineI18nProvider } from '@vivtel/i18n';
 *
 * export default function App() {
 *   return (
 *     <Refine
 *       i18nProvider={refineI18nProvider}
 *       {...otherProps}
 *     >
 *       {children}
 *     </Refine>
 *   );
 * }
 * ```
 */
export interface RefineI18nProvider extends I18nProvider {
  /**
   * Refine-specific property: translations method
   * Returns translated key for use within Refine components
   * This is called by Refine when rendering UI labels and messages
   *
   * @param key - The translation key to look up
   * @param options - Optional configuration for the translation
   * @param defaultMessage - Fallback message if translation is not found
   *
   * @returns The translated string or the key itself if not found
   *
   * @example
   * ```typescript
   * const translated = refineProvider.translate('buttons.save')
   * ```
   */
  translate(key: string, options?: Record<string, any>, defaultMessage?: string): string;
}
