/**
 * Icon Utility
 * 
 * Helper functions for dynamically rendering Lucide icons from string names.
 * 
 * @module utils/icon
 */

import * as LucideIcons from "lucide-react";
import type { LucideIcon } from "lucide-react";

type IconProps = React.ComponentProps<LucideIcon>;

/**
 * Convert kebab-case to PascalCase
 * 
 * @param str - The kebab-case string (e.g., "alert-triangle")
 * @returns PascalCase string (e.g., "AlertTriangle")
 */
function kebabToPascal(str: string): string {
  return str
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

/**
 * Get a Lucide icon component by name
 * 
 * @param iconName - The name of the Lucide icon (e.g., "User", "Home", "alert-triangle")
 * @returns The icon component or null if not found
 */
export function getLucideIcon(iconName: string): LucideIcon | null {
  if (!iconName) return null;
  
  // Try the name as-is first (for PascalCase names)
  let Icon = (LucideIcons as any)[iconName];
  
  // If not found, try converting from kebab-case to PascalCase
  if (!Icon) {
    const pascalName = kebabToPascal(iconName);
    Icon = (LucideIcons as any)[pascalName];
  }
  
  if (!Icon) {
    console.warn(`[getLucideIcon] Icon "${iconName}" not found in lucide-react`);
    return null;
  }
  
  return Icon;
}

/**
 * Render a Lucide icon by name
 * 
 * @param iconName - The name of the Lucide icon
 * @param props - Props to pass to the icon component
 * @returns JSX element or null if icon not found
 */
export function renderLucideIcon(
  iconName: string | undefined | null,
  props?: IconProps
): React.ReactElement | null {
  if (!iconName) return null;
  
  const Icon = getLucideIcon(iconName);
  
  if (!Icon) return null;
  
  return <Icon {...props} />;
}

/**
 * Check if an icon name exists in Lucide
 * 
 * @param iconName - The name of the icon to check
 * @returns True if the icon exists
 */
export function isValidLucideIcon(iconName: string): boolean {
  return iconName in LucideIcons;
}

/**
 * Get all available Lucide icon names
 * 
 * @returns Array of icon names
 */
export function getAllLucideIconNames(): string[] {
  return Object.keys(LucideIcons).filter(
    (key) => typeof (LucideIcons as any)[key] === 'function'
  );
}
