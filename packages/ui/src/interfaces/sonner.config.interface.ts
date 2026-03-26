/**
 * Configuration options for Sonner toasts
 * These are applied to all toasts created through this utility
 *
 * @remarks
 * These settings ensure consistent appearance and behavior across:
 * - User-triggered toasts (useToast hook)
 * - Framework-triggered toasts (notification-provider)
 * - All notification types (success, error, info, warning, loading)
 */
export interface ISonnerConfig {
  /**
   * Whether to enable rich colors for better visual distinction
   */
  richColors?: boolean;

  /**
   * Default duration for toasts in milliseconds
   */
  defaultDuration?: number;

  /**
   * Position of toasts on screen
   */
  position?:
    | 'top-left'
    | 'top-center'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-center'
    | 'bottom-right';

  /**
   * Whether to enable stacking of toasts
   */
  expandByDefault?: boolean;
}
