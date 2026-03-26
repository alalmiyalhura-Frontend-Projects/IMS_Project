'use client';

import React from 'react';

import { cn } from '@utils/cn.util';
import { useIsMobile } from '@/hooks/use-mobile';
import { TooltipProvider } from '@providers/tooltip';

/**
 * Sidebar width constants
 */
const SIDEBAR_WIDTH = '18rem';
const SIDEBAR_WIDTH_ICON = '3rem';
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';
const SIDEBAR_COOKIE_NAME = 'sidebar_state';
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

/**
 * Context type for sidebar state management
 *
 * Provides:
 * - Open/close state
 * - Mobile sidebar state
 * - Toggle function
 * - Access to whether the device is mobile
 */
export type SidebarContextProps = {
  /**
   * Expanded or collapsed state string for styling
   */
  state: 'expanded' | 'collapsed';

  /**
   * Current sidebar open state
   */
  open: boolean;

  /**
   * Function to set sidebar open state
   */
  setOpen: (open: boolean) => void;

  /**
   * Mobile-specific open state
   */
  openMobile: boolean;

  /**
   * Function to set mobile sidebar open state
   */
  setOpenMobile: (open: boolean) => void;

  /**
   * True if current device is mobile
   */
  isMobile: boolean;

  /**
   * Toggle function (mobile or desktop)
   */
  toggleSidebar: () => void;
};

/**
 * React context for sidebar, initialized as null
 */
export const SidebarContext = React.createContext<SidebarContextProps | null>(null);

/**
 * SidebarProvider
 *
 * Provider component for managing sidebar layout and state.
 *
 * Features:
 * - Maintains open/collapsed state for desktop and mobile
 * - Supports controlled/uncontrolled usage
 * - Persists desktop sidebar state in a cookie
 * - Keyboard shortcut: Cmd/Ctrl+B toggles sidebar
 * - Provides CSS custom properties for sidebar width
 * - Supplies context to descendant components
 *
 * @param props - Standard div props plus sidebar-specific configuration
 * @param props.defaultOpen - Initial open state for uncontrolled usage (default: true)
 * @param props.open - Controlled open state (optional)
 * @param props.onOpenChange - Callback triggered on state change
 * @param props.className - Optional CSS classes for wrapper div
 * @param props.style - Optional inline styles for wrapper div
 * @param props.children - Sidebar and layout child components
 *
 * @example
 * ```tsx
 * <SidebarProvider>
 *   <Layout>
 *     <Sidebar />
 *     <MainContent />
 *   </Layout>
 * </SidebarProvider>
 * ```
 */
export function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  // Detect if device is mobile
  const isMobile = useIsMobile();

  // State for mobile sidebar only
  const [openMobile, setOpenMobile] = React.useState(false);

  // Internal open state for uncontrolled mode
  const [_open, _setOpen] = React.useState(defaultOpen);

  // Decide the actual open state (controlled or internal)
  const open = openProp ?? _open;

  /**
   * Set open state for sidebar.
   * Handles both controlled and uncontrolled modes.
   * Updates cookie to persist sidebar state for desktop.
   */
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === 'function' ? value(open) : value;

      // If controlled, call parent's callback
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        // Uncontrolled mode: update internal state
        _setOpen(openState);
      }

      // Persist desktop sidebar state in cookie
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
    },
    [setOpenProp, open]
  );

  /**
   * Toggle sidebar open state.
   * Mobile: toggles mobile state
   * Desktop: toggles desktop state
   */
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open);
  }, [isMobile, setOpen, setOpenMobile]);

  /**
   * Keyboard shortcut: Cmd/Ctrl + B
   * Toggles sidebar when pressed.
   */
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  // State string for styling, e.g., data-state="expanded"
  const state = open ? 'expanded' : 'collapsed';

  // Context object for consumers
  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={0}>
        <div
          data-slot="sidebar-wrapper"
          style={
            {
              '--sidebar-width': SIDEBAR_WIDTH,
              '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            'group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full',
            className
          )}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
}
