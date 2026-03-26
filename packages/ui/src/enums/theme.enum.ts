/**
 * Theme enum for application theme modes.
 *
 * Defines the available theme options for the application,
 * compatible with next-themes and CSS class-based theming.
 *
 * @enum {string}
 */
export enum Theme {
  /**
   * Light color scheme
   */
  Light = 'light',

  /**
   * Dark color scheme
   */
  Dark = 'dark',

  /**
   * Automatically match system preference
   */
  System = 'system',
}

/**
 * Type guard to check if a value is a valid Theme
 *
 * @param value - The value to check
 * @returns True if the value is a valid Theme enum value
 *
 * @example
 * ```ts
 * const theme = 'dark';
 * if (isTheme(theme)) {
 *   // TypeScript knows theme is Theme.Light | Theme.Dark | Theme.System
 * }
 * ```
 */
export function isTheme(value: unknown): value is Theme {
  return value === Theme.Light || value === Theme.Dark || value === Theme.System;
}
