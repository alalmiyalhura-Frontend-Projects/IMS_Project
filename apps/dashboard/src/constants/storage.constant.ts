/**
 * Storage Constants
 * 
 * Keys used for localStorage and sessionStorage.
 * These constants ensure consistency across the application.
 * 
 * Note: The actual storage keys will be prefixed with 'ims_' by the storage utility.
 * For example, TOKEN_KEY becomes 'ims_auth-token' in localStorage.
 * 
 * @module constants/storage
 */

/**
 * Authentication token key
 */
export const TOKEN_KEY = import.meta.env.VITE_TOKEN_STORAGE_KEY || 'auth-token';

/**
 * Refresh token key
 */
export const REFRESH_TOKEN_KEY = import.meta.env.VITE_REFRESH_TOKEN_STORAGE_KEY || 'refresh-token';

/**
 * Remember token key
 */
export const REMEMBER_TOKEN_KEY = 'remember-token' as const;

/**
 * User data key
 */
export const USER_KEY = 'user' as const;

/**
 * Theme preference key
 */
export const THEME_KEY = 'theme' as const;

/**
 * Language/Locale preference key
 */
export const LOCALE_KEY = 'locale' as const;

/**
 * All storage keys
 */
export const STORAGE_KEYS = {
  TOKEN: TOKEN_KEY,
  REFRESH_TOKEN: REFRESH_TOKEN_KEY,
  REMEMBER_TOKEN: REMEMBER_TOKEN_KEY,
  USER: USER_KEY,
  THEME: THEME_KEY,
  LOCALE: LOCALE_KEY,
} as const;
