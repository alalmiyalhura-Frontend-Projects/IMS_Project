/**
 * Form Builder Type Definitions
 * 
 * Comprehensive type system for the form builder component.
 * Supports simple forms, sectioned forms, and tabbed forms with full validation.
 * 
 * @module components/form-builder/types
 */

import { FieldType } from "@/core";
import { ReactNode } from "react";

/**
 * Validation rule types
 */
export type ValidationType =
  | "required"
  | "email"
  | "url"
  | "min"
  | "max"
  | "minLength"
  | "maxLength"
  | "pattern"
  | "custom";

/**
 * Conditional operators for field visibility
 */
export type ConditionalOperator =
  | "equals"
  | "notEquals"
  | "contains"
  | "notContains"
  | "greaterThan"
  | "lessThan"
  | "in"
  | "notIn"
  | "isEmpty"
  | "isNotEmpty";

/**
 * Form layout types
 */
export type FormLayout = "simple" | "sections" | "tabs";

/**
 * Form mode (create or edit)
 */
export type FormMode = "create" | "edit";

/**
 * Option for select, radio, and multiselect fields
 */
export interface FormSelectOption {
  /** Display label */
  label: string;
  /** Value to be stored */
  value: string | number;
  /** Optional description */
  description?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Optional icon */
  icon?: ReactNode;
}

/**
 * Validation rule configuration
 */
export interface ValidationRule {
  /** Type of validation */
  type: ValidationType;
  /** Error message to display */
  message: string;
  /** Value for min/max/minLength/maxLength validations */
  value?: number | string;
  /** Pattern for regex validation */
  pattern?: RegExp;
  /** Custom validator function */
  validator?: (value: any, formData: Record<string, any>) => boolean;
}

/**
 * Option source type for select fields
 */
export type OptionSourceType = "static" | "resource" | "dynamic";

/**
 * Dynamic options configuration for API calls
 */
export interface DynamicOptionsConfig {
  /** API endpoint to fetch options from */
  url: string;
  /** HTTP method (default: GET) */
  method?: "GET" | "POST";
  /** Request body for POST requests */
  body?: Record<string, any>;
  /** Headers to include in request */
  headers?: Record<string, string>;
  /** Transform function to convert API response to FormSelectOption[] */
  transform: (response: any) => FormSelectOption[];
  /** Dependencies that trigger refetch when changed */
  dependencies?: string[];
}

/**
 * Options configuration for select fields
 */
export interface OptionsConfig {
  /** Type of option source */
  type: OptionSourceType;
  /** Static options (when type is 'static') */
  staticOptions?: FormSelectOption[];
  /** Resource configuration (when type is 'resource') */
  resource?: {
    /** Resource name to fetch from */
    name: string;
    /** Field to display in the select */
    displayField: string;
    /** Field to use as value (usually 'id') */
    valueField: string;
    /** Filters to apply when fetching */
    filters?: Record<string, any>;
    /** Sort order */
    sorters?: Array<{ field: string; order: "asc" | "desc" }>;
    /** Enable search functionality */
    searchable?: boolean;
  };
  /** Dynamic API configuration (when type is 'dynamic') */
  dynamic?: DynamicOptionsConfig;
  /** Placeholder text */
  placeholder?: string;
  /** Allow creating new options */
  allowCreate?: boolean;
}

/**
 * Relation field configuration for foreign keys (backward compatibility)
 * @deprecated Use OptionsConfig with type 'resource' instead
 */
export interface RelationConfig {
  /** Resource name to fetch options from */
  resource: string;
  /** Field to display in the select */
  displayField: string;
  /** Field to use as value (usually 'id') */
  valueField: string;
  /** Enable search functionality */
  searchable?: boolean;
  /** Filters to apply when fetching options */
  filters?: Record<string, any>;
  /** Sort order */
  sorters?: Array<{ field: string; order: "asc" | "desc" }>;
  /** Allow creating new related records */
  allowCreate?: boolean;
  /** Placeholder text */
  placeholder?: string;
}

/**
 * Conditional visibility configuration
 */
export interface ConditionalConfig {
  /** Field name to watch */
  field: string;
  /** Comparison operator */
  operator: ConditionalOperator;
  /** Value to compare against */
  value: any;
  /** Multiple conditions (AND logic) */
  conditions?: Array<{
    field: string;
    operator: ConditionalOperator;
    value: any;
  }>;
}

/**
 * Data transformation configuration
 */
export interface TransformConfig {
  /** Transform before sending to API */
  output?: (value: any) => any;
  /** Transform when loading from API */
  input?: (value: any) => any;
}

/**
 * Grid layout configuration for responsive design
 */
export interface GridConfig {
  /** Column span (1-12) */
  colSpan?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  /** Column span on mobile */
  colSpanMobile?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  /** Column span on tablet */
  colSpanTablet?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
}

/**
 * File upload configuration
 */
export interface FileUploadConfig {
  /** Accepted file types */
  accept?: string;
  /** Maximum file size in MB */
  maxSize?: number;
  /** Allow multiple files */
  multiple?: boolean;
  /** Upload endpoint */
  uploadUrl?: string;
  /** Show preview */
  showPreview?: boolean;
}

/**
 * Field configuration
 * 
 * Defines a single form field with all its properties, validation,
 * and behavior settings.
 */
