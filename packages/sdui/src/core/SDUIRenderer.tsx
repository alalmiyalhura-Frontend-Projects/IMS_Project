/**
 * SDUI Renderer Component
 *
 * Main component that renders UI based on server-driven schemas.
 * Routes to appropriate scene renderer based on schema type.
 *
 * This is the entry point for all server-driven UI rendering.
 * It fetches the schema, handles loading/error states, and delegates
 * rendering to the appropriate scene component.
 *
 * Features:
 * - Automatic schema fetching
 * - Scene routing (list, create, edit, show, analytics)
 * - Loading and error states
 * - Cache management
 * - Type-safe rendering
 *
 * @module sdui/core/SDUIRenderer
 */

import { useSchema } from "./useSchema";
import { Scene } from "../enums";
import { ListScene } from "../scenes/ListScene";
import { FormScene, FormSceneLoading } from "../scenes/FormScene";
import { ShowScene, ShowSceneLoading } from "../scenes/ShowScene";
import { AnalyticsScene } from "../scenes/AnalyticsScene";
import { Skeleton } from "@vivtel/ui/base";
import { Alert, AlertDescription, AlertTitle } from "@vivtel/ui/base";
import { AlertCircle } from "lucide-react";
import { Button } from "@vivtel/ui/base";
import type { FrontendUISchema } from "../types/frontend-schema.types";

/**
 * SDUI Renderer props
 */
export interface SDUIRendererProps {
  /** Resource name (e.g., 'users', 'visits') */
  resource: string;
  /** Scene type (e.g., 'list', 'create', 'edit') */
  scene: Scene;
  /** Resource ID for edit/show scenes (optional) */
  id?: string | number;
  /** Additional CSS classes */
  className?: string;
}

/**
 * SDUI Renderer Component
 *
 * Fetches UI schema and renders the appropriate scene.
 * Handles all loading, error, and success states automatically.
 *
 * @param props - Component props
 * @returns Rendered scene component
 *
 * @example
 * ```tsx
 * // List view
 * <SDUIRenderer resource="users" scene="list" />
 * ```
 *
 * @example
 * ```tsx
 * // Create form
 * <SDUIRenderer resource="users" scene="create" />
 * ```
 *
 * @example
 * ```tsx
 * // Edit form
 * <SDUIRenderer resource="users" scene="edit" id={userId} />
 * ```
 *
 * @example
 * ```tsx
 * // Analytics dashboard
 * <SDUIRenderer resource="dashboard" scene="overview" />
 * ```
 */
export function SDUIRenderer({
  resource,
  scene,
  id,
  className,
}: SDUIRendererProps) {
  // Fetch schema using the useSchema hook
  const { schema, isLoading, error, refetch } = useSchema(resource, scene, {
    enabled: true,
    refetchOnMount: true,
  });
  console.log("🚀 ~ SDUIRenderer ~ schema:", schema);

  /**
   * Render loading state
   *
   * Shows appropriate skeleton based on scene type
   */
  if (isLoading) {
    if (scene === Scene.LIST) {
      return (
        <div className={className}>
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      );
    }

    if (scene === Scene.CREATE || scene === Scene.EDIT) {
      return (
        <div className={className}>
          <FormSceneLoading />
        </div>
      );
    }

    if (scene === Scene.SHOW) {
      return (
        <div className={className}>
          <ShowSceneLoading />
        </div>
      );
    }

    if (scene === Scene.ANALYTICS || scene === Scene.OVERVIEW) {
      return (
        <div className={className}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      );
    }

    return (
      <div className={className}>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  /**
   * Render error state
   *
   * Shows error message with retry button
   */
  if (error) {
    return (
      <div className={className}>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to Load Schema</AlertTitle>
          <AlertDescription className="mt-2">
            <p className="mb-4">{error.message}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try Again
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  /**
   * Render empty state
   *
   * Schema not found or not loaded
   */
  if (!schema) {
    return (
      <div className={className}>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Schema Not Found</AlertTitle>
          <AlertDescription>
            No UI schema found for {resource}/{scene}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  /**
   * Render appropriate scene based on schema type
   */
  try {
    switch (schema.scene) {
      case Scene.LIST:
        return <ListScene schema={schema} className={className} />;

      case Scene.CREATE:
        return <FormScene schema={schema} className={className} />;

      case Scene.EDIT:
        return <FormScene schema={schema} id={id} className={className} />;

      case Scene.SHOW:
        return <ShowScene schema={schema} id={id!} className={className} />;

      case Scene.ANALYTICS:
      case Scene.OVERVIEW:
        return <AnalyticsScene schema={schema} className={className} />;

      default:
        return (
          <div className={className}>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Unsupported scene type: {schema.scene}
              </AlertDescription>
            </Alert>
          </div>
        );
    }
  } catch (renderError: any) {
    // Catch any rendering errors
    return (
      <div className={className}>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Rendering Error</AlertTitle>
          <AlertDescription>
            {renderError.message || "Failed to render scene"}
          </AlertDescription>
        </Alert>
      </div>
    );
  }
}

/**
 * SDUI Renderer with Error Boundary
 *
 * Wraps SDUIRenderer with error boundary for production safety
 *
 * @param props - Component props
 * @returns Wrapped renderer component
 */
export function SDUIRendererSafe(props: SDUIRendererProps) {
  try {
    return <SDUIRenderer {...props} />;
  } catch (error: any) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Critical Error</AlertTitle>
        <AlertDescription>
          {error.message || "An unexpected error occurred"}
        </AlertDescription>
      </Alert>
    );
  }
}
