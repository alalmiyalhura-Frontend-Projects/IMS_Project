"use client";

import type { NotificationProvider as RefineNotificationProvider } from "@refinedev/core";

import { sonner } from "@utils/sonner.util";
import { UndoableNotification } from "@components/refine/notification/undoable-notification";

/**
 * Creates a Refine notification provider that uses the centralized Sonner utility.
 *
 * This provider integrates with Refine's notification system and provides:
 * - Success and error toast notifications
 * - Undoable operations with timeout
 * - Emoji support in messages and descriptions (via centralized sonner utility)
 * - Full compatibility with Refine's NotificationProvider interface
 *
 * Features:
 * - ✅ Emoji rendering with Unicode normalization
 * - ✅ Success/error notifications with descriptions
 * - ✅ Undoable progress notifications with cancel buttons
 * - ✅ Customizable timeout for undoable operations
 * - ✅ Rich color support for visual distinction
 * - ✅ Global configuration via setSonnerConfig()
 *
 * @returns A NotificationProvider compatible with Refine
 *
 * @example
 * ```tsx
 * // Use in Refine App configuration
 * <Refine
 *   notificationProvider={NotificationProvider()}
 *   // ... other Refine props
 * />
 * ```
 *
 * @remarks
 * This provider uses the centralized Sonner utility for all toast operations.
 * All customizations (emoji support, colors, duration, etc.) are applied via
 * the centralized configuration, ensuring consistency across the entire app.
 */
export function NotificationProvider(): RefineNotificationProvider {
  return {
    /**
     * Open/display a notification
     *
     * @param config Notification configuration from Refine
     * @param config.key Unique identifier for the notification
     * @param config.type Type of notification: 'success', 'error', or 'progress'
     * @param config.message Main message text (supports emojis)
     * @param config.description Optional description text (supports emojis)
     * @param config.undoableTimeout Timeout in seconds for undoable operations
     * @param config.cancelMutation Function to call if user clicks cancel
     */
    open: ({
      key,
      type,
      message,
      description,
      undoableTimeout,
      cancelMutation,
    }) => {
      // ========================================
      // Handle different notification types
      // ========================================

      switch (type) {
        // ========================================
        // Success Notification
        // ========================================
        case "success": {
          // Use centralized Sonner utility for success toast with emoji support
          sonner.success(message || "Success", {
            id: key,
            description,
          });
          return;
        }

        // ========================================
        // Error Notification
        // ========================================
        case "error": {
          // Use centralized Sonner utility for error toast with emoji support
          sonner.error(message || "Error", {
            id: key,
            description,
          });
          return;
        }

        // ========================================
        // Progress Notification (Undoable Operations)
        // ========================================
        case "progress": {
          // Progress notifications are for undoable operations
          const toastId = key || Date.now();

          // Use centralized Sonner utility to render custom component
          sonner.render(
            <UndoableNotification
              message={message}
              description={description}
              undoableTimeout={undoableTimeout}
              cancelMutation={cancelMutation}
              onClose={() => sonner.dismiss(toastId)}
            />,
            {
              id: toastId,
              duration: (undoableTimeout || 5) * 1000,
            },
          );
          return;
        }

        // ========================================
        // Unknown notification type
        // ========================================
        default: {
          return;
        }
      }
    },

    /**
     * Close/dismiss a notification by its ID
     *
     * @param id The ID of the notification to dismiss
     */
    close: (id) => {
      sonner.dismiss(id);
    },
  };
}

export const notificationProvider: RefineNotificationProvider =
  NotificationProvider();
