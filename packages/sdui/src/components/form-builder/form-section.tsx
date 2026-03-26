/**
 * Form Section Component
 * 
 * Groups related fields together with a title and optional description.
 * Supports collapsible sections and custom grid layouts.
 * 
 * @module components/form-builder/form-section
 */

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@vivtel/ui/base";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@vivtel/ui/base";
import { SectionConfig } from "../../types/form-builder.type";
import { FormField } from "./form-field";
import { useFormContext } from "./form-context";

/**
 * Form section props
 */
interface FormSectionProps {
  /** Section configuration */
  section: SectionConfig;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Form Section Component
 * 
 * Renders a group of fields with optional title, description, and collapse functionality.
 * 
 * @param props - Component props
 * @returns Section component or null if hidden
 * 
 * @example
 * ```tsx
 * <FormSection
 *   section={{
 *     title: 'Basic Information',
 *     description: 'Enter user details',
 *     fields: [...]
 *   }}
 * />
 * ```
 */
export function FormSection({ section, className = "" }: FormSectionProps) {
  const { values } = useFormContext();
  const [isCollapsed, setIsCollapsed] = useState(section.defaultCollapsed || false);

  // Check if section should be visible based on conditional logic
  const isSectionVisible = () => {
    if (!section.conditional) {
      return true;
    }

    // Check if any field in the section is visible
    // If section has conditional, evaluate it similar to field conditional
    const fieldValue = values[section.conditional.field];
    
    switch (section.conditional.operator) {
      case "equals":
        return fieldValue === section.conditional.value;
      case "notEquals":
        return fieldValue !== section.conditional.value;
      default:
        return true;
    }
  };

  if (!isSectionVisible()) {
    return null;
  }

  // Calculate grid columns class
  const gridCols = section.grid?.cols || 1;
  const gridGap = section.grid?.gap || 6;
  const gridClass = `grid grid-cols-1 md:grid-cols-${gridCols} gap-${gridGap}`;

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{section.title}</CardTitle>
            {section.description && (
              <CardDescription>{section.description}</CardDescription>
            )}
          </div>
          {section.collapsible && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCollapsed(!isCollapsed)}
            >
              {isCollapsed ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </CardHeader>
      
      {!isCollapsed && (
        <CardContent>
          <div className={gridClass}>
            {section.fields.map((field) => (
              <FormField key={field.name} field={field} />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
