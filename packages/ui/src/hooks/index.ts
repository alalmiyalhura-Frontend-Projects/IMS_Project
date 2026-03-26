/**
 * Hook for detecting clicks outside of a specified element.
 * Useful for closing dropdowns, modals, and popovers.
 *
 * @see {@link useClickOutside}
 */
export * from "./use-click-outside";

/**
 * Hook for copying text to the clipboard with feedback.
 * Includes fallback support for older browsers.
 *
 * @see {@link useCopyToClipboard}
 */
export * from "./use-copy-to-clipboard";

/**
 * Hook for debouncing values to reduce unnecessary updates.
 * Perfect for search inputs and performance optimization.
 *
 * @see {@link useDebounce}
 */
export * from "./use-debounce";

/**
 * Hook for trapping focus within an element for accessibility.
 * Essential for modal dialogs and dropdown menus.
 *
 * @see {@link useFocusTrap}
 */
export * from "./use-focus-trap";

/**
 * Hook for detecting hover state on DOM elements.
 * Useful for interactive UI components and tooltips.
 *
 * @see {@link useHover}
 */
export * from "./use-hover";

/**
 * Hook for observing element visibility using Intersection Observer API.
 * Perfect for lazy loading, infinite scroll, and scroll animations.
 *
 * @see {@link useIntersectionObserver}
 */
export * from "./use-intersection-observer";

/**
 * Hook for detecting keyboard key presses with modifier support.
 * Ideal for implementing keyboard shortcuts and hotkeys.
 *
 * @see {@link useKeyPress}
 */
export * from "./use-key-press";

/**
 * Hook for responsive design using CSS media queries.
 * Returns boolean indicating if the query matches.
 *
 * @see {@link useMediaQuery}
 */
export * from "./use-media-query";

/**
 * Hook for detecting if a component has mounted.
 * Essential for preventing hydration mismatches in SSR.
 *
 * @see {@link useMounted}
 */
export * from "./use-mounted";

/**
 * Hook for observing DOM mutations using MutationObserver API.
 * Detects changes in attributes, children, or text content.
 *
 * @see {@link useMutationObserver}
 */
export * from "./use-mutation-observer";

/**
 * Hook for accessing the previous value of state or props.
 * Useful for comparing current and previous values.
 *
 * @see {@link usePrevious}
 */
export * from "./use-previous";

/**
 * Hook for locking/unlocking body scroll.
 * Essential for modals and drawers to prevent background scrolling.
 *
 * @see {@link useScrollLock}
 */
export * from "./use-scroll-lock";

/**
 * Hook for displaying toast notifications.
 * Provides a simple interface for success, error, info, and loading toasts.
 *
 * @see {@link useToast}
 */
export * from "./use-toast";

/**
 * Hook for managing boolean state with toggle functionality.
 * Provides convenient methods for toggling, setting true, or setting false.
 *
 * @see {@link useToggle}
 */
export * from "./use-toggle";

/**
 * Hook for managing modal open/close state.
 * Provides open, close, and toggle functions with callbacks.
 *
 * @see {@link useModal}
 */
export * from "./use-modal";

/**
 * Hook for tracking browser window dimensions.
 * Automatically updates on window resize events.
 *
 * @see {@link useWindowSize}
 */
export * from "./use-window-size";

/**
 * Hook for detecting if the user is on a macOS/Mac device.
 * Useful for showing platform-specific keyboard shortcuts and UI.
 *
 * @see {@link useIsMac}
 */
export * from "./use-is-mac";

/**
 * Hook for detecting if the viewport is mobile-sized.
 * Simple boolean alternative to useMediaQuery for mobile detection.
 *
 * @see {@link useIsMobile}
 */
export * from "./use-mobile";

/**
 * Hook for managing application theme with next-themes.
 * Supports dark, light, and system modes with SSR compatibility.
 *
 * @see {@link useTheme}
 */
export * from "./use-theme";

/**
 * Hook for generating CRUD actions from Refine resources.
 * Auto-generates List, Create, Show, Edit, Delete actions with permission checking.
 * Integrates with Refine's navigation and delete operations.
 *
 * @see {@link useCommandPalette}
 */
export * from "./use-command-palette";

/**
 * Hook for Intercepts React Router navigator methods (push, go)
 * to prompt the user before allowing navigation away from the current page.
 *
 * @see {@link useConfirmExit}
 */
export * from "./use-confirm-exist";

/**
 * Hook for displaying unsaved changes confirmation dialogs.
 * Works with React Router to prompt users before navigation.
 * Also handles beforeunload events for tab/window close.
 *
 * @see {@link usePrompt}
 */
export * from "./use-prompt";

/**
 * Hook for accessing the global progress bar context.
 * Provides control functions to start, stop, and manage progress state.
 *
 * @see {@link useProgress}
 */
export * from "./use-progress";

/**
 * usePersistFn instead of useCallback to reduce cognitive load
 *
 * @see {@link usePersistFn}
 */
export * from "./use-persist-fn";

/**
 * Hook for attaching event listeners to the document.
 * Automatically cleans up on component unmount and supports dynamic handler updates.
 *
 * @see {@link useClickAnyWhere} for a specific click-anywhere implementation
 */
export * from "./use-event-listener";