/**
 * Data Source Parser Utility
 * 
 * Parses dataSource strings from UI schemas into Refine-compatible formats.
 * Supports URL-style query parameters for filtering.
 * 
 * @module sdui/utils/dataSourceParser
 */

import type { CrudFilter } from "@refinedev/core";

/**
 * Parsed data source result
 */
export interface ParsedDataSource {
  /** Resource name (e.g., 'users', 'facilities') */
  resource: string;
  /** Filters extracted from query parameters */
  filters: CrudFilter[];
  /** Original query parameters as object */
  params: Record<string, string>;
}

/**
 * Parse data source string
 * 
 * Converts dataSource strings like "users?role=inspector&status=active"
 * into structured format with resource name and filters.
 * 
 * @param dataSource - Data source string from schema
 * @returns Parsed data source with resource and filters
 * 
 * @example
 * ```ts
 * const parsed = parseDataSource('users?role=inspector');
 * // Returns:
 * // {
 * //   resource: 'users',
 * //   filters: [{ field: 'role', operator: 'eq', value: 'inspector' }],
 * //   params: { role: 'inspector' }
 * // }
 * ```
 * 
 * @example
 * ```ts
 * const parsed = parseDataSource('facilities');
 * // Returns:
 * // {
 * //   resource: 'facilities',
 * //   filters: [],
 * //   params: {}
 * // }
 * ```
 */
export function parseDataSource(dataSource: string): ParsedDataSource {
  // Handle empty or invalid input
  if (!dataSource || typeof dataSource !== 'string') {
    return {
      resource: '',
      filters: [],
      params: {},
    };
  }

  // Split by '?' to separate resource from query params
  const [resource, queryString] = dataSource.split('?');

  // Ensure resource is defined
  const resourceName = resource?.trim() || '';

  // If no query string, return just the resource
  if (!queryString) {
    return {
      resource: resourceName,
      filters: [],
      params: {},
    };
  }

  // Parse query parameters
  const params: Record<string, string> = {};
  const filters: CrudFilter[] = [];

  queryString.split('&').forEach((param) => {
    const [key, value] = param.split('=');
    if (key && value) {
      const decodedKey = decodeURIComponent(key);
      const decodedValue = decodeURIComponent(value);
      
      params[decodedKey] = decodedValue;
      
      // Convert to Refine filter format
      filters.push({
        field: decodedKey,
        operator: 'eq',
        value: decodedValue,
      });
    }
  });

  return {
    resource: resourceName,
    filters,
    params,
  };
}

/**
 * Check if data source has filters
 * 
 * @param dataSource - Data source string
 * @returns True if data source contains query parameters
 * 
 * @example
 * ```ts
 * hasFilters('users?role=inspector'); // true
 * hasFilters('facilities'); // false
 * ```
 */
export function hasFilters(dataSource: string): boolean {
  return dataSource?.includes('?') || false;
}

/**
 * Get resource name from data source
 * 
 * Quick utility to extract just the resource name without parsing filters.
 * 
 * @param dataSource - Data source string
 * @returns Resource name
 * 
 * @example
 * ```ts
 * getResourceName('users?role=inspector'); // 'users'
 * getResourceName('facilities'); // 'facilities'
 * ```
 */
export function getResourceName(dataSource: string): string {
  if (!dataSource) return '';
  const parts = dataSource.split('?');
  return parts[0]?.trim() || '';
}

/**
 * Build data source string
 * 
 * Utility to construct dataSource strings from components.
 * Useful for dynamic data source generation.
 * 
 * @param resource - Resource name
 * @param params - Query parameters
 * @returns Data source string
 * 
 * @example
 * ```ts
 * buildDataSource('users', { role: 'inspector', status: 'active' });
 * // Returns: 'users?role=inspector&status=active'
 * ```
 */
export function buildDataSource(
  resource: string,
  params?: Record<string, string | number | boolean>
): string {
  if (!params || Object.keys(params).length === 0) {
    return resource;
  }

  const queryString = Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');

  return `${resource}?${queryString}`;
}
