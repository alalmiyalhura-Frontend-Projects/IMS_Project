/**
 * Deep merge utility function
 * Recursively merges source object into target object
 * Handles nested objects, arrays, and primitive values
 *
 * @param target - The target object to merge into
 * @param source - The source object to merge from
 * @returns The merged object (modifies target in place)
 *
 * @example
 * ```typescript
 * const base = { en: { translation: { hello: 'Hello' } } };
 * const additional = { en: { common: { save: 'Save' } } };
 * const merged = mergeDeep(base, additional);
 * // Result: { en: { translation: { hello: 'Hello' }, common: { save: 'Save' } } }
 * ```
 */
export function mergeDeep<T extends Record<string, any>>(target: T, source: Partial<T>): T {
  /**
   * Iterate through all keys in source object
   */
  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      /**
       * Get source value
       */
      const sourceValue = source[key];

      /**
       * Get target value (may be undefined if key doesn't exist)
       */
      const targetValue = target[key];

      /**
       * If source value is an object and not null or array
       * AND target value is also an object
       * Then recursively merge them
       */
      if (
        sourceValue !== null &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue !== null &&
        typeof targetValue === 'object' &&
        !Array.isArray(targetValue)
      ) {
        /**
         * Recursively merge nested objects
         */
        mergeDeep(targetValue, sourceValue);
      } else {
        /**
         * For primitive values or arrays, replace target with source
         */
        (target as any)[key] = sourceValue;
      }
    }
  }

  /**
   * Return the merged target object
   */
  return target;
}

/**
 * Clone object deeply using JSON serialization
 * Fast and simple alternative to lodash _.cloneDeep
 * Safe for most translation data structures
 * WARNING: Cannot handle functions, symbols, or circular references
 *
 * @param obj - The object to clone
 * @returns A deep clone of the object
 *
 * @example
 * ```typescript
 * const original = { en: { translation: { hello: 'Hello' } } };
 * const cloned = deepClone(original);
 * cloned.en.translation.hello = 'Hi'; // Doesn't affect original
 * ```
 */
export function deepClone<T>(obj: T): T {
  /**
   * Use JSON stringify/parse for deep cloning
   * Works for plain objects and arrays
   */
  return JSON.parse(JSON.stringify(obj));
}
