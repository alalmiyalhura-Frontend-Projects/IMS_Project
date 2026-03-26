/**
 * Number Field Component
 * 
 * Renders number input fields with optional min, max, and step values.
 * 
 * @module components/form-builder/field-types/number-field
 */

import { Input } from "@vivtel/ui/base";
import { Label } from"@vivtel/ui/base";
import { FieldRenderProps } from "@/types/form-builder.type";

/**
 * Number Field Component
 * 
 * @param props - Field render props
 * @returns Number field component
 */
export function NumberField({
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
        type="number"
        value={value ?? ""}
        onChange={(e) => {
          const val = e.target.value;
          onChange(val === "" ? null : Number(val));
        }}
        onBlur={onBlur}
        placeholder={field.placeholder}
        disabled={disabled || field.readonly}
        readOnly={field.readonly}
        min={field.min}
        max={field.max}
        step={field.step}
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
