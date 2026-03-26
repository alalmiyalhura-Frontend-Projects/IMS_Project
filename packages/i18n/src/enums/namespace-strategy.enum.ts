/**
 * Namespace strategy enum
 * Defines how to handle duplicate namespaces across different modules
 *
 * @example
 * ```typescript
 * import { NamespaceStrategy } from '@vivtel/i18n';
 *
 * i18nPlugin({
 *   namespaceStrategy: NamespaceStrategy.PREFIX,
 * });
 * ```
 */
export enum NamespaceStrategy {
  /**
   * Overwrite strategy - Last file wins
   * When duplicate namespaces are found, the last discovered file overwrites previous ones
   * This is the default behavior
   *
   * @example
   * Files: src/i18n/en/common.json, src/modules/blog/i18n/en/common.json
   * Result: Only blog/common.json is used (last one wins)
   */
  OVERWRITE = 'overwrite',

  /**
   * Merge strategy - Deep merge all translations
   * When duplicate namespaces are found, all translations are deep merged into one namespace
   * Later files override earlier ones on a per-key basis
   *
   * @example
   * File 1: { "hello": "Hello", "world": "World" }
   * File 2: { "hello": "Hi", "foo": "Bar" }
   * Result: { "hello": "Hi", "world": "World", "foo": "Bar" }
   */
  MERGE = 'merge',

  /**
   * Prefix strategy - Prefix namespace with parent directory
   * Automatically prefixes the namespace with the parent module directory name
   * Uses dash separator
   *
   * @example
   * File: src/modules/blog/i18n/en/common.json
   * Namespace: blog-common
   *
   * File: src/modules/users/i18n/en/common.json
   * Namespace: users-common
   */
  PREFIX = 'prefix',

  /**
   * Hierarchical strategy - Use colon separator for namespaces
   * Similar to PREFIX but uses colon separator (i18next namespace separator)
   * Allows for hierarchical namespace access
   *
   * @example
   * File: src/modules/blog/i18n/en/common.json
   * Namespace: blog:common
   *
   * File: src/modules/users/i18n/en/common.json
   * Namespace: users:common
   *
   * Usage: t('blog:common.hello') or t('users:common.hello')
   */
  HIERARCHICAL = 'hierarchical',
}
