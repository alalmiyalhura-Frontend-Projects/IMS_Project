/**
 * Hidden Field Component
 * 
 * Renders hidden input fields for storing values without displaying them.
 * 
 * @module components/form-builder/field-types/hidden-field
 */

import { FieldRenderProps } from "@/types/form-builder.type";

/**
 * Hidden Field Component
 * 
 * @param props - Field render props
 * @returns Hidden input element
 */
export function HiddenField({ field, value }: FieldRenderProps) {
  return (
    <input
      type="hidden"
      name={field.name}
      value={value || ""}
    />
  );
}
