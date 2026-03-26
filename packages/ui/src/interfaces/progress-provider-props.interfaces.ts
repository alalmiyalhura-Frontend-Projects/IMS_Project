import { ReactNode } from 'react';

/**
 * Interface for ProgressProvider component props
 */
export interface IProgressProviderProps {
  /**
   * React children to wrap with progress bar provider
   */
  children: ReactNode;

  /**
   * Height of the progress bar (CSS value, default: '4px')
   */
  height?: string;

  /**
   * Color of the progress bar (hex color, default: '#3b82f6')
   */
  color?: string;

  /**
   * Whether to show spinner at the end of progress bar (default: false)
   */
  showSpinner?: boolean;

  /**
   * Track shallow routing (default: true for Next.js)
   */
  shallowRouting?: boolean;
}
