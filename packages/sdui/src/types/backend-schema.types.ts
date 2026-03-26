/**
 * Backend Schema Types
 * 
 * These types represent the exact structure of what the backend API sends.
 * If the backend changes, only update these types and the transformer.
 * 
 * @module sdui/types/backend-schema
 */

/**
 * Backend UI Schema Response
 * Raw schema structure from the API
 */
export interface BackendUISchema {
  resource: string;
  label: string;
  endpoint: string;
  scene: string;
  
  // List scene specific
  table?: BackendTableSchema;
  filters?: BackendFilterSchema[];
  
  // Form scene specific
  layout?: BackendLayoutSchema;
  
  // Common
  actions?: BackendActionSchema[];
  widgets?: BackendWidgetSchema[];
  
  // Metadata
  meta?: {
    resource: string;
    scene: string;
    version?: string;
    etag?: string;
    timestamp?: string;
  };
}

/**
 * Backend Table Schema
 */
export interface BackendTableSchema {
  columns: BackendColumnSchema[];
  pagination?: {
    enabled?: boolean;
    pageSize?: number;
    pageSizeOptions?: number[];
  };
  sorting?: {
    enabled?: boolean;
    defaultSort?: [string, 'asc' | 'desc'];
  };
  selection?: {
    enabled?: boolean;
    type?: 'checkbox' | 'radio';
  };
  rowActions?: BackendActionSchema[];
}

/**
 * Backend Column Schema
 */
export interface BackendColumnSchema {
  key: string;
  label: string;
  type: string;
  sortable?: boolean;
  width?: number;
  align?: 'left' | 'center' | 'right';
  format?: string;
  visible?: boolean;
}

/**
 * Backend Filter Schema
 */
export interface BackendFilterSchema {
  key: string;
  type: string;
  label: string;
  placeholder?: string;
  options?: Array<{ value: string | number; label: string }>;
  dataSource?: string;
  valueKey?: string;
  labelKey?: string;
  defaultValue?: any;
}

/**
 * Backend Layout Schema (for forms)
 */
export interface BackendLayoutSchema {
  type: 'simple' | 'sections' | 'tabs';
  tabs?: BackendTabSchema[];
  sections?: BackendSectionSchema[];
  fields?: BackendFieldSchema[];
}

/**
 * Backend Tab Schema
 */
export interface BackendTabSchema {
  key: string;
  label: string;
  icon?: string;
  sections?: BackendSectionSchema[];
}

/**
 * Backend Section Schema
 */
export interface BackendSectionSchema {
  key: string;
  label: string;
  description?: string;
  fields: BackendFieldSchema[];
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

/**
 * Backend Field Schema
 */
export interface BackendFieldSchema {
  key: string;
  name?: string; // Sometimes backend sends 'name' instead of 'key'
  type: string;
  label: string;
  placeholder?: string;
  help_text?: string; // Backend uses snake_case
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  default_value?: any; // Backend uses snake_case
  validation?: string[];
  options?: Array<{ value: string | number; label: string }>;
  data_source?: string; // Backend uses snake_case
  value_key?: string; // Backend uses snake_case
  label_key?: string; // Backend uses snake_case
  conditional?: {
    field: string;
    operator: string;
    value: any;
  };
}

/**
 * Backend Action Schema
 */
export interface BackendActionSchema {
  key: string;
  label: string;
  type: string;
  variant?: string;
  icon?: string;
  route?: string;
  endpoint?: string;
  method?: string;
  confirmation?: {
    title: string;
    message: string;
  };
  disabled?: boolean;
  visible?: boolean;
  sub_actions?: BackendActionSchema[];
}

/**
 * Backend Widget Schema
 */
export interface BackendWidgetSchema {
  type: string;
  key: string;
  label?: string;
  title?: string;
  icon?: string;
  color?: string;
  dataSource?: string;
  valueKey?: string;
  chartType?: string;
  config?: Record<string, any>;
}
