/**
 * Enum for CRUD action types in the command palette.
 *
 * Used to categorize actions generated from resources in the
 * command palette/spotlight search component.
 *
 * @enum {string}
 */
export enum CommandPaletteActionType {
  /**
   *  List/View all resources
   */
  List = 'list',

  /**
   *  Create a new resource
   */
  Create = 'create',

  /**
   *  View/Show a single resource
   */
  Show = 'show',

  /**
   *  Edit a resource
   */
  Edit = 'edit',

  /**
   *  Delete a resource
   */
  Delete = 'delete',
}
