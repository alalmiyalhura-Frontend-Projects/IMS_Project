import { ExportType, Options, Resolvers } from '@/types';
import { ComponentsContext, ImportInfo, ResolverReturnType } from '@/interfaces';

/**
 * Check if a component is an "export" type
 *
 * Works for both:
 * 1. ComponentsContext objects (with `type` property)
 * 2. Direct ExportType string values
 *
 * @param component - Component object or ExportType string
 * @returns true if component type is "Export", false otherwise
 */
export const isExportComponent = (component: ComponentsContext | ExportType) =>
  typeof component === 'string' ? component === 'Export' : component.type === 'Export';

/**
 * Check if a string starts with a capital letter (A-Z)
 *
 * Used to detect component-like identifiers in code
 *
 * @param code - string to check
 * @returns true if first character is uppercase, false otherwise
 */
export const isCapitalCase = (code: string) => {
  if (!code || code.length === 0) return false;
  const ascii = code.charCodeAt(0);
  return ascii >= 65 && ascii <= 90; // ASCII 'A' = 65, 'Z' = 90
};

/**
 * Replace Windows-style backslashes with forward slashes
 *
 * Useful for generating import paths that are cross-platform compatible
 *
 * @param str - path string
 * @returns path string with forward slashes
 */
export function slash(str: string) {
  return str.replace(/\\/g, '/');
}

/**
 * Generate a TypeScript/JavaScript import statement from ImportInfo
 *
 * Handles multiple scenarios:
 * - `info` as a string -> import a module for side effects
 * - Named import with alias -> `import { name as as } from 'from'`
 * - Named import without alias -> `import { name } from 'from'`
 * - Default import -> `import default from 'from'`
 *
 * @param info - ImportInfo object or string
 * @returns formatted import statement string
 */
export function stringifyImport(info: ImportInfo | string) {
  if (typeof info === 'string') return `import '${info}'`;
  else if (info.name && info.as) return `import { ${info.name} as ${info.as} } from '${info.from}'`;
  else if (info.name) return `import { ${info.name} } from '${info.from}'`;
  else return `import ${info.default} from '${info.from}'`;
}

/**
 * Normalize and resolve plugin options with defaults
 *
 * Ensures that all expected fields are always defined (`Required<Options>`)
 *
 * Defaults:
 * - rootDir: current working directory
 * - dts: false
 * - include: .ts/.tsx/.js/.jsx files
 * - exclude: node_modules and .git directories
 * - resolvers: empty array
 * - local: true
 *
 * @param options - user-provided options
 * @returns fully-resolved options object
 */
export function resolveOptions(options: Options = {}): Required<Options> {
  const resolved = {
    rootDir: options.rootDir || process.cwd(),
    dts: options.dts !== undefined ? options.dts : false,
    include: [/\.[jt]sx$/],
    exclude: [/[\/\\]node_modules[\/\\]/, /[\/\\]\.git[\/\\]/],
    resolvers: options.resolvers || [],
    local: typeof options.local === 'boolean' ? options.local : true,
    ...options,
  } as Required<Options>;

  return resolved;
}

/**
 * Execute resolver functions or use resolver arrays to get resolved components
 *
 * Supports both:
 * 1. Resolver functions that return arrays (possibly async)
 * 2. Direct arrays of resolver entries
 *
 * Deduplicates results by storing them in a Set
 *
 * @param resolvers - array of resolver functions or resolver entry arrays
 * @returns Set of resolved component arrays or undefined if no results
 */
export const getResolversResult = async (resolvers: Resolvers) => {
  if (!resolvers || resolvers.length === 0) {
    return undefined;
  }

  // Store unique resolver results
  const resolversType = new Set<ResolverReturnType[]>();

  try {
    for (let i = 0; i < resolvers.length; i++) {
      const item = resolvers[i];

      try {
        // Await the resolver item (may be a function or direct value)
        const fn = await item;

        if (typeof fn === 'function') {
          const result = (fn as any)(); // call resolver function
          if (Array.isArray(result)) {
            resolversType.add(result);
          }
        } else if (Array.isArray(fn)) {
          resolversType.add(fn); // directly add array results
        }
        // ignore any non-array/non-function results
      } catch (error: Error | any) {
        // safely ignore resolver errors
      }
    }
  } catch (error: Error | any) {
    // safely ignore unexpected errors
  }

  return resolversType.size > 0 ? resolversType : undefined;
};
