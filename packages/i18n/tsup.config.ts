/**
 * Optimized Build Configuration for @vivtel/i18n
 *
 * Internationalization plugin for Vite
 * Implements best practices for fast, memory-efficient builds
 */

import { defineConfig } from 'tsup';
import { reactLibPreset } from '@nesvel/tsup-config';

export default defineConfig({
  ...reactLibPreset,
  entry: {
    index: 'src/index.ts',
    plugin: 'src/adapters/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: { resolve: true },
  splitting: true,
  minify: 'terser',
  sourcemap: true,
  clean: true,
  treeshake: {
    preset: 'recommended',
    moduleSideEffects: false,
  },
  external: [
    'react',
    'react-dom',
    'react/jsx-runtime',
    'vite',
    'i18next',
    'react-i18next',
    'fast-glob',
    'ts-morph',
    '@vivtel/logger',
    // Node.js built-in modules - should not be bundled
    'path',
    'fs',
    'fs/promises',
    'os',
    'stream',
    'util',
    'events',
    'constants',
    'node:path',
    'node:fs',
    'node:os',
    'node:stream',
    'node:util',
    'node:events',
    'node:buffer',
    'node:querystring',
    'node:url',
    'node:process',
    'node:module',
  ],
  esbuildOptions(options) {
    options.splitting = true;
    options.target = ['es2020'];
    options.keepNames = true;
    // Mark Node.js built-ins as external
    options.platform = 'node';
  },
  onSuccess: async () => {
    console.log('✓ @vivtel/i18n build completed successfully');
  },
});
