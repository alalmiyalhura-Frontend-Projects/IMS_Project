import fg from 'fast-glob';
import { Logger } from '@vivtel/logger';
import { basename, extname } from 'path';

import { NamespaceStrategy } from '@enums';
import type { FileMap, I18nPluginOptions } from '@interfaces';

/**
 * File Scanner Utility
 * Discovers and organizes translation files from the file system
 * Uses fast-glob to recursively find translation files matching patterns
 * Organizes results by language code and namespace
 */

/**
 * Scan file system for translation files
 * Uses glob patterns to discover all i18n files at any depth
 * Returns organized FileMap with language codes and namespaces
 *
 * @param options - Plugin options containing glob patterns and resource path
 * @returns Promise<FileMap> - Map of languages to namespaced file paths
 *
 * @example
 * ```typescript
 * const fileMap = await scanTranslationFiles(options);
 * // Result:
 * // {
 * //   'en': {
 * //     'translation': '/path/to/en.json',
 * //     'common': '/path/to/common/en.json'
 * //   },
 * //   'ar': {
 * //     'translation': '/path/to/ar.json',
 * //     'common': '/path/to/common/ar.json'
 * //   }
 * // }
 * ```
 */
export async function scanTranslationFiles(options: I18nPluginOptions): Promise<FileMap> {
  /**
   * Logger instance
   */
  const logger = Logger.make('@vivtel/i18n');

  /**
   * Initialize result map
   * Will store { language: { namespace: filePath } }
   */
  const fileMap: FileMap = {};

  /**
   * Normalize include patterns to array
   */
  const includePatterns = Array.isArray(options.include)
    ? options.include
    : [options.include || '**/i18n/**/*.{json,js,ts}'];

  /**
   * Normalize exclude patterns to array
   */
  const excludePatterns = Array.isArray(options.exclude)
    ? options.exclude
    : [options.exclude || ''];

  /**
   * Resource path to search in
   */
  const resourcePath = options.resourcesPath || process.cwd();

  try {
    /**
     * Use fast-glob to find all matching translation files
     * absolute: true returns full paths
     * cwd: searchpath for glob patterns
     */
    const files = await fg(includePatterns, {
      ignore: excludePatterns,
      cwd: resourcePath,
      absolute: true,
    });

    /**
     * If debug mode enabled, log discovered files
     */
    logger.debug(`[i18n] Found ${files.length} translation files`);
    files.forEach((f) => logger.debug(`  - ${f}`));

    /**
     * Process each discovered file
     */
    for (const filePath of files) {
      /**
       * Extract information from file path and name
       */
      const fileName = basename(filePath);
      const ext = extname(fileName);
      const nameWithoutExt = fileName.slice(0, -ext.length);

      /**
       * Determine language code and namespace from file name or path
       * Supports multiple patterns:
       * 1. Language in filename: common.en.json, errors.ar.json
       * 2. Language in directory: en/common.json, ar/errors.json
       * 3. Mixed approaches
       */
      const languageCode = extractLanguageCode(filePath, nameWithoutExt, options.languages);

      /**
       * If no valid language code found, skip this file
       */
      if (!languageCode) {
        logger.debug(`[i18n] Skipping file (no language code): ${filePath}`);
        continue;
      }

      /**
       * Extract base namespace from filename or path
       * Default to 'translation' if no namespace found
       */
      let baseNamespace =
        extractNamespace(filePath, nameWithoutExt, languageCode) ||
        options.defaultNamespace ||
        'translation';

      /**
       * Apply namespace strategy for handling duplicates
       */
      const finalNamespace = applyNamespaceStrategy(
        filePath,
        baseNamespace,
        languageCode,
        fileMap,
        options
      );

      /**
       * Initialize language object if not exists
       */
      if (!fileMap[languageCode]) {
        fileMap[languageCode] = {};
      }

      /**
       * Handle namespace based on strategy
       */
      const strategy = options.namespaceStrategy || NamespaceStrategy.OVERWRITE;

      if (fileMap[languageCode][finalNamespace]) {
        if (strategy === NamespaceStrategy.OVERWRITE) {
          // Overwrite: just replace with new file (with warning)
          logger.warn(
            `[i18n] Overwriting namespace '${finalNamespace}' for language '${languageCode}' (strategy: OVERWRITE)`
          );
          fileMap[languageCode][finalNamespace] = filePath;
        } else if (strategy === NamespaceStrategy.MERGE) {
          // Merge: store both file paths (will be merged during config build)
          logger.debug(
            `[i18n] Merging namespace '${finalNamespace}' for language '${languageCode}' (strategy: MERGE)`
          );
          // Store as array of file paths for later merging
          const existing = fileMap[languageCode][finalNamespace];
          if (Array.isArray(existing)) {
            existing.push(filePath);
          } else {
            fileMap[languageCode][finalNamespace] = [existing, filePath];
          }
        }
        // PREFIX and HIERARCHICAL strategies create unique namespaces, so no collision
      } else {
        // No collision, just store the file path
        fileMap[languageCode][finalNamespace] = filePath;
      }
    }

    /**
     * If debug mode enabled, log final file map
     */
    logger.debug('[i18n] Final file map:', { fileMap: JSON.stringify(fileMap, null, 2) });
  } catch (error: Error | any) {
    logger.error('[i18n] Error scanning translation files:', error);
    throw error;
  }

  /**
   * Return organized file map
   */
  return fileMap;
}

