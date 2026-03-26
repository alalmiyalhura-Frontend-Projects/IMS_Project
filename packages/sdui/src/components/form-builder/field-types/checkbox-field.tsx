/**
 * Checkbox Field Component
 * 
 * Renders checkbox input fields.
 * 
 * @module components/form-builder/field-types/checkbox-field
 */

import { Checkbox } from "@vivtel/ui/base";
import { Label } from "@vivtel/ui/base";
import { FieldRenderProps } from "@/types/form-builder.type";

/**
 * Checkbox Field Component
 * 
 * @param props - Field render props
 * @returns Checkbox field component
 */
export function CheckboxField({
  field,
  value,
  onChange,
  error,
  disabled,
}: FieldRenderProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2">
        <Checkbox
          id={field.name}
          checked={!!value}
          onCheckedChange={(checked) => onChange(checked)}
          disabled={disabled || field.readonly}
        />
        <Label
          htmlFor={field.name}
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          {field.label}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
      </div>
      
      {field.description && !error && (
        <p className="text-sm text-muted-foreground ml-6">{field.description}</p>
      )}
      
      {error && (
        <p className="text-sm text-destructive ml-6">{error}</p>
      )}
    </div>
  );
}
