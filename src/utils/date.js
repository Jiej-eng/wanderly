/**
 * Small date helpers.
 *
 * Trip dates are stored as plain "YYYY-MM-DD" strings so they survive
 * serialisation to AsyncStorage without timezone drift. Parsing is done with
 * the explicit year/month/day constructor to stay in the user's local timezone.
 */

export const pad = (value) => String(value).padStart(2, '0');

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDateKey(key) {
  if (!key) return new Date();
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function endDateFor(startKey, nights) {
  return toDateKey(addDays(parseDateKey(startKey), Number(nights) || 0));
}

export function formatShort(key) {
  return parseDateKey(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function formatDayMonth(key) {
  return parseDateKey(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function formatLong(key) {
  return parseDateKey(key).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRange(startKey, nights) {
  const endKey = endDateFor(startKey, nights);
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  const startLabel = sameMonth
    ? String(start.getDate())
    : start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const endLabel = end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${startLabel} - ${endLabel} ${end.getFullYear()}`;
}

/** Upcoming 21 days, used by the date strip in the trip form. */
export function upcomingDays(count = 21) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(today, index);
    return {
      key: toDateKey(date),
      weekday: date.toLocaleDateString('en-GB', { weekday: 'short' }),
      day: date.getDate(),
      month: date.toLocaleDateString('en-GB', { month: 'short' }),
      isWeekend: [0, 6].includes(date.getDay()),
    };
  });
}

export function timeAgo(timestamp) {
  if (!timestamp) return 'just now';
  const seconds = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}