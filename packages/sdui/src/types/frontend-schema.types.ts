/**
 * Frontend Schema Types
 * 
 * These types represent what the frontend components expect.
 * These should remain stable even if backend changes.
 * 
 * @module sdui/types/frontend-schema
 */

/**
 * Frontend UI Schema
 * Normalized schema structure for components
 */
export interface FrontendUISchema {
  resource: string;
  label: string;
  endpoint: string;
  scene: string;
  
  // List scene
  table?: FrontendTableSchema;
  filters?: FrontendFilterSchema[];
  
  // Form scene
  layout?: FrontendLayoutSchema;
  
  // Common
  actions?: FrontendActionSchema[];
  widgets?: FrontendWidgetSchema[];
  
  // Search configuration
  search?: {
    enabled: boolean;
    placeholder?: string;
    fields?: string[];
    debounce?: number;
  };
  
  // Breadcrumbs
  breadcrumbs?: {
    items: Array<{
      label: string;
      url: string;
      icon?: string;
    }>;
    separator?: string;
  };
  
  // Data source configuration
  dataSource?: {
    endpoint: string;
    method: string;
  };
  
  // Empty state
  emptyState?: {
    title: string;
    description: string;
    icon?: string;
  };
  
  // Permissions
  permissions?: {
    canCreate?: boolean;
    canEdit?: boolean;
    canDelete?: boolean;
    canExport?: boolean;
    canBulkDelete?: boolean;
    canAssign?: boolean;
    canReview?: boolean;
    canApprove?: boolean;
  };
  
  // Refresh configuration
  refresh?: {
    enabled: boolean;
    interval?: number | null;
  };
  
  // Column visibility
  columnVisibility?: {
    enabled: boolean;
  };
  
  // Quick filters
  quickFilters?: Array<{
    label: string;
    filters: Record<string, any>;
  }>;
}

/**
 * Frontend Table Schema
 */
export interface FrontendTableSchema {
  columns: FrontendColumnSchema[];
  pagination: {
    enabled: boolean;
    pageSize: number;
    pageSizeOptions: number[];
  };
  sorting: {
    enabled: boolean;
    defaultSort?: { field: string; order: 'asc' | 'desc' } | [string, 'asc' | 'desc'];
  };
  selection: {
    enabled: boolean;
    type: 'checkbox' | 'radio';
  };
  rowActions: FrontendActionSchema[];
}

/**
 * Frontend Column Schema
 */
export interface FrontendColumnSchema {
  id: string;
  field: string;
  label: string;
  type: string;
  sortable: boolean;
  width?: number;
  align: 'left' | 'center' | 'right';
  format?: string;
  visible: boolean;
}

/**
 * Frontend Filter Schema
 */
export interface FrontendFilterSchema {
  id: string;
  field: string;
  type: string;
  label: string;
  placeholder?: string;
  options?: Array<{ value: string | number; label: string }>;
  dataSource?: string;
  valueKey: string;
  labelKey: string;
  defaultValue?: any;
}

/**
 * Frontend Layout Schema
 */
export interface FrontendLayoutSchema {
  type: 'simple' | 'sections' | 'tabs';
  tabs?: FrontendTabSchema[];
  sections?: FrontendSectionSchema[];
  fields?: FrontendFieldSchema[];
}

/**
 * Frontend Tab Schema
 */
export interface FrontendTabSchema {
  id: string;
  label: string;
  icon?: string;
  sections: FrontendSectionSchema[];
}

/**
 * Frontend Section Schema
 */
export interface FrontendSectionSchema {
  id: string;
  title: string;
  description?: string;
  fields: FrontendFieldSchema[];
  collapsible: boolean;
  defaultCollapsed: boolean;
}

/**
 * Frontend Field Schema
 */
export interface FrontendFieldSchema {
  id: string;
  name: string;
  type: string;
  label: string;
  placeholder?: string;
  helpText?: string;
  required: boolean;
  disabled: boolean;
  readonly: boolean;
  defaultValue?: any;
  validation?: string[];
  options?: Array<{ value: string | number; label: string }>;
  dataSource?: string;
  valueKey: string;
  labelKey: string;
  conditional?: {
    field: string;
    operator: string;
    value: any;
  };
}

/**
 * Frontend Action Schema
 */
export interface FrontendActionSchema {
  id: string;
  key?: string;
  label: string;
  type: string;
  variant: string;
  icon?: string;
  route?: string;
  endpoint?: string;
  method?: string;
  confirmation?: string | {
    title: string;
    message: string;
  };
  disabled: boolean;
  visible: boolean;
  subActions?: FrontendActionSchema[];
  action?: {
    type: string;
    endpoint: string;
    method: string;
  };
}

/**
 * Frontend Widget Schema
 */
export interface FrontendWidgetSchema {
  id: string;
  type: string;
  title: string;
  icon?: string;
  color?: string;
  dataSource?: string;
  valueKey: string;
  chartType?: string;
  config: Record<string, any>;
}
