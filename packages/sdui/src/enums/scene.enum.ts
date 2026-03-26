/**
 * Scene Enum
 *
 * Defines all available scene types in the SDUI system.
 * Scenes represent different views/pages for a resource.
 *
 * @module sdui/enums/scene
 */

/**
 * Scene Types
 *
 * Standard CRUD scenes:
 * - LIST: Display list/table of records
 * - CREATE: Form to create new record
 * - EDIT: Form to edit existing record
 * - SHOW: Display single record details
 *
 * Additional scenes:
 * - ANALYTICS: Analytics/dashboard view
 * - OVERVIEW: Overview/summary view
 */
export enum Scene {
  /** List/table view of records */
  LIST = "list",

  /** Create form for new record */
  CREATE = "create",

  /** Edit form for existing record */
  EDIT = "edit",

  /** Detail view of single record */
  SHOW = "show",

  /** Analytics/dashboard view */
  ANALYTICS = "analytics",

  /** Overview/summary view */
  OVERVIEW = "overview",
}

/**
 * Type guard to check if a string is a valid Scene
 */
export function isValidScene(scene: string): scene is Scene {
  return Object.values(Scene).includes(scene as Scene);
}

/**
 * Get all scene values as array
 */
export function getAllScenes(): Scene[] {
  return Object.values(Scene);
}
