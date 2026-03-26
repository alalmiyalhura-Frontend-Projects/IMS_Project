/**
 * Form Field Component
 * 
 * Renders individual form fields based on their type configuration.
 * Handles validation, conditional visibility, and data transformation.
 * 
 * @module components/form-builder/form-field
 */

import { FieldConfig } from "../../types/form-builder.type";
import { useFormContext } from "./form-context";
import { TextField } from "./field-types/text-field";
import { DateField } from "./field-types/date-field";
import { SwitchField } from "./field-types/switch-field";
import { NumberField } from "./field-types/number-field";
import { SelectField } from "./field-types/select-field";
import { HiddenField } from "./field-types/hidden-field";
import { CheckboxField } from "./field-types/checkbox-field";
import { TextareaField } from "./field-types/textarea-field";
import { RelationField } from "./field-types/relation-field";

/**
 * Form field props
 */
interface FormFieldProps {
  /** Field configuration */
  field: FieldConfig;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Form Field Component
 * 
 * Renders a form field based on its type and configuration.
 * Automatically handles validation, visibility, and value management.
 * 
 * @param props - Component props
 * @returns Field component or null if hidden
 * 
 * @example
 * ```tsx
 * <FormField
 *   field={{
 *     name: 'email',
 *     label: 'Email',
 *     type: 'email',
 *     required: true
 *   }}
 * />
 * ```
 */
export function FormField({ field, className = "" }: FormFieldProps) {
  const {
    getValue,
    setValue,
    errors,
    isFieldVisible,
    validateField,
    values: formValues,
  } = useFormContext();

  // Check if field should be visible
  if (!isFieldVisible(field)) {
    return null;
  }

  // Get current value
  const value = getValue(field.name);
  const error = errors[field.name];

  /**
   * Handle field value change
   * 
   * @param newValue - New field value
   */
  const handleChange = (newValue: any) => {
    // Apply output transformation if configured
    const transformedValue = field.transform?.output
      ? field.transform.output(newValue)
      : newValue;

    setValue(field.name, transformedValue);

    // Validate on change if field has been touched
    if (error) {
      validateField(field, transformedValue);
    }
  };

  /**
   * Handle field blur (validate)
   */
  const handleBlur = () => {
    const validationError = validateField(field, value);
    if (validationError) {
      // Error is set through validateField
    }
  };

  // Common props for all field types
  const commonProps = {
    field,
    value,
    onChange: handleChange,
    onBlur: handleBlur,
    error,
    disabled: field.disabled,
    formValues,
  };

  // Calculate grid classes
  const gridClasses = field.grid
    ? `col-span-${field.grid.colSpanMobile || field.grid.colSpan || 12} 
       md:col-span-${field.grid.colSpanTablet || field.grid.colSpan || 12} 
       lg:col-span-${field.grid.colSpan || 12}`
    : "col-span-12";

  // Custom render function
  if (field.render) {
    return (
      <div className={`${gridClasses} ${className}`}>
        {field.render(commonProps)}
      </div>
    );
  }

  // Render appropriate field type
  const renderField = () => {
    switch (field.type) {
      case "text":
      case "email":
      case "password":
      case "url":
      case "phone":
        return <TextField {...commonProps} />;

      case "number":
        return <NumberField {...commonProps} />;

      case "select":
      case "multiselect":
        return <SelectField {...commonProps} />;

      case "textarea":
        return <TextareaField {...commonProps} />;

      case "date":
      case "datetime":
      case "time":
        return <DateField {...commonProps} />;

      case "checkbox":
        return <CheckboxField {...commonProps} />;

      case "switch":
        return <SwitchField {...commonProps} />;

      case "relation":
        return <RelationField {...commonProps} />;

      case "hidden":
        return <HiddenField {...commonProps} />;

      // TODO: Implement remaining field types
      case "radio":
      case "file":
      case "image":
      case "richtext":
      case "json":
      case "color":
        return (
          <div className="p-4 border border-dashed border-gray-300 rounded-md">
            <p className="text-sm text-gray-500">
              Field type "{field.type}" is not yet implemented
            </p>
          </div>
        );

      default:
        return (
          <div className="p-4 border border-dashed border-red-300 rounded-md">
            <p className="text-sm text-red-500">
              Unknown field type: {field.type}
            </p>
          </div>
        );
    }
  };

  return (
    <div className={`${gridClasses} ${className}`}>
      {renderField()}
    </div>
  );
}
