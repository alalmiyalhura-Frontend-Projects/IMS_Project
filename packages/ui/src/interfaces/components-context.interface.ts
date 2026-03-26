import type { ExportType } from '@/types/export-type.type';

/**
 * Contains contextual metadata about a discovered component.
 * This structure is used internally while scanning user files.
 */
export interface ComponentsContext {
  /**
   * The component name as it appears in Vue/JSX template code.
   */
  name: string;

  /**
   * The absolute or relative path to the component source file.
   */
  path: string;

  /**
   * Indicates how the component is exported (named, default, or declared).
   */
  type: ExportType | 'Declaration';
}
