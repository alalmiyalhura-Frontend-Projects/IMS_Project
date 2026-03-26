/**
 * useSchema Hook
 *
 * React hook for fetching and caching UI schemas from the backend.
 * Uses refine's useCustom hook for data fetching with ETag-based caching.
 *
 * Features:
 * - Automatic schema fetching via refine
 * - Backend to frontend schema transformation
 * - ETag-based cache validation
 * - Loading and error states
 * - Automatic refetch on mount
 * - Cache invalidation
 *
 * @module sdui/core/useSchema
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { useCustom } from "@/hooks";
import { UISchema, SchemaResponse, SceneType } from "./types";
import {
  getFromCache,
  setInCache,
  getETag,
  invalidateCache,
} from "../utils/schemaCache";
import { safeTransformSchema } from "../adapters/schema-transformer";
import type { FrontendUISchema } from "../types/frontend-schema.types";

/**
 * Hook options
 */
export interface UseSchemaOptions {
  /** Enable automatic fetching (default: true) */
  enabled?: boolean;
  /** Refetch on mount (default: true) */
  refetchOnMount?: boolean;
  /** Cache TTL in milliseconds (default: 1 hour) */
  cacheTTL?: number;
  /** Callback on success */
  onSuccess?: (schema: UISchema) => void;
  /** Callback on error */
  onError?: (error: Error) => void;
}

/**
 * Hook return value
 */
export interface UseSchemaResult {
  /** UI schema data (transformed to frontend format) */
  schema: FrontendUISchema | null;
  /** Is fetching schema */
  isLoading: boolean;
  /** Is schema from cache */
  isCached: boolean;
  /** Error if fetch failed */
  error: Error | null;
  /** Refetch schema */
  refetch: () => Promise<void>;
  /** Invalidate cache and refetch */
  invalidate: () => Promise<void>;
}

/**
 * useSchema Hook
 *
 * Fetches and caches UI schema for a specific resource and scene.
 * Uses refine's useCustom hook for data fetching with automatic caching.
 *
 * @param resource - Resource name (e.g., 'users', 'visits')
 * @param scene - Scene type (e.g., 'list', 'create', 'edit')
 * @param options - Hook options
 * @returns Schema data and utilities
 *
 * @example
 * ```tsx
 * function UsersList() {
 *   const { schema, isLoading, error } = useSchema('users', 'list');
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *   if (!schema) return null;
 *
 *   return <ListScene schema={schema} />;
 * }
 * ```
 *
 * @example
 * ```tsx
 * // With options
 * const { schema, refetch, invalidate } = useSchema('users', 'edit', {
 *   enabled: !!userId,
 *   onError: (error) => console.error('Failed to load schema:', error),
 * });
 * ```
 */
export function useSchema(
  resource: string,
  scene: SceneType,
  options: UseSchemaOptions = {},
): UseSchemaResult {
  const { enabled = true, onSuccess, onError } = options;

  const [schema, setSchema] = useState<FrontendUISchema | null>(null);
  const [isCached, setIsCached] = useState<boolean>(false);

  // Check cache first
  const cached = getFromCache(resource, scene);
  const etag = getETag(resource, scene);

  // Use refine's useCustom hook for fetching
  const {
    data,
    isLoading,
    error,
    refetch: refetchQuery,
  } = useCustom<SchemaResponse>({
    url: `ui/schema/${resource}/${scene}`,
    method: "get",
    config: {
      headers: etag ? { "If-None-Match": etag } : {},
    },
    queryOptions: {
      enabled: enabled && !cached, // Only fetch if not cached
    },
  });

  // Transform backend schema to frontend schema
  const transformedSchema = useMemo(() => {
    if (!data) return null;

    // Extract backend schema from response
    const responseData = (data as any).data || data;

    // Transform backend schema to frontend schema
    const frontendSchema = safeTransformSchema(responseData);

    if (!frontendSchema) {
      console.error("[useSchema] Failed to transform schema:", responseData);
      return null;
    }

    return frontendSchema;
  }, [data]);

  // Use cached schema if available
  useEffect(() => {
    if (cached && !data) {
      // Cached schema should already be transformed
      setSchema(cached.schema as any);
      setIsCached(true);

      if (onSuccess) {
        onSuccess(cached.schema as any);
      }
    } else if (transformedSchema) {
      const newEtag = (data as any).meta?.etag || (data as any).etag || "";

      // Cache the transformed schema
      setInCache(resource, scene, transformedSchema as any, newEtag);
      setSchema(transformedSchema);
      setIsCached(false);

      // Call success callback
      if (onSuccess) {
        onSuccess(transformedSchema as any);
      }
    }
  }, [cached, transformedSchema, data, onSuccess, resource, scene]);

  // Handle errors
  useEffect(() => {
    if (error && onError) {
      const err = error instanceof Error ? error : new Error(String(error));
      onError(err);
    }
  }, [error, onError]);

  /**
   * Refetch schema from API
   */
  const refetch = useCallback(async () => {
    await refetchQuery();
  }, [refetchQuery]);

  /**
   * Invalidate cache and refetch
   */
  const invalidate = useCallback(async () => {
    invalidateCache(resource, scene);
    setIsCached(false);
    await refetchQuery();
  }, [resource, scene, refetchQuery]);

  return {
    schema,
    isLoading: isLoading && !cached,
    isCached,
    error: error
      ? error instanceof Error
        ? error
        : new Error(String(error))
      : null,
    refetch,
    invalidate,
  };
}

/**
 * useRegistry Hook
 *
 * Fetches the complete resource registry from the backend using refine's useCustom.
 * Returns all available resources for the current user.
 *
 * @param options - Hook options
 * @returns Registry data and utilities
 *
 * @example
 * ```tsx
 * function Navigation() {
 *   const { registry, isLoading } = useRegistry();
 *
 *   if (isLoading) return <div>Loading...</div>;
 *
 *   return (
 *     <nav>
 *       {Object.values(registry?.resources || {}).map(resource => (
 *         <Link key={resource.name} to={`/${resource.name}`}>
 *           {resource.label}
 *         </Link>
 *       ))}
 *     </nav>
 *   );
 * }
 * ```
 */
export function useRegistry(
  options: Omit<UseSchemaOptions, "refetchOnMount"> = {},
) {
  const { enabled = true, onSuccess, onError } = options;

  // Use refine's useCustom hook for fetching registry
  const { data, isLoading, error, refetch } = useCustom({
    url: "/ui/registry",
    method: "get",
    queryOptions: {
      enabled,
    },
  });

  // Handle success callback
  useEffect(() => {
    if (data && onSuccess) {
      // useCustom already extracts data.data, so data is the registry directly
      onSuccess(data as any);
    }
  }, [data, onSuccess]);

  // Handle error callback
  useEffect(() => {
    if (error && onError) {
      const err = error instanceof Error ? error : new Error(String(error));
      onError(err);
    }
  }, [error, onError]);

  return {
    registry: data || null,
    isLoading,
    error: error
      ? error instanceof Error
        ? error
        : new Error(String(error))
      : null,
    refetch,
  };
}
