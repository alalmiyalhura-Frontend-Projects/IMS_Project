/**
 * Form Builder Components
 * 
 * Comprehensive form building system with support for:
 * - Simple forms (flat fields)
 * - Sectioned forms (grouped fields)
 * - Tabbed forms (tabs with sections/fields)
 * - Multiple field types with validation
 * - Conditional field visibility
 * - Resource-based, static, and dynamic options
 * - Data transformations
 * 
 * @module components/form-builder
 */

// Main components
export { FormBuilder } from "./form-builder";
export { FormField } from "./form-field";
export { FormSection } from "./form-section";
export { FormTabs } from "./form-tabs";

// Context
export { FormContextProvider, useFormContext } from "./form-context";

// Field type components
export { TextField } from "./field-types/text-field";
export { NumberField } from "./field-types/number-field";
export { SelectField } from "./field-types/select-field";
export { TextareaField } from "./field-types/textarea-field";
export { DateField } from "./field-types/date-field";
export { CheckboxField } from "./field-types/checkbox-field";
export { SwitchField } from "./field-types/switch-field";
export { RelationField } from "./field-types/relation-field";
export { HiddenField } from "./field-types/hidden-field";

// Types
export type {
  ValidationType,
  ConditionalOperator,
  FormLayout,
  FormMode,
  FormSelectOption,
  ValidationRule,
  RelationConfig,
  ConditionalConfig,
  TransformConfig,
  GridConfig,
  FileUploadConfig,
  FieldConfig,
  FieldRenderProps,
  SectionConfig,
  TabConfig,
  FormConfig,
  FormBuilderProps,
  FormContextValue,
  OptionSourceType,
  DynamicOptionsConfig,
  OptionsConfig,
} from "../../types/form-builder.type";
