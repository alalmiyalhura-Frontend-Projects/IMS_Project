'use client';

import interfaces from 'next-themes';
import { useTheme as useNextTheme } from 'next-themes';

/**
 * Custom hook for managing application theme using next-themes.
 *
 * This hook provides a clean interface for theme management with support for:
 * - Dark, light, and system theme modes
 * - SSR/SSG compatibility (no flash of wrong theme)
 * - Automatic system preference detection
 * - localStorage persistence
 * - TypeScript support
 *
 * @returns Theme state and methods from next-themes
 *
 * @example
 * ```tsx
 * function ThemeSwitcher() {
 *   const { theme, setTheme, systemTheme } = useTheme()
 *
 *   return (
 *     <div>
 *       <p>Current theme: {theme}</p>
 *       <button onClick={() => setTheme('light')}>Light</button>
 *       <button onClick={() => setTheme('dark')}>Dark</button>
 *       <button onClick={() => setTheme('system')}>System</button>
 *     </div>
 *   )
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Get resolved theme (accounting for 'system' preference)
 * function ThemedComponent() {
 *   const { theme, resolvedTheme, systemTheme } = useTheme()
 *
 *   // resolvedTheme is either 'light' or 'dark', never 'system'
 *   const isDark = resolvedTheme === 'dark'
 *
 *   return (
 *     <div className={isDark ? 'bg-gray-900' : 'bg-white'}>
 *       Theme: {theme} (resolved: {resolvedTheme})
 *     </div>
 *   )
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Cycle through themes
 * function ThemeToggle() {
 *   const { theme, setTheme, themes } = useTheme()
 *
 *   const cycleTheme = () => {
 *     const currentIndex = themes.indexOf(theme!)
 *     const nextIndex = (currentIndex + 1) % themes.length
 *     setTheme(themes[nextIndex])
 *   }
 *
 *   return <button onClick={cycleTheme}>Toggle Theme</button>
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Prevent hydration mismatch with mounted check
 * function SafeThemeComponent() {
 *   const { theme, setTheme } = useTheme()
 *   const [mounted, setMounted] = useState(false)
 *
 *   useEffect(() => {
 *     setMounted(true)
 *   }, [])
 *
 *   if (!mounted) {
 *     return <div>Loading theme...</div>
 *   }
 *
 *   return (
 *     <div>
 *       Current: {theme}
 *       <button onClick={() => setTheme('dark')}>Dark</button>
 *     </div>
 *   )
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Check if theme is being forced (not using system)
 * function ThemeIndicator() {
 *   const { theme, forcedTheme, systemTheme } = useTheme()
 *
 *   if (forcedTheme) {
 *     return <div>Theme forced to: {forcedTheme}</div>
 *   }
 *
 *   return (
 *     <div>
 *       Theme: {theme}
 *       {theme === 'system' && ` (${systemTheme})`}
 *     </div>
 *   )
 * }
 * ```
 *
 * @remarks
 * **Return Values:**
 * - `theme` - Current theme name ('light', 'dark', 'system', etc.)
 * - `setTheme(theme)` - Function to change the theme
 * - `forcedTheme` - Forced theme value if set via ThemeProvider
 * - `resolvedTheme` - Actual theme being used ('light' or 'dark')
 * - `systemTheme` - OS-level theme preference ('light' or 'dark')
 * - `themes` - List of all available themes
 *
 * **Requirements:**
 * - Must be used within a ThemeProvider component
 * - ThemeProvider should wrap your application root
 *
 * **SSR Considerations:**
 * - Theme value may be `undefined` on first render (SSR)
 * - Use `resolvedTheme` for the actual applied theme
 * - Consider using `useMounted()` hook to avoid hydration issues
 *
 * **Performance:**
 * - Theme changes are optimized to minimize re-renders
 * - localStorage updates are debounced
 * - System preference changes are automatically detected
 *
 * @see https://github.com/pacocoursey/next-themes
 */
export function useTheme(): interfaces.UseThemeProps {
  /**
   * Get theme state and methods from next-themes.
   * This provides:
   * - Current theme with SSR support
   * - Theme setter with localStorage persistence
   * - Resolved theme (actual applied theme)
   * - System theme detection
   * - Available themes list
   */
  return useNextTheme();
}
