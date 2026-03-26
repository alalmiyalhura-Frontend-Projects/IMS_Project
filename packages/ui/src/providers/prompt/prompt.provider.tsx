'use client';

import React, { useState } from 'react';

import {
  AlertDialog,
  AlertDialogTitle,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogDescription,
} from '@base';

/**
 * Global state for managing the prompt dialog
 * Stores the current prompt configuration and handlers
 */
export interface PromptState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const initialPromptState: PromptState = {
  isOpen: false,
  title: 'Confirm Navigation',
  message: '',
  confirmText: 'Leave',
  cancelText: 'Stay',
  onConfirm: () => {},
  onCancel: () => {},
};

export const PromptContext = React.createContext<{
  state: PromptState;
  setState: (state: PromptState) => void;
} | null>(null);

/**
 * Provider component that must wrap your app to use usePrompt hook
 * This renders the AlertDialog globally for navigation confirmation
 *
 * Features:
 * - Manages global prompt dialog state
 * - Renders AlertDialog for user confirmations
 * - Supports custom titles and button text
 * - Handles both confirm and cancel callbacks
 *
 * @example
 * ```tsx
 * function App() {
 *   return (
 *     <PromptProvider>
 *       <YourApp />
 *     </PromptProvider>
 *   );
 * }
 * ```
 *
 * @remarks
 * Must be used with the usePrompt hook from @hooks/use-prompt
 * Typically placed at the app root level, above route providers
 */
export function PromptProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PromptState>(initialPromptState);

  const handleConfirm = () => {
    state.onConfirm();
    setState({ ...state, isOpen: false });
  };

  const handleCancel = () => {
    state.onCancel();
    setState({ ...state, isOpen: false });
  };

  return (
    <PromptContext.Provider value={{ state, setState }}>
      {children}
      <AlertDialog
        open={state.isOpen}
        onOpenChange={(open) => setState({ ...state, isOpen: open })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{state.title}</AlertDialogTitle>
            <AlertDialogDescription>{state.message}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialogCancel onClick={handleCancel}>{state.cancelText}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>{state.confirmText}</AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </PromptContext.Provider>
  );
}
