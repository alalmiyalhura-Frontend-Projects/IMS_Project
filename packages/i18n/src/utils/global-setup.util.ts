import { Logger } from '@vivtel/logger';
import i18next, { TFunction } from 'i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

import type { I18nextConfig } from '@interfaces';

/**
 * Safe wrapper that ALWAYS returns string
 */
const safeTranslate = (fn: TFunction, key: string, options?: Record<string, any>): string => {
  const result = options ? fn(key, options) : fn(key);
  return typeof result === 'string' ? result : String(result);
};

/**
 * Simple translation function
 */
export const __ = (key: string): string => safeTranslate(i18next.t.bind(i18next), key);

/**
 * Main translation function with options
 */
export const t = (key: string, options?: Record<string, any>): string =>
  safeTranslate(i18next.t.bind(i18next), key, options);

/**
 * Alias for t()
 */
export const trans = (key: string, options?: Record<string, any>): string => t(key, options);

export { i18next };

/**
 * Change language (i18next returns Promise<void>)
 */
export const changeLanguage = async (language: string): Promise<void> => {
  await i18next.changeLanguage(language);
};

/**
 * Get active language
 */
export const getLanguage = (): string => i18next.language;

/**
 * Get all languages
 */
export const getLanguages = (): readonly string[] => i18next.languages ?? [];

/**
 * Add translation resources at runtime
 */
export const addResources = (
  language: string,
  namespace: string,
  resources: Record<string, any>
): void => {
  i18next.addResources(language, namespace, resources);
};

/**
 * Check if globals injected
 */
export function isGlobalI18nSetup(): boolean {
  return typeof (global as any).__ === 'function' && typeof (global as any).t === 'function';
}

/**
 * Initialize i18next + Register global functions
 */
export async function setupGlobalI18n(
  config: I18nextConfig,
  options?: { verbose?: boolean }
): Promise<void> {
  /**
   * Logger instance
   */
  const logger = Logger.make('@vivtel/i18n');

  if (isGlobalI18nSetup()) {
    logger.warn('Global i18n functions already set up. Skipping.');
    return;
  }

  const verbose = options?.verbose ?? false;

  // Backend support
  if (config.backend) i18next.use(HttpBackend);

  // Language detection support
  if (config.detection) i18next.use(LanguageDetector);

  // Initialize if not yet
  if (!i18next.isInitialized) {
    await i18next.init(config);
  }

  // Expose globals
  const g = global as any;

  g.__ = __;
  g.t = t;
  g.trans = trans;
  g.getLanguage = getLanguage;
  g.getLanguages = getLanguages;
  g.addResources = addResources;
  g.changeLanguage = changeLanguage;

  if (verbose) {
    logger.debug('[I18n] Registered global translation helpers:');
    logger.debug('  - __()');
    logger.debug('  - t()');
    logger.debug('  - trans()');
    logger.debug('  - getLanguage()');
    logger.debug('  - getLanguages()');
    logger.debug('  - addResources()');
    logger.debug('  - changeLanguage()');
  }
}

/**
 * Remove global helpers (for testing)
 */
export function teardownGlobalI18n(): void {
  const g = global as any;

  delete g.__;
  delete g.t;
  delete g.trans;
  delete g.getLanguage;
  delete g.getLanguages;
  delete g.addResources;
  delete g.changeLanguage;
}
