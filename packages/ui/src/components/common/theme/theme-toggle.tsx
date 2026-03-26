'use client';

import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

import { cn } from '@utils/cn.util';
import { Button } from '@base/button';
import { useTheme } from '@hooks/use-theme';

/**
 * Props for ThemeToggle component
 */
type ThemeToggleProps = {
  /**
   * Optional custom CSS classes for the button
   */
  className?: string;
};

/**
 * ThemeToggle Component
 *
 * A circular icon button that cycles through three themes:
 * 1. Light
 * 2. Dark
 * 3. System (follows OS preference)
 *
 * Features:
 * - Handles hydration mismatch issues with SSR by rendering only after mount
 * - Animates icons (Sun, Moon, Monitor) based on current theme
 * - Accessible via screen readers using `sr-only` text
 *
 * @example
 * ```tsx
 * <ThemeToggle className="ml-auto" />
 * ```
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  // Get current theme and setter from `useTheme` hook (next-themes)
  const { theme, setTheme } = useTheme();

  // State to track if component has mounted (SSR safe)
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch by only rendering interactive button after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Render placeholder button during server-side render / before mount
  if (!mounted) {
    return (
      <Button
        variant="outline"
        size="icon"
        disabled
        className={cn(
          'rounded-full',
          'border-sidebar-border',
          'bg-transparent',
          className,
          'h-10',
          'w-10'
        )}
      >
        {/* Default icon shown while loading */}
        <Sun className="h-[1.2rem] w-[1.2rem]" />
        <span className="sr-only">Loading theme...</span>
      </Button>
    );
  }

  /**
   * Cycle theme in sequence:
   * Light → Dark → System → Light
   */
  const cycleTheme = () => {
    switch (theme) {
      case 'light':
        setTheme('dark');
        break;
      case 'dark':
        setTheme('system');
        break;
      case 'system':
        setTheme('light');
        break;
      default:
        setTheme('light');
    }
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={cycleTheme}
      className={cn(
        'rounded-full',
        'border-sidebar-border',
        'bg-transparent',
        'cursor-pointer',
        className,
        'h-10',
        'w-10'
      )}
    >
      {/* Sun icon - visible in light theme */}
      <Sun
        className={cn(
          'h-[1.2rem]',
          'w-[1.2rem]',
          'rotate-0',
          'scale-100',
          'transition-all',
          'duration-200',
          {
            '-rotate-90 scale-0': theme === 'dark' || theme === 'system',
          }
        )}
      />

      {/* Moon icon - visible in dark theme */}
      <Moon
        className={cn(
          'absolute',
          'h-[1.2rem]',
          'w-[1.2rem]',
          'rotate-90',
          'scale-0',
          'transition-all',
          'duration-200',
          {
            'rotate-0 scale-100': theme === 'dark',
            'rotate-90 scale-0': theme === 'light' || theme === 'system',
          }
        )}
      />

      {/* Monitor icon - visible in system theme */}
      <Monitor
        className={cn(
          'absolute',
          'h-[1.2rem]',
          'w-[1.2rem]',
          'rotate-0',
          'scale-0',
          'transition-all',
          'duration-200',
          {
            'scale-100': theme === 'system',
            'scale-0': theme === 'light' || theme === 'dark',
          }
        )}
      />

      {/* Screen-reader only label */}
      <span className="sr-only">Toggle theme (Light → Dark → System)</span>
    </Button>
  );
}

ThemeToggle.displayName = 'ThemeToggle';
