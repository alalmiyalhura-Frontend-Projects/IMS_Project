import type MagicString from 'magic-string';

import type { Components, Resolvers } from '@/types';

/**
 * Configuration passed to the transform phase when modifying source code
 * to inject component imports automatically.
 */
export interface TransformOptions {
  /**
   * The identifier of the file being transformed.
   * Usually the absolute path or Rollup/Vite virtual module id.
   */
  id: string;

  /**
   * A mutable representation of the source code,
   * allowing efficient insertions and replacements.
   */
  code: MagicString;

  /**
   * Collection of discovered or user-provided component definitions.
   */
  components: Components;

  /**
   * Base directory used for resolving component paths.
   */
  rootDir: string;

  /**
   * List of component resolvers used to rewrite import statements.
   */
  resolvers: Resolvers;

  /**
   * Whether component imports should be treated as local paths.
   */
  local: boolean;
}
