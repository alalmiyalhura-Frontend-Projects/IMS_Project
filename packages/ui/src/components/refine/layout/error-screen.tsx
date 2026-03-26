/**
 * Error Screen Component
 *
 * Displays a centered error message with optional retry action.
 * Used when critical operations fail (e.g., resource loading).
 *
 * @module components/refine-ui/layout/error-screen
 */

import { AlertCircle } from "lucide-react";

import { cn } from "@/utils";
import { Button } from "@/components/base/button";

interface ErrorScreenProps {
  /** Error title */
  title?: string;
  /** Error message */
  message: string;
  /** Optional retry callback */
  onRetry?: () => void;
  /** Optional retry button text */
  retryText?: string;
  /** Optional className for customization */
  className?: string;
}

/**
 * Error Screen Component
 *
 * @param props - Component props
 * @returns Error screen with message and optional retry button
 */
export function ErrorScreen({
  title = "Something went wrong",
  message,
  onRetry,
  retryText = "Retry",
  className,
}: ErrorScreenProps) {
  return (
    <div
      className={cn("flex items-center justify-center min-h-screen", className)}
    >
      <div className="text-center max-w-md px-4">
        <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">{title}</h2>
        <p className="text-muted-foreground mb-6">{message}</p>
        {onRetry && (
          <Button onClick={onRetry} variant="default">
            {retryText}
          </Button>
        )}
      </div>
    </div>
  );
}

ErrorScreen.displayName = "ErrorScreen";
