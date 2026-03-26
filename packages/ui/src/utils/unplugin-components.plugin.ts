import MagicString from 'magic-string';
import { createUnplugin } from 'unplugin';
import { createFilter } from '@rollup/pluginutils';

import { Options } from '@/types/options.interface';
import { resolveOptions } from './unplugin-components.util';
import { transform } from './unplugin-components.transformer';
import { generateDts } from './unplugin-components.generate-dts';
import { ComponentsContext, GenerateDtsOptions, TransformOptions } from '@/interfaces';

/**
 * Fixed unplugin-react-components with enhanced handling of duplicate components.
 *
 * This custom plugin addresses:
 * - MagicString collision errors when the same component is imported multiple times.
 * - Duplicate component matches in the same file.
 *
 * Key improvements:
 * - Deduplicates component imports before applying transformations.
 * - Applies transformations only once per unique component.
 * - Avoids "Cannot split a chunk that has already been edited" runtime errors.
 */
const unplugin = createUnplugin<Options>((options = {}) => {
  // Merge user options with defaults
  options = resolveOptions(options);

  // Setup include/exclude filter for files to transform
  const filter = createFilter(
    options.include || [/\.[jt]sx$/], // Default to JS/TSX files
    options.exclude || [/[\/\\]node_modules[\/\\]/, /[\/\\]\.git[\/\\]/] // Ignore node_modules and git directories
  );

  // Components set will store all matched local components
  const components = new Set<ComponentsContext>();

  // Prevent duplicate DTS emission in dev/watch mode
  let dtsEmitted = false;

  return {
    name: 'unplugin-react-components',

    // Ensure this plugin runs after React's JSX transform
    enforce: 'post',

    /**
     * Determines whether a given file should be transformed
     *
     * @param id - The path of the module being transformed
     * @returns boolean indicating whether to transform this file
     */
    transformInclude(id) {
      return filter(id);
    },

    /**
     * Transform the code of a module
     *
     * @param code - Original source code
     * @param id - Module ID/path
     * @returns Transformed code or null if no changes
     */
    async transform(code, id) {
      try {
        const context: TransformOptions = {
          code: new MagicString(code),
          components,
          rootDir: options.rootDir!,
          resolvers: options.resolvers!,
          local: options.local!,
          id,
        };

        // Apply transformations for all matched components in this file
        const result = await transform(context);

        // If no transformation happened, return null for Rollup/Vite optimization
        if (result === code) {
          return null;
        }

        return result;
      } catch (error: Error | any) {
        // Propagate any errors during transform
        throw error;
      }
    },

    /**
     * Hook: Runs at the start of the build process
     *
     * Generates the DTS file once if enabled
     */
    async buildStart() {
      if (options.dts && !dtsEmitted) {
        const dtsOptions: GenerateDtsOptions = {
          components,
          rootPath: (options.dts as GenerateDtsOptions)?.rootPath || options.rootDir!,
          filename: (options.dts as GenerateDtsOptions)?.filename || '@types/components',
          local: options.local ?? true,
          resolvers: options.resolvers || [],
        };

        await generateDts({ ...dtsOptions });
        dtsEmitted = true;
      }
    },

    /**
     * Hook: Runs at the end of the build process
     *
     * Generates DTS file if not already emitted (build mode)
     */
    async buildEnd() {
      const dtsOptions: GenerateDtsOptions = {
        components,
        rootPath: (options.dts as GenerateDtsOptions)?.rootPath || options.rootDir!,
        filename: (options.dts as GenerateDtsOptions)?.filename || '@types/components',
        local: options.local ?? true,
        resolvers: options.resolvers || [],
      };

      // Generate DTS if enabled and not already emitted
      if (options.dts && !dtsEmitted) {
        await generateDts({ ...dtsOptions });
        dtsEmitted = true;
      }
    },
  };
});

/**
 * Exported plugin instance for Vite/Rollup
 */
export const unpluginReactComponents = unplugin;
export default unplugin.vite;
