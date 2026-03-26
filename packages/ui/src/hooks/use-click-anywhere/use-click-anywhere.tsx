'use client';

import { useEventListener } from '@hooks/use-event-listener';

/**
 * useClickAnyWhere
 *
 * Custom hook to execute a callback whenever a click occurs anywhere in the document.
 * Useful for closing dropdowns, modals, or other components when clicking outside.
 *
 * @param handler - Callback function executed on any document click
 *
 * @example
 * ```ts
 * function MyComponent() {
 *   useClickAnyWhere(() => {
 *     console.log('Document clicked!');
 *   });
 *
 *   return <div>Click anywhere!</div>;
 * }
 * ```
 */
export function useClickAnyWhere(handler: (event: MouseEvent) => void): void {
  useEventListener('click', (event) => {
    handler(event);
  });
}
