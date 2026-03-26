/**
 * API Constants
 *
 * Centralized API endpoints and paths for the application.
 * All API calls should use these constants instead of hardcoded strings.
 *
 * @module constants/api
 */

/**
 * API Base Configuration
 */
export const API_CONFIG = {
  /** Base API URL - configured via environment variable */
  BASE_URL:
    import.meta.env.VITE_API_URL || "https://ims.areej.aait-d.com/api/v1",

  /** API version */
  VERSION: "v1",

  /** Request timeout in milliseconds */
  TIMEOUT: 30000,
} as const;

/**
 * Authentication Endpoints
 */
export const AUTH_ENDPOINTS = {
  /** Login endpoint */
  LOGIN: "/auth/login",

  /** Logout endpoint */
  LOGOUT: "/auth/logout",

  /** Get current user endpoint */
  ME: "/auth/me",

  /** Forgot password endpoint */
  FORGOT_PASSWORD: "/auth/forgot-password",

  /** Reset password endpoint */
  RESET_PASSWORD: "/auth/reset-password",

  /** Refresh token endpoint */
  REFRESH_TOKEN: "/auth/refresh",

  /** Register endpoint */
  REGISTER: "/auth/register",
} as const;

/**
 * UI/SDUI Endpoints
 */
export const UI_ENDPOINTS = {
  /** Get all resources with scenes */
  RESOURCES: "/ui/resources",

  /** Get UI registry */
  REGISTRY: "/ui/registry",

  /** Get schema for resource and scene */
  SCHEMA: (resource: string, scene: string) =>
    `/ui/schema/${resource}/${scene}`,

  /** Execute action */
  ACTION: (resource: string, action: string) =>
    `/ui/action/${resource}/${action}`,
} as const;

/**
 * Audit Log Endpoints
 */
export const AUDIT_ENDPOINTS = {
  /** Get audit logs */
  LIST: "/audit-logs",

  /** Create audit log */
  CREATE: "/audit-logs",
} as const;

/**
 * Resource Endpoints
 *
 * Generic resource endpoints that can be used with any resource
 */
export const RESOURCE_ENDPOINTS = {
  /** List resources */
  LIST: (resource: string) => `/${resource}`,

  /** Get single resource */
  GET: (resource: string, id: string | number) => `/${resource}/${id}`,

  /** Create resource */
  CREATE: (resource: string) => `/${resource}`,

  /** Update resource */
  UPDATE: (resource: string, id: string | number) => `/${resource}/${id}`,

  /** Delete resource */
  DELETE: (resource: string, id: string | number) => `/${resource}/${id}`,

  /** Bulk delete resources */
  BULK_DELETE: (resource: string) => `/${resource}/bulk-delete`,

  /** Export resources */
  EXPORT: (resource: string) => `/${resource}/export`,

  /** Import resources */
  IMPORT: (resource: string) => `/${resource}/import`,
} as const;

/**
 * Dashboard Endpoints
 */
export const DASHBOARD_ENDPOINTS = {
  /** Get dashboard metrics */
  METRICS: "/dashboard/metrics",

  /** Get dashboard charts */
  CHARTS: "/dashboard/charts",

  /** Get visit trends */
  VISIT_TRENDS: "/dashboard/visit-trends",
} as const;

/**
 * Public Endpoints
 *
 * Endpoints that don't require authentication
 */
export const PUBLIC_ENDPOINTS = [
  AUTH_ENDPOINTS.LOGIN,
  AUTH_ENDPOINTS.REGISTER,
  AUTH_ENDPOINTS.FORGOT_PASSWORD,
  AUTH_ENDPOINTS.RESET_PASSWORD,
  AUTH_ENDPOINTS.REFRESH_TOKEN,
] as const;

/**
 * Check if an endpoint is public (doesn't require authentication)
 */
export function isPublicEndpoint(url: string): boolean {
  return PUBLIC_ENDPOINTS.some((endpoint) => url.includes(endpoint));
}

/**
 * Build full API URL
 */
export function buildApiUrl(endpoint: string): string {
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint.slice(1) : endpoint;
  return `${API_CONFIG.BASE_URL}/${cleanEndpoint}`;
}

/**
 * Replace path parameters in endpoint
 *
 * @example
 * ```ts
 * replacePathParams('/users/{id}/edit', { id: 123 })
 * // Returns: '/users/123/edit'
 * ```
 */
export function replacePathParams(
  endpoint: string,
  params: Record<string, string | number>,
): string {
  let result = endpoint;

  Object.entries(params).forEach(([key, value]) => {
    result = result.replace(`{${key}}`, String(value));
  });

  return result;
}
