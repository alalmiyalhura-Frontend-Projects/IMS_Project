/**
 * Date Field Component
 *
 * Renders date, datetime, and time input fields.
 *
 * @module components/form-builder/field-types/date-field
 */

import { Input } from "@vivtel/ui/base";
import { Label } from "@vivtel/ui/base";
import { FieldRenderProps } from "@/types/form-builder.type";

/**
 * Date Field Component
 *
 * @param props - Field render props
 * @returns Date field component
 */
export function DateField({
  field,
  value,
  onChange,
  onBlur,
  error,
  disabled,
}: FieldRenderProps) {
  // Determine HTML input type based on field type
  const getInputType = () => {
    switch (field.type) {
      case "datetime":
        return "datetime-local";
      case "time":
        return "time";
      case "date":
      default:
        return "date";
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={field.name}>
        {field.label}
        {field.required && <span className="text-destructive ml-1">*</span>}
      </Label>

      <Input
        id={field.name}
        name={field.name}
        type={getInputType()}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={disabled || field.readonly}
        readOnly={field.readonly}
        min={field.min as string}
        max={field.max as string}
        className={error ? "border-destructive" : ""}
      />

      {field.description && !error && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
