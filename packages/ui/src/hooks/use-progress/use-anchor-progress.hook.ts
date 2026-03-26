'use client';

import {
  UseAnchorProgressOptions,
  useAnchorProgress as reactUseAnchorProgress,
} from '@bprogress/react';

/**
 * Hook for showing progress bar on anchor link clicks.
 *
 * Automatically displays a progress bar when users click on anchor links (<a> tags)
 * within a specified container. Useful for indicating page transitions or navigation
 * in SPAs and multi-page applications.
 *
 * @param options - Configuration options for anchor progress behavior
 * @param deps - Optional dependency array to re-initialize the hook
 *
 * @example
 * ```tsx
 * function App() {
 *   // Show progress bar on all anchor clicks
 *   useAnchorProgress({
 *     selector: 'a[href^="/"]', // Only internal links
 *     includeHash: false, // Exclude hash links
 *   });
 *
 *   return <div>Your app content</div>;
 * }
 * ```
 *
 * @example
 * ```tsx
 * // With custom container
 * function Navigation() {
 *   const navRef = useRef<HTMLElement>(null);
 *
 *   useAnchorProgress({
 *     container: navRef,
 *     selector: 'a',
 *   }, [navRef.current]);
 *
 *   return (
 *     <nav ref={navRef}>
 *       <a href="/home">Home</a>
 *       <a href="/about">About</a>
 *     </nav>
 *   );
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Exclude specific links
 * useAnchorProgress({
 *   selector: 'a:not(.no-progress)',
 *   includeDownload: false, // Don't show progress on downloads
 * });
 * ```
 *
 * @remarks
 * - Must be used within a ProgressProvider
 * - Wraps @bprogress/react's useAnchorProgress hook
 * - Progress bar automatically completes on page load
 * - Works with client-side routing libraries
 *
 * @see {@link https://github.com/bprogress/bprogress}
 */
export function useAnchorProgress(options: UseAnchorProgressOptions, deps?: unknown[]): void {
  return reactUseAnchorProgress(options, deps);
}