/**
 * Extract language code from file path or filename
 * Supports multiple organization patterns:
 * 1. Language in filename: common.en.json, errors.ar.json
 * 2. Language in directory: en/common.json, ar/errors.json
 * Matches language code from supported languages list
 * Supports ISO 639-1 format (e.g., 'en', 'ar') and regional variants (e.g., 'en-US', 'zh-CN')
 *
 * @param filePath - Full file path (e.g., '/path/to/i18n/en/common.json')
 * @param fileName - Filename without extension (e.g., 'common.en', 'auth-ar')
 * @param supportedLanguages - List of supported language codes
 * @returns Language code if found, undefined otherwise
 *
 * @internal
 */
function extractLanguageCode(
  filePath: string,
  fileName: string,
  supportedLanguages?: string[]
): string | undefined {
  /**
   * Strategy 1: Check directory names in path (e.g., /i18n/en/common.json)
   * Split path by directory separator and check each segment
   */
  const pathSegments = filePath.split(/[\\/]/).filter(Boolean);

  if (supportedLanguages && supportedLanguages.length > 0) {
    /**
     * Check each path segment against supported languages
     * Traverse from end to beginning (closer to file = higher priority)
     */
    for (let i = pathSegments.length - 2; i >= 0; i--) {
      const segment = pathSegments[i];
      if (segment) {
        const normalized = segment.toLowerCase();
        if (supportedLanguages.includes(normalized)) {
          return normalized;
        }
      }
    }

    /**
     * Strategy 2: Check filename parts (e.g., common.en.json, auth-ar.json)
     * Split by dots and dashes
     */
    const fileNameParts = fileName.split(/[.-]/);

    for (const part of fileNameParts) {
      const normalized = part.toLowerCase();
      if (supportedLanguages.includes(normalized)) {
        return normalized;
      }
    }
  } else {
    /**
     * No supported languages specified, try to match any language-like code
     * Check directory segments first
     */
    for (let i = pathSegments.length - 2; i >= 0; i--) {
      const segment = pathSegments[i];
      if (segment) {
        const match = segment.match(/^([a-z]{2}(?:-[A-Z]{2})?)$/i);
        if (match?.[1]) {
          return match[1].toLowerCase();
        }
      }
    }

    /**
     * Then check filename
     * Match 2-letter language code or language-region code
     * Examples: en, ar, en-US, zh-CN
     */
    const match = fileName.match(/([a-z]{2}(?:-[A-Z]{2})?)/i);
    return match?.[1]?.toLowerCase();
  }

  /**
   * No supported language found
   */
  return undefined;
}

/**
 * Extract namespace from file path or filename
 * Supports multiple patterns:
 * 1. Namespace from filename: common.en.json → 'common', errors.ar.json → 'errors'
 * 2. Namespace from directory: en/common.json → 'common', auth/en/errors.json → 'auth-errors'
 * 3. Plain filename when language in directory: en/common.json → 'common'
 *
 * @param filePath - Full file path (e.g., '/path/to/i18n/en/common.json')
 * @param fileName - Filename without extension (e.g., 'common.en', 'auth-ar')
 * @param languageCode - The language code to identify namespace boundaries
 * @returns Namespace name if found, undefined otherwise
 *
 * @internal
 */
function extractNamespace(
  filePath: string,
  fileName: string,
  languageCode: string
): string | undefined {
  /**
   * Strategy 1: Check if language code is in filename
   * If yes, namespace is before the language code
   * Example: common.en.json → 'common', auth-en.json → 'auth'
   */
  const languageIndex = fileName.toLowerCase().indexOf(languageCode.toLowerCase());

  if (languageIndex > 0) {
    /**
     * Get part before language code
     */
    let namespace = fileName.substring(0, languageIndex).trim();

    /**
     * Remove trailing dots or dashes
     */
    namespace = namespace.replace(/[.-]+$/, '');

    /**
     * Return namespace if not empty
     */
    return namespace || undefined;
  }

  /**
   * Strategy 2: Language is in directory path, use filename as namespace
   * Example: /i18n/en/common.json → 'common'
   * Example: /i18n/auth/en/errors.json → combine path segments
   */
  const pathSegments = filePath.split(/[\\/]/).filter(Boolean);

  /**
   * Find the index of language code in path
   */
  const langDirIndex = pathSegments.findIndex(
    (segment) => segment.toLowerCase() === languageCode.toLowerCase()
  );

  if (langDirIndex !== -1) {
    /**
     * Collect namespace parts:
     * - Directories between 'i18n' and language code
     * - The filename itself
     */
    const i18nIndex = pathSegments.findIndex((segment) => segment.toLowerCase().includes('i18n'));

    const namespaceParts: string[] = [];

    /**
     * Add directory segments between i18n and language
     */
    if (i18nIndex !== -1 && i18nIndex < langDirIndex) {
      for (let i = i18nIndex + 1; i < langDirIndex; i++) {
        const segment = pathSegments[i];
        if (segment) {
          namespaceParts.push(segment);
        }
      }
    }

    /**
     * Add filename (without extension) as final namespace part
     */
    namespaceParts.push(fileName);

    /**
     * Join with dash to create namespace
     * Example: ['auth', 'errors'] → 'auth-errors'
     * Example: ['common'] → 'common'
     */
    const namespace = namespaceParts.filter(Boolean).join('-');
    return namespace || undefined;
  }

  /**
   * Fallback: Use filename as namespace
   */
  return fileName || undefined;
}

