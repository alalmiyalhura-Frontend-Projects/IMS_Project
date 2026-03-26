/**
 * Resource Route Component
 *
 * Generic component that renders SDUI for any resource and scene.
 * Used by Refine's auto-generated routes.
 *
 * @module components/resource-route
 */

import { useParams } from "react-router";
import { useParsed } from "@refinedev/core";

import { Scene } from "@/enums";
import { SDUIRenderer } from "@/core/SDUIRenderer";

interface ResourceRouteProps {
  scene: Scene;
}

/**
 * Resource Route Component
 *
 * Automatically detects the current resource and renders the appropriate SDUI scene.
 *
 * @param props - Component props
 * @returns SDUI renderer for the current resource and scene
 */
export function ResourceRoute({ scene }: ResourceRouteProps) {
  const { resource } = useParsed();
  const { id } = useParams();

  if (!resource?.name) {
    return <div>Resource not found</div>;
  }

  return (
    <SDUIRenderer 
      resource={resource.name} 
      scene={scene} 
      id={id}
    />
  );
}

ResourceRoute.displayName = "ResourceRoute";
