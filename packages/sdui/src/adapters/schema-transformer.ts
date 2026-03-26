/**
 * Schema Transformer
 * 
 * Transforms backend schema to frontend schema.
 * This is the ONLY place where backend schema changes need to be handled.
 * 
 * @module sdui/adapters/schema-transformer
 */

import type {
  BackendUISchema,
  BackendTableSchema,
  BackendColumnSchema,
  BackendFilterSchema,
  BackendLayoutSchema,
  BackendTabSchema,
  BackendSectionSchema,
  BackendFieldSchema,
  BackendActionSchema,
  BackendWidgetSchema,
} from '../types/backend-schema.types';

import type {
  FrontendUISchema,
  FrontendTableSchema,
  FrontendColumnSchema,
  FrontendFilterSchema,
  FrontendLayoutSchema,
  FrontendTabSchema,
  FrontendSectionSchema,
  FrontendFieldSchema,
  FrontendActionSchema,
  FrontendWidgetSchema,
} from '../types/frontend-schema.types';

/**
 * Transform backend schema to frontend schema
 * 
 * @param backendSchema - Raw schema from API
 * @returns Normalized frontend schema
 */
export function transformSchema(backendSchema: BackendUISchema): FrontendUISchema {
  return {
    resource: backendSchema.resource,
    label: backendSchema.label,
    endpoint: backendSchema.endpoint,
    scene: backendSchema.scene,
    
    // Transform table if present
    table: backendSchema.table ? transformTable(backendSchema.table) : undefined,
    
    // Transform filters if present
    filters: backendSchema.filters?.map(transformFilter) || [],
    
    // Transform layout if present
    layout: backendSchema.layout ? transformLayout(backendSchema.layout) : undefined,
    
    // Transform actions if present
    actions: backendSchema.actions?.map(transformAction) || [],
    
    // Transform widgets if present
    widgets: backendSchema.widgets?.map(transformWidget) || [],
  };
}

/**
 * Transform table schema
 */
function transformTable(backendTable: BackendTableSchema): FrontendTableSchema {
  return {
    columns: backendTable.columns.map(transformColumn),
    pagination: {
      enabled: backendTable.pagination?.enabled ?? true,
      pageSize: backendTable.pagination?.pageSize ?? 20,
      pageSizeOptions: backendTable.pagination?.pageSizeOptions ?? [10, 20, 50, 100],
    },
    sorting: {
      enabled: backendTable.sorting?.enabled ?? true,
      defaultSort: backendTable.sorting?.defaultSort
        ? {
            field: backendTable.sorting.defaultSort[0],
            order: backendTable.sorting.defaultSort[1],
          }
        : undefined,
    },
    selection: {
      enabled: backendTable.selection?.enabled ?? false,
      type: backendTable.selection?.type ?? 'checkbox',
    },
    rowActions: backendTable.rowActions?.map(transformAction) || [],
  };
}

/**
 * Transform column schema
 */
function transformColumn(backendColumn: BackendColumnSchema): FrontendColumnSchema {
  return {
    id: backendColumn.key,
    field: backendColumn.key,
    label: backendColumn.label,
    type: backendColumn.type,
    sortable: backendColumn.sortable ?? false,
    width: backendColumn.width,
    align: backendColumn.align ?? 'left',
    format: backendColumn.format,
    visible: backendColumn.visible ?? true,
  };
}

/**
 * Transform filter schema
 */
function transformFilter(backendFilter: BackendFilterSchema): FrontendFilterSchema {
  return {
    id: backendFilter.key,
    field: backendFilter.key,
    type: backendFilter.type,
    label: backendFilter.label,
    placeholder: backendFilter.placeholder,
    options: backendFilter.options,
    dataSource: backendFilter.dataSource,
    valueKey: backendFilter.valueKey ?? 'id',
    labelKey: backendFilter.labelKey ?? 'name',
    defaultValue: backendFilter.defaultValue,
  };
}

/**
 * Transform layout schema
 */
