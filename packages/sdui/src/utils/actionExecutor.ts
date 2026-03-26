/**
 * Action Executor Utility
 * 
 * Handles execution of dynamic actions defined in UI schemas.
 * Supports navigation, API calls, confirmations, and error handling.
 * 
 * Features:
 * - Route navigation
 * - API calls with proper error handling
 * - Confirmation dialogs
 * - ID interpolation in routes/endpoints
 * - Success/error notifications
 * 
 * @module sdui/utils/actionExecutor
 */

import { NavigateFunction } from 'react-router';
import { sonner } from '@vivtel/ui/utils';
import { SchemaAction, ActionExecutionPayload, ActionExecutionResponse } from '../core/types';
import { useCustomMutation } from '@refinedev/core';

/**
 * Action execution context
 * 
 * Provides necessary dependencies for action execution
 */
export interface ActionExecutionContext {
  /** React Router navigate function */
  navigate: NavigateFunction;
  /** Current record ID (for edit/show views) */
  recordId?: string | number;
  /** Selected IDs (for bulk actions) */
  selectedIds?: (string | number)[];
  /** Additional context data */
  context?: Record<string, any>;
}

/**
 * Interpolate variables in string
 * 
 * Replaces {id}, {recordId}, etc. with actual values
 * 
 * @param template - String template with variables
 * @param context - Execution context
 * @returns Interpolated string
 * 
 * @example
 * ```ts
 * interpolate('/users/{id}/edit', { recordId: 123 });
 * // Returns: '/users/123/edit'
 * ```
 */
function interpolate(template: string, context: ActionExecutionContext): string {
  return template
    .replace(/\{id\}/g, String(context.recordId || ''))
    .replace(/\{recordId\}/g, String(context.recordId || ''));
}

/**
 * Show confirmation dialog
 * 
 * @param message - Confirmation message
 * @returns Promise that resolves to true if confirmed
 * 
 * @example
 * ```ts
 * const confirmed = await confirm('Are you sure?');
 * if (confirmed) {
 *   // Proceed with action
 * }
 * ```
 */
async function confirm(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    // Using native confirm for now
    // TODO: Replace with custom dialog component
    const result = window.confirm(message);
    resolve(result);
  });
}

/**
 * Execute navigation action
 * 
 * Navigates to specified route with ID interpolation
 * 
 * @param action - Action configuration
 * @param context - Execution context
 * 
 * @example
 * ```ts
 * await executeNavigationAction(
 *   { route: '/users/{id}/edit' },
 *   { navigate, recordId: 123 }
 * );
 * ```
 */
async function executeNavigationAction(
  action: SchemaAction,
  context: ActionExecutionContext
): Promise<void> {
  if (!action.route) {
    throw new Error('Navigation action requires a route');
  }

  const route = interpolate(action.route, context);
  context.navigate(route);
}

/**
 * Execute API action
 * 
 * Makes API call using refine's useCustomMutation hook
 * Handles proper error handling and notifications
 * 
 * @param action - Action configuration
 * @param payload - Request payload
 * @param context - Execution context
 * @param mutateAsync - Mutation function from useCustomMutation
 * @returns API response
 * 
 * @example
 * ```ts
 * const result = await executeApiAction(
 *   { endpoint: '/api/users/{id}', method: 'DELETE' },
 *   {},
 *   { recordId: 123 },
 *   mutateAsync
 * );
 * ```
 */
async function executeApiAction(
  action: SchemaAction,
  payload: ActionExecutionPayload,
  context: ActionExecutionContext,
  mutateAsync: any
): Promise<ActionExecutionResponse> {
  if (!action.endpoint) {
    throw new Error('API action requires an endpoint');
  }

  const endpoint = interpolate(action.endpoint, context);
  const method = (action.method || 'POST').toLowerCase();

  try {
    const response = await mutateAsync({
      url: endpoint,
      method,
      values: payload,
    });

    return {
      success: true,
      data: response?.data || response,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'An error occurred',
    };
  }
}

/**
 * Execute action with confirmation
 * 
 * Shows confirmation dialog before executing action
 * 
 * @param action - Action configuration
 * @param payload - Request payload
 * @param context - Execution context
 * @param mutateAsync - Mutation function from useCustomMutation
 * @returns Execution result
 */
async function executeWithConfirmation(
  action: SchemaAction,
  payload: ActionExecutionPayload,
  context: ActionExecutionContext,
  mutateAsync?: any
): Promise<ActionExecutionResponse | null> {
  if (action.confirmation) {
    const confirmed = await confirm(action.confirmation);
    if (!confirmed) {
      return null; // User cancelled
    }
  }

  // Execute based on action type
  if (action.route) {
    await executeNavigationAction(action, context);
    return { success: true };
  }

  if (action.endpoint) {
    if (!mutateAsync) {
      throw new Error('mutateAsync is required for API actions');
    }
    return await executeApiAction(action, payload, context, mutateAsync);
  }

  throw new Error('Action must have either route or endpoint');
}

