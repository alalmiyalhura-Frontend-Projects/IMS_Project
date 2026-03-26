/**
 * Switch Field Component
 * 
 * Renders toggle switch input fields.
 * 
 * @module components/form-builder/field-types/switch-field
 */

import { Switch } from "@vivtel/ui/base";
import { Label } from"@vivtel/ui/base";
import { FieldRenderProps } from "@/types/form-builder.type";

/**
 * Switch Field Component
 * 
 * @param props - Field render props
 * @returns Switch field component
 */
export function SwitchField({
  field,
  value,
  onChange,
  error,
  disabled,
}: FieldRenderProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor={field.name}>
            {field.label}
            {field.required && <span className="text-destructive ml-1">*</span>}
          </Label>
          {field.description && !error && (
            <p className="text-sm text-muted-foreground">{field.description}</p>
          )}
        </div>
        <Switch
          id={field.name}
          checked={!!value}
          onCheckedChange={(checked) => onChange(checked)}
          disabled={disabled || field.readonly}
        />
      </div>
      
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}
