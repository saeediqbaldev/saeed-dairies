/**
 * Centralized Timezone & Date Formatting Utilities
 * Timezone: Pakistan Standard Time (PKT / UTC+5)
 * Time format: 12-Hour (e.g. 07:26 AM, 02:15 PM)
 */

export const TIMEZONE_UTC5 = 'Asia/Karachi';

/**
 * Format a date string or timestamp to 12-hour time in UTC+5
 * @example "07:26 AM", "02:15 PM"
 */
export function formatTime12h(dateInput?: string | number | Date): string {
  if (!dateInput) return '—';
  try {
    const d = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return String(dateInput);

    return d.toLocaleTimeString('en-US', {
      timeZone: TIMEZONE_UTC5,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch (e) {
    return String(dateInput);
  }
}

/**
 * Format a date string to readable calendar date in UTC+5
 * @example "24 Aug 2026", "15 Jan 2026"
 */
export function formatDateUTC5(dateInput?: string | number | Date): string {
  if (!dateInput) return '—';
  try {
    const d = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return String(dateInput);

    return d.toLocaleDateString('en-US', {
      timeZone: TIMEZONE_UTC5,
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch (e) {
    return String(dateInput);
  }
}

/**
 * Format a date string to full datetime in UTC+5 (12-hour format)
 * @example "24 Aug 2026, 07:26 AM"
 */
export function formatDateTimeUTC5(dateInput?: string | number | Date): string {
  if (!dateInput) return '—';
  try {
    const d = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return String(dateInput);

    const datePart = d.toLocaleDateString('en-US', {
      timeZone: TIMEZONE_UTC5,
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const timePart = d.toLocaleTimeString('en-US', {
      timeZone: TIMEZONE_UTC5,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    return `${datePart}, ${timePart}`;
  } catch (e) {
    return String(dateInput);
  }
}

/**
 * Get current UTC+5 timestamp string
 */
export function getCurrentTimeUTC5(): string {
  return formatTime12h(new Date());
}

/**
 * Get current UTC+5 date string (YYYY-MM-DD)
 */
export function getCurrentDateUTC5(): string {
  const d = new Date();
  const options: Intl.DateTimeFormatOptions = {
    timeZone: TIMEZONE_UTC5,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  };
  const parts = new Intl.DateTimeFormat('en-CA', options).format(d);
  return parts; // Returns YYYY-MM-DD
}
