/**
 * Schema to Form Config Mapper
 *
 * Converts backend UI schema to frontend FormBuilder configuration.
 * Maps schema fields, sections, tabs, and actions to FormBuilder format.
 *
 * This mapper bridges the gap between server-driven UI schemas and
 * the existing FormBuilder component, enabling dynamic form generation.
 *
 * @module sdui/mappers/schemaToFormConfig
 */

import type {
  FormConfig,
  FormMode,
  FormLayout,
  FieldConfig,
  SectionConfig,
  TabConfig,
  OptionsConfig,
} from "@/components/form-builder";

import {
  UISchema,
  SchemaField,
  SchemaSection,
  SchemaTab,
  SchemaAction,
} from "../core/types";
import { Scene } from "../enums";
import type {
  FrontendUISchema,
  FrontendFieldSchema,
  FrontendSectionSchema,
  FrontendTabSchema,
  FrontendActionSchema,
} from "../types/frontend-schema.types";

/**
 * Map schema field type to form builder field type
 *
 * Ensures compatibility between backend field types and frontend field types
 *
 * @param type - Schema field type
 * @returns Form builder field type
 */
function mapFieldType(type: string): string {
  // Most types map directly, but we can add transformations here if needed
  const typeMap: Record<string, string> = {
    tel: "phone",
    richtext: "richtext",
  };

  return typeMap[type] || type;
}

/**
 * Convert schema field to form builder field config
 *
 * Maps all field properties including options, validation, and data sources
 *
 * @param schemaField - Frontend schema field
 * @returns Form builder field configuration
 *
 * @example
 * ```ts
 * const field = mapSchemaField({
 *   id: 'email',
 *   name: 'email',
 *   type: 'email',
 *   label: 'Email Address',
 *   required: true,
 *   placeholder: 'user@example.com'
 * });
 * ```
 */
function mapSchemaField(schemaField: FrontendFieldSchema): FieldConfig {
  const field: FieldConfig = {
    name: schemaField.name,
    label: schemaField.label,
    type: mapFieldType(schemaField.type) as any,
    required: schemaField.required,
    disabled: schemaField.disabled,
    readonly: schemaField.readonly,
    placeholder: schemaField.placeholder,
    description: schemaField.helpText,
    defaultValue: schemaField.defaultValue,
  };

  // Map options for select/radio fields
  if (schemaField.options && schemaField.options.length > 0) {
    field.options = schemaField.options.map((opt) => ({
      label: opt.label,
      value: opt.value,
    }));
  }

  // Map dataSource for dynamic select fields (new format)
  if (schemaField.dataSource) {
    field.dataSource = schemaField.dataSource;
    field.valueKey = schemaField.valueKey;
    field.labelKey = schemaField.labelKey;
  }

  // Add validation rules
  if (schemaField.required) {
    field.validation = [
      {
        type: "required",
        message: `${schemaField.label} is required`,
      },
    ];
  }

  return field;
}

/**
 * Convert schema section to form builder section config
 *
 * Maps section with all its fields
 *
 * @param schemaSection - Schema section from backend
 * @returns Form builder section configuration
 */
function mapSchemaSection(schemaSection: FrontendSectionSchema): SectionConfig {
  return {
    title: schemaSection.title,
    description: undefined,
    fields: schemaSection.fields.map(mapSchemaField),
    collapsible: false,
    defaultCollapsed: false,
    grid: {
      cols: 2,
      gap: 6,
    },
  };
}

/**
 * Convert schema tab to form builder tab config
 *
 * Maps tab with all its sections and fields
 *
 * @param schemaTab - Schema tab from backend
 * @returns Form builder tab configuration
 */
function mapSchemaTab(schemaTab: FrontendTabSchema): TabConfig {
  return {
    id: schemaTab.id,
    label: schemaTab.label,
    sections: schemaTab.sections.map(mapSchemaSection),
    disabled: false,
  };
}

/**
 * Determine form layout from schema
 *
 * Analyzes schema structure to determine appropriate layout
 *
 * @param schema - UI schema
 * @returns Form layout type
 */
function determineFormLayout(schema: FrontendUISchema): FormLayout {
  if (!schema.layout) {
    return "simple";
  }

  const tabs = schema.layout.tabs || [];

  if (tabs.length === 0) {
    return "simple";
  }

  if (tabs.length === 1) {
    const sections = tabs[0]?.sections || [];
    if (sections.length <= 1) {
      return "simple";
    }
    return "sections";
  }

  return "tabs";
}

/**
 * Extract all fields from schema
 *
 * Flattens all fields from tabs and sections for simple layout
 *
 * @param schema - UI schema
 * @returns Array of field configurations
 */
function extractAllFields(schema: FrontendUISchema): FieldConfig[] {
  const fields: FieldConfig[] = [];

  if (!schema.layout || !schema.layout.tabs) {
    return fields;
  }

  for (const tab of schema.layout.tabs) {
    for (const section of tab.sections) {
      for (const field of section.fields) {
        fields.push(mapSchemaField(field));
      }
    }
  }

  return fields;
}

/**
 * Extract all sections from schema
 *
 * Flattens all sections from tabs for sections layout
 *
 * @param schema - UI schema
 * @returns Array of section configurations
 */
function extractAllSections(schema: FrontendUISchema): SectionConfig[] {
  const sections: SectionConfig[] = [];

  if (!schema.layout || !schema.layout.tabs) {
    return sections;
  }

  for (const tab of schema.layout.tabs) {
    for (const section of tab.sections) {
      sections.push(mapSchemaSection(section));
    }
  }

  return sections;
}

/**
 * Find submit action from schema actions
 *
 * @param actions - Frontend schema actions
 * @returns Submit action or undefined
 */
function findSubmitAction(
  actions: FrontendActionSchema[],
): FrontendActionSchema | undefined {
  return actions.find((action) => action.type === "submit");
}

/**
 * Convert UI schema to FormBuilder configuration
 *
 * Main mapper function that converts complete schema to form config.
 * Handles all layout types and preserves all field properties.
 *
 * @param schema - Frontend UI schema
 * @param resourceId - Resource ID for edit mode (optional)
 * @returns FormBuilder configuration
 *
 * @example
 * ```tsx
 * function UserForm() {
 *   const { schema } = useSchema('users', 'create');
 *
 *   if (!schema) return null;
 *
 *   const formConfig = schemaToFormConfig(schema);
 *
 *   return <FormBuilder config={formConfig} />;
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Edit mode
 * const formConfig = schemaToFormConfig(schema, userId);
 * return <FormBuilder config={formConfig} id={userId} />;
 * ```
 */
export function schemaToFormConfig(schema: FrontendUISchema): FormConfig {
  const mode: FormMode =
    schema.scene === Scene.CREATE ? Scene.CREATE : Scene.EDIT;
  const layout = determineFormLayout(schema);

  // Find submit action for button label
  const submitAction = findSubmitAction(schema.actions || []);
  const submitLabel =
    submitAction?.label || (mode === Scene.CREATE ? "Create" : "Update");

  // Base configuration
  const config: FormConfig = {
    mode,
    resource: schema.resource,
    layout,
    submitLabel,
    cancelLabel: "Cancel",
    showCancel: true,
    showSuccessNotification: true,
  };

  // Add fields/sections/tabs based on layout
  if (layout === "simple") {
    config.fields = extractAllFields(schema);
  } else if (layout === "sections") {
    config.sections = extractAllSections(schema);
  } else if (layout === "tabs") {
    config.tabs = schema.layout?.tabs?.map(mapSchemaTab);
  }

  return config;
}

/**
 * Validate form config
 *
 * Checks if form config is valid and has required fields
 *
 * @param config - Form configuration
 * @returns True if valid
 *
 * @example
 * ```ts
 * const config = schemaToFormConfig(schema);
 * if (!validateFormConfig(config)) {
 *   console.error('Invalid form configuration');
 * }
 * ```
 */
export function validateFormConfig(config: FormConfig): boolean {
  if (!config.resource) {
    console.error("Form config missing resource");
    return false;
  }

  if (!config.mode) {
    console.error("Form config missing mode");
    return false;
  }

  if (
    config.layout === "simple" &&
    (!config.fields || config.fields.length === 0)
  ) {
    console.error("Simple layout requires fields");
    return false;
  }

  if (
    config.layout === "sections" &&
    (!config.sections || config.sections.length === 0)
  ) {
    console.error("Sections layout requires sections");
    return false;
  }

  if (config.layout === "tabs" && (!config.tabs || config.tabs.length === 0)) {
    console.error("Tabs layout requires tabs");
    return false;
  }

  return true;
}
