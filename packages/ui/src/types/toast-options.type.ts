import { type ExternalToast as SonnerToastOptions } from 'sonner';

/**
 * Represents the configuration options available for displaying toast
 * notifications within the application.
 *
 * This type is a direct alias of `ExternalToast` exported by the `sonner`
 * notification library. By creating this alias, the project gains:
 *
 * - A consistent local naming convention (`ToastOptions`)
 * - The ability to swap or augment toast options in the future
 * - Decoupling from external library naming in case of updates
 *
 * Use this type when you want to specify custom toast configuration:
 *
 * Example:
 * ```ts
 * const options: ToastOptions = {
 *   duration: 4000,
 *   position: "top-right",
 *   dismissible: true
 * };
 * ```
 */
export type ToastOptions = SonnerToastOptions;
