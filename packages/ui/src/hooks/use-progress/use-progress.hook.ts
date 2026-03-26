'use client';

import { ProgressContextValue, useProgress as reactUseProgress } from '@bprogress/react';

/**
 * Hook for accessing the global progress bar context.
 *
 * Provides access to the progress bar state and control functions from the
 * ProgressProvider. This hook allows components to programmatically control
 * the global progress bar without prop drilling.
 *
 * @returns Progress context value containing state and control functions
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const progress = useProgress();
 *
 *   const handleStart = () => {
 *     progress.start();
 *   };
 *
 *   const handleComplete = () => {
 *     progress.done();
 *   };
 *
 *   return (
 *     <div>
 *       <button onClick={handleStart}>Start Loading</button>
 *       <button onClick={handleComplete}>Complete</button>
 *     </div>
 *   );
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Simulate async operation with progress
 * function DataFetcher() {
 *   const progress = useProgress();
 *
 *   const fetchData = async () => {
 *     progress.start();
 *     try {
 *       await fetch('/api/data');
 *       progress.done();
 *     } catch (error: Error | any) {
 *       progress.done();
 *     }
 *   };
 *
 *   return <button onClick={fetchData}>Fetch Data</button>;
 * }
 * ```
 *
 * @remarks
 * - Must be used within a ProgressProvider
 * - Wraps @bprogress/react's useProgress hook
 * - See @bprogress/react documentation for full API
 *
 * @see {@link https://github.com/bprogress/bprogress}
 */
export function useProgress(): ProgressContextValue {
  return reactUseProgress();
}
