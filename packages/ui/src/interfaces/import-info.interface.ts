/**
 * Represents information describing how a component or module import
 * should be generated when transforming user code.
 */
export interface ImportInfo {
  /**
   * Custom alias applied to the imported component, if provided.
   * Example: `import { MyComponent as Alias } from '...'`
   */
  as?: string;

  /**
   * Named export identifier for the imported component.
   * Example: `import { MyComponent } from '...'`
   */
  name?: string;

  /**
   * Indicates that the component should be imported as the default export.
   * Example: `import MyComponent from '...'`
   */
  default?: string;

  /**
   * The source module or file path from which the component is imported.
   * Example: `'@my-lib/ui'` or `'./components/Button.vue'`
   */
  from: string;
}