/**
 * Execute schema action
 * 
 * Main entry point for executing any action from UI schema
 * Handles confirmation, execution, and notifications
 * 
 * NOTE: For API actions, you must provide mutateAsync from useCustomMutation hook
 * 
 * @param action - Action configuration from schema
 * @param payload - Request payload (for API actions)
 * @param context - Execution context
 * @param mutateAsync - Optional mutation function from useCustomMutation (required for API actions)
 * @returns Execution result
 * 
 * @example
 * ```ts
 * // Navigation action
 * await executeAction(
 *   { key: 'edit', route: '/users/{id}/edit' },
 *   {},
 *   { navigate, recordId: 123 }
 * );
 * 
 * // API action with confirmation
 * const { mutateAsync } = useCustomMutation();
 * await executeAction(
 *   {
 *     key: 'delete',
 *     endpoint: '/api/users/{id}',
 *     method: 'DELETE',
 *     confirmation: 'Are you sure?'
 *   },
 *   {},
 *   { navigate, recordId: 123 },
 *   mutateAsync
 * );
 * 
 * // Bulk action
 * await executeAction(
 *   {
 *     key: 'bulk_delete',
 *     endpoint: '/api/users/bulk-delete',
 *     method: 'DELETE'
 *   },
 *   { ids: [1, 2, 3] },
 *   { navigate, selectedIds: [1, 2, 3] },
 *   mutateAsync
 * );
 * ```
 */
export async function executeAction(
  action: SchemaAction,
  payload: ActionExecutionPayload = {},
  context: ActionExecutionContext,
  mutateAsync?: any
): Promise<ActionExecutionResponse | null> {
  try {
    // Add selected IDs to payload for bulk actions
    if (action.type === 'bulk' && context.selectedIds) {
      payload.ids = context.selectedIds;
    }

    // Execute with confirmation if needed
    const result = await executeWithConfirmation(action, payload, context, mutateAsync);

    // Handle result
    if (result && result.success) {
      // Show success notification for API actions
      if (action.endpoint) {
        sonner.success(result.data?.message || 'Action completed successfully');
      }
    } else if (result && !result.success) {
      // Show error notification
      sonner.error(result.message || 'Action failed');
    }

    return result;
  } catch (error: any) {
    // Handle unexpected errors
    const errorMessage = error.message || 'An unexpected error occurred';
    sonner.error(errorMessage);

    return {
      success: false,
      message: errorMessage,
    };
  }
}

/**
 * Execute row action
 * 
 * Convenience method for executing actions on table rows
 * 
 * @param action - Action configuration
 * @param recordId - Record ID
 * @param navigate - Navigate function
 * @param mutateAsync - Optional mutation function from useCustomMutation (required for API actions)
 * @returns Execution result
 * 
 * @example
 * ```ts
 * const { mutateAsync } = useCustomMutation();
 * await executeRowAction(
 *   { key: 'delete', endpoint: '/api/users/{id}', method: 'DELETE' },
 *   123,
 *   navigate,
 *   mutateAsync
 * );
 * ```
 */
export async function executeRowAction(
  action: SchemaAction,
  recordId: string | number,
  navigate: NavigateFunction,
  mutateAsync?: any
): Promise<ActionExecutionResponse | null> {
  return executeAction(action, {}, { navigate, recordId }, mutateAsync);
}

/**
 * Execute bulk action
 * 
 * Convenience method for executing actions on multiple selected rows
 * 
 * @param action - Action configuration
 * @param selectedIds - Selected record IDs
 * @param navigate - Navigate function
 * @param mutateAsync - Mutation function from useCustomMutation (required for API actions)
 * @returns Execution result
 * 
 * @example
 * ```ts
 * const { mutateAsync } = useCustomMutation();
 * await executeBulkAction(
 *   {
 *     key: 'bulk_delete',
 *     endpoint: '/api/users/bulk-delete',
 *     method: 'DELETE',
 *     confirmation: 'Delete selected users?'
 *   },
 *   [1, 2, 3],
 *   navigate,
 *   mutateAsync
 * );
 * ```
 */
export async function executeBulkAction(
  action: SchemaAction,
  selectedIds: (string | number)[],
  navigate: NavigateFunction,
  mutateAsync: any
): Promise<ActionExecutionResponse | null> {
  return executeAction(
    action,
    { ids: selectedIds },
    { navigate, selectedIds },
    mutateAsync
  );
}

/**
 * Execute button action
 * 
 * Convenience method for executing button actions
 * 
 * @param action - Action configuration
 * @param navigate - Navigate function
 * @param context - Additional context
 * @param mutateAsync - Optional mutation function from useCustomMutation (required for API actions)
 * @returns Execution result
 * 
 * @example
 * ```ts
 * await executeButtonAction(
 *   { key: 'create', route: '/users/create' },
 *   navigate
 * );
 * ```
 */
export async function executeButtonAction(
  action: SchemaAction,
  navigate: NavigateFunction,
  context?: Record<string, any>,
  mutateAsync?: any
): Promise<ActionExecutionResponse | null> {
  return executeAction(action, {}, { navigate, context }, mutateAsync);
}
