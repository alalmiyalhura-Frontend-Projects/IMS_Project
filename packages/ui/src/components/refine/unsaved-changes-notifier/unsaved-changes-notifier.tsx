'use client';

import React from 'react';
import { useLocation } from 'react-router';
import { useTranslate, useWarnAboutChange } from '@refinedev/core';

import { useToast } from '@hooks/use-toast';
import { usePrompt } from '@hooks/use-prompt';

/**
 * Interface for UnsavedChangesNotifier component props
 */
export interface IUnsavedChangesNotifierProps {
  /**
   * Translation key for the warning message
   * Used to get translated text from i18n system
   * @default 'warnWhenUnsavedChanges'
   */
  translationKey?: string;

  /**
   * Fallback message shown when translation key is not found
   * This message is displayed in the confirmation dialog or toast notification
   * @default 'Are you sure you want to leave? You have unsaved changes.'
   */
  message?: string;

  /**
   * Show a warning toast while unsaved changes are present.
   * The toast is dismissed automatically when changes are saved or navigation proceeds.
   * @default true
   */
  showToast?: boolean;

  /**
   * Title for dialog mode (shown by usePrompt's AlertDialog)
   * @default 'Unsaved Changes'
   */
  dialogTitle?: string;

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
}

/**
 * Component: UnsavedChangesNotifier
 *
 * A zero-render component that displays a confirmation dialog when users
 * try to leave a page with unsaved changes.
 *
 * This component works with Refine's form system, which automatically tracks
 * unsaved changes via `useWarnAboutChange()` hook. When the form detects
 * changes, this component will show a confirmation dialog if the user tries
 * to navigate away.
 *
 * Behavior:
 * - Monitors page transitions (route changes, browser back/forward)
 * - Shows confirmation dialog when unsaved changes exist and user tries to leave
 * - Clears unsaved flag when page changes to prevent orphaned dialogs
 * - Handles both in-app navigation and browser close events
 * - Uses Refine's i18n system for translated messages
 *
 * Features:
 * - ✅ Catches route navigation via React Router
 * - ✅ Catches browser back/forward/close actions
 * - ✅ Catches browser tab close/window close
 * - ✅ Clears state on successful navigation
 * - ✅ Supports i18n translation keys
 * - ✅ Zero DOM rendering (returns null)
 * - ✅ Works with Refine's form hooks
 *
 * @param props Configuration options for the notifier
 * @returns null (this component doesn't render DOM elements)
 *
 * @example
 * <UnsavedChangesNotifier />
 *
 * @remarks
 * This component must be used within a Refine app that has:
 * - `useWarnAboutChange()` hook available (from @refinedev/core)
 * - `useTranslate()` hook available (from @refinedev/core)
 * - React Router integration via `useLocation()` hook
 *
 * The component automatically resets the unsaved flag when the route changes,
 * preventing dialogs from showing on subsequent navigation attempts.
 */
export function UnsavedChangesNotifier({
  translationKey = 'warnWhenUnsavedChanges',
  message = 'Are you sure you want to leave? You have unsaved changes.',
  showToast = true,
  dialogTitle = 'Unsaved Changes',
  confirmText = 'Leave',
  cancelText = 'Stay',
}: IUnsavedChangesNotifierProps) {
  // ========================================
  // Hooks
  // ========================================

  // Get the i18n translation function
  // This allows us to support multiple languages
  const translate = useTranslate();

  // Toast notifications for lighter UX hints
  const toast = useToast();

  // Track current toast id to dismiss it later
  const toastIdRef = React.useRef<string | number | undefined>(undefined);

  // Get current location (pathname)
  // Used to detect when user navigates to a different route
  const { pathname } = useLocation();

  // Get unsaved changes state from Refine
  // This is set by form hooks (useForm) when form data changes
  // warnWhen: boolean indicating if we should show the warning
  // setWarnWhen: function to clear the warning flag
  const { warnWhen, setWarnWhen } = useWarnAboutChange();

  // ========================================
  // Clear warning when route changes
  // ========================================

  // Effect that runs when pathname changes
  // This prevents the warning from appearing on subsequent navigations
  React.useEffect(() => {
    // Return a cleanup function that resets the warning flag
    // This ensures the flag is cleared when user successfully navigates
    return () => setWarnWhen?.(false);
  }, [pathname, setWarnWhen]);

  // ========================================
  // Get translated message
  // ========================================

  // Memoize the translated message to avoid unnecessary i18n calls
  // The translate function is called with:
  // 1. Translation key to look up
  // 2. Fallback message if translation is not found
  const warnMessage = React.useMemo(() => {
    return translate(translationKey, message);
  }, [translationKey, message, translate]);

  // ========================================
  // Setup browser prompts with toast notification
  // ========================================

  // Show/dismiss a non-blocking warning toast while there are unsaved changes
  React.useEffect(() => {
    if (!showToast) return;

    if (warnWhen) {
      // Only create one toast instance
      if (!toastIdRef.current) {
        toastIdRef.current = toast.warning('⚠️ Unsaved changes', {
          description: warnMessage,
        });
      }
    } else if (toastIdRef.current) {
      toast.dismiss(toastIdRef.current as any);
      toastIdRef.current = undefined;
    }

    return () => {
      if (toastIdRef.current) {
        toast.dismiss(toastIdRef.current as any);
        toastIdRef.current = undefined;
      }
    };
  }, [warnWhen, warnMessage, showToast, toast]);

  // Use the prompt hook to block navigation and show dialog confirmation.
  // When user confirms they want to leave, clear the warn flag and dismiss toast.
  usePrompt(
    warnMessage,
    warnWhen,
    () => {
      setWarnWhen?.(false);
      if (toastIdRef.current) {
        toast.dismiss(toastIdRef.current as any);
        toastIdRef.current = undefined;
      }
    },
    {
      title: dialogTitle,
      confirmText,
      cancelText,
    }
  );

  // ========================================
  // Render
  // ========================================

  // This component doesn't render any DOM elements
  // It only manages side effects (dialogs and event listeners)
  return null;
}
