'use client';

import { cn } from '@utils/cn.util';
import { SpinnerSize } from './spinner';
import * as ReactSpinners from 'react-spinners';

/**
 * Size mapping for react-spinners library
 */
const SIZE_MAP: Record<SpinnerSize, number> = {
  xs: 12,
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
};

export interface ReactSpinnerProps {
  /**
   * Size of the spinner
   * @default 'md'
   */
  size?: SpinnerSize;

  /**
   * Color of the spinner
   * @default 'currentColor'
   */
  color?: string;

  /**
   * Border radius
   * @default 100
   */
  radius?: number;

  /**
   * Border width
   * @default 4
   */
  width?: number;

  /**
   * Additional CSS classes
   */
  className?: string;
}

/**
 * Ring spinner - circular rotating ring
 * Best for minimal, modern loading states
 *
 * @example
 * ```tsx
 * <RingSpinner size="lg" color="#3b82f6" />
 * ```
 */
export function RingSpinner({ size = 'md', color = 'currentColor', className }: ReactSpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center', className)} role="status">
      <ReactSpinners.BeatLoader
        color={color}
        size={SIZE_MAP[size]}
        margin={2}
        speedMultiplier={0.8}
        aria-label="Loading"
      />
    </div>
  );
}

/**
 * Dots spinner - bouncing dots animation
 * Great for attention-grabbing loading states
 *
 * @example
 * ```tsx
 * <DotsSpinner size="lg" color="#8b5cf6" />
 * ```
 */
export function DotsSpinner({ size = 'md', color = 'currentColor', className }: ReactSpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center', className)} role="status">
      <ReactSpinners.BounceLoader
        color={color}
        size={SIZE_MAP[size]}
        speedMultiplier={0.8}
        aria-label="Loading"
      />
    </div>
  );
}

/**
 * Pulse spinner - pulsing circle
 * Perfect for subtle, non-intrusive loading indicators
 *
 * @example
 * ```tsx
 * <PulseSpinner size="lg" color="#ef4444" />
 * ```
 */
export function PulseSpinner({
  size = 'md',
  color = 'currentColor',
  className,
}: ReactSpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center', className)} role="status">
      <ReactSpinners.PulseLoader
        color={color}
        size={SIZE_MAP[size]}
        margin={2}
        speedMultiplier={0.8}
        aria-label="Loading"
      />
    </div>
  );
}

/**
 * Bars spinner - rotating bars
 * Great for modern, dynamic loading states
 *
 * @example
 * ```tsx
 * <BarsSpinner size="lg" color="#10b981" />
 * ```
 */
export function BarsSpinner({ size = 'md', color = 'currentColor', className }: ReactSpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center', className)} role="status">
      <ReactSpinners.BarLoader
        color={color}
        width={SIZE_MAP[size]}
        height={4}
        speedMultiplier={0.8}
        aria-label="Loading"
      />
    </div>
  );
}

/**
 * Clip spinner - rotating clip animation
 * Clean and professional loading indicator
 *
 * @example
 * ```tsx
 * <ClipSpinner size="lg" color="#06b6d4" />
 * ```
 */
export function ClipSpinner({ size = 'md', color = 'currentColor', className }: ReactSpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center', className)} role="status">
      <ReactSpinners.ClipLoader
        color={color}
        size={SIZE_MAP[size]}
        speedMultiplier={0.8}
        aria-label="Loading"
      />
    </div>
  );
}

/**
 * Hash spinner - rotating hash animation
 * Energetic and distinctive loading state
 *
 * @example
 * ```tsx
 * <HashSpinner size="lg" color="#f59e0b" />
 * ```
 */
export function HashSpinner({ size = 'md', color = 'currentColor', className }: ReactSpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center', className)} role="status">
      <ReactSpinners.HashLoader
        color={color}
        size={SIZE_MAP[size]}
        speedMultiplier={0.8}
        aria-label="Loading"
      />
    </div>
  );
}
