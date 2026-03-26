'use client';

import { sonner } from '@utils/sonner.util';
import { type ToastOptions } from '@/types/toast-options.type';

/**
 * Custom hook that provides a convenient interface for displaying toast notifications.
 *
 * This hook wraps the centralized Sonner utility (sonner.util.ts),
 * providing a consistent API for showing success, error, info, warning,
 * loading, and promise-based toasts throughout your application.
 *
 * All toasts created through this hook automatically benefit from:
 * - Global emoji support and Unicode normalization
 * - Centralized Sonner configuration (duration, position, colors, etc.)
 * - Consistent customizations across the entire app
 * - Support for rich colors and enhanced styling
 *
 * @returns An object containing methods for displaying different types of toasts
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const toast = useToast()
 *
 *   const handleSave = async () => {
 *     try {
 *       await saveData()
 *       toast.success("✅ Data saved successfully!")
 *     } catch (error: Error | any) {
 *       toast.error("❌ Failed to save data", {
 *         description: error.message
 *       })
 *     }
 *   }
 *
 *   return <button onClick={handleSave}>Save</button>
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Emoji support in success and error messages
 * const handleDelete = async () => {
 *   toast.promise(
 *     deleteItem(),
 *     {
 *       loading: "🔄 Deleting item...",
 *       success: "🗑️ Item deleted successfully!",
 *       error: "⚠️ Failed to delete item"
 *     }
 *   )
 * }
 * ```
 *
 * @remarks
 * - Requires the Toaster component to be mounted in your app root
 * - The toast will respect the theme (light/dark) from next-themes
 * - Emojis are automatically preserved and rendered correctly via Unicode normalization
 * - Global configuration can be customized via setSonnerConfig() from @utils/sonner.util
 *
 * @see {@link sonner} - Centralized Sonner utility with all customizations
 * @see {@link setSonnerConfig} - Configure global toast behavior
 */
export function useToast() {
  /**
   * Display a success toast notification.
   *
   * Uses centralized Sonner utility for consistent emoji support and configuration.
   *
   * @param message - The main message to display (supports emojis)
   * @param options - Additional toast options (optional)
   * @returns Toast ID that can be used to dismiss the toast programmatically
   *
   * @example
   * ```tsx
   * toast.success("✅ Changes saved!");
   * toast.success("✅ Saved", { description: "All changes applied" });
   * ```
   */
  const success = (message: string, options?: ToastOptions) => {
    return sonner.success(message, options);
  };

  /**
   * Display an error toast notification.
   *
   * Uses centralized Sonner utility for consistent emoji support and configuration.
   *
   * @param message - The error message to display (supports emojis)
   * @param options - Additional toast options (optional)
   * @returns Toast ID that can be used to dismiss the toast programmatically
   *
   * @example
   * ```tsx
   * toast.error("❌ Failed to save");
   * toast.error("❌ Error", { description: "Please try again later" });
   * ```
   */
  const error = (message: string, options?: ToastOptions) => {
    return sonner.error(message, options);
  };

  /**
   * Display an info toast notification.
   *
   * Uses centralized Sonner utility for consistent emoji support and configuration.
   *
   * @param message - The info message to display (supports emojis)
   * @param options - Additional toast options (optional)
   * @returns Toast ID that can be used to dismiss the toast programmatically
   */
  const info = (message: string, options?: ToastOptions) => {
    return sonner.info(message, options);
  };

  /**
   * Display a warning toast notification.
   *
   * Uses centralized Sonner utility for consistent emoji support and configuration.
   *
   * @param message - The warning message to display (supports emojis)
   * @param options - Additional toast options (optional)
   * @returns Toast ID that can be used to dismiss the toast programmatically
   */
  const warning = (message: string, options?: ToastOptions) => {
    return sonner.warning(message, options);
  };

  /**
   * Display a loading toast notification.
   *
   * Useful for indicating ongoing operations.
   * Uses centralized Sonner utility for consistent emoji support and configuration.
   *
   * @param message - The loading message to display (supports emojis)
   * @param options - Additional toast options (optional)
   * @returns Toast ID that can be used to dismiss or update the toast
   *
   * @example
   * ```tsx
   * const toastId = toast.loading("⏳ Uploading...");
   * // Later...
   * toast.dismiss(toastId);
   * toast.success("✅ Upload complete");
   * ```
   */
  const loading = (message: string, options?: ToastOptions) => {
    return sonner.loading(message, options);
  };

  /**
   * Display a promise-based toast that automatically updates based on promise state.
   *
   * Shows a loading state while the promise is pending, then automatically
   * transitions to success or error state when the promise resolves or rejects.
   * Uses centralized Sonner utility for consistent emoji support and configuration.
   *
   * @param promiseOrFunction - The promise to track or function that returns a promise
   * @param messages - Messages for each state (loading, success, error) with emoji support
   * @returns The original promise (allows chaining)
   *
   * @example
   * ```tsx
   * toast.promise(
   *   fetchData(),
   *   {
   *     loading: "⏳ Loading data...",
   *     success: "✅ Data loaded successfully!",
   *     error: "❌ Failed to load data"
   *   }
   * );
   * ```
   */
  const promise = <T>(
    promiseOrFunction: Promise<T> | (() => Promise<T>),
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: unknown) => string);
    }
  ) => {
    return sonner.promise(promiseOrFunction, messages);
  };

  /**
   * Display a custom toast notification.
   *
   * Use this for basic messages without a specific type.
   * Uses centralized Sonner utility for consistent emoji support and configuration.
   *
   * @param message - The message to display (supports emojis)
   * @param options - Additional toast options (optional)
   * @returns Toast ID that can be used to dismiss the toast programmatically
   */
  const custom = (message: string, options?: ToastOptions) => {
    return sonner.custom(message, options);
  };

  /**
   * Dismiss a specific toast by its ID, or dismiss all toasts.
   *
   * Uses centralized Sonner utility for consistent behavior.
   *
   * @param toastId - Optional ID of the specific toast to dismiss
   *                  If not provided, dismisses all toasts
   *
   * @example
   * ```tsx
   * // Dismiss specific toast
   * const toastId = toast.success("✅ Saved");
   * toast.dismiss(toastId);
   *
   * // Dismiss all toasts
   * toast.dismiss();
   * ```
   */
  const dismiss = (toastId?: string | number) => {
    sonner.dismiss(toastId);
  };

  // ========================================
  // Return all toast methods
  // ========================================

  return {
    // Basic toast types
    success,
    error,
    info,
    warning,
    loading,

    // Advanced toasts
    promise,
    custom,

    // Control
    dismiss,
  };
}
