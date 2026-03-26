'use client';

import React from 'react';
import { UNSAFE_NavigationContext as NavigationContext } from 'react-router';

/**
 * Internal Hook: useConfirmExit
 *
 * Intercepts React Router navigator methods (push, go) to prompt the user
 * before allowing navigation away from the current page.
 *
 * This is a workaround for `useBlocker` and `usePrompt` which are no longer
 * exported from react-router for non-DataRouter implementations.
 *
 * Based on the workaround from:
 * https://gist.github.com/MarksCode/64e438c82b0b2a1161e01c88ca0d0355
 *
 * @param confirmExit Callback that returns true if navigation should proceed
 * @param when Whether this hook should be active (default: true)
 *
 * @internal This is an internal hook, use usePrompt instead
 */
export function useConfirmExit(confirmExit: () => boolean, when = true) {
  // Get the navigator from React Router context
  // The navigator contains the push and go methods we need to intercept
  const { navigator } = React.useContext(NavigationContext);

  React.useEffect(() => {
    // Exit early if the hook is disabled
    if (!when) {
      return;
    }

    // Save the original navigator methods so we can restore them later
    const go = navigator.go;
    const push = navigator.push;

    // ========================================
    // Override navigator.push
    // ========================================
    // This intercepts programmatic navigation like go("/path")
    navigator.push = (...args: Parameters<typeof push>) => {
      // Call our confirmation callback
      // It should return true to allow navigation or false to block it
      const result = confirmExit();

      // Only proceed with navigation if confirmation was successful
      if (result !== false) {
        push(...args);
      }
    };

    // ========================================
    // Override navigator.go
    // ========================================
    // This intercepts browser back/forward navigation
    navigator.go = (...args: Parameters<typeof go>) => {
      // Call our confirmation callback
      const result = confirmExit();

      // Only proceed if confirmation was successful
      if (result !== false) {
        go(...args);
      }
    };

    // ========================================
    // Cleanup: Restore original methods
    // ========================================
    // When the effect cleanup runs, restore the original navigator methods
    // to prevent memory leaks and duplicate handlers
    return () => {
      navigator.push = push;
      navigator.go = go;
    };
  }, [navigator, confirmExit, when]);
}
