'use client';

import React from 'react';

import { SidebarContext } from '@/providers/sidebar';

/**
 * Hook to access sidebar context
 *
 * @throws Error if used outside of SidebarProvider
 * @returns Sidebar context with state and control methods
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { open, toggleSidebar } = useSidebar();
 *   return <button onClick={toggleSidebar}>Toggle</button>;
 * }
 * ```
 */
export function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
}
