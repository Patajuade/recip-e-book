// Calendar days as the API writes them ("2026-12-14"): no time zone, and they sort and
// compare as texts. Computed in UTC, where every day lasts 24 hours.

const toUtc = (day: string) => new Date(`${day}T00:00:00Z`);

export function addDays(day: string, count: number): string {
  const date = toUtc(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

/** The Monday of the week of that day: the planner's weeks start on Monday (ISO 8601). */
export function mondayOf(day: string): string {
  const sinceMonday = (toUtc(day).getUTCDay() + 6) % 7;
  return addDays(day, -sinceMonday);
}

/** The 7 days from that Monday. */
export const weekFrom = (monday: string): string[] =>
  Array.from({ length: 7 }, (_, index) => addDays(monday, index));

/** Whether a text (from the URL) is a day of this century that exists. */
export function isDay(text: string | undefined): text is string {
  if (!text || !/^20\d\d-\d\d-\d\d$/.test(text)) {
    return false;
  }
  const date = toUtc(text);
  return !isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

/** The day it is here at that instant. */
export function localDay(instant: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${instant.getFullYear()}-${pad(instant.getMonth() + 1)}-${pad(instant.getDate())}`;
}

/** Local midnight of that day, to format it with Intl. */
export function toLocalDate(day: string): Date {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}
