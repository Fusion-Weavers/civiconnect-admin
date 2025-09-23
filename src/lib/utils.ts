import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely converts various date formats to a JavaScript Date object
 * Handles Firebase Timestamps, Date objects, strings, and numbers
 */
export function safeToDate(date: any): Date | null {
  if (!date) return null;

  // Firebase Timestamp object
  if (date && typeof date.toDate === 'function') {
    return date.toDate();
  }

  // Already a Date object
  if (date instanceof Date) {
    return isNaN(date.getTime()) ? null : date;
  }

  // String date
  if (typeof date === 'string') {
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? null : parsed;
  }

  // Unix timestamp (number)
  if (typeof date === 'number') {
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

/**
 * Formats a date to show relative time (e.g., "2h ago", "3d ago")
 */
export function formatRelativeTime(date: any): string {
  const actualDate = safeToDate(date);

  if (!actualDate) {
    return "Unknown";
  }

  const now = new Date();
  const diffInMs = Math.abs(now.getTime() - actualDate.getTime());
  const diffInHours = diffInMs / (1000 * 60 * 60);

  if (diffInHours < 1) {
    return "Just now";
  } else if (diffInHours < 24) {
    return `${Math.round(diffInHours)}h ago`;
  } else {
    const days = Math.round(diffInHours / 24);
    return `${days}d ago`;
  }
}

/**
 * Formats a date to a readable string (e.g., "Mar 15, 2024")
 */
export function formatDate(date: any): string {
  const actualDate = safeToDate(date);

  if (!actualDate) {
    return "Invalid date";
  }

  return actualDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Safely calculates the difference between two dates in hours
 * Handles Firebase Timestamps and various date formats
 */
export function getTimeDifferenceInHours(startDate: any, endDate: any): number {
  const start = safeToDate(startDate);
  const end = safeToDate(endDate);

  if (!start || !end) {
    return 0;
  }

  return Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60);
}

/**
 * Safely calculates the difference between two dates in milliseconds
 * Handles Firebase Timestamps and various date formats
 */
export function getTimeDifferenceInMs(startDate: any, endDate: any): number {
  const start = safeToDate(startDate);
  const end = safeToDate(endDate);

  if (!start || !end) {
    return 0;
  }

  return Math.abs(end.getTime() - start.getTime());
}

/**
 * Safely gets the timestamp of a date for sorting
 * Handles Firebase Timestamps and various date formats
 */
export function getSafeTimestamp(date: any): number {
  const actualDate = safeToDate(date);
  return actualDate ? actualDate.getTime() : 0;
}

/**
 * Formats a date and time to a readable string (e.g., "Mar 15, 2024 at 2:30 PM")
 */
export function formatDateTime(date: any): string {
  const actualDate = safeToDate(date);

  if (!actualDate) {
    return "Invalid date";
  }

  return actualDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}
