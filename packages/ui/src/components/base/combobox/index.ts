/**
 * Combobox Component
 *
 * A searchable select component built with Radix UI and cmdk.
 * Combines Command, Popover, and Button components for a rich selection experience.
 *
 * Features:
 * - Searchable dropdown with keyboard navigation
 * - Infinite scroll support for large datasets
 * - Loading states and empty states
 * - Disabled options support
 * - Customizable placeholders and messages
 *
 * @example
 * ```tsx
 * import { Combobox } from '@vivtel/ui/base';
 *
 * <Combobox
 *   options={[
 *     { value: '1', label: 'Option 1' },
 *     { value: '2', label: 'Option 2' },
 *   ]}
 *   value={selectedValue}
 *   onValueChange={setSelectedValue}
 *   placeholder="Select an option..."
 * />
 * ```
 */

export * from './combobox';
