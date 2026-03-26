/**
 * SessionStorage Utility
 * 
 * Type-safe wrapper around native sessionStorage.
 * Provides automatic JSON serialization/deserialization with error handling.
 * Data persists only for the browser session (cleared when tab/window closes).
 * 
 * @module utils/session-storage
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
 * SessionStorage wrapper with type safety
 */
class SessionStorage {
  /**
   * Get item from sessionStorage with type safety
   */
  get<T>(key: string): T | null {
    try {
      const item = window.sessionStorage.getItem(prefixKey(key));
      if (!item) return null;
      return JSON.parse(item) as T;
    } catch (error: Error | any) {
      console.error(`Error reading from sessionStorage (${key}):`, error);
      return null;
    }
  }

  /**
   * Set item in sessionStorage with automatic JSON serialization
   */
  set<T>(key: string, value: T): void {
    try {
      window.sessionStorage.setItem(prefixKey(key), JSON.stringify(value));
    } catch (error: Error | any) {
      console.error(`Error writing to sessionStorage (${key}):`, error);
    }
  }

  /**
   * Remove item from sessionStorage
   */
  remove(key: string): void {
    try {
      window.sessionStorage.removeItem(prefixKey(key));
    } catch (error: Error | any) {
      console.error(`Error removing from sessionStorage (${key}):`, error);
    }
  }

  /**
   * Clear all items from sessionStorage with our prefix
   */
  clear(): void {
    try {
      const keys = Object.keys(window.sessionStorage);
      keys.forEach(key => {
        if (key.startsWith(STORAGE_PREFIX)) {
          window.sessionStorage.removeItem(key);
        }
      });
    } catch (error: Error | any) {
      console.error('Error clearing sessionStorage:', error);
    }
  }

  /**
   * Check if key exists in sessionStorage
   */
  has(key: string): boolean {
    return window.sessionStorage.getItem(prefixKey(key)) !== null;
  }

  /**
   * Get all keys from sessionStorage with our prefix
   */
  keys(): string[] {
    try {
      return Object.keys(window.sessionStorage)
        .filter(key => key.startsWith(STORAGE_PREFIX))
        .map(key => key.replace(STORAGE_PREFIX, ''));
    } catch (error: Error | any) {
      console.error('Error getting sessionStorage keys:', error);
      return [];
    }
  }

  /**
   * Get the number of items in sessionStorage with our prefix
   */
  size(): number {
    return this.keys().length;
  }
}

/**
 * SessionStorage instance
 */
export const sessionStorage = new SessionStorage();
