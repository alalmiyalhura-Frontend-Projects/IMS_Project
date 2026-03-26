/**
 * Fetches and formats options for select fields from dynamic data sources.
 * Automatically parses filters from dataSource query parameters.
 * Supports infinite scroll with proper accumulation.
 *
 * @see {@link useSelectOptions}
 */
export * from "./use-select-options";

/**
 * Hook for fetching API resources dynamically based on user permissions.
 * Transforms backend resource definitions into Refine-compatible format.
 * Automatically generates routes and navigation items.
 *
 * @see {@link useApiResources}
 */
export * from "./use-resource";

export * from "./use-api-resource";
