'use client';

import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, Monitor, Moon, Sun } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@base/dropdown-menu';
import { cn } from '@utils/cn.util';
import { Button } from '@base/button';
import { useTheme } from '@hooks/use-theme';

/**
 * Theme option type for ThemeSelect dropdown
 */
type ThemeOption = {
  /**
   * Value used internally for theme switching
   */
  value: 'light' | 'dark' | 'system';

  /**
   * Display label shown in dropdown
   */
  label: string;

  /**
   * Icon displayed alongside label
   */
  icon: React.ReactNode;
};

/**
 * Predefined theme options
 */
const themeOptions: ThemeOption[] = [
  { value: 'dark', label: 'Dark', icon: <Moon className="h-4 w-4" /> },
  { value: 'light', label: 'Light', icon: <Sun className="h-4 w-4" /> },
  { value: 'system', label: 'System', icon: <Monitor className="h-4 w-4" /> },
];

/**
 * ThemeSelect component
 *
 * Dropdown button that allows users to select a theme:
 * - Light
 * - Dark
 * - System (follows OS preference)
 *
 * Handles hydration safely by only rendering after mount.
 *
 * @example
 * ```tsx
 * <ThemeSelect />
 * ```
 */
export function ThemeSelect() {
  // Hook from next-themes
  const { theme, setTheme } = useTheme();

  // Prevent hydration mismatch
  const [mounted, setMounted] = useState(false);

  // Mark component as mounted to avoid SSR mismatch issues
  useEffect(() => {
    setMounted(true);
  }, []);

  // Find the currently selected theme option
  const currentTheme = themeOptions.find((option) => option.value === theme);

  // Render a loading button before mount to prevent SSR mismatch
  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="lg"
        disabled
        className={cn('w-full justify-between px-3 text-left text-sm font-normal text-foreground')}
      >
        <div className="flex items-center gap-2">
          <Monitor className="h-4 w-4" />
          <span>Loading...</span>
        </div>
        <ChevronDown className="h-4 w-4 opacity-50" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      {/* Trigger button */}
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="lg"
          className={cn(
            'w-full justify-between px-3 text-left text-sm font-normal text-foreground',
            'hover:bg-accent hover:text-accent-foreground',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
          )}
        >
          <div className="flex items-center gap-2">
            {currentTheme?.icon}
            <span>{currentTheme?.label}</span>
          </div>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>

      {/* Dropdown content */}
      <DropdownMenuContent align="end" className="min-w-40 space-y-1">
        {themeOptions.map((option) => {
          const isSelected = theme === option.value;

          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => setTheme(option.value)}
              className={cn('flex items-center gap-2 cursor-pointer relative pr-8', {
                'bg-accent text-accent-foreground': isSelected,
              })}
            >
              {option.icon}
              <span>{option.label}</span>
              {isSelected && <Check className="h-4 w-4 absolute right-2 text-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

ThemeSelect.displayName = 'ThemeSelect';
