/**
 * Utils Module
 * 
 * Central export for all utility functions and helpers.
 * 
 * @module utils
 */

// Browser Utilities
export * from './browser.util';

// Class Name Utilities
export * from './cn.util';

// Color Utilities
export * from './color.util';

// Date Utilities
export * from './date.util';

// Device Utilities
export * from './device.util';

// Format Utilities
export * from './format.util';

// Function Utilities
export * from './function.util';

// ID Utilities
export * from './id.util';

// Icon Utilities
export * from './icon.util';

// Storage Utilities (main export)
export * from './storage';

// LocalStorage Utilities (if needed directly)
export { localStorage } from './local-storage.util';

// SessionStorage Utilities (if needed directly)
export { sessionStorage } from './session-storage.util';

// Permission Utilities (deprecated - use user.util instead)
export * from './permissions.util';

// String Utilities
export * from './string.util';

// User Utilities
export * from './user.util';

// Validation Utilities
export * from './validation.util';
