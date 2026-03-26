/**
 * Loading Screen Component
 *
 * Displays a centered loading spinner with optional message.
 * Used during resource loading or other async operations.
 *
 * @module components/refine-ui/layout/loading-screen
 */

import { cn } from "@/utils";

interface LoadingScreenProps {
  /** Optional loading message */
  message?: string;
  /** Optional className for customization */
  className?: string;
}

/**
 * Loading Screen Component
 *
 * @param props - Component props
 * @returns Loading screen with spinner
 */
export function LoadingScreen({ 
  message = "Loading...", 
  className 
}: LoadingScreenProps) {
  return (
    <div className={cn("flex items-center justify-center min-h-screen", className)}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
        <p className="text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

LoadingScreen.displayName = "LoadingScreen";
