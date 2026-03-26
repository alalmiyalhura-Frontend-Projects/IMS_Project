import fs from 'fs';
import path from 'path';
import svgr from 'vite-plugin-svgr';
import type { PluginOption } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import autoImport from 'unplugin-auto-import/vite';

import { componentResolvers } from '@/resolvers';
import components from '@/utils/unplugin-components.plugin';
import { ResolverReturnType } from '@/interfaces/resolver-return-type.interface';

/**
 * Vite Adapter Plugin Factory
 *
 * Returns an array of Vite plugins for the Vivtel UI system:
 * - Tailwind CSS v4 integration
 * - unplugin-react-components for auto-importing UI components
 * - unplugin-auto-import for hooks and utilities
 * - Icons and SVGR
 */
export const uiPlugin = (): PluginOption => {
  // Create @types directory immediately to prevent ENOENT errors
  // This must happen before plugins are initialized since unplugin-react-components
  // writes its .d.ts file during initialization
  const typesDir = path.resolve(process.cwd(), '@types');
  if (!fs.existsSync(typesDir)) {
    fs.mkdirSync(typesDir, { recursive: true });
  }

  // Build a single merged list of component resolvers by scanning the source tree.
  // This returns ResolverReturnType[] describing all named component exports
  // across namespaces like base, common, charts, refine, and providers.
  const resolverEntries = componentResolvers() as unknown as ResolverReturnType[];

  return [
    /**
     * Tailwind CSS v4 Integration
     * Provides utility-first CSS framework support with v4 features.
     */
    tailwindcss() as any,

    /**
     * Component Auto-Import Plugin
     *
     * Automatically imports React components from @vivtel/ui when they are used in JSX.
     * This allows developers to use components without explicit import statements.
     *
     * Configuration:
     * - include: Only scans .tsx files
     * - exclude: Skips node_modules
     * - resolvers: Uses the dynamically built component resolver list
     * - dts: Generates @types/components.d.ts for TypeScript support
     *
     * Notes
     * - Heavy demo pages can be added to `exclude` to opt-out of automatic
     *   transforms and use explicit imports instead.
     */
    components({
      // Workspace root used for DTS output paths and resolver lookups
      rootDir: process.cwd(),

      /**
       * File patterns to include in the scanning process.
       * Only .tsx files are scanned for component usage.
       */
      include: [/\.tsx$/],

      /**
       * Directories/files to exclude from scanning.
       * `node_modules` is always excluded. Add heavy demo pages here if needed.
       */
      exclude: [/node_modules/],

      /**
       * Resolver list built at runtime from our component namespaces
       * (base, common, charts, refine, providers).
       */
      resolvers: [
        () => {
          return resolverEntries;
        },
      ],

      /**
       * Local auto-import behavior.
       * When false, we rely solely on resolvers and do not scan local files as
       * global components.
       */
      local: false,

      /**
       * TypeScript Declaration File generation for global JSX component types.
       * Writes to `@types/components.d.ts` under the current working directory.
       */
      dts: {
        filename: '@types/components',
      },
    }) as any,

    /**
     * Identifier Auto-Import (hooks, enums, utilities)
     *
     * unplugin-auto-import automatically injects imports for identifiers used
     * in code but not explicitly imported. This includes hooks, enums, and utilities.
     */
    autoImport({
      imports: ['react', 'react-router-dom'],
      dts: '@types/auto-imports.d.ts',
      eslintrc: {
        enabled: false,
      },
    }) as any,

    /**
     * SVG as React Component Plugin
     *
     * Transforms SVG files into React components using SVGR.
     * Allows importing SVG files directly as components.
     */
    svgr({
      include: '**/*.svg',
    }) as any,
  ] as PluginOption[];
};
