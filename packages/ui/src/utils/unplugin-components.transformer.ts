import { TransformOptions } from '@/interfaces';
import { isExportComponent, stringifyImport, getResolversResult } from './unplugin-components.util';
import { ExportType } from '@/types';

/**
 * Regular expressions to detect React component runtime calls.
 *
 * React 17+ JSX runtime emits different forms depending on development/production build:
 * - jsxs(): JSX with multiple children
 * - _jsx(): Production JSX runtime
 * - _jsxDEV(): Development JSX runtime
 * - jsx(): Latest React runtime
 * - jsxDEV(): Latest React dev runtime
 */
const reactJsxsRE = /jsxs\(([A-Z][\w]*)/g;
const reactBuildRE = /_jsx\(([A-Z][\w]*)/g;
const reactDevRE = /_jsxDEV\(([A-Z][\w]*)/g;
const reactLatestBuildRE = /jsx\(([A-Z][\w]*)/g;
const reactDevNoUnderscoreRE = /jsxDEV\(([A-Z][\w]*)/g;

let reactComponentRE: RegExp;

/**
 * transform()
 *
 * Fixed transformer that safely replaces component references in JSX calls
 * while preventing MagicString collisions when components appear multiple times.
 *
 * Ensures:
 * - Each component replacement is unique and deterministic
 * - Duplicate matches do not break MagicString edits
 * - Imports are correctly prepended for both local and resolved components
 *
 * @param options TransformOptions containing:
 *  - code: MagicString instance of the source code
 *  - id: module id (file path)
 *  - components: Set of local components
 *  - resolvers: Array of resolver functions
 *  - local: boolean, whether to resolve local components
 * @returns Transformed code string
 */
export async function transform(options: TransformOptions) {
  let index = 0; // Counter for unique replacement identifiers
  const { code, id, components, resolvers, local } = options;

  // Determine which JSX runtime regex to use based on imports
  if (code.original.includes('react/jsx-dev-runtime')) {
    reactComponentRE = reactDevRE;
  } else if (code.original.includes('_jsx')) {
    reactComponentRE = reactBuildRE;
  } else {
    reactComponentRE = reactLatestBuildRE;
  }

  /**
   * Collect all potential JSX call patterns in the file
   * - We flatten multiple regex matches and deduplicate by index+match
   */
  const patterns = [reactComponentRE, reactDevNoUnderscoreRE, reactJsxsRE];
  const seen = new Set<string>();
  const matches = patterns
    .flatMap((re) => Array.from(code.original.matchAll(re)))
    .filter((m) => {
      const key = `${m.index}:${m[0]}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((item) => ({
      path: id,
      name: item[1],
      original: item[0],
    }));

  // Arrays to hold import names and import statements
  const importsName: string[] = [];
  const imports: string[] = [];

  /**
   * Map to track component replacement info:
   * - Key: original component name
   * - Value:
   *    - replacedName: the unique identifier used in code
   *    - originals: Set of original JSX calls seen
   *    - importInfo: type, path, optional style
   */
  const componentReplacements = new Map<
    string,
    {
      replacedName: string;
      originals: Set<string>;
      importInfo: { type: ExportType; path: string; style?: string };
    }
  >();

  // Resolve all components using provided resolvers
  const resolversResult = await getResolversResult(resolvers);

  // -------------------------------
  // First pass: map each component to a unique replacement
  // -------------------------------
  for (const matched of matches) {
    if (!matched.name || componentReplacements.has(matched.name)) continue;

    let resolved = false;

    // Attempt to resolve component via resolvers
    resolversResult?.forEach((resolver) => {
      resolver.forEach((item) => {
        if (item.name === matched.name && !resolved) {
          const replacedName = `_unplugin_react_${matched.name}_${index}`;
          index++;

          componentReplacements.set(matched.name, {
            replacedName,
            originals: new Set([matched.original]),
            importInfo: {
              type: item.type,
              path: item.from,
              style: item.style,
            },
          });

          importsName.push(matched.name);
          resolved = true;
        }
      });
    });

    // Attempt to resolve local components if not already resolved
    if (local && !resolved) {
      const component = Array.from(components).find((item) => item.name === matched.name);

      if (component) {
        const replacedName = `_unplugin_react_${matched.name}_${index}`;
        index++;

        componentReplacements.set(matched.name, {
          replacedName,
          originals: new Set([matched.original]),
          importInfo: {
            type: component.type as ExportType,
            path: component.path,
          },
        });

        importsName.push(matched.name);
      }
    }
  }

  // -------------------------------
  // Collect all patterns for replacement
  // -------------------------------
  type ReplacePattern = { original: string; replaced: string; length: number };
  const patternsToReplace: ReplacePattern[] = [];

  for (const [componentName, replacement] of componentReplacements) {
    const { replacedName, originals, importInfo } = replacement;

    // Replace all observed original calls
    for (const orig of originals) {
      if (!orig) continue; // skip undefined
      const replacedCall = orig.replace(componentName!, replacedName);
      patternsToReplace.push({ original: orig, replaced: replacedCall, length: orig.length });
    }

    // Include common JSX runtime variants in case they appear later
    const variants = [
      `jsx(${componentName}`,
      `_jsx(${componentName}`,
      `jsxs(${componentName}`,
      `jsxDEV(${componentName}`,
      `_jsxDEV(${componentName}`,
    ];
    for (const v of variants) {
      const replacedCall = v.replace(componentName!, replacedName);
      patternsToReplace.push({ original: v, replaced: replacedCall, length: v.length });
    }

    // Generate import statement for this component
    const importPath = importInfo.path ?? '';
    if (isExportComponent(importInfo.type)) {
      imports.push(
        stringifyImport({
          name: componentName,
          as: replacedName,
          from: importPath,
        })
      );
    } else {
      imports.push(
        stringifyImport({
          default: replacedName,
          from: importPath,
        })
      );
    }
  }

  // -------------------------------
  // Sort patterns by descending length to prevent partial prefix collisions
  // Example: AccordionItem must be replaced before Accordion
  // -------------------------------
  patternsToReplace.sort((a, b) => b.length - a.length);

  // -------------------------------
  // Apply replacements using MagicString
  // -------------------------------
  try {
    for (const p of patternsToReplace) {
      code.replaceAll(p.original, p.replaced);
    }
  } catch (err: Error | any) {
    // Fallback: raw string replacement if MagicString fails
    let text = code.original;
    for (const p of patternsToReplace) {
      text = text.split(p.original).join(p.replaced);
    }

    // Prepend imports
    if (imports.length > 0) {
      text = `${imports.join('\n')}\n` + text;
    }
    return text;
  }

  // Prepend all imports at once (preferred)
  if (imports.length > 0) {
    code.prepend(`${imports.join('\n')}\n`);
  }

  // Return transformed code as string
  return code.toString();
}
