import {
  ts,
  Node,
  Project,
  ModuleKind,
  ScriptTarget,
  ClassDeclaration,
  ExportAssignment,
  VariableStatement,
  VariableDeclaration,
  FunctionDeclaration,
} from 'ts-morph';
import fs from 'node:fs';
import fg from 'fast-glob';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

import { ExportType } from '@/types/export-type.type';
import { ResolverReturnType } from '@/interfaces/resolver-return-type.interface';

/**
 * Resolve an absolute path within the current package
 *
 * Helper to construct absolute paths relative to the package root.
 *
 * @param packageRoot - Package root directory (optional, defaults to __dirname parent structure)
 * @param parts - Path segments to join
 * @returns Absolute path
 *
 * @example
 * ```ts
 * pkgPath('src', 'components'); // → /abs/path/to/package/src/components
 * ```
 */
function pkgPath(packageRoot: string, ...parts: string[]) {
  return path.resolve(packageRoot, ...parts);
}

/**
 * Check if an identifier follows PascalCase naming convention
 *
 * React components conventionally use PascalCase (e.g., Button, CardHeader).
 * This function filters exports to only include plausible component names.
 *
 * @param name - Identifier to check
 * @returns true if the name is PascalCase (starts with uppercase, contains only alphanumeric)
 *
 * @example
 * ```ts
 * isComponentName('Button'); // → true
 * isComponentName('useHook'); // → false
 * isComponentName('CONSTANT'); // → true (but likely not a component)
 * ```
 */
function isComponentName(name: string): boolean {
  return /^[A-Z][A-Za-z0-9]*$/.test(name);
}

/**
 * Build resolver entries for all component namespaces
 *
 * Dynamically scans the UI package structure to build a complete list of auto-importable
 * components. This eliminates the need for manual resolver configuration.
 *
 * **Scanning strategy:**
 * 1. Discovers namespaces by scanning `src/components/*` directories (e.g., base, forms)
 * 2. For each namespace:
 *    - If barrel file (index.ts/tsx) exists → scans only the barrel (source of truth)
 *    - Otherwise → recursively scans all .ts/.tsx files in the namespace
 * 3. Uses TypeScript Compiler API (ts-morph) to parse exports and detect:
 *    - Component names (PascalCase identifiers)
 *    - Export types (default vs named)
 * 4. Also includes `src/providers/*` as a dedicated namespace for React context providers
 *
 * **Export type detection:**
 * - Checks if declaration is a default export (export default, isDefaultExport())
 * - Maps to 'ExportDefault' or 'Export' type for unplugin-react-components
 *
 * **Deduplication:**
 * - Keeps last occurrence of each component name
 * - Allows later namespaces to override earlier ones (merge order precedence)
 *
 * @param packageRoot - Package root directory (optional, defaults to finding @vivtel/ui package)
 * @returns Array of resolver entries for unplugin-react-components
 *
 * @example
 * ```ts
 * // Generated resolver entries:
 * [
 *   { name: 'Button', from: '@vivtel/ui/base', type: 'Export' },
 *   { name: 'Card', from: '@vivtel/ui/base', type: 'Export' },
 *   { name: 'ThemeProvider', from: '@vivtel/ui/providers', type: 'Export' },
 * ]
 * ```
 */
export function componentResolvers(packageRoot?: string): ResolverReturnType[] {
  // Find the package root - either explicitly passed or resolve the @vivtel/ui package location
  let pkgRoot: string;
  if (packageRoot) {
    pkgRoot = packageRoot;
  } else {
    // Find the @vivtel/ui package by resolving its package.json
    // This works whether the package is in node_modules or linked via workspace
    try {
      // Use file path to create a require function that can resolve package.json
      const currentFilePath =
        typeof __filename !== 'undefined' ? __filename : fileURLToPath(import.meta.url);
      const require = createRequire(currentFilePath);
      const pkgJsonPath = require.resolve('@vivtel/ui/package.json');
      pkgRoot = path.dirname(pkgJsonPath);
    } catch {
      // Fallback: use file path relative to this module
      // In built dist: dist/index.js -> go up 1 level to package root
      const currentFilePath =
        typeof __filename !== 'undefined' ? __filename : fileURLToPath(import.meta.url);
      pkgRoot = path.resolve(path.dirname(currentFilePath), '..');
    }
  }

  // Resolve absolute paths to component directories
  const rootComponentsDir = pkgPath(pkgRoot, 'src', 'components');
  const providersDir = pkgPath(pkgRoot, 'src', 'providers');

  // Discover all namespace directories under src/components/* (e.g., base, forms, layout)
  const componentNamespaces = fg
    .sync(['*'], { cwd: rootComponentsDir, onlyDirectories: true, dot: false })
    .sort();

  const entries: ResolverReturnType[] = [];

  // Process each component namespace
  for (const ns of componentNamespaces) {
    const nsAbs = path.join(rootComponentsDir, ns);
    const nsFrom = `@vivtel/ui/${ns}`; // Import specifier, e.g., @vivtel/ui/base
    const nsEntries = buildNamespaceEntries(nsAbs, nsFrom);
    entries.push(...nsEntries);
  }

  // Treat providers as a dedicated namespace for React context providers
  // (They are components, not hooks, so they should be auto-imported like components)
  if (existsDir(providersDir)) {
    const nsFrom = `@vivtel/ui/providers`;
    const providerEntries = buildNamespaceEntries(providersDir, nsFrom);
    entries.push(...providerEntries);
  }

  const finalEntries = dedupeByNameKeepLast(entries);
  return finalEntries;
}

