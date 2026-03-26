/**
 * Permission Mapping Configuration
 * 
 * This file defines the mapping between Refine resources/actions and backend permissions.
 * It's used by the Access Control Provider to determine if a user has permission to perform
 * specific actions on resources.
 * 
 * Structure:
 * - Key: Resource name (matches Refine resource identifier)
 * - Value: Object mapping Refine actions (list, create, edit, show, delete) to backend permission strings
 * 
 * Backend Permission Format: "resource.action"
 * Examples: "visits.read", "facilities.create", "users.delete"
 * 
 * Wildcard Permissions:
 * - "*" or "*.read" or "*.view" or "*.list" = Full access to all resources
 * - These are typically assigned to admin/owner roles
 * 
 * @see frontend/src/providers/accessControlProvider.ts
 */

import { getUserPermissions } from "./user.util";

/**
 * Type definition for permission mapping structure
 */
export type PermissionMap = Record<string, ResourcePermissions>;
export type ResourcePermissions = Partial<Record<PermissionAction, string>>;
export type PermissionAction = "list" | "create" | "edit" | "show" | "delete";

/**
 * Wildcard permissions that grant full access
 * Users with any of these permissions have access to all resources
 */
export const WILDCARD_PERMISSIONS = [
  "*",           // Full wildcard
  "*.read",      // Read all
  "*.view",      // View all
  "*.list",      // List all
] as const;

/**
 * Check if a permission string is a wildcard permission
 * 
 * @param permission - The permission string to check
 * @returns True if the permission is a wildcard permission
 */
export function isWildcardPermission(permission: string): boolean {
  return WILDCARD_PERMISSIONS.includes(permission as any);
}

/**
 * Check if user has any wildcard permissions
 * 
 * @returns True if user has any wildcard permission
 */
export function hasWildcardPermission(): boolean {
  const permissions = getUserPermissions();
  return permissions.some(isWildcardPermission);
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(permission: string): boolean {
  const permissions = getUserPermissions();
  return permissions.includes(permission) || hasWildcardPermission();
}

/**
 * Check if user has any of the specified permissions
 */
export function hasAnyPermission(permissions: string[]): boolean {
  return permissions.some(permission => hasPermission(permission));
}

/**
 * Check if user has all of the specified permissions
 */
export function hasAllPermissions(permissions: string[]): boolean {
  return permissions.every(permission => hasPermission(permission));
}