/**
 * Apply namespace strategy to handle duplicates
 * Modifies namespace based on the selected strategy
 *
 * @param filePath - Full file path
 * @param baseNamespace - Original namespace extracted from file
 * @param languageCode - Language code
 * @param fileMap - Current file map (to check for duplicates)
 * @param options - Plugin options
 * @returns Final namespace to use
 *
 * @internal
 */
function applyNamespaceStrategy(
  filePath: string,
  baseNamespace: string,
  languageCode: string,
  _fileMap: FileMap, // Prefix with _ to indicate intentionally unused
  options: I18nPluginOptions
): string {
  const strategy = options.namespaceStrategy || NamespaceStrategy.OVERWRITE;

  // OVERWRITE and MERGE strategies don't modify the namespace
  if (strategy === NamespaceStrategy.OVERWRITE || strategy === NamespaceStrategy.MERGE) {
    return baseNamespace;
  }

  // Extract module/parent directory for PREFIX and HIERARCHICAL strategies
  const pathSegments = filePath.split(/[\\/]/).filter(Boolean);

  // Find i18n directory index
  const i18nIndex = pathSegments.findIndex((segment) => segment.toLowerCase().includes('i18n'));

  if (i18nIndex === -1) {
    // No i18n in path, return base namespace
    return baseNamespace;
  }

  // Find language directory index
  const langIndex = pathSegments.findIndex(
    (segment) => segment.toLowerCase() === languageCode.toLowerCase()
  );

  if (langIndex === -1) {
    // Language not in path, return base namespace
    return baseNamespace;
  }

  /**
   * Extract module prefix from path segments between i18n and language
   * Example: src/modules/blog/i18n/en/common.json
   *   i18nIndex = 3 (i18n)
   *   langIndex = 4 (en)
   *   We want segments between them, or if none, the parent of i18n
   */
  let modulePrefix = '';

  if (i18nIndex < langIndex - 1) {
    // There are directories between i18n and language
    // Example: src/modules/blog/i18n/en -> blog is between i18n and en
    const moduleParts: string[] = [];
    for (let i = i18nIndex + 1; i < langIndex; i++) {
      const segment = pathSegments[i];
      if (segment && segment.toLowerCase() !== 'i18n') {
        moduleParts.push(segment);
      }
    }
    if (moduleParts.length > 0) {
      const lastPart = moduleParts[moduleParts.length - 1];
      if (lastPart) {
        modulePrefix = lastPart; // Use the closest parent
      }
    }
  }

  // If no module prefix found between i18n and language, check parent of i18n
  if (!modulePrefix && i18nIndex > 0) {
    // Look at parent directory of i18n
    // Example: src/modules/blog/i18n/en -> use 'blog'
    const parentIndex = i18nIndex - 1;
    const parent = pathSegments[parentIndex];
    // Don't use generic names like 'src', 'app', 'modules' as prefix
    const genericNames = ['src', 'app', 'modules', 'components', 'features'];
    if (parent && !genericNames.includes(parent.toLowerCase())) {
      modulePrefix = parent;
    } else if (parentIndex > 0) {
      // Try one more level up
      const grandParent = pathSegments[parentIndex - 1];
      if (grandParent && !genericNames.includes(grandParent.toLowerCase())) {
        modulePrefix = grandParent;
      }
    }
  }

  // If still no prefix, return base namespace (no modification needed)
  if (!modulePrefix) {
    return baseNamespace;
  }

  // Apply strategy
  if (strategy === NamespaceStrategy.PREFIX) {
    // Use dash separator: blog-common
    return `${modulePrefix}-${baseNamespace}`;
  } else if (strategy === NamespaceStrategy.HIERARCHICAL) {
    // Use colon separator: blog:common
    return `${modulePrefix}:${baseNamespace}`;
  }

  return baseNamespace;
}
