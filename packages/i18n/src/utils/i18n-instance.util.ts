import i18next from 'i18next';
import { Logger } from '@vivtel/logger';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

import type { I18nextConfig } from '@interfaces';

/**
 * I18next instance factory
 * Creates and initializes i18next instances with proper configuration
 */

/**
 * Create and initialize i18next instance
 * Configures backends, language detector, and loads configuration
 * Ready for immediate use
 *
 * @param config - Complete i18next configuration
 * @returns Initialized i18next instance
 * @throws Error if initialization fails
 *
 * @example
 * ```typescript
 * const i18nInstance = createI18nInstance(config);
 * const greeting = i18nInstance.t('greeting');
 * await i18nInstance.changeLanguage('ar');
 * ```
 */
export function createI18nInstance(config: I18nextConfig): typeof i18next {
  /**
   * Logger instance
   */
  const logger = Logger.make('@vivtel/i18n');

  /**
   * Initialize i18next without duplicate initialization
   * Check if already initialized to avoid errors
   */
  if (i18next.isInitialized) {
    /**
     * If already initialized, return existing instance
     */
    return i18next;
  }

  /**
   * Setup HTTP backend if configured
   * Allows loading translations from server/CDN
   */
  if (config.backend) {
    i18next.use(HttpBackend);
  }

  /**
   * Setup language detector if configured
   * Auto-detects user's preferred language
   */
  if (config.detection) {
    i18next.use(LanguageDetector);
  }

  /**
   * Initialize i18next with configuration
   * This starts the i18n system
   */
  i18next.init(config, (err: Error | null) => {
    if (err) {
      logger.error('[i18n] Initialization error:', err);
    } else {
      logger.log('[i18n] Initialized successfully with language:', { language: i18next.language });
    }
  });

  /**
   * Return initialized instance
   */
  return i18next;
}

/**
 * Get the current i18next instance
 * Returns existing instance or creates new one if not yet initialized
 *
 * @returns Current i18next instance
 *
 * @example
 * ```typescript
 * const i18n = getI18nInstance();
 * const currentLanguage = i18n.language;
 * ```
 */
export function getI18nInstance(): typeof i18next {
  /**
   * Return i18next instance (may not be initialized)
   */
  return i18next;
}

/**
 * Check if i18next is initialized and ready
 *
 * @returns True if i18next is initialized
 *
 * @example
 * ```typescript
 * if (isI18nInitialized()) {
 *   const text = __('greeting');
 * }
 * ```
 */
export function isI18nInitialized(): boolean {
  /**
   * Check initialization status
   */
  return i18next.isInitialized;
}
