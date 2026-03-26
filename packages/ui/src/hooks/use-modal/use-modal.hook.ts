/**
 * @file use-modal.hook.ts
 * @description Generic React hook for managing modal state and behavior
 */

import { useState, useCallback } from 'react';

/**
 * Options to configure the modal behavior
 */
export interface IUseModalOptions {
  /**
   * Initial open state
   * @default false
   */
  defaultOpen?: boolean;

  /**
   * Modal size
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';

  /**
   * Backdrop behavior
   * - `true`: closes modal on backdrop click
   * - `false`: no backdrop
   * - `'static'`: backdrop present but modal cannot be closed by clicking
   * @default true
   */
  backdrop?: boolean | 'static';

  /**
   * Center the modal vertically
   * @default false
   */
  centered?: boolean;

  /**
   * Callback invoked when modal opens
   */
  onOpen?: () => void;

  /**
   * Callback invoked when modal closes
   */
  onClose?: () => void;
}

/**
 * Return type of `useModal` hook
 */
export interface IUseModalResult {
  /**
   * Whether the modal is currently open
   */
  isOpen: boolean;

  /**
   * Modal size
   */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';

  /**
   * Backdrop behavior
   */
  backdrop?: boolean | 'static';

  /**
   * Whether the modal is vertically centered
   */
  centered?: boolean;

  /**
   * Function to open the modal
   */
  open: () => void;

  /**
   * Function to close the modal
   */
  close: () => void;

  /**
   * Function to toggle modal state
   */
  toggle: () => void;
}

/**
 * Custom hook for managing modal open/close state
 *
 * Provides:
 * - `isOpen` boolean state
 * - Functions to open, close, or toggle modal
 * - Supports modal options such as size, backdrop behavior, and centering
 * - Optional callbacks when modal opens or closes
 *
 * @param options - Modal configuration options
 * @returns Modal state and control functions
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const modal = useModal();
 *
 *   return (
 *     <>
 *       <Button onClick={modal.open}>Open Modal</Button>
 *       <Modal isOpen={modal.isOpen} onClose={modal.close}>
 *         <h2>Modal Content</h2>
 *       </Modal>
 *     </>
 *   );
 * }
 * ```
 *
 * @example
 * With open/close callbacks:
 * ```tsx
 * function MyComponent() {
 *   const modal = useModal({
 *     onOpen: () => console.log('Modal opened'),
 *     onClose: () => console.log('Modal closed'),
 *   });
 *
 *   return (
 *     <>
 *       <Button onClick={modal.open}>Open</Button>
 *       <Modal isOpen={modal.isOpen} onClose={modal.close}>
 *         Content
 *       </Modal>
 *     </>
 *   );
 * }
 * ```
 */
export function useModal(options: IUseModalOptions = {}): IUseModalResult {
  const {
    defaultOpen = false,
    size = 'md',
    backdrop = true,
    centered = false,
    onOpen,
    onClose,
  } = options;

  /**
   * Modal open/close state
   */
  const [isOpen, setIsOpen] = useState(defaultOpen);

  /**
   * Open the modal and call `onOpen` callback
   */
  const open = useCallback(() => {
    setIsOpen(true);
    onOpen?.();
  }, [onOpen]);

  /**
   * Close the modal and call `onClose` callback
   */
  const close = useCallback(() => {
    setIsOpen(false);
    onClose?.();
  }, [onClose]);

  /**
   * Toggle modal state and invoke corresponding callback
   */
  const toggle = useCallback(() => {
    setIsOpen((prev) => {
      if (prev) {
        onClose?.();
      } else {
        onOpen?.();
      }
      return !prev;
    });
  }, [onOpen, onClose]);

  return {
    isOpen,
    size,
    backdrop,
    centered,
    open,
    close,
    toggle,
  };
}
