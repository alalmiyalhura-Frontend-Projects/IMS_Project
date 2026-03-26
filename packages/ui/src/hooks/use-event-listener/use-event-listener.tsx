'use client';

import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';

import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';

/**
 * A flexible and type-safe hook for adding event listeners to:
 * - Window
 * - Document
 * - DOM elements
 * - MediaQueryList
 *
 * The listener is automatically cleaned up on unmount and
 * always calls the latest version of the handler without
 * needing to reattach the event.
 *
 * @param eventName The name of the event to listen for.
 * @param handler Callback function called when the event fires.
 * @param element Optional ref of the target element. Defaults to `window`.
 * @param options Event listener options or boolean.
 *
 * @example
 * ```ts
 * // Listen to window resize
 * useEventListener('resize', (e) => console.log(e));
 *
 * // Listen to click on a specific element
 * const ref = useRef<HTMLDivElement>(null);
 * useEventListener('click', (e) => console.log(e), ref);
 *
 * // Listen to MediaQueryList changes
 * const mediaQuery = window.matchMedia('(min-width: 768px)');
 * useEventListener('change', (e) => console.log(e.matches), { current: mediaQuery });
 * ```
 */
function useEventListener<
  K extends keyof WindowEventMap | keyof HTMLElementEventMap | keyof MediaQueryListEventMap,
  T extends Element | Window | MediaQueryList = Window,
>(
  eventName: K,
  handler: (event: any) => void,
  element?: RefObject<T>,
  options?: boolean | AddEventListenerOptions
) {
  // Ref to always hold the latest handler without re-attaching the listener
  const savedHandler = useRef(handler);

  // Update ref whenever handler changes
  useIsomorphicLayoutEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    // Determine the target element; default to window
    const target: T | Window = element?.current ?? window;

    // If the target cannot listen to events, exit early
    if (!target || !target.addEventListener) return;

    // Listener that calls the current handler
    const listener = (event: Event) => savedHandler.current(event);

    target.addEventListener(eventName, listener, options);

    // Cleanup function
    return () => target.removeEventListener(eventName, listener, options);
  }, [eventName, element, options]);
}

export { useEventListener };
