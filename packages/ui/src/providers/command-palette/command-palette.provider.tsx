'use client';

import { useState, useEffect, useContext, useCallback, createContext, type ReactNode } from 'react';

/**
 * Command Palette Context Type
 * Provides state and methods for managing the command palette
 */
export interface ICommandPaletteContext {
  /**
   * Whether the command palette is currently open
   */
  isOpen: boolean;

  /**
   * Function to open the command palette
   */
  openCommandPalette: () => void;

  /**
   * Function to close the command palette
   */
  closeCommandPalette: () => void;

  /**
   * Function to toggle the command palette open/closed
   */
  toggleCommandPalette: () => void;
}

/**
 * React Context for Command Palette
 * Used to manage global state and make command palette accessible from anywhere in the app
 *
 * @see useCommandPaletteContext for accessing this context
 */
const CommandPaletteContext = createContext<ICommandPaletteContext | undefined>(undefined);

/**
 * Interface for CommandPaletteProvider props
 */
export interface CommandPaletteProviderProps {
  /**
   * React children that will have access to command palette context
   */
  children: ReactNode;

  /**
   * Optional keyboard shortcut character to open palette (default: 'k')
   */
  shortcutKey?: string;

  /**
   * Whether to enable Cmd+K (Mac) or Ctrl+K (Windows/Linux) keyboard shortcut (default: true)
   */
  enableKeyboardShortcut?: boolean;
}

/**
 * Component: CommandPaletteProvider
 *
 * Provides global state management for the command palette.
 * Handles:
 * - Open/closed state
 * - Keyboard shortcut (Cmd+K / Ctrl+K)
 * - Context for child components
 *
 * Should be placed at the root of your app, typically wrapping your entire application.
 *
 * @param props Configuration options for the provider
 * @returns Provider component wrapper
 *
 * @example
 * ```tsx
 * // In your app root (e.g., App.tsx or layout.tsx)
 * function MyApp() {
 *   return (
 *     <CommandPaletteProvider>
 *       <MainLayout />
 *     </CommandPaletteProvider>
 *   );
 * }
 * ```
 */
export function CommandPaletteProvider({
  children,
  shortcutKey = 'k',
  enableKeyboardShortcut = true,
}: CommandPaletteProviderProps) {
  // ========================================
  // State Management
  // ========================================

  // Whether the command palette dialog is currently open
  const [isOpen, setIsOpen] = useState(false);

  // ========================================
  // Methods to control open/closed state
  // ========================================

  /**
   * Opens the command palette
   * Memoized to prevent unnecessary re-renders
   */
  const openCommandPalette = useCallback(() => {
    setIsOpen(true);
  }, []);

  /**
   * Closes the command palette
   * Memoized to prevent unnecessary re-renders
   */
  const closeCommandPalette = useCallback(() => {
    setIsOpen(false);
  }, []);

  /**
   * Toggles the command palette between open and closed
   * Memoized to prevent unnecessary re-renders
   */
  const toggleCommandPalette = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  // ========================================
  // Keyboard Shortcut Handler
  // ========================================

  // Register global keyboard listener for Cmd+K / Ctrl+K
  useEffect(() => {
    // Early exit if keyboard shortcut is disabled
    if (!enableKeyboardShortcut) {
      return;
    }

    /**
     * Event handler for keyboard down events
     * Listens for Cmd+K (Mac) or Ctrl+K (Windows/Linux) combination
     *
     * @param event Keyboard event
     */
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check if the pressed key matches our shortcut key
      // Use case-insensitive comparison to handle both 'K' and 'k'
      const isShortcutKey = event.key.toLowerCase() === shortcutKey.toLowerCase();

      // Check if Cmd (Mac) or Ctrl (Windows/Linux) is held
      const isCmdOrCtrl = event.metaKey || event.ctrlKey;

      // If both conditions are met, toggle the command palette
      if (isShortcutKey && isCmdOrCtrl) {
        // Prevent the browser's default behavior for this shortcut
        event.preventDefault();

        // Toggle the command palette open/closed
        setIsOpen((prev) => !prev);
      }
    };

    // Register the keyboard listener on the document
    // Using the document ensures we capture the shortcut globally
    document.addEventListener('keydown', handleKeyDown);

    // Cleanup: remove listener when component unmounts
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcutKey, enableKeyboardShortcut]);

  // ========================================
  // Context Value
  // ========================================

  // Create the context value object with all state and methods
  const value: ICommandPaletteContext = {
    isOpen,
    openCommandPalette,
    closeCommandPalette,
    toggleCommandPalette,
  };

  return <CommandPaletteContext.Provider value={value}>{children}</CommandPaletteContext.Provider>;
}

/**
 * Hook: useCommandPaletteContext
 *
 * Access the command palette context from any component within CommandPaletteProvider.
 * Provides state and control methods for managing the command palette.
 *
 * @returns Command palette context with state and control methods
 * @throws Will throw an error if used outside of CommandPaletteProvider
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { isOpen, toggleCommandPalette } = useCommandPaletteContext();
 *
 *   return (
 *     <button onClick={toggleCommandPalette}>
 *       {isOpen ? 'Close' : 'Open'} Command Palette
 *     </button>
 *   );
 * }
 * ```
 */
export function useCommandPaletteContext(): ICommandPaletteContext {
  // Get the context value
  const context = useContext(CommandPaletteContext);

  // Throw error if used outside of provider
  if (context === undefined) {
    throw new Error('useCommandPaletteContext must be used within CommandPaletteProvider');
  }

  return context;
}
