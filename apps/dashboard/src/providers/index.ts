/**
 * Providers Module
 * 
 * Central export point for all application providers.
 * 
 * @module providers
 */

// Main App Provider (consolidates all providers)
export { AppProvider } from "./app-provider";

// Individual Providers (for direct access if needed)
export { authProvider } from "./auth-provider";
export { dataProvider } from "./data-provider";
export { realtimeProvider } from "./realtime-provider";
export { auditLogProvider } from "./audit-log-provider";
export { accessControlProvider } from "./access-control-provider";

// Axios Instance
export { axiosInstance } from "./axios-instance";