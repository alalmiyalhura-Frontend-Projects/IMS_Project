/**
 * Textarea Field Component
 * 
 * Renders multi-line text input fields.
 * 
 * @module components/form-builder/field-types/textarea-field
 */

import { Textarea } from "@vivtel/ui/base";
import { Label } from"@vivtel/ui/base";
import { FieldRenderProps } from "@/types/form-builder.type";

/**
 * Textarea Field Component
 * 
 * @param props - Field render props
 * @returns Textarea field component
 */
export function TextareaField({
  field,
  value,
  onChange,
  onBlur,
  error,
  disabled,
}: FieldRenderProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={field.name}>
        {field.label}
        {field.required && <span className="text-destructive ml-1">*</span>}
      </Label>
      
      <Textarea
        id={field.name}
        name={field.name}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={field.placeholder}
        disabled={disabled || field.readonly}
        readOnly={field.readonly}
        rows={field.rows || 4}
        className={error ? "border-destructive" : ""}
      />
      
      {field.description && !error && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )}
      
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}
