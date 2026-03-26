/**
 * App Provider Component
 *
 * Consolidates all application providers into a single component.
 * This includes Refine providers, theme providers, and other context providers.
 *
 * Benefits:
 * - Cleaner App.tsx with reduced boilerplate
 * - Centralized provider configuration
 * - Easier to add/remove providers
 * - Better separation of concerns
 *
 * @module providers/AppProvider
 */

import { ReactNode } from "react";
import {
  DocumentTitleHandler,
  UnsavedChangesNotifier,
} from "@refinedev/react-router";
import { BrowserRouter } from "react-router";
import { RefineKbar } from "@refinedev/kbar";
import { DevtoolsPanel } from "@refinedev/devtools";
import { Routes } from "react-router";
import routerProvider from "@refinedev/react-router";
import { RefineKbarProvider } from "@refinedev/kbar";
import { DevtoolsProvider } from "@refinedev/devtools";
import { Refine } from "@refinedev/core";

// Providers
import { refineI18nProvider } from "@vivtel/i18n";
import { authProvider } from "./auth-provider";
import { dataProvider } from "./data-provider";
import { realtimeProvider } from "./realtime-provider";
import { auditLogProvider } from "./audit-log-provider";
import { accessControlProvider } from "./access-control-provider";

// UI Providers
import { Toaster } from "@vivtel/ui/base";
import { notificationProvider } from "@vivtel/ui/providers";

// Hooks
import { useApiResources } from "@repo/sdui";

// Components
import { ErrorScreen, LoadingScreen } from "@vivtel/ui/components/refine";

// Providers
import { ThemeProvider } from "@vivtel/ui/providers";

/**
 * App Provider Props
 */
interface AppProviderProps {
  /** Child routes to render inside the Routes component */
  children: ReactNode;
}

/**
 * App Provider Component
 *
 * Wraps the application with all necessary providers in the correct order:
 * 1. BrowserRouter - Routing context
 * 2. ThemeProvider - Theme and styling
 * 3. RefineKbarProvider - Command palette
 * 4. DevtoolsProvider - Development tools
 * 5. Refine - Core Refine functionality with all providers
 *
 * Resources are fetched dynamically from the API based on user permissions.
 * The i18n instance is initialized on import and integrated with Refine via i18nProvider.
 *
 * Custom routes should be passed as children and will be rendered inside the Routes component.
 *
 * @param props - Component props
 * @returns Wrapped application with all providers
 *
 * @example
 * ```tsx
 * function App() {
 *   return (
 *     <AppProvider>
 *       <Route path="/login" element={<LoginPage />} />
 *       <Route element={<Authenticated><Layout><Outlet /></Layout></Authenticated>}>
 *         {/* Protected routes *\/}
 *       </Route>
 *     </AppProvider>
 *   );
 * }
 * ```
 */
export function AppProvider({ children }: AppProviderProps) {
  // Fetch resources from API
  const { resources, isLoading, error } = useApiResources();

  // Show loading state while fetching resources
  if (isLoading) {
    return <LoadingScreen message="Loading resources..." />;
  }

  // Show error state if resources failed to load
  if (error) {
    return (
      <ErrorScreen
        title="Failed to Load Resources"
        message={error.message}
        onRetry={() => window.location.reload()}
        retryText="Reload Page"
      />
    );
  }
  return (
    <BrowserRouter>
      <ThemeProvider>
        <RefineKbarProvider>
          <DevtoolsProvider>
            <Refine
              // Data Provider - Handles all API communication
              dataProvider={dataProvider}
              // Live Provider - Real-time updates via WebSocket
              liveProvider={realtimeProvider()}
              // Auth Provider - Authentication and authorization
              authProvider={authProvider}
              // Access Control Provider - Permission-based access control
              accessControlProvider={accessControlProvider}
              // Audit Log Provider - Tracks user actions
              auditLogProvider={auditLogProvider}
              // i18n Provider - Internationalization support
              i18nProvider={refineI18nProvider}
              // Router Provider - React Router integration
              routerProvider={routerProvider}
              // Notification Provider - Toast notifications
              notificationProvider={notificationProvider}
              // Refine Options
              options={{
                // Live Mode - Automatically subscribe to real-time updates
                liveMode: "auto",

                // Sync with Location - Update URL based on resource state
                syncWithLocation: true,

                // Warn When Unsaved Changes - Prevent accidental navigation
                warnWhenUnsavedChanges: true,

                // Project ID - For Refine DevTools
                projectId: "Oj76Ev-MfuUte-BlOy5X",

                // Application Title
                title: {
                  text: "Inspection Management System",
                  icon: "🛡️",
                },
              }}
              // Resources - Dynamically fetched from API based on user permissions
              resources={resources}
            >
              {/* Custom routes passed from App.tsx */}
              <Routes>{children}</Routes>

              {/* Toast Notifications */}
              <Toaster />

              {/* Refine Components - Must be inside Refine provider */}
              <RefineKbar />
              <UnsavedChangesNotifier />
              <DocumentTitleHandler />
              <DevtoolsPanel />
            </Refine>
          </DevtoolsProvider>
        </RefineKbarProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
