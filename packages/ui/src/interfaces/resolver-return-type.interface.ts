import type { ExportType } from '@/types';

/**
 * Represents the return structure from a resolver function.
 * A resolver determines where a component is imported from
 * and how the import should be structured.
 */
export interface ResolverReturnType {
  /**
   * The resolved component name that should be used in code.
   */
  name: string;

  /**
   * The module or file path used for importing the component.
   */
  from: string;

  /**
   * Whether the component is a named export or a default export.
   */
  type: ExportType;

  /**
   * The original component name before any resolver transformations.
   */
  originalName: string;

  /**
   * Optional path to an associated style file, if required.
   */
  style?: string;
}
