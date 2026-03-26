'use client';

import { useEffect, useRef } from 'react';

/**
 * Custom hook for using setInterval in a React component with automatic cleanup.
 * Ensures that the latest version of the callback is always called without
 * needing to reset the interval.
 *
 * @param callback - Function to be called on each interval tick
 * @param delay - Delay in milliseconds between calls. Set to `null` to pause/disable the interval
 *
 * @example
 * ```tsx
 * const [count, setCount] = useState(0);
 * useInterval(() => setCount(c => c + 1), 1000);
 *
 * return <div>{count}</div>;
 * ```
 */
export const useInterval = (callback: () => void, delay: number | null): void => {
  // Ref to store the latest callback. Prevents stale closure issues.
  const savedCallback = useRef<(() => void) | undefined>(undefined);

  // Update the ref to always point to the latest callback function
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval
  useEffect(() => {
    if (delay === null) return; // If delay is null, do not set the interval

    const id = setInterval(() => {
      // Invoke the latest callback stored in ref
      savedCallback.current?.();
    }, delay);

    // Clean up interval on unmount or if delay changes
    return () => clearInterval(id);
  }, [delay]);
};
