'use client';

import React from 'react';
import { Logger } from '@vivtel/logger';

import { useToast } from '@hooks/use-toast';
import { PromptContext } from '@providers/prompt';
import { useConfirmExit } from '@hooks/use-confirm-exist';

/**
 * Configuration options for usePrompt hook
 */
export interface UsePromptOptions {
  /**
   * Display mode for the prompt
   * - 'dialog': Shows an AlertDialog for blocking navigation confirmation
   * - 'toast': Shows a non-blocking toast notification with warning
   * @default 'dialog'
   */
  mode?: 'dialog' | 'toast';

  /**
   * Title for dialog mode (shown by AlertDialog)
   * @default 'Confirm Navigation'
   */
  title?: string;

  /**
   * Confirm button text for dialog mode
   * @default 'Leave'
   */
  confirmText?: string;

  /**
   * Cancel button text for dialog mode
   * @default 'Stay'
   */
  cancelText?: string;

  /**
   * Whether to show a toast notification when in toast mode
   * Toast is automatically dismissed when prompt condition is cleared
   * @default true (when mode is 'toast')
   */
  showToastNotification?: boolean;
}

/**
 * Hook for displaying unsaved changes confirmation dialogs.
 *
 * Displays a confirmation dialog (AlertDialog component) when the user tries to:
 * 1. Navigate to a different page (via link or programmatic navigation)
 * 2. Close the browser tab/window
 * 3. Go back/forward in browser history
 *
 * This hook is typically used to warn users about unsaved changes before allowing
 * them to leave a form or page.
 *
 * Features:
 * - Catches both route navigation and browser back/forward
 * - Shows beautiful AlertDialog on route navigation (replaces window.confirm)
 * - Shows beforeunload dialog on page close/tab close (browser native)
 * - Calls optional callback when user confirms navigation
 * - Can be easily enabled/disabled with `when` parameter
 * - Full React component rendering with custom styling
 * - Supports both dialog and toast modes
 *
 * @param message - The message shown in the confirmation dialog
 * @param when - Whether to show the prompt (default: true)
 * @param onConfirm - Optional callback invoked when user confirms they want to leave
 * @param options - Optional configuration for dialog/toast mode and text customization
 *
 * @example
 * ```tsx
 * // Show prompt only when form has unsaved changes
 * usePrompt(
 *   "You have unsaved changes. Are you sure you want to leave?",
 *   hasUnsavedChanges, // will only prompt when true
 *   () => {
 *     logger.log('User confirmed leaving');
 *   }
 * );
 * ```
 *
 * @example
 * ```tsx
 * // Custom dialog with custom text
 * usePrompt(
 *   "You have unsaved changes",
 *   hasChanges,
 *   undefined,
 *   {
 *     title: "Unsaved Changes",
 *     confirmText: "Discard",
 *     cancelText: "Keep Editing"
 *   }
 * );
 * ```
 *
 * @example
 * ```tsx
 * // Use toast mode for non-blocking notification
 * usePrompt(
 *   "You have unsaved changes",
 *   hasChanges,
 *   undefined,
 *   { mode: 'toast' }
 * );
 * ```
 *
 * @remarks
 * - Requires PromptProvider when using dialog mode
 * - beforeunload events use native browser dialog (cannot be customized)
 * - Toast mode is non-blocking and shows a warning notification
 */
export function usePrompt(
  message: string,
  when = true,
  onConfirm?: () => void,
  options?: UsePromptOptions
) {
  /**
   * Logger instance
   */
  const logger = Logger.make('@vivtel/ui');

  const toast = useToast();
  const context = React.useContext(PromptContext);
  const toastIdRef = React.useRef<string | number | undefined>(undefined);

  if (!context && options?.mode !== 'toast') {
    logger.warn(
      'usePrompt must be used within a PromptProvider when mode is "dialog". ' +
        'Wrap your app with <PromptProvider> to use usePrompt in dialog mode.'
    );
    return;
  }

  // Get config with defaults
  const mode = options?.mode ?? 'dialog';
  const title = options?.title ?? 'Confirm Navigation';
  const confirmText = options?.confirmText ?? 'Leave';
  const cancelText = options?.cancelText ?? 'Stay';
  const showToastNotification = options?.showToastNotification !== false;

  // ========================================
  // Handle beforeunload (page close/tab close)
  // ========================================

  /**
   * Callback for beforeunload event
   * Shows browser's built-in "Leave site?" dialog when user tries to:
   * - Close the browser tab
   * - Close the browser window
   * - Reload the page
   * - Type a new URL in the address bar
   *
   * Note: The beforeunload event cannot be customized with React components,
   * so we use the browser's native dialog for this case.
   */
  const warnWhenListener = React.useCallback(
    (e: { preventDefault: () => void; returnValue: string }) => {
      e.preventDefault();
      e.returnValue = message;
      return e.returnValue;
    },
    [message]
  );

  // Register beforeunload listener when hook is active
  React.useEffect(() => {
    if (when) {
      window.addEventListener('beforeunload', warnWhenListener);
    }

    return () => {
      window.removeEventListener('beforeunload', warnWhenListener);
    };
  }, [warnWhenListener, when]);

  // ========================================
  // Handle toast mode (non-blocking notification)
  // ========================================

  React.useEffect(() => {
    if (mode !== 'toast' || !showToastNotification) return;

    if (when) {
      // Show toast only once
      if (!toastIdRef.current) {
        toastIdRef.current = toast.warning('⚠️ Unsaved changes', {
          description: message,
        });
      }
    } else if (toastIdRef.current) {
      // Dismiss toast when condition clears
      toast.dismiss(toastIdRef.current as any);
      toastIdRef.current = undefined;
    }

    return () => {
      if (toastIdRef.current) {
        toast.dismiss(toastIdRef.current as any);
        toastIdRef.current = undefined;
      }
    };
  }, [when, message, mode, showToastNotification, toast]);

  // ========================================
  // Handle dialog mode (blocking confirmation)
  // ========================================

  /**
   * Callback for React Router navigation confirmation in dialog mode
   */
  const confirmExit = React.useCallback(() => {
    if (mode === 'toast') {
      // In toast mode, don't block navigation - just show warning
      if (onConfirm) onConfirm();
      if (toastIdRef.current) {
        toast.dismiss(toastIdRef.current as any);
        toastIdRef.current = undefined;
      }
      return true; // Allow navigation
    }

    // Dialog mode - block navigation and show confirmation
    if (!context) return false;

    context.setState({
      isOpen: true,
      title,
      message,
      confirmText,
      cancelText,
      onConfirm: () => {
        if (onConfirm) onConfirm();
      },
      onCancel: () => {
        // Navigation blocked - dialog will close
      },
    });

    return false; // Block navigation until user confirms
  }, [context, mode, title, message, confirmText, cancelText, onConfirm, toast]);

  // Use the internal hook to intercept React Router navigation
  useConfirmExit(confirmExit, when);
}
