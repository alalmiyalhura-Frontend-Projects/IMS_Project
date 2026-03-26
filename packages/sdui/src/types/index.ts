/**
 * SDUI Types
 * 
 * Centralized type exports for the SDUI system.
 * 
 * @module sdui/types
 */

// Backend types (what API sends)
export type {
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
} from './backend-schema.types';

// Frontend types (what components expect)
export type {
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
} from './frontend-schema.types';
export * from './form-builder.type';