function transformLayout(backendLayout: BackendLayoutSchema): FrontendLayoutSchema {
  return {
    type: backendLayout.type,
    tabs: backendLayout.tabs?.map(transformTab),
    sections: backendLayout.sections?.map(transformSection),
    fields: backendLayout.fields?.map(transformField),
  };
}

/**
 * Transform tab schema
 */
function transformTab(backendTab: BackendTabSchema): FrontendTabSchema {
  return {
    id: backendTab.key,
    label: backendTab.label,
    icon: backendTab.icon,
    sections: backendTab.sections?.map(transformSection) || [],
  };
}

/**
 * Transform section schema
 */
function transformSection(backendSection: BackendSectionSchema): FrontendSectionSchema {
  return {
    id: backendSection.key,
    title: backendSection.label,
    description: backendSection.description,
    fields: backendSection.fields.map(transformField),
    collapsible: backendSection.collapsible ?? false,
    defaultCollapsed: backendSection.defaultCollapsed ?? false,
  };
}

/**
 * Transform field schema
 */
function transformField(backendField: BackendFieldSchema): FrontendFieldSchema {
  // Handle both 'key' and 'name' from backend
  const fieldName = backendField.name || backendField.key;
  
  return {
    id: backendField.key,
    name: fieldName,
    type: backendField.type,
    label: backendField.label,
    placeholder: backendField.placeholder,
    helpText: backendField.help_text, // Transform snake_case to camelCase
    required: backendField.required ?? false,
    disabled: backendField.disabled ?? false,
    readonly: backendField.readonly ?? false,
    defaultValue: backendField.default_value, // Transform snake_case to camelCase
    validation: backendField.validation,
    options: backendField.options,
    dataSource: backendField.data_source, // Transform snake_case to camelCase
    valueKey: backendField.value_key ?? 'id', // Transform snake_case to camelCase
    labelKey: backendField.label_key ?? 'name', // Transform snake_case to camelCase
    conditional: backendField.conditional,
  };
}

/**
 * Transform action schema
 */
function transformAction(backendAction: BackendActionSchema): FrontendActionSchema {
  return {
    id: backendAction.key,
    label: backendAction.label,
    type: backendAction.type,
    variant: backendAction.variant ?? 'default',
    icon: backendAction.icon,
    route: backendAction.route,
    endpoint: backendAction.endpoint,
    method: backendAction.method,
    confirmation: backendAction.confirmation,
    disabled: backendAction.disabled ?? false,
    visible: backendAction.visible ?? true,
    subActions: backendAction.sub_actions?.map(transformAction),
  };
}

/**
 * Transform widget schema
 */
function transformWidget(backendWidget: BackendWidgetSchema): FrontendWidgetSchema {
  return {
    id: backendWidget.key,
    type: backendWidget.type,
    title: backendWidget.title || backendWidget.label || '',
    icon: backendWidget.icon,
    color: backendWidget.color,
    dataSource: backendWidget.dataSource,
    valueKey: backendWidget.valueKey ?? 'value',
    chartType: backendWidget.chartType,
    config: backendWidget.config ?? {},
  };
}

/**
 * Validate backend schema structure
 * 
 * @param data - Raw data from API
 * @returns True if valid backend schema
 */
export function isValidBackendSchema(data: any): data is BackendUISchema {
  return (
    data &&
    typeof data === 'object' &&
    typeof data.resource === 'string' &&
    typeof data.scene === 'string' &&
    typeof data.endpoint === 'string'
  );
}

/**
 * Safe schema transformation with validation
 * 
 * @param data - Raw data from API
 * @returns Transformed schema or null if invalid
 */
export function safeTransformSchema(data: any): FrontendUISchema | null {
  if (!isValidBackendSchema(data)) {
    console.error('[SDUI] Invalid backend schema:', data);
    return null;
  }
  
  try {
    return transformSchema(data);
  } catch (error) {
    console.error('[SDUI] Schema transformation error:', error);
    return null;
  }
}
