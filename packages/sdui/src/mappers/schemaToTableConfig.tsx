/**
 * Schema to Table Config Mapper
 * 
 * Converts frontend UI schema to table/data-grid configuration.
 * Maps columns, filters, sorting, pagination, and actions.
 * 
 * This mapper enables dynamic table generation from server-driven schemas,
 * working with refine's useTable hook and the DataTable component.
 * 
 * @module sdui/mappers/schemaToTableConfig
 */

import { ColumnDef } from '@tanstack/react-table';
import { SchemaField, UISchema, ColumnType } from '../core/types';
import { Badge } from "@vivtel/ui/base";
import { format } from 'date-fns';
import type { FrontendUISchema, FrontendColumnSchema, FrontendFilterSchema } from '../types/frontend-schema.types';

/**
 * Table configuration for DataTable component
 */
export interface TableConfig {
  /** Column definitions */
  columns: ColumnDef<any>[];
  /** Filter fields */
  filters: FrontendFilterSchema[];
  /** Enable pagination */
  enablePagination: boolean;
  /** Page size */
  pageSize: number;
  /** Page size options */
  pageSizeOptions: number[];
  /** Enable sorting */
  enableSorting: boolean;
  /** Default sort */
  defaultSort?: {
    field: string;
    order: 'asc' | 'desc';
  } | [string, 'asc' | 'desc'];
  /** Enable row selection */
  enableRowSelection: boolean;
  /** Selection type */
  selectionType?: 'checkbox' | 'radio';
}

/**
 * Format cell value based on column type
 * 
 * Applies appropriate formatting for different data types
 * 
 * @param value - Cell value
 * @param type - Column type
 * @returns Formatted value or React element
 */
function formatCellValue(value: any, type?: ColumnType): React.ReactNode {
  if (value === null || value === undefined) {
    return '-';
  }

  switch (type) {
    case 'status':
      // Status badges with color variants
      const statusVariants: Record<string, any> = {
        assigned: 'secondary',
        in_progress: 'default',
        on_hold: 'outline',
        submitted: 'secondary',
        under_review: 'secondary',
        under_approval: 'secondary',
        approved: 'default',
        cancelled: 'destructive',
        active: 'default',
        inactive: 'outline',
        pending: 'secondary',
        completed: 'default',
      };
      const variant = statusVariants[String(value).toLowerCase()] || 'outline';
      return <Badge variant={variant}>{String(value).replace(/_/g, ' ')}</Badge>;

    case 'badge':
      // Priority badges with color variants
      const priorityVariants: Record<string, any> = {
        normal: 'outline',
        high: 'secondary',
        critical: 'destructive',
        low: 'outline',
      };
      const priorityVariant = priorityVariants[String(value).toLowerCase()] || 'outline';
      return <Badge variant={priorityVariant}>{String(value)}</Badge>;

    case 'date':
      try {
        return format(new Date(value), 'MMM dd, yyyy');
      } catch {
        return String(value);
      }

    case 'datetime':
      try {
        return format(new Date(value), 'MMM dd, yyyy HH:mm');
      } catch {
        return String(value);
      }

    case 'number':
      return typeof value === 'number' ? value.toLocaleString() : String(value);

    case 'currency':
      return typeof value === 'number'
        ? new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
          }).format(value)
        : String(value);

    case 'boolean':
      return value ? 'Yes' : 'No';

    case 'text':
    default:
      return String(value);
  }
}

/**
 * Convert schema column to TanStack Table column definition
 * 
 * Maps column properties and applies appropriate cell rendering
 * 
 * @param schemaColumn - Frontend schema column
 * @returns TanStack Table column definition
 * 
 * @example
 * ```ts
 * const column = mapSchemaColumn({
 *   id: 'email',
 *   field: 'email',
 *   label: 'Email Address',
 *   sortable: true,
 *   type: 'text'
 * });
 * ```
 */
function mapSchemaColumn(schemaColumn: FrontendColumnSchema): ColumnDef<any> {
  return {
    accessorKey: schemaColumn.field,
    header: schemaColumn.label,
    enableSorting: schemaColumn.sortable,
    size: schemaColumn.width,
    cell: ({ row, getValue }) => {
      // Try getValue first (standard accessor)
      let value = getValue();
      
      // If undefined, try direct access from row.original
      if (value === undefined || value === null) {
        value = row.original[schemaColumn.field];
      }
      
      // Debug logging for troubleshooting
      if (value === undefined || value === null) {
        console.log(`[Column ${schemaColumn.field}] No value found. Row data:`, row.original);
      }
      
      return formatCellValue(value, schemaColumn.type as ColumnType);
    },
  };
}

