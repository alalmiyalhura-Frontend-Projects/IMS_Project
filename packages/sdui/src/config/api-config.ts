/**
 * API Configuration
 *
 * Centralized API configuration that can be initialized from the consuming app.
 * This allows the SDUI package to work without direct access to import.meta.env.
 *
 * @module sdui/config/api-config
 */

/**
 * API Configuration Interface
 */
export interface ApiConfig {
  /** Base API URL */
  baseUrl: string;
  /** Request timeout in milliseconds */
  timeout?: number;
  /** Function to get auth token */
  getAuthToken?: () => string | null;
}

/**
 * Default API Configuration
 */
const DEFAULT_CONFIG: ApiConfig = {
  baseUrl: "https://ims.areej.aait-d.com/api/v1",
  timeout: 30000,
};

/**
 * Current API Configuration
 */
let currentConfig: ApiConfig = { ...DEFAULT_CONFIG };

/**
 * Initialize API Configuration
 *
 * Should be called once at app startup before using any SDUI hooks.
 *
 * @param config - API configuration
 *
 * @example
 * ```tsx
 * // In your app's entry point (main.tsx or App.tsx)
 * import { initApiConfig } from '@repo/sdui';
 * import { authStorage } from '@/utils/storage';
 *
 * initApiConfig({
 *   baseUrl: import.meta.env.VITE_API_URL || 'https://ims.areej.aait-d.com/api/v1',
 *   timeout: 30000,
 *   getAuthToken: () => authStorage.getToken(),
 * });
 * ```
 */
export function initApiConfig(config: Partial<ApiConfig>): void {
  currentConfig = {
    ...DEFAULT_CONFIG,
    ...config,
  };
}

/**
 * Get Current API Configuration
 *
 * @returns Current API configuration
 */
export function getApiConfig(): ApiConfig {
  return currentConfig;
}

/**
 * UI Endpoints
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