export interface FieldConfig {
  /** Unique field name (maps to data key) */
  name: string;
  /** Display label */
  label: string;
  /** Field type */
  type: FieldType;
  /** Is field required */
  required?: boolean;
  /** Is field disabled */
  disabled?: boolean;
  /** Is field readonly */
  readonly?: boolean;
  /** Placeholder text */
  placeholder?: string;
  /** Default value */
  defaultValue?: any;
  /** Help text / description */
  description?: string;
  /** Validation rules */
  validation?: ValidationRule[];
  /** Options for select/radio/multiselect fields (deprecated, use optionsConfig) */
  options?: FormSelectOption[];
  /** Options configuration for select/radio/multiselect fields */
  optionsConfig?: OptionsConfig;
  /** Data source for select fields (e.g., 'users?role=inspector') */
  dataSource?: string;
  /** Key for option value in dataSource results (default: 'id') */
  valueKey?: string;
  /** Key for option label in dataSource results (default: 'name') */
  labelKey?: string;
  /** Relation configuration for foreign key fields (deprecated, use optionsConfig) */
  relation?: RelationConfig;
  /** Grid layout configuration */
  grid?: GridConfig;
  /** Conditional visibility */
  conditional?: ConditionalConfig;
  /** Data transformation */
  transform?: TransformConfig;
  /** File upload configuration */
  fileUpload?: FileUploadConfig;
  /** Minimum value (for number/date fields) */
  min?: number | string;
  /** Maximum value (for number/date fields) */
  max?: number | string;
  /** Step value (for number fields) */
  step?: number;
  /** Number of rows (for textarea) */
  rows?: number;
  /** Custom render function */
  render?: (props: FieldRenderProps) => ReactNode;
}

/**
 * Props passed to custom field render functions
 */
export interface FieldRenderProps {
  /** Field configuration */
  field: FieldConfig;
  /** Current field value */
  value: any;
  /** Change handler */
  onChange: (value: any) => void;
  /** Blur handler */
  onBlur?: () => void;
  /** Error message */
  error?: string;
  /** Is field disabled */
  disabled?: boolean;
  /** All form values */
  formValues: Record<string, any>;
}

/**
 * Section configuration
 * 
 * Groups related fields together with a title and optional description.
 */
export interface SectionConfig {
  /** Section title */
  title: string;
  /** Section description */
  description?: string;
  /** Fields in this section */
  fields: FieldConfig[];
  /** Can section be collapsed */
  collapsible?: boolean;
  /** Is section initially collapsed */
  defaultCollapsed?: boolean;
  /** Grid layout for fields */
  grid?: {
    /** Number of columns */
    cols?: 1 | 2 | 3 | 4;
    /** Gap between fields */
    gap?: number;
  };
  /** Conditional visibility for entire section */
  conditional?: ConditionalConfig;
}

/**
 * Tab configuration
 * 
 * Organizes form into tabs, each containing sections or fields.
 */
export interface TabConfig {
  /** Unique tab identifier */
  id: string;
  /** Tab label */
  label: string;
  /** Tab icon */
  icon?: ReactNode;
  /** Sections in this tab */
  sections?: SectionConfig[];
  /** Direct fields (without sections) */
  fields?: FieldConfig[];
  /** Badge content (e.g., error count) */
  badge?: string | number;
  /** Is tab disabled */
  disabled?: boolean;
}

/**
 * Form configuration
 * 
 * Main configuration object for the form builder.
 * Supports three layout modes: simple, sections, and tabs.
 */
export interface FormConfig {
  /** Form mode (create or edit) */
  mode: FormMode;
  /** Resource name for API calls */
  resource: string;
  /** Layout type */
  layout: FormLayout;
  /** Fields for simple layout */
  fields?: FieldConfig[];
  /** Sections for sections layout */
  sections?: SectionConfig[];
  /** Tabs for tabs layout */
  tabs?: TabConfig[];
  /** Submit button label */
  submitLabel?: string;
  /** Cancel button label */
  cancelLabel?: string;
  /** Show cancel button */
  showCancel?: boolean;
  /** Success callback */
  onSuccess?: (data: any) => void;
  /** Error callback */
  onError?: (error: any) => void;
  /** Before submit transformation */
  beforeSubmit?: (data: Record<string, any>) => Record<string, any>;
  /** After load transformation */
  afterLoad?: (data: Record<string, any>) => Record<string, any>;
  /** Custom submit handler (overrides default) */
  onSubmit?: (data: Record<string, any>) => Promise<void>;
  /** Redirect after success */
  redirectTo?: string | ((data: any) => string);
  /** Show success notification */
  showSuccessNotification?: boolean;
  /** Success notification message */
  successMessage?: string;
}

/**
 * Form builder props
 */
export interface FormBuilderProps {
  /** Form configuration */
  config: FormConfig;
  /** Resource ID for edit mode */
  id?: string | number;
  /** Initial values (overrides loaded data) */
  initialValues?: Record<string, any>;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Form context value
 * 
 * Shared state and methods available to all form components.
 */
export interface FormContextValue {
  /** Form mode */
  mode: FormMode;
  /** Resource name */
  resource: string;
  /** Current form values */
  values: Record<string, any>;
  /** Form errors */
  errors: Record<string, string>;
  /** Is form submitting */
  isSubmitting: boolean;
  /** Is form loading data */
  isLoading: boolean;
  /** Set field value */
  setValue: (name: string, value: any) => void;
  /** Set field error */
  setError: (name: string, error: string) => void;
  /** Clear field error */
  clearError: (name: string) => void;
  /** Get field value */
  getValue: (name: string) => any;
  /** Check if field should be visible */
  isFieldVisible: (field: FieldConfig) => boolean;
  /** Validate field */
  validateField: (field: FieldConfig, value: any) => string | undefined;
}