/**
 * Convert UI schema to table configuration
 * 
 * Main mapper function that converts complete schema to table config.
 * Extracts columns, filters, pagination, and sorting settings.
 * 
 * @param schema - Frontend UI schema
 * @returns Table configuration
 * 
 * @example
 * ```tsx
 * function UsersList() {
 *   const { schema } = useSchema('users', 'list');
 *   
 *   if (!schema) return null;
 *   
 *   const tableConfig = schemaToTableConfig(schema);
 *   
 *   return (
 *     <DataTable
 *       columns={tableConfig.columns}
 *       data={data}
 *       pagination={tableConfig.enablePagination}
 *     />
 *   );
 * }
 * ```
 */
export function schemaToTableConfig(schema: FrontendUISchema): TableConfig {
  if (!schema.table) {
    throw new Error('Schema does not contain table configuration');
  }

  const { table } = schema;

  // Map columns
  const columns = table.columns.map(mapSchemaColumn);

  // Extract pagination settings
  const enablePagination = table.pagination.enabled;
  const pageSize = table.pagination.pageSize;
  const pageSizeOptions = table.pagination.pageSizeOptions;

  // Extract sorting settings
  const enableSorting = table.sorting.enabled;
  const defaultSort = table.sorting.defaultSort;

  // Extract selection settings
  const enableRowSelection = table.selection.enabled;
  const selectionType = table.selection.type;

  return {
    columns,
    filters: schema.filters || [],
    enablePagination,
    pageSize,
    pageSizeOptions,
    enableSorting,
    defaultSort,
    enableRowSelection,
    selectionType,
  };
}

/**
 * Get initial table state from config
 * 
 * Generates initial state for TanStack Table based on config
 * 
 * @param config - Table configuration
 * @returns Initial table state
 * 
 * @example
 * ```tsx
 * const config = schemaToTableConfig(schema);
 * const initialState = getInitialTableState(config);
 * 
 * const table = useReactTable({
 *   data,
 *   columns: config.columns,
 *   initialState,
 * });
 * ```
 */
export function getInitialTableState(config: TableConfig) {
  return {
    pagination: {
      pageIndex: 0,
      pageSize: config.pageSize,
    },
    sorting: config.defaultSort
      ? [
          {
            id: Array.isArray(config.defaultSort) ? config.defaultSort[0] : config.defaultSort.field,
            desc: Array.isArray(config.defaultSort) ? config.defaultSort[1] === 'desc' : config.defaultSort.order === 'desc',
          },
        ]
      : [],
  };
}

/**
 * Convert filter fields to refine filter format
 * 
 * Maps schema filters to refine's CrudFilters format
 * 
 * @param filters - Frontend schema filter fields
 * @param values - Filter values from form
 * @returns Refine CrudFilters array
 * 
 * @example
 * ```ts
 * const filters = convertFiltersToRefineFormat(
 *   schema.filters,
 *   { search: 'john', role: 'admin' }
 * );
 * // Returns: [
 * //   { field: 'search', operator: 'contains', value: 'john' },
 * //   { field: 'role', operator: 'eq', value: 'admin' }
 * // ]
 * ```
 */
export function convertFiltersToRefineFormat(
  filters: FrontendFilterSchema[],
  values: Record<string, any>
): Array<{ field: string; operator: string; value: any }> {
  const refineFilters: Array<{ field: string; operator: string; value: any }> = [];

  for (const filter of filters) {
    const value = values[filter.field];

    // Skip empty values
    if (value === undefined || value === null || value === '') {
      continue;
    }

    // Determine operator based on field type
    let operator = 'eq';

    if (filter.type === 'text' && filter.field === 'search') {
      operator = 'contains';
    } else if (filter.type === 'daterange') {
      // Handle date range filters
      if (value.from) {
        refineFilters.push({
          field: filter.field,
          operator: 'gte',
          value: value.from,
        });
      }
      if (value.to) {
        refineFilters.push({
          field: filter.field,
          operator: 'lte',
          value: value.to,
        });
      }
      continue;
    }

    refineFilters.push({
      field: filter.field,
      operator,
      value,
    });
  }

  return refineFilters;
}

/**
 * Validate table config
 * 
 * Checks if table config is valid
 * 
 * @param config - Table configuration
 * @returns True if valid
 */
export function validateTableConfig(config: TableConfig): boolean {
  if (!config.columns || config.columns.length === 0) {
    console.error('Table config missing columns');
    return false;
  }

  return true;
}
