import { cn } from '@/utils';
import { Loader2Icon } from 'lucide-react';

/**
 * Size preset styles for spinner components
 */
export const SPINNER_SIZES = {
  xs: 'size-3',
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
  xl: 'size-12',
} as const;

export type SpinnerSize = keyof typeof SPINNER_SIZES;

export interface SpinnerProps extends React.SVGProps<SVGSVGElement> {
  /**
   * Size of the spinner
   * @default 'sm'
   */
  size?: SpinnerSize;

  /**
   * Color of the spinner
   * @default 'currentColor'
   */
  color?: string;
}

/**
 * Basic spinner component using Loader2 icon from lucide-react.
 * Best for simple loading states and when the default icon style is desired.
 *
 * @example
 * ```tsx
 * <Spinner size="md" className="text-blue-500" />
 * ```
 */
function Spinner({ size = 'sm', className, color, ...props }: SpinnerProps) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn('animate-spin', SPINNER_SIZES[size], className)}
      style={{ color }}
      {...props}
    />
  );
}

export { Spinner };
