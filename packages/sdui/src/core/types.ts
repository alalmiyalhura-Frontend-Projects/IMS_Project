/**
 * SDUI Core Type Definitions
 *
 * Type definitions that match the backend SDUI schema structure.
 * These types ensure type safety when working with server-driven UI schemas.
 *
 * @module sdui/core/types
 */

import { Scene } from "@/enums";

/**
 * Scene type alias
 *
 * Alias for Scene enum for backward compatibility
 */
export type SceneType = Scene;

/**
 * Supported field types for form inputs
 */
export type FieldType =
  | "text"
  | "email"
  | "password"
  | "number"
  | "select"
  | "multiselect"
  | "date"
  | "datetime"
  | "time"
  | "textarea"
  | "checkbox"
  | "radio"
  | "switch"
  | "file"
  | "image"
  | "richtext"
  | "relation"
  | "json"
  | "color"
  | "url"
  | "phone"
  | "hidden";

/**
 * Column types for table display
 */
export type ColumnType =
  | "text"
  | "badge"
  | "status"
  | "date"
  | "datetime"
  | "number"
  | "currency"
  | "boolean";

/**
 * Widget types for analytics/dashboard views
 */
export type WidgetType = "metric" | "chart" | "table" | "list" | "custom";

/**
 * Chart types for chart widgets
 */
export type ChartType = "line" | "bar" | "area" | "pie" | "donut" | "scatter";

/**
 * Action types
 *
 * - button: Standard button action
 * - submit: Form submit action
 * - row: Action on table row
 * - bulk: Action on multiple selected rows
 * - dropdown: Dropdown menu with sub-actions
 * - divider: Visual separator in menus
 */
export type ActionType =
  | "button"
  | "submit"
  | "row"
  | "bulk"
  | "dropdown"
  | "divider";

/**
 * HTTP methods for API calls
 */
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/**
 * Button variants matching shadcn/ui button variants
 */
export type ButtonVariant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link"
  | "primary"
  | "danger";

/**
 * Resource configuration from registry
 *
 * Defines a resource with its available scenes and metadata
 */
export interface ResourceConfig {
  /** Unique resource name (e.g., 'users', 'visits') */
  name: string;
  /** Display label */
  label: string;
  /** Icon name (lucide-react icon) */
  icon: string;
  /** Available scenes for this resource */
  scenes: Scene[];
  /** API endpoint base path */
  endpoint: string;
}

/**
 * Registry response from backend
 *
 * Contains all available resources and user context
 */
export interface RegistryResponse {
  /** Available resources for the current user */
  resources: Record<string, ResourceConfig>;
  /** Current user information */
  user: {
    id: number | null;
    role: string | null;
    permissions: string[];
  };
}

/**
 * Field definition in schema
 *
 * Defines a form field with all its properties
 */
export interface SchemaField {
  /** Field key/name */
  key: string;
  /** Field type */
  type: FieldType;
  /** Display label */
  label: string;
  /** Is field required */
  required?: boolean;
  /** Is field disabled */
  disabled?: boolean;
  /** Placeholder text */
  placeholder?: string;
  /** Help text */
  helpText?: string;
  /** Default value */
  defaultValue?: any;
  /** Select options (for select/radio fields) */
  options?: Array<{ value: string | number; label: string }>;
  /** Dynamic data source URL */
  dataSource?: string;
  /** Value key for dynamic data source */
  valueKey?: string;
  /** Label key for dynamic data source */
  labelKey?: string;
  /** Number of rows (for textarea) */
  rows?: number;
  /** Minimum value */
  min?: number | string;
  /** Maximum value */
  max?: number | string;
  /** Step value (for number fields) */
  step?: number;
}

/**
 * Column definition for table views
 *
 * Defines how a column should be displayed in a table
 */
export interface SchemaColumn {
  /** Column key (maps to data field) */
  key: string;
  /** Display label */
  label: string;
  /** Is column sortable */
  sortable?: boolean;
  /** Column type for rendering */
  type?: ColumnType;
  /** Fixed width in pixels */
  width?: number;
}

/**
 * Section definition
 *
 * Groups related fields together
 */
export interface SchemaSection {
  /** Section key */
  key: string;
  /** Section label */
  label: string;
  /** Fields in this section */
  fields: SchemaField[];
  /** Widgets in this section (for analytics) */
  widgets?: SchemaWidget[];
}

/**
 * Tab definition
 *
 * Organizes content into tabs
 */
export interface SchemaTab {
  /** Tab key */
  key: string;
  /** Tab label */
  label: string;
  /** Sections in this tab */
  sections: SchemaSection[];
}