/**
 * Build resolver entries for a single namespace directory
 *
 * Scans a namespace directory (e.g., src/components/base) and extracts all
 * PascalCase exports that are likely components.
 *
 * **Barrel file preference:**
 * - If index.ts/tsx exists → only scan the barrel (it's the public API)
 * - Otherwise → recursively scan all .ts/.tsx files
 *
 * **Export detection:**
 * Uses ts-morph (TypeScript Compiler API wrapper) to:
 * 1. Parse source files without running them
 * 2. Extract exported declarations
 * 3. Determine if exports are default or named
 * 4. Filter to PascalCase names (likely components)
 *
 * @param nsAbsDir - Absolute path to namespace directory
 * @param fromSpecifier - Import specifier for this namespace (e.g., '@vivtel/ui/base')
 * @returns Array of resolver entries for this namespace
 */
function buildNamespaceEntries(nsAbsDir: string, fromSpecifier: string): ResolverReturnType[] {
  // Create a ts-morph project for parsing TypeScript files
  const project = new Project({
    compilerOptions: {
      target: ScriptTarget.ES2020,
      module: ModuleKind.ESNext,
      allowJs: false,
      skipLibCheck: true, // Skip type checking, we only care about exports
      jsx: ts.JsxEmit.ReactJSX,
    },
    useInMemoryFileSystem: false, // Use real file system
  });

  // Track discovered components and their export types
  const exportMap = new Map<string, ExportType>();

  /**
   * Parse a single source file and extract component exports
   *
   * For each exported declaration, determines:
   * 1. Whether it's a default or named export
   * 2. The component name (must be PascalCase)
   * 3. Adds it to the exportMap with the correct export type
   */
  const handleSourceFile = (sfPath: string) => {
    // Add file to ts-morph project for parsing
    const sf = project.addSourceFileAtPath(sfPath);

    // Iterate through all exported declarations in the file
    sf.getExportedDeclarations().forEach((decls, exportedName) => {
      // Skip if exported name doesn't match PascalCase (early filter)
      if (!isComponentName(exportedName) && exportedName !== 'default') {
        return;
      }

      // Check if this is a default export (exportedName === 'default')
      let isDefault = exportedName === 'default';
      const nameCandidates: string[] = [];

      // Examine each declaration to determine export type and component name
      for (const d of decls) {
        // Skip type-only exports (type aliases, interfaces, type parameters)
        if (Node.isTypeAliasDeclaration(d) || Node.isInterfaceDeclaration(d)) {
          continue;
        }

        // Skip enum declarations - they're not components
        if (Node.isEnumDeclaration(d)) {
          continue;
        }

        // Only process actual value declarations that could be React components:
        // - VariableDeclaration (const/let/var)
        // - FunctionDeclaration
        // - ClassDeclaration
        // - ExportAssignment (default exports)
        const isValueDeclaration =
          Node.isVariableDeclaration(d) ||
          Node.isFunctionDeclaration(d) ||
          Node.isClassDeclaration(d) ||
          Node.isExportAssignment(d);

        if (!isValueDeclaration) {
          continue;
        }

        try {
          // Detect default exports using ts-morph node type checks
          if (!isDefault) {
            // Check if function declaration is default export
            if (Node.isFunctionDeclaration(d) && (d as FunctionDeclaration).isDefaultExport?.())
              isDefault = true;

            // Check if class declaration is default export
            if (Node.isClassDeclaration(d) && (d as ClassDeclaration).isDefaultExport?.())
              isDefault = true;

            // Check if variable declaration (e.g., const Button = ...) is default export
            if (Node.isVariableDeclaration(d)) {
              const vs = (d as VariableDeclaration).getParent()?.getParent();
              if (
                vs &&
                Node.isVariableStatement(vs) &&
                (vs as VariableStatement).isDefaultExport?.()
              )
                isDefault = true;
            }

            // ExportAssignment nodes are always default exports (export = ...)
            if (Node.isExportAssignment(d)) isDefault = true;
          }
        } catch {
          // Silently ignore errors in export detection
        }

        // Try to extract the declaration name
        const n = (d as any).getName?.() as string | undefined;
        if (n && isComponentName(n)) nameCandidates.push(n);

        // For default exports without a name, try to get the expression text
        // (e.g., export default Button)
        if (!n && Node.isExportAssignment(d)) {
          const text = (d as ExportAssignment).getExpression().getText();
          if (text && isComponentName(text)) nameCandidates.push(text);
        }
      }

      // If the exported name itself is PascalCase and not default, add it as a candidate
      if (!isDefault && isComponentName(exportedName)) {
        // But first check if it's a type/interface by looking at the source
        const sourceText = sf.getFullText();
        const typePattern = new RegExp(`\\b(export\\s+)?type\\s+${exportedName}\\s*[=<]`, 'g');
        const interfacePattern = new RegExp(
          `\\b(export\\s+)?interface\\s+${exportedName}\\s*[{<extends]`,
          'g'
        );
        const typeOnlyExportPattern = new RegExp(
          `export\\s+\\{\\s*type\\s+${exportedName}\\s*[,}]`,
          'g'
        );

        if (
          typePattern.test(sourceText) ||
          interfacePattern.test(sourceText) ||
          typeOnlyExportPattern.test(sourceText)
        ) {
          return; // Skip this entire export
        }

        nameCandidates.push(exportedName);
      }

      // Add all discovered component names to the export map
      for (const nm of nameCandidates) {
        // Skip default exports since barrel files with 'export *' don't re-export them
        if (isDefault) {
          continue;
        }

        const exportType = 'Export' as ExportType;
        exportMap.set(nm, exportType);
      }
    });
  };

  // Scan strategy: Scan actual component files, not barrel files
  // Barrel files only have "export *" which ts-morph doesn't resolve
  // So we scan the actual component files and exclude index.ts/tsx files
  const files = fg.sync(['**/*.{ts,tsx}'], {
    cwd: nsAbsDir,
    dot: false,
    absolute: true,
    ignore: ['**/index.{ts,tsx}'], // Skip barrel files
  });

  for (const file of files) handleSourceFile(file);

  // Convert exportMap to resolver entries and sort alphabetically
  const result = Array.from(exportMap.entries())
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map<ResolverReturnType>(([name, type]) => ({
      name, // Component name used in JSX (e.g., Button)
      originalName: name, // Source export name (same as name, no aliasing)
      type, // 'Export' or 'ExportDefault'
      from: fromSpecifier, // Import path (e.g., @vivtel/ui/base)
    }));

  return result;
}

/**
 * Check if a directory exists
 *
 * @param dir - Directory path to check
 * @returns true if path exists and is a directory
 */
function existsDir(dir: string): boolean {
  try {
    const st = fs.statSync(dir);
    return st.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Deduplicate resolver entries by component name, keeping last occurrence
 *
 * If multiple namespaces export a component with the same name, the last one wins.
 * This allows intentional overrides by namespace merge order.
 *
 * @param list - Array of resolver entries (may contain duplicates)
 * @returns Deduplicated array with last occurrence of each name preserved
 *
 * @example
 * ```ts
 * const entries = [
 *   { name: 'Button', from: '@vivtel/ui/base' },
 *   { name: 'Button', from: '@vivtel/ui/custom' }, // ← This one wins
 * ];
 * dedupeByNameKeepLast(entries); // → [{ name: 'Button', from: '@vivtel/ui/custom' }]
 * ```
 */
function dedupeByNameKeepLast(list: ResolverReturnType[]): ResolverReturnType[] {
  const map = new Map<string, ResolverReturnType>();
  // Map.set() overwrites previous values, so last occurrence wins
  for (const e of list) map.set(e.name, e);
  return Array.from(map.values());
}
