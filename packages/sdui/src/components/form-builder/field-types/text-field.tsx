/**
 * Text Field Component
 * 
 * Renders text input fields including text, email, password, url, and phone types.
 * 
 * @module components/form-builder/field-types/text-field
 */

import { Input } from "@vivtel/ui/base";
import { Label } from"@vivtel/ui/base";
import { FieldRenderProps } from "@/types/form-builder.type";

/**
 * Text Field Component
 * 
 * Renders a text input with label, description, and error message.
 * 
 * @param props - Field render props
 * @returns Text field component
 */
export function TextField({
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
      
      <Input
        id={field.name}
        name={field.name}
        type={field.type}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={field.placeholder}
        disabled={disabled || field.readonly}
        readOnly={field.readonly}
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
