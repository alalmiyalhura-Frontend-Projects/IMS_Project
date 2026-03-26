'use client';

import {
  useGo,
  useDelete,
  useGetToPath,
  useTranslate,
  useResourceParams,
  useCanWithoutCache,
  useUserFriendlyName,
} from '@refinedev/core';
import { useMemo } from 'react';
import { LucideIcon } from 'lucide-react';

import { CommandPaletteActionType } from '@enums/command-palette-action.enum';

/**
 * Spotlight Item Interface
 *
 * Represents an action item in the command palette/spotlight search.
 */
export interface SpotlightItem {
  /**
   * Unique identifier for the item
   */
  id: string;

  /**
   * Display label
   */
  label: string;

  /**
   * Optional group/category name
   */
  group?: string;

  /**
   * Optional icon component
   */
  icon?: LucideIcon;

  /**
   * Optional description text
   */
  description?: string;

  /**
   * Optional search keywords
   */
  keywords?: string[];

  /**
   * Callback when item is selected
   */
  onSelect: () => void | Promise<void>;
}

/**
 * Hook: useCommandPalette
 *
 * Generates CRUD actions from Refine resources and returns them as SpotlightItems
 * suitable for use with the SpotlightSearch component.
 *
 * Features:
 * - Auto-generates List, Create, Show, Edit, Delete actions for each resource
 * - Permission checking via Refine's `can()` hook
 * - Navigation via Refine's `useGo()` hook
 * - Delete operations via Refine's `useDelete()` hook
 * - Groups items by resource section
 * - Handles async permission checks
 *
 * @returns {SpotlightItem[]} Array of spotlight items ready for command palette rendering
 *
 * @example
 * ```tsx
 * function MyCommandPalette() {
 *   const items = useCommandPalette();
 *   const [open, setOpen] = useState(false);
 *
 *   return (
 *     <SpotlightSearch
 *       open={open}
 *       onOpenChange={setOpen}
 *       items={items}
 *     />
 *   );
 * }
 * ```
 */
