'use client';

import { useState } from 'react';
import type { RefObject } from 'react';

import { useEventListener } from '@hooks/use-event-listener';

/**
 * Custom hook to track whether a DOM element is being hovered.
 * Uses `mouseenter` and `mouseleave` events internally.
 *
 * Works well with any HTML element referenced via `ref`.
 *
 * @typeParam T - HTML element type (default: `HTMLElement`)
 *
 * @param elementRef - React ref object pointing to the target element
 * @returns `true` if the element is currently hovered, `false` otherwise
 *
 * @example
 * ```tsx
 * const ref = useRef<HTMLDivElement>(null);
 * const isHovered = useHover(ref);
 *
 * return <div ref={ref}>{isHovered ? 'Hovered!' : 'Not hovered'}</div>;
 * ```
 */
export function useHover<T extends HTMLElement = HTMLElement>(elementRef: RefObject<T>): boolean {
  // State to store whether the element is currently hovered
  const [isHovered, setIsHovered] = useState<boolean>(false);

  // Handler called when the mouse enters the element
  const handleMouseEnter = () => setIsHovered(true);

  // Handler called when the mouse leaves the element
  const handleMouseLeave = () => setIsHovered(false);

  // Attach event listeners using the reusable useEventListener hook
  useEventListener('mouseenter', handleMouseEnter, elementRef);
  useEventListener('mouseleave', handleMouseLeave, elementRef);

  return isHovered;
}
