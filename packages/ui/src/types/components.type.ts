import { ComponentsContext } from '@/interfaces/components-context.interface';

/**
 * Represents a collection of discovered component definitions.
 *
 * This type is used to track all components found during scanning
 * or provided manually via configuration. Each entry in the set
 * is a {@link ComponentsContext} object containing:
 *
 * - The resolved component name
 * - The absolute or relative file path
 * - The export type (named, default, declaration)
 *
 * A `Set` is used instead of an array to ensure:
 * - No duplicates are added
 * - Fast lookups and iteration
 *
 * Example usage:
 * ```ts
 * const components: Components = new Set();
 * components.add({
 *   name: "MyButton",
 *   path: "/src/components/MyButton.vue",
 *   type: "ExportDefault"
 * });
 * ```
 */
export type Components = Set<ComponentsContext>;
