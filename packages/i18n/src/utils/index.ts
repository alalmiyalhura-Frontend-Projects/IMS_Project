/**
 * Export all utilities from the utils module
 * Provides a centralized entry point for importing utility functions
 */

export { __, t, trans } from './translator.util';
export { validateConfig } from './validate-config.util';
export { mergeDeep, deepClone } from './merge-deep.util';
export { scanTranslationFiles } from './file-scanner.util';
export { buildI18nextConfig } from './config-builder.util';
export { generateTypeDefinitions } from './type-generator.util';
export { resolvePath, normalizePaths } from './resolve-paths.util';
export { generateVirtualModule } from './virtual-module-generator.util';
export { setupGlobalI18n, teardownGlobalI18n } from './global-setup.util';
export { createI18nInstance, getI18nInstance, isI18nInitialized } from './i18n-instance.util';
