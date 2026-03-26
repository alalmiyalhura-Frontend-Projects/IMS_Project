/**
 * Access Control Provider
 *
 * This module implements Refine's AccessControlProvider interface to handle
 * permission-based access control throughout the application.
 *
 * Key Features:
 * - Permission-based access control using dot notation (e.g., "visits.read")
 * - Resource and action-level permission control
 * - Wildcard permission support for admin users
 * - Configurable permission mapping via PERMISSION_MAP
 *
 * How it works:
 * 1. User logs in and receives user data with permissions array
 * 2. User data is stored in localStorage
 * 3. When checking permissions, we read from the stored user object
 * 4. No API calls are made - all permission data is in localStorage
 * 5. Permissions are checked against the PERMISSION_MAP configuration
 *
 * @see https://refine.dev/docs/api-reference/core/providers/accessControl-provider/
 */

import type { AccessControlProvider } from "@refinedev/core";

import { getUser, getUserPermissions } from "@/utils/user.util";
import { PERMISSION_MAP } from "@/constants/permission.constant";
import { hasWildcardPermission } from "@/utils/permissions.util";

/**
 * Access Control Provider Implementation
 *
 * This provider is used by Refine to check permissions before:
 * - Rendering UI elements (buttons, menu items, etc.)
 * - Allowing navigation to routes
 * - Performing actions (create, edit, delete)
 *
 * The `can` method is called frequently, so it must be fast.
 * That's why we read from the JWT token instead of making API calls.
 */
export const accessControlProvider: AccessControlProvider = {
  /**
   * Checks if the current user can perform an action on a resource
   *
   * This method is called by Refine components to determine:
   * - Should a button be enabled/disabled?
   * - Should a menu item be visible?
   * - Can the user navigate to a route?
   * - Can the user perform an action?
   *
   * @param params - Object containing resource, action, and optional params
   * @param params.resource - The resource being accessed (e.g., "visits", "facilities")
   * @param params.action - The action being performed (e.g., "list", "create", "edit", "delete")
   * @param params.params - Optional parameters (e.g., record ID for ownership checks)
   *
   * @returns Promise resolving to { can: boolean, reason?: string }
   *
   * @example
   * // Check if user can create a visit
   * const result = await can({ resource: "visits", action: "create" });
   * if (result.can) {
   *   // Show create button
   * }
   */
  can: async ({ resource, action, params }) => {
    try {
      // Get user data from localStorage
      const user = getUser();

      // No user means not authenticated
      if (!user) {
        return {
          can: false,
          reason: "Not authenticated",
        };
      }

      // Check for wildcard permissions (owner/admin access)
      // Users with wildcard permissions have access to everything
      if (hasWildcardPermission()) {
        return { can: true };
      }

      // Get user permissions
      const permissions = getUserPermissions();

      // Get the permission mapping for this resource
      const resourcePermissions = PERMISSION_MAP[resource || ""];

      if (!resourcePermissions) {
        // Resource not in permission map
        // Default behavior: deny access for security
        console.warn(
          `Resource "${resource}" not found in permission map. Denying by default.`,
        );
        return {
          can: false,
          reason: `Resource "${resource}" is not configured in the permission system.`,
        };
      }

      // Get the required permission for this action
      const requiredPermission =
        resourcePermissions[action as keyof typeof resourcePermissions];

      if (!requiredPermission) {
        // Action not in permission map for this resource
        // Default behavior: deny access for security
        console.warn(
          `Action "${action}" not found for resource "${resource}". Denying by default.`,
        );
        return {
          can: false,
          reason: `Action "${action}" is not configured for resource "${resource}".`,
        };
      }

      // Check if user has the required permission
      const hasPermission = permissions.includes(requiredPermission);

      // Additional checks can be added here:
      // - Record-level permissions (e.g., user can only edit their own records)
      // - Field-level permissions (e.g., user can view but not edit certain fields)
      // - Time-based permissions (e.g., permissions expire after certain time)
      // - Context-based permissions (e.g., different permissions in different contexts)

      if (params) {
        // Example: Check ownership for edit/delete actions
        // if (params.id && (action === "edit" || action === "delete")) {
        //   const isOwner = await checkOwnership(params.id, user.id);
        //   if (!isOwner) {
        //     return { can: false, reason: "You can only modify your own records" };
        //   }
        // }
      }

      // Return permission check result
      return {
        can: hasPermission,
        reason: hasPermission
          ? undefined
          : `You don't have permission to ${action} ${resource}. Required permission: ${requiredPermission}`,
      };
    } catch (error: Error | any) {
      // Log error for debugging
      console.error("Access control error:", error);

      // Fail closed: deny access on error
      return {
        can: false,
        reason:
          "Error checking permissions. Please try again or contact support.",
      };
    }
  },

  /**
   * Access Control Options
   *
   * These options configure how Refine handles unauthorized access
   */
  options: {
    buttons: {
      // Enable access control for buttons
      enableAccessControl: true,

      // Show disabled buttons instead of hiding them
      // This provides better UX - users can see what actions exist
      // but understand they don't have permission
      hideIfUnauthorized: false,
    },
  },
};
