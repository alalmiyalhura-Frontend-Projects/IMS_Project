/**
 * Provider for theme management using next-themes.
 * Provides theme switching with dark, light, and system modes.
 * Handles theme persistence and SSR compatibility.
 *
 * @see {@link ThemeProvider}
 * @see {@link useTheme}
 */
export * from './theme';

/**
 * Provider for toast notification system.
 * Provides global notification state and toast display functions.
 * Handles notification queuing, positioning, and animations.
 *
 * @see {@link NotificationProvider}
 * @see {@link useToast}
 */
export * from './notification';

/**
 * Provider for global progress bar using @bprogress/react.
 * Provides progress bar state and control functions for page transitions.
 * Handles automatic progress tracking for navigation and anchor links.
 *
 * @see {@link ProgressProvider}
 * @see {@link useProgress}
 * @see {@link useAnchorProgress}
 */
export * from './progress';

/**
 * Provider for command palette state management.
 * Provides global open/closed state and Cmd+K keyboard shortcut listener.
 * Must wrap your application to provide context for CommandPalette component.
 *
 * @see {@link CommandPaletteProvider}
 * @see {@link useCommandPaletteContext}
 */
export * from './command-palette';

/**
 * Provider for managing navigation confirmation dialogs with AlertDialog component.
 * Shows confirmation when user tries to navigate away from a page with unsaved changes.
 * Must wrap your application to provide context for usePrompt hook.
 *
 * @see {@link PromptProvider}
 * @see {@link usePrompt}
 */
export * from './prompt';

/**
 * Provider for managing sidebar layout and state.
 * Handles sidebar expand/collapse state, mobile responsiveness, and local storage persistence.
 * Must wrap sidebar layout to provide context for sidebar components.
 *
 * @see {@link SidebarProvider}
 * @see {@link useSidebar}
 */
export * from './sidebar';

/**
 * Provider for tooltip state and context using Radix UI Tooltip.
 * Provides shared context for all Tooltip components within the tree.
 * Handles default delay, positioning, and accessibility attributes.
 * Must wrap the part of your application where tooltips are used.
 *
 * @see {@link TooltipProvider}
 * @see {@link TooltipPrimitive}
 */
export * from './tooltip';
