/**
 * Field Value Formatters
 *
 * Utilities for formatting field values based on their type.
 *
 * @module sdui/utils/formatters
 */

/**
 * Format a field value based on its type
 */
export function formatFieldValue(value: any, field: { type: string }): string {
  if (value === null || value === undefined) {
    return "-";
  }

  switch (field.type) {
    case "date":
      return formatDate(value);

    case "datetime":
      return formatDateTime(value);

    case "switch":
    case "checkbox":
      return value ? "Yes" : "No";

    case "number":
      return formatNumber(value);

    case "currency":
      return formatCurrency(value);

    case "percentage":
      return formatPercentage(value);

    case "badge":
    case "status":
      return formatBadge(value);

    case "email":
      return value;

    case "url":
      return value;

    case "json":
      return typeof value === "object" ? JSON.stringify(value) : value;

    case "array":
      return Array.isArray(value) ? value.join(", ") : value;

    default:
      return String(value);
  }
}

/**
 * Format date value
 */
function formatDate(value: string | Date): string {
  try {
    const date = new Date(value);
    return date.toLocaleDateString();
  } catch {
    return String(value);
  }
}

/**
 * Format datetime value
 */
function formatDateTime(value: string | Date): string {
  try {
    const date = new Date(value);
    return date.toLocaleString();
  } catch {
    return String(value);
  }
}

/**
 * Format number value
 */
function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value);
}

/**
 * Format currency value
 */
function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

/**
 * Format percentage value
 */
function formatPercentage(value: number): string {
  return `${value}%`;
}

/**
 * Format badge/status value
 */
function formatBadge(value: string): string {
  // Convert snake_case or kebab-case to Title Case
  return value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
