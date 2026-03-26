import i18next from 'i18next';

/**
 * Translator utility
 * Provides convenient translation functions (__,t, trans) wrappers around i18next
 */

/**
 * Simple translation function - alias for i18next.t
 * Translates a key without parameters
 *
 * @param key - Translation key to look up
 * @returns Translated string or key if not found
 *
 * @example
 * ```typescript
 * const greeting = __(\'greeting\') // \"Hello\"
 * ```
 */
export function __(key: string): string {
  /**
   * Call i18next.t with just the key
   * Convert result to string in case it's an object
   */
  return String(i18next.t(key));
}

/**
 * Main translation function with options
 * Translates a key with optional interpolation values
 *
 * @param key - Translation key to look up
 * @param options - Optional i18next translation options (interpolation, namespace, etc.)
 * @returns Translated string or key if not found
 *
 * @example
 * ```typescript
 * const greeting = t(\'greeting.welcome\', { name: \'John\' }) // \"Welcome, John!\"
 * const error = t(\'errors.notFound\', {}, \'Not found\') // Uses default if key not found
 * ```
 */
export function t(key: string, options?: Record<string, any>): string {
  /**
   * Call i18next.t with key and options
   * Convert result to string in case it's an object
   */
  if (options) {
    return String(i18next.t(key, options));
  }
  /**
   * Call without options if not provided
   */
  return String(i18next.t(key));
}

/**
 * Alias for t function
 * \"trans\" style commonly used in other i18n libraries
 *
 * @param key - Translation key to look up
 * @param options - Optional i18next translation options
 * @returns Translated string or key if not found
 *
 * @example
 * ```typescript
 * const text = trans(\'page.title\') // \"My Page\"
 * ```
 */
export function trans(key: string, options?: Record<string, any>): string {
  /**
   * Simply forward to t function
   */
  return t(key, options);
}
