/**
 * useApiResources Hook
 *
 * Fetches resources dynamically from the backend API.
 * Resources are filtered based on user permissions and role.
 * 
 * Refine automatically generates routes based on resource names.
 * We only need to specify which actions are available.
 *
 * @module hooks/useApiResources
 */

import { useEffect, useState } from "react";
import { ResourceProps } from "@refinedev/core";

import { Scene } from "@/enums";
import { getApiConfig, UI_ENDPOINTS } from "@/config";
import { renderLucideIcon } from "@/utils/icon.util";

interface ApiResource {
  name: string;
  label?: string;
  icon?: string;
  endpoint?: string;
  scenes?: string[];
  meta?: {
    canCreate?: boolean;
    canEdit?: boolean;
    canDelete?: boolean;
    canShow?: boolean;
    parent?: string;
    section?: string;
    order?: number;
    [key: string]: any;
  };
}

interface UseApiResourcesReturn {
  resources: ResourceProps[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Fetch resources from API
 *
 * Refine automatically generates routes based on resource configuration.
 * We specify which actions are available, and Refine creates the routes.
 * 
 * Routes are handled by the SDUI system via the resource name.
 *
 * @returns Resources, isLoading state, error, and refetch function
 *
 * @example
 * ```tsx
 * function App() {
 *   const { resources, isLoading, error } = useApiResources();
 *
 *   if (isLoading) return <LoadingScreen />;
 *   if (error) return <ErrorScreen error={error} />;
 *
 *   return (
 *     <Refine resources={resources}>
 *       {/* Refine handles routing automatically based on resources *\/}
 *     </Refine>
 *   );
 * }
 * ```
 */
export function useApiResources(): UseApiResourcesReturn {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [resources, setResources] = useState<ResourceProps[]>([]);

  const fetchResources = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Get API configuration
      const apiConfig = getApiConfig();

      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), apiConfig.timeout);

      // Build headers
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      // Add auth token if available
      if (apiConfig.getAuthToken) {
        const token = apiConfig.getAuthToken();
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
      }

      // Fetch resources using native fetch API
      const response = await fetch(`${apiConfig.baseUrl}${UI_ENDPOINTS.RESOURCES}`, {
        method: 'GET',
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Check if response is ok
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Parse JSON response
      const result: { 
        success: boolean; 
        data: Record<string, ApiResource> 
      } = await response.json();

      // Convert object to array
      const resourcesArray = Object.values(result.data);

      // Transform API resources to Refine ResourceProps format
      // Refine will auto-generate routes based on available actions
      const transformedResources: ResourceProps[] = resourcesArray.map(
        (resource: ApiResource) => {
          const scenes = resource.scenes || [];
          const iconName = resource.icon || resource.meta?.icon;
          
          return {
            name: resource.name,
            // Let Refine auto-generate routes - just specify which actions exist
            list: scenes.includes(Scene.LIST) ? "/" + resource.name : undefined,
            create: scenes.includes(Scene.CREATE) ? "/" + resource.name + "/create" : undefined,
            edit: scenes.includes(Scene.EDIT) ? "/" + resource.name + "/edit/:id" : undefined,
            show: scenes.includes(Scene.SHOW) ? "/" + resource.name + "/show/:id" : undefined,
            meta: {
              // BASIC META
              label: resource.label || resource.meta?.label,
              icon: iconName ? renderLucideIcon(iconName, { size: 20 }) : undefined,

              // EXTRA META
              parent: resource.meta?.parent,
              section: resource.meta?.section,
              order: resource.meta?.order,

              // PERMISSIONS
              canDelete: resource.meta?.canDelete ?? true,
              canShow: resource.meta?.canShow ?? scenes.includes(Scene.SHOW),
              canEdit: resource.meta?.canEdit ?? scenes.includes(Scene.EDIT),
              canCreate: resource.meta?.canCreate ?? scenes.includes(Scene.CREATE),

              // CUSTOM SCENES (analytics, etc.)
              ...(scenes.includes(Scene.ANALYTICS) && {
                analytics: "/" + resource.name + "/analytics",
              }),

              // REST
              ...resource.meta,
            },
          } as ResourceProps;
        },
      );

      setResources(transformedResources);
    } catch (err) {
      console.error("[useApiResources] Failed to fetch resources:", err);
      
      // Handle different error types
      let errorMessage = "Failed to fetch resources";
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          errorMessage = "Request timeout";
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(new Error(errorMessage));

      // Set empty resources on error to prevent app crash
      setResources([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  return {
    resources,
    isLoading,
    error,
    refetch: fetchResources,
  };
}

