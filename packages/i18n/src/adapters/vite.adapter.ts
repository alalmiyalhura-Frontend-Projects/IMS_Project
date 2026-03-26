import { resolve } from 'path';
import type { Plugin } from 'vite';
import { Logger } from '@vivtel/logger';

import {
  validateConfig,
  buildI18nextConfig,
  scanTranslationFiles,
  generateVirtualModule,
  generateTypeDefinitions,
} from '@utils';
import type { I18nPluginOptions } from '@interfaces';

/**
 * Vite Plugin for @vivtel/i18n
 * Main plugin that integrates i18n with Vite build system
 * Handles:
 * - Scanning for translation files
 * - Building i18next configuration
 * - Generating virtual module
 * - Injecting globals
 * - Generating type definitions
 * - HMR support
 */

/**
 * Virtual module ID for Vite
 */
const VIRTUAL_MODULE_ID = 'virtual:@vivtel/i18n';

/**
 * Resolved virtual module ID
 */
const RESOLVED_VIRTUAL_MODULE_ID = `\\0${VIRTUAL_MODULE_ID}`;

/**
 * Create i18n Vite plugin
 * Main entry point for using @vivtel/i18n with Vite
 *
 * @param options - Plugin configuration options
 * @returns Vite plugin instance
 *
 * @example
 * ```typescript
 * import { defineConfig } from 'vite';
 * import react from '@vitejs/plugin-react';
 * import { i18nPlugin } from '@vivtel/i18n/vite-plugin';
 *
 * export default defineConfig({
 *   plugins: [
 *     react(),
 *     i18nPlugin({
 *       defaultLanguage: 'en',
 *       languages: ['en', 'ar', 'es'],
 *     }),
 *   ],
 * });
 * ```
 */
export function i18nPlugin(options?: Partial<I18nPluginOptions>): Plugin {
  /**
   * Validate and normalize configuration
   */
  const config = validateConfig(options);

  /**
   * Logger instance for plugin output
   */
  const logger = Logger.make('@vivtel/i18n');

  /**
   * Cache for scanned files and built config
   * Prevents re-scanning on every request
   */
  let virtualModuleCode: string | null = null;
  let fileMap: Awaited<ReturnType<typeof scanTranslationFiles>> | null = null;
  let i18nextConfig: Awaited<ReturnType<typeof buildI18nextConfig>> | null = null;

  /**
   * Return Vite plugin definition
   */
  return {
    /**
     * Plugin name for debugging
     */
    name: '@vivtel/i18n',

    /**
     * Apply plugin in both serve and build
     */
    apply: 'serve',

    /**
     * Plugin order - should run before other plugins
     */
    enforce: 'pre',

    /**
     * Called when Vite config is resolved
     * Use this to prepare data
     */
    async configResolved() {
      logger.debug('Plugin configured with options:', config);
    },

    /**
     * Called at start of build
     * Scan and build configuration
     */
    async buildStart() {
      try {
        /**
         * Scan translation files
         */
        fileMap = await scanTranslationFiles(config);

        /**
         * Build i18next configuration
         */
        i18nextConfig = await buildI18nextConfig(fileMap, config);

        /**
         * Generate virtual module code
         */
        virtualModuleCode = generateVirtualModule(i18nextConfig);

        /**
         * Generate TypeScript definitions if enabled
         */
        if (config.typeGeneration && i18nextConfig.resources) {
          const typeOutputPath = resolve(
            config.typeOutputDir || '.vivtel/i18n/types',
            'index.d.ts'
          );
          await generateTypeDefinitions(i18nextConfig.resources, typeOutputPath);
        }

        logger.debug('Build started successfully');
      } catch (error: Error | any) {
        logger.error('Error during buildStart:', error);
        throw error;
      }
    },

    /**
     * Resolve virtual module ID
     */
    resolveId(id: string): string | null {
      /**
       * Return resolved ID for virtual module
       */
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_MODULE_ID;
      }
      return null;
    },

    /**
     * Load virtual module code
     */
    load(id: string): string | null {
      /**
       * Return generated code for virtual module
       */
      if (id === RESOLVED_VIRTUAL_MODULE_ID) {
        if (!virtualModuleCode) {
          throw new Error(
            '[i18n] Virtual module not initialized. Make sure buildStart was called.'
          );
        }
        return virtualModuleCode;
      }
      return null;
    },

    /**
     * Handle HMR for translation file changes
     * Regenerate virtual module when translations change
     */
    async handleHotUpdate({ file, server }) {
      /**
       * Check if this is a translation file
       */
      const isTranslationFile =
        fileMap && Object.values(fileMap).some((langs) => Object.values(langs).includes(file));

      /**
       * If translation file changed and HMR enabled
       */
      if (isTranslationFile && config.enableHMR) {
        try {
          /**
           * Rescan files
           */
          fileMap = await scanTranslationFiles(config);

          /**
           * Rebuild config
           */
          i18nextConfig = await buildI18nextConfig(fileMap, config);

          /**
           * Regenerate virtual module
           */
          virtualModuleCode = generateVirtualModule(i18nextConfig);

          /**
           * Regenerate types if enabled
           */
          if (config.typeGeneration && i18nextConfig.resources) {
            const typeOutputPath = resolve(
              config.typeOutputDir || '.vivtel/i18n/types',
              'index.d.ts'
            );
            await generateTypeDefinitions(i18nextConfig.resources, typeOutputPath);
          }

          logger.debug(`HMR: Updated translations from ${file}`);

          /**
           * Invalidate virtual module in Vite
           */
          const module = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODULE_ID);
          if (module) {
            server.moduleGraph.invalidateModule(module);
          }
        } catch (error: Error | any) {
          logger.error('Error during HMR:', error);
        }
      }
    },
  };
}
