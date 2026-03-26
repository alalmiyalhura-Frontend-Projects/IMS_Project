import type { Components, Resolvers } from '@/types';

/**
 * Options used when generating `.d.ts` declaration files
 * for auto-imported components.
 */
export interface GenerateDtsOptions {
  /**
   * Collection of components to emit as global TypeScript definitions.
   */
  components: Components;

  /**
   * Base directory where the declaration file should be written.
   */
  rootPath: string;

  /**
   * The filename (not full path) for the generated `.d.ts` file.
   */
  filename: string;

  /**
   * Resolvers used to determine import paths for global type entries.
   */
  resolvers: Resolvers;

  /**
   * Whether to generate local import paths inside the declarations.
   */
  local: boolean;
}
