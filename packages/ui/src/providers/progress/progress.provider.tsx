'use client';

import { ProgressProvider as BProgressProvider } from '@bprogress/react';

import { IProgressProviderProps } from '@/interfaces/progress-provider-props.interfaces';

/**
 * Component: ProgressProvider
 *
 * Wraps your Next.js app with BProgress for automatic route transition progress bar.
 *
 * Features:
 * - ✅ Automatic progress tracking on Next.js route changes
 * - ✅ Works with both app and pages directory
 * - ✅ Customizable height, color, and appearance
 * - ✅ Optional spinner indicator
 * - ✅ Lightweight and performant
 * - ✅ No external dependencies on page components
 *
 * @param props Configuration options for the progress bar
 * @returns Progress provider wrapper component
 *
 * @example
 * ```tsx
 * // app/layout.tsx
 * import { ProgressProvider } from '@providers/progress';
 *
 * export default function RootLayout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         <ProgressProvider
 *           height="4px"
 *           color="#3b82f6"
 *           showSpinner={false}
 *         >
 *           {children}
 *         </ProgressProvider>
 *       </body>
 *     </html>
 *   );
 * }
 * ```
 *
 * @remarks
 * - This component uses @bprogress/next which is optimized for Next.js 13+
 * - Place this in your root layout for automatic progress tracking
 * - The progress bar appears automatically during route transitions
 * - No manual trigger required - BProgress handles it automatically
 *
 * @see https://bprogress.vercel.app/docs/next/quick-start - Official documentation
 */
export function ProgressProvider({
  children,
  height = '4px',
  color = '#3b82f6',
  showSpinner = false,
  shallowRouting = true,
}: IProgressProviderProps) {
  return (
    <BProgressProvider
      height={height}
      color={color}
      options={{
        showSpinner,
      }}
      shallowRouting={shallowRouting}
    >
      {children}
    </BProgressProvider>
  );
}
