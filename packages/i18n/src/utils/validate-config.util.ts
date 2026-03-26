import { Logger } from '@vivtel/logger';
import { DEFAULT_PLUGIN_OPTIONS } from '@constants';
import type { I18nPluginOptions } from '@interfaces';

/**
 * Validation utility for plugin configuration
 * Validates user-provided options and returns sanitized config
 */

/**
 * Validate and normalize plugin options
 * Merges user options with defaults, validates required values
 *
 * @param userOptions - User-provided plugin options
 * @returns Validated and normalized options
 * @throws Error if validation fails
 */
export function validateConfig(userOptions?: Partial<I18nPluginOptions>): I18nPluginOptions {
  /**
   * Logger instance
   */
  const logger = Logger.make('@vivtel/i18n');

  /**
   * Start with defaults
   */
  const config = { ...DEFAULT_PLUGIN_OPTIONS };

  /**
   * Merge user options if provided
   */
  if (userOptions) {
    Object.assign(config, userOptions);
  }

  /**
   * Validate languages
   */
  if (!Array.isArray(config.languages)) {
    config.languages = config.languages ? [String(config.languages)] : ['en'];
  }

  if (config.languages.length === 0) {
    logger.warn('[i18n] No languages configured, defaulting to [\"en\"]');
    config.languages = ['en'];
  }

  /**
   * Validate include patterns
   */
  if (!config.include) {
    config.include = DEFAULT_PLUGIN_OPTIONS.include;
  }

  if (config.include && !Array.isArray(config.include)) {
    config.include = [config.include];
  }

  /**
   * Validate exclude patterns
   */
  if (!config.exclude) {
    config.exclude = DEFAULT_PLUGIN_OPTIONS.exclude;
  }

  if (config.exclude && !Array.isArray(config.exclude)) {
    config.exclude = [config.exclude];
  }

  /**
   * Validate defaultLanguage
   */
  if (!config.defaultLanguage) {
    config.defaultLanguage = config.languages[0] || 'en';
  }

  /**
   * Ensure defaultLanguage is in languages list
   */
  if (!config.languages.includes(config.defaultLanguage)) {
    config.languages.push(config.defaultLanguage);
  }

  /**
   * Validate HTTP backend settings
   */
  if (config.useHttpBackend && !config.backendUrl) {
    throw new Error('[i18n] HTTP backend enabled but no backendUrl provided');
  }

  /**
   * Validate defaultNamespace
   */
  if (!config.defaultNamespace) {
    config.defaultNamespace = 'translation';
  }

  /**
   * Validate typeOutputDir
   */
  if (!config.typeOutputDir) {
    config.typeOutputDir = '.vivtel/i18n/types';
  }

  /**
   * Validate resourcesPath
   */
  if (!config.resourcesPath) {
    config.resourcesPath = process.cwd();
  }

  /**
   * Return validated config
   */
  return config;
}
