'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ThemeProviderProps as NextThemeProviderProps } from 'next-themes';

import { Theme } from '@enums/theme.enum';

/**
 * Theme provider using next-themes
 * Provides theme switching with system preference support
 *
 * @see https://github.com/pacocoursey/next-themes
 *
 * @example
 * ```tsx
 * <ThemeProvider
 *   attribute="class"
 *   defaultTheme={Theme.System}
 *   enableSystem
 *   storageKey="refine-ui-theme"
 * >
 *   <App />
 * </ThemeProvider>
 * ```
 */
export function ThemeProvider({
  children,
  defaultTheme = Theme.System,
  storageKey = 'refine-ui-theme',
  attribute = 'class',
  enableSystem = true,
  disableTransitionOnChange = false,
  ...props
}: NextThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute={attribute}
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      storageKey={storageKey}
      disableTransitionOnChange={disableTransitionOnChange}
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}

ThemeProvider.displayName = 'ThemeProvider';
