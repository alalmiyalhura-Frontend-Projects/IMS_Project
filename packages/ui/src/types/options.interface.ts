import type { FilterPattern } from '@rollup/pluginutils';

import type { Resolvers } from './resolvers.type';
import { GenerateDtsOptions } from '@/interfaces/generate-dts-options.interface';

/**
 * Options controlling the behavior of the component auto-import plugin.
 *
 * This interface defines configuration parameters used when transforming
 * user code, generating declarations, or resolving imports.
 */
export interface Options {
  /**
   * Root directory used when resolving file paths that will be transformed.
   * Defaults to the current working directory of the running process.
   *
   * @default process.cwd()
   */
  rootDir?: string;

  /**
   * Enables or configures TypeScript declaration (`.d.ts`) generation.
   *
   * - Set `true` to fully enable declaration generation.
   * - Provide a partial configuration to customize output behavior.
   * - Defaults to `false` meaning no `.d.ts` files will be generated.
   *
   * The `components` key is omitted because it is managed internally.
   *
   * @default false
   */
  dts?: boolean | Partial<Omit<GenerateDtsOptions, 'components'>>;

  /**
   * When enabled, treats component imports as "local" imports rather than
   * module-based imports. This affects how import paths are generated.
   *
   * @default true
   */
  local?: boolean;

  /**
   * A glob pattern or array of patterns specifying which files
   * should be included for transformation.
   */
  include?: FilterPattern;

  /**
   * A glob pattern or array of patterns specifying which files
   * should be excluded from transformation.
   */
  exclude?: FilterPattern;

  /**
   * A list of resolver functions used to determine how component names
   * map to module import paths, export types, and styles.
   *
   * Resolver functions allow customizing component discovery globally.
   */
  resolvers?: Resolvers;
}