export function useCommandPalette(): SpotlightItem[] {
  // ========================================
  // Refine Hooks - Core dependencies
  // ========================================

  // Get current resource context and all available resources
  const {
    resources,
    id: currentResourceId,
    action: currentAction,
    resource: currentResource,
  } = useResourceParams();

  // Get translation function for action labels
  const t = useTranslate();

  // Get friendly name formatter for resource names
  const getUserFriendlyName = useUserFriendlyName();

  // Get navigation function to programmatically navigate
  const go = useGo();

  // Get delete mutation hook
  const {
    mutation: { mutate: deleteResource },
  } = useDelete();

  // Get function to convert resource/action combo to path
  const getToPath = useGetToPath();

  // Get permission checker
  const { can } = useCanWithoutCache();

  // ========================================
  // Generate actions from resources
  // ========================================

  // Memoize the actions generation to avoid unnecessary recalculations
  // This is important because the hook is called frequently and we don't want
  // to regenerate all actions on every render
  const items = useMemo(() => {
    // Start with empty array that will hold all generated items
    const generatedItems: SpotlightItem[] = [];

    // Iterate through all available resources to generate actions
    resources.forEach((resource) => {
      // Get resource configuration
      const { name: resourceName, list, create, show, edit } = resource;

      // Get the display label for this resource
      // First check if resource has a custom label in meta
      // Otherwise use translated resource name with pluralization
      const resourceLabel =
        resource?.meta?.label ??
        t(`${resourceName}.${resourceName}`, getUserFriendlyName(resourceName, 'plural'));

      // Get the icon for this resource if defined in meta
      const resourceIcon = resource?.meta?.icon as LucideIcon | undefined;

      // ========================================
      // Generate List Action
      // ========================================
      // List action shows all resources of this type
      // Only shown if:
      // 1. Resource has a list endpoint
      // 2. Either not viewing a resource OR viewing a different resource type
      if (
        list &&
        ((currentResource !== undefined && currentResource?.name !== resourceName) ||
          (currentAction !== undefined && currentResource?.name === resourceName))
      ) {
        generatedItems.push({
          id: `${resourceName}-list`,
          label: t('actions.list', 'List'),
          group: resourceLabel,
          icon: resourceIcon,
          description: `View all ${resourceName.toLowerCase()}`,
          keywords: ['list', 'view', resourceName.toLowerCase()],
          onSelect: async () => {
            // Check permission before showing list
            const { can: canAccessList } = (await can?.({
              resource: resourceName,
              action: CommandPaletteActionType.List,
              params: { id: currentResourceId, resource },
            })) || { can: true };

            if (canAccessList) {
              // Get the path for list view and navigate
              const path = getToPath({
                resource,
                action: 'list',
              });

              if (path) {
                go({ to: path });
              }
            }
          },
        });
      }

      // ========================================
      // Generate Create Action
      // ========================================
      // Create action navigates to create form
      // Only shown if:
      // 1. Resource has a create endpoint
      // 2. Not already on create action for this resource
      if (
        (resource?.meta?.canCreate || !!create) &&
        create &&
        (CommandPaletteActionType.Create !== currentAction ||
          currentResource?.name !== resourceName)
      ) {
        generatedItems.push({
          id: `${resourceName}-create`,
          label: t('actions.create', 'Create'),
          group: resourceLabel,
          icon: resourceIcon,
          description: `Create new ${resourceName.toLowerCase()}`,
          keywords: ['create', 'new', resourceName.toLowerCase(), 'add'],
          onSelect: async () => {
            // Check permission before showing create form
            const { can: canAccessCreate } = (await can?.({
              resource: resourceName,
              action: CommandPaletteActionType.Create,
              params: { resource },
            })) || { can: true };

            if (canAccessCreate) {
              // Get the path for create view and navigate
              const path = getToPath({
                resource,
                action: 'create',
              });

              if (path) {
                go({ to: path });
              }
            }
          },
        });
      }

      // ========================================
      // Generate Show Action (Detail view)
      // ========================================
      // Show action displays details of a specific resource
      // Only shown if:
      // 1. Currently viewing a resource with an ID
      // 2. Resource has a show endpoint
      // 3. Not already on show action for this resource
      if (
        currentResource?.name === resourceName &&
        currentResourceId &&
        (resource?.meta?.canShow || !!show) &&
        show &&
        CommandPaletteActionType.Show !== currentAction
      ) {
        generatedItems.push({
          id: `${resourceName}-show`,
          label: t('actions.show', 'Show'),
          group: resourceLabel,
          icon: resourceIcon,
          description: `View details`,
          keywords: ['show', 'view', 'detail', 'details'],
          onSelect: async () => {
            // Check permission before showing details
            const { can: canAccessShow } = (await can?.({
              resource: resourceName,
              action: CommandPaletteActionType.Show,
              params: { id: currentResourceId, resource },
            })) || { can: true };

            if (canAccessShow) {
              // Get the path for show view with current ID and navigate
              const path = getToPath({
                resource,
                action: 'show',
                meta: {
                  id: currentResourceId,
                },
              });

              if (path) {
                go({ to: path });
              }
            }
          },
        });
      }

      // ========================================
      // Generate Edit Action
      // ========================================
      // Edit action navigates to edit form
      // Only shown if:
      // 1. Currently viewing a resource with an ID
      // 2. Resource has an edit endpoint
      // 3. Not already on edit action for this resource
      if (
        currentResource?.name === resourceName &&
        currentResourceId &&
        (resource?.meta?.canEdit || !!edit) &&
        edit &&
        CommandPaletteActionType.Edit !== currentAction
      ) {
        generatedItems.push({
          id: `${resourceName}-edit`,
          label: t('actions.edit', 'Edit'),
          group: resourceLabel,
          icon: resourceIcon,
          description: `Edit resource`,
          keywords: ['edit', 'modify', 'update', 'change'],
          onSelect: async () => {
            // Check permission before showing edit form
            const { can: canAccessEdit } = (await can?.({
              resource: resourceName,
              action: CommandPaletteActionType.Edit,
              params: { id: currentResourceId, resource },
            })) || { can: true };

            if (canAccessEdit) {
              // Get the path for edit view with current ID and navigate
              const path = getToPath({
                resource,
                action: 'edit',
                meta: {
                  id: currentResourceId,
                },
              });

              if (path) {
                go({ to: path });
              }
            }
          },
        });
      }

      // ========================================
      // Generate Delete Action
      // ========================================
      // Delete action removes a resource
      // Only shown if:
      // 1. Currently viewing a resource with an ID
      // 2. Resource allows deletion (canDelete meta flag)
      if (
        currentResource?.name === resourceName &&
        currentResourceId &&
        resource?.meta?.canDelete
      ) {
        generatedItems.push({
          id: `${resourceName}-delete`,
          label: t('actions.delete', 'Delete'),
          group: resourceLabel,
          icon: resourceIcon,
          description: `Delete this resource (will confirm)`,
          keywords: ['delete', 'remove', 'destroy'],
          onSelect: async () => {
            // Check permission before showing delete option
            const { can: canAccessDelete } = (await can?.({
              resource: resourceName,
              action: CommandPaletteActionType.Delete,
              params: { id: currentResourceId, resource },
            })) || { can: true };

            if (canAccessDelete) {
              // Trigger the delete mutation
              // The server will handle the actual deletion
              deleteResource(
                {
                  resource: resourceName,
                  id: currentResourceId,
                },
                {
                  // After successful deletion, navigate back to list
                  onSuccess: () => {
                    const listPath = getToPath({
                      resource,
                      action: 'list',
                    });

                    if (listPath) {
                      go({ to: listPath });
                    }
                  },
                }
              );
            }
          },
        });
      }
    });

    return generatedItems;
  }, [
    t,
    go,
    can,
    getToPath,
    resources,
    currentAction,
    deleteResource,
    currentResource,
    currentResourceId,
    getUserFriendlyName,
  ]);

  return items;
}
