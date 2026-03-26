import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import { DISPLAY_DATE_FORMAT, DISPLAY_DATETIME_FORMAT } from "@/constants/date-format.constant";

dayjs.extend(relativeTime);

/**
 * Format date to display format
 */
export function formatDate(date: string | Date, format: string = DISPLAY_DATE_FORMAT): string {
  return dayjs(date).format(format);
}

/**
 * Format datetime to display format
 */
export function formatDateTime(date: string | Date, format: string = DISPLAY_DATETIME_FORMAT): string {
  return dayjs(date).format(format);
}

/**
 * Get relative time (e.g., "2 hours ago")
 */
export function getRelativeTime(date: string | Date): string {
  return dayjs(date).fromNow();
}