/**
 * Layout configuration
 *
 * Defines the structure of the UI
 */
export interface SchemaLayout {
  /** Layout type */
  type: "default" | "custom";
  /** Tabs (if using tabbed layout) */
  tabs: SchemaTab[];
}

/**
 * Action definition
 *
 * Defines an action (button, form submit, etc.)
 */
export interface SchemaAction {
  /** Action key */
  key: string;
  /** Display label */
  label: string;
  /** Action type */
  type: ActionType;
  /** Button variant */
  variant?: ButtonVariant;
  /** Icon name */
  icon?: string;
  /** Confirmation message */
  confirmation?: string;
  /** API endpoint (for API actions) */
  endpoint?: string;
  /** HTTP method */
  method?: HttpMethod;
  /** Route to navigate to */
  route?: string;
  /** Description for dropdown items */
  description?: string;
  /** Sub-actions for dropdown menus */
  sub_actions?: SchemaAction[];
  /** Open in new window */
  new_window?: boolean;
}

/**
 * Table configuration for list views
 *
 * Defines table structure, pagination, sorting, etc.
 */
export interface SchemaTable {
  /** Column definitions */
  columns: SchemaColumn[];
  /** Pagination configuration */
  pagination: {
    enabled: boolean;
    pageSize: number;
    pageSizeOptions: number[];
  };
  /** Sorting configuration */
  sorting: {
    enabled: boolean;
    defaultSort: [string, "asc" | "desc"];
  };
  /** Selection configuration */
  selection?: {
    enabled: boolean;
    type: "checkbox" | "radio";
  };
  /** Row actions */
  rowActions: SchemaAction[];
}

/**
 * Widget configuration for analytics views
 *
 * Defines a widget (metric, chart, etc.)
 */
export interface SchemaWidget {
  /** Widget type */
  type: WidgetType;
  /** Widget key */
  key: string;
  /** Display label */
  label?: string;
  /** Data source URL */
  dataSource?: string;
  /** Value key (for metrics) */
  valueKey?: string;
  /** Icon name (for metrics) */
  icon?: string;
  /** Color (for metrics) */
  color?: string;
  /** Chart type (for chart widgets) */
  chartType?: ChartType;
  /** X-axis key (for charts) */
  xKey?: string;
  /** Y-axis key (for charts) */
  yKey?: string;
  /** Additional configuration */
  config?: Record<string, any>;
}

/**
 * Data source configuration
 *
 * Defines how to load data for a scene
 */
export interface SchemaDataSource {
  /** API endpoint */
  endpoint: string;
  /** HTTP method */
  method: HttpMethod;
}

/**
 * Complete UI Schema
 *
 * The main schema object returned by the backend for a specific resource and scene
 */
export interface UISchema {
  /** Schema version */
  version: string;
  /** Resource name */
  resource: string;
  /** Scene type */
  scene: Scene;
  /** Display label */
  label: string;
  /** API endpoint */
  endpoint: string;
  /** Layout configuration (for form/show scenes) */
  layout?: SchemaLayout;
  /** Table configuration (for list scenes) */
  table?: SchemaTable;
  /** Filters (for list scenes) */
  filters?: SchemaField[];
  /** Widgets (for list/analytics scenes) */
  widgets?: SchemaWidget[];
  /** Actions */
  actions: SchemaAction[];
  /** Data source (for edit/show scenes) */
  dataSource?: SchemaDataSource;
  /** Metadata */
  meta?: {
    timestamp: string;
    [key: string]: any;
  };
}

/**
 * Schema response from API
 *
 * Wrapper for schema with success flag and metadata
 */
export interface SchemaResponse {
  /** Success flag */
  success: boolean;
  /** Schema data */
  data: UISchema;
  /** Metadata */
  meta?: {
    resource: string;
    scene: string;
    version: string;
    etag: string;
  };
}

/**
 * Schema cache entry
 *
 * Cached schema with metadata
 */
export interface SchemaCacheEntry {
  /** Cached schema */
  schema: UISchema;
  /** ETag for cache validation */
  etag: string;
  /** Timestamp when cached */
  timestamp: number;
  /** Expiry time in milliseconds */
  expiresAt: number;
}

/**
 * Action execution payload
 *
 * Data sent when executing an action
 */
export interface ActionExecutionPayload {
  /** Selected IDs (for bulk actions) */
  ids?: (string | number)[];
  /** Additional payload data */
  payload?: Record<string, any>;
}

/**
 * Action execution response
 *
 * Response from action execution
 */
export interface ActionExecutionResponse {
  /** Success flag */
  success: boolean;
  /** Response data */
  data?: any;
  /** Error message */
  message?: string;
}
