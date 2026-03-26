'use client';

import { Header } from '@refine/layout/header';
import type { PropsWithChildren } from 'react';

import { cn } from '@utils/cn.util';
import { ThemeProvider } from '@providers/theme';
import { RefineSidebar as Sidebar } from './sidebar';
import { SidebarInset, SidebarProvider } from '@base/sidebar';

export function Layout({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <Sidebar />
        <SidebarInset>
          <Header />
          <main
            className={cn(
              '@container/main',
              'container',
              'mx-auto',
              'relative',
              'w-full',
              'flex',
              'flex-col',
              'flex-1',
              'px-2',
              'pt-4',
              'md:p-4',
              'lg:px-6',
              'lg:pt-6'
            )}
          >
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </ThemeProvider>
  );
}

Layout.displayName = 'Layout';
