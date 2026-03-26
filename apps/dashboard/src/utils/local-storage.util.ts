/**
 * LocalStorage Utility
 * 
 * Type-safe wrapper around native localStorage.
 * Provides automatic JSON serialization/deserialization with error handling.
 * 
 * @module utils/local-storage
 */

/**
 * Storage prefix for all keys
 */
const STORAGE_PREFIX = 'ims_';

/**
 * Add prefix to storage key
 */
function prefixKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`;
}

/**
 * LocalStorage wrapper with type safety
 */
class LocalStorage {
  /**
   * Get item from localStorage with type safety
   */
  get<T>(key: string): T | null {
    try {
      const item = window.localStorage.getItem(prefixKey(key));
      if (!item) return null;
      return JSON.parse(item) as T;
    } catch (error: Error | any) {
      console.error(`Error reading from localStorage (${key}):`, error);
      return null;
    }
  }

  /**
   * Set item in localStorage with automatic JSON serialization
   */
  set<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(prefixKey(key), JSON.stringify(value));
    } catch (error: Error | any) {
      console.error(`Error writing to localStorage (${key}):`, error);
    }
  }

  /**
   * Remove item from localStorage
   */
  remove(key: string): void {
    try {
      window.localStorage.removeItem(prefixKey(key));
    } catch (error: Error | any) {
      console.error(`Error removing from localStorage (${key}):`, error);
    }
  }

  /**
   * Clear all items from localStorage with our prefix
   */
  clear(): void {
    try {
      const keys = Object.keys(window.localStorage);
      keys.forEach(key => {
        if (key.startsWith(STORAGE_PREFIX)) {
          window.localStorage.removeItem(key);
        }
      });
    } catch (error: Error | any) {
      console.error('Error clearing localStorage:', error);
    }
  }

  /**
   * Check if key exists in localStorage
   */
  has(key: string): boolean {
    return window.localStorage.getItem(prefixKey(key)) !== null;
  }

  /**
   * Get all keys from localStorage with our prefix
   */
  keys(): string[] {
    try {
      return Object.keys(window.localStorage)
        .filter(key => key.startsWith(STORAGE_PREFIX))
        .map(key => key.replace(STORAGE_PREFIX, ''));
    } catch (error: Error | any) {
      console.error('Error getting localStorage keys:', error);
      return [];
    }
  }

  /**
   * Get the number of items in localStorage with our prefix
   */
  size(): number {
    return this.keys().length;
  }
}

/**
 * LocalStorage instance
 */
export const localStorage = new LocalStorage();