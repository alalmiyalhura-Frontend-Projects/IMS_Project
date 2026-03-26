/**
 * Storage Utility
 *
 * Main storage module that exports localStorage, sessionStorage, and helper utilities.
 * Provides type-safe access to browser storage with automatic JSON serialization.
 *
 * @module utils/storage
 */

import {
  TOKEN_KEY,
  USER_KEY,
  THEME_KEY,
  REFRESH_TOKEN_KEY,
  REMEMBER_TOKEN_KEY,
} from "@/constants/storage.constant";
import { localStorage } from "./local-storage.util";
import { sessionStorage } from "./session-storage.util";

/**
 * User data structure stored in storage
 */
export interface StoredUser {
  id: number;
  name: string;
  email: string;
  role: string;
  locale?: string;
  avatar?: string;
  permissions?: string[];
}

/**
 * Theme type
 */
export type Theme = "light" | "dark" | "system";

/**
 * Re-export storage utilities
 */
export { localStorage, sessionStorage };

/**
 * Auth Storage Helper
 *
 * Convenience methods for auth-related storage operations.
 * Uses localStorage for persistent auth data.
 */
export const authStorage = {
  /**
   * Get authentication token
   */
  getToken(): string | null {
    return localStorage.get<string>(TOKEN_KEY);
  },

  /**
   * Set authentication token
   */
  setToken(token: string): void {
    localStorage.set(TOKEN_KEY, token);
  },

  /**
   * Remove authentication token
   */
  removeToken(): void {
    localStorage.remove(TOKEN_KEY);
  },

  /**
   * Get refresh token
   */
  getRefreshToken(): string | null {
    return localStorage.get<string>(REFRESH_TOKEN_KEY);
  },

  /**
   * Set refresh token
   */
  setRefreshToken(token: string): void {
    localStorage.set(REFRESH_TOKEN_KEY, token);
  },

  /**
   * Remove refresh token
   */
  removeRefreshToken(): void {
    localStorage.remove(REFRESH_TOKEN_KEY);
  },

  /**
   * Get remember token
   */
  getRememberToken(): string | null {
    return localStorage.get<string>(REMEMBER_TOKEN_KEY);
  },

  /**
   * Set remember token
   */
  setRememberToken(token: string): void {
    localStorage.set(REMEMBER_TOKEN_KEY, token);
  },

  /**
   * Remove remember token
   */
  removeRememberToken(): void {
    localStorage.remove(REMEMBER_TOKEN_KEY);
  },

  /**
   * Get user data
   */
  getUser(): StoredUser | null {
    return localStorage.get<StoredUser>(USER_KEY);
  },

  /**
   * Set user data
   */
  setUser(user: StoredUser): void {
    localStorage.set(USER_KEY, user);
  },

  /**
   * Remove user data
   */
  removeUser(): void {
    localStorage.remove(USER_KEY);
  },

  /**
   * Clear all auth data
   */
  clearAuth(): void {
    this.removeToken();
    this.removeRefreshToken();
    this.removeRememberToken();
    this.removeUser();
  },

  /**
   * Check if user is authenticated (has token)
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};

/**
 * Theme Storage Helper
 *
 * Convenience methods for theme-related storage operations.
 * Uses localStorage for persistent theme preference.
 */
export const themeStorage = {
  /**
   * Get theme
   */
  getTheme(): Theme | null {
    return localStorage.get<Theme>(THEME_KEY);
  },

  /**
   * Set theme
   */
  setTheme(theme: Theme): void {
    localStorage.set(THEME_KEY, theme);
  },

  /**
   * Remove theme
   */
  removeTheme(): void {
    localStorage.remove(THEME_KEY);
  },
};
