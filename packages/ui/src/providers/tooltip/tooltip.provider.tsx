import * as TooltipPrimitive from '@radix-ui/react-tooltip';

/**
 * TooltipProvider
 *
 * A wrapper around Radix UI's TooltipProvider.
 * Provides context for all descendant Tooltip components.
 *
 * Usage:
 * Wrap your application or a part of it to ensure tooltips work correctly.
 *
 * Example:
 * ```tsx
 * <TooltipProvider>
 *   <ButtonWithTooltip />
 * </TooltipProvider>
 * ```
 *
 * Features:
 * - Provides shared context for tooltip state
 * - Allows configuration of delay duration, swipe, and other tooltip behavior via props (forwarded to Radix)
 */
export const TooltipProvider = TooltipPrimitive.Provider;
