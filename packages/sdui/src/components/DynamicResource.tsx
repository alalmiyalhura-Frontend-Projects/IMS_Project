/**
 * Dynamic Resource Component
 * 
 * Wrapper component that renders any resource scene dynamically.
 * Automatically determines scene type from route and renders appropriate view.
 * 
 * This component can be used as a catch-all route handler for all resources,
 * eliminating the need to create separate components for each resource.
 * 
 * Features:
 * - Automatic scene detection from route
 * - Support for all scene types
 * - ID extraction from route params
 * - Error boundaries
 * - Loading states
 * 
 * @module sdui/components/DynamicResource
 */

import { useParams, useLocation } from 'react-router';
import { SDUIRenderer } from '../core/SDUIRenderer';
import { Scene } from '../enums';

/**
 * Dynamic resource props
 */
export interface DynamicResourceProps {
  /** Resource name (optional, can be extracted from route) */
  resource?: string;
  /** Scene type (optional, can be extracted from route) */
  scene?: Scene;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Determine scene type from pathname
 * 
 * @param pathname - Current pathname
 * @returns Scene type
 * 
 * @example
 * ```ts
 * getSceneFromPath('/users') // Scene.LIST
 * getSceneFromPath('/users/create') // Scene.CREATE
 * getSceneFromPath('/users/123/edit') // Scene.EDIT
 * getSceneFromPath('/users/123') // Scene.SHOW
 * ```
 */
function getSceneFromPath(pathname: string): Scene {
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 1) {
    return Scene.LIST;
  }

  const lastSegment = segments[segments.length - 1];

  if (lastSegment === 'create') {
    return Scene.CREATE;
  }

  if (lastSegment === 'edit') {
    return Scene.EDIT;
  }

  if (lastSegment === 'analytics') {
    return Scene.ANALYTICS;
  }

  // If last segment is a number/ID, it's a show view
  if (!isNaN(Number(lastSegment))) {
    return Scene.SHOW;
  }

  return Scene.LIST;
}

/**
 * Extract resource name from pathname
 * 
 * @param pathname - Current pathname
 * @returns Resource name
 * 
 * @example
 * ```ts
 * getResourceFromPath('/users') // 'users'
 * getResourceFromPath('/users/create') // 'users'
 * getResourceFromPath('/users/123/edit') // 'users'
 * ```
 */
function getResourceFromPath(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  return segments[0] || '';
}

/**
 * Dynamic Resource Component
 * 
 * Renders any resource scene dynamically based on route.
 * Can be used as a universal route handler.
 * 
 * @param props - Component props
 * @returns Dynamic resource component
 * 
 * @example
 * ```tsx
 * // In routes configuration
 * <Route path="/:resource/*" element={<DynamicResource />} />
 * ```
 * 
 * @example
 * ```tsx
 * // With explicit props
 * <DynamicResource resource="users" scene="list" />
 * ```
 * 
 * @example
 * ```tsx
 * // Route examples that work automatically:
 * // /users → list scene
 * // /users/create → create scene
 * // /users/123 → show scene
 * // /users/123/edit → edit scene
 * // /dashboard/analytics → analytics scene
 * ```
 */
export function DynamicResource({ resource, scene, className }: DynamicResourceProps) {
  const params = useParams();
  const location = useLocation();

  // Determine resource and scene from route if not provided
  const finalResource = resource || params.resource || getResourceFromPath(location.pathname);
  const finalScene = scene || (params.scene as Scene) || getSceneFromPath(location.pathname);

  // Extract ID from params if present
  const id = params.id;

  return (
    <SDUIRenderer
      resource={finalResource}
      scene={finalScene}
      id={id}
      className={className}
    />
  );
}