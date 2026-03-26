/**
 * Page Component
 * 
 * A reusable page wrapper component that provides consistent layout,
 * breadcrumb navigation, title, description, and action buttons across all pages.
 * 
 * @module components/page
 */

import { ReactNode } from "react";
import { Breadcrumb } from "@vivtel/ui/base";

/**
 * Action button definition
 */
export interface PageAction {
  /** Button label */
  label: string;
  /** Button icon */
  icon?: ReactNode;
  /** Click handler */
  onClick: () => void;
  /** Button variant */
  variant?: "default" | "outline" | "destructive" | "secondary" | "ghost" | "link";
  /** Show condition */
  show?: boolean;
  /** Disabled state */
  disabled?: boolean;
}

/**
 * Props for the Page component
 */
export interface PageProps {
  /** Page title */
  title: string;
  /** Page description */
  description?: string;
  /** Action buttons */
  actions?: PageAction[];
  /** Page content */
  children: ReactNode;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Page Component
 * 
 * Provides a consistent page layout with header, actions, and content area.
 */
export function Page({
  title,
  description,
  actions = [],
  children,
  className = "",
}: PageProps) {
  // Filter actions based on show condition
  const visibleActions = actions.filter((action) => action.show !== false);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Breadcrumb Navigation */}
      <Breadcrumb />

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {description && (
            <p className="text-muted-foreground">{description}</p>
          )}
        </div>

        {/* Action Buttons */}
        {visibleActions.length > 0 && (
          <div className="flex items-center space-x-3">
            {visibleActions.map((action, index) => {
              const variantClasses = {
                default: "bg-primary text-primary-foreground hover:bg-primary/90",
                outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
                destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
                secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                ghost: "hover:bg-accent hover:text-accent-foreground",
                link: "text-primary underline-offset-4 hover:underline",
              };

              const baseClasses = "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2";
              
              return (
                <button
                  key={index}
                  onClick={action.onClick}
                  disabled={action.disabled}
                  className={`${baseClasses} ${variantClasses[action.variant || "default"]}`}
                >
                  {action.icon}
                  {action.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Page Content */}
      {children}
    </div>
  );
}
