/**
 * Canonical date/time utilities.
 *
 * Two responsibilities, kept together so they can never drift:
 *
 * 1. LOCAL CALENDAR KEYS — YYYY-MM-DD built from local getFullYear/getMonth/
 *    getDate. NEVER use `new Date().toISOString().split('T')[0]` as a
 *    "which day is this" key. toISOString() is UTC: for any timezone with a
 *    non-zero offset the returned date is the wrong calendar day for part of
 *    every day.
 *
 *      Asia/Karachi      (UTC+5)    → 00:00–04:59 local reports YESTERDAY
 *      Asia/Kolkata      (UTC+5:30) → 00:00–05:29 local reports YESTERDAY
 *      America/New_York  (UTC−5)    → 19:00–23:59 local reports TOMORROW
 *
 * 2. TIME FORMATTING — the prayer engine computes solar times as decimal
 *    hours (e.g. 5.0833 = 05:05) and needs them as Date objects and display
 *    strings.
 */

const MS_PER_DAY = 86_400_000;

/* ============================================================================
 * 1. LOCAL CALENDAR KEYS
 * ========================================================================== */

/** Local calendar date key: YYYY-MM-DD. */
export const getLocalDateKey = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;

/** Parse YYYY-MM-DD as local midnight (avoids the UTC parse drift of `new Date(str)`). */
export const parseLocalDateKey = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
};

export const addDays = (d: Date, n: number): Date => {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
};

/** Last N local date keys, newest first. Used by cloud sync. */
export const lastNDateKeys = (n: number, from: Date = new Date()): string[] =>
  Array.from({ length: n }, (_, i) => getLocalDateKey(addDays(from, -i)));

export const isTodayKey = (key: string): boolean => key === getLocalDateKey();
export const isPastDateKey = (key: string): boolean => key < getLocalDateKey();
export const isFutureDateKey = (key: string): boolean => key > getLocalDateKey();

/**
 * Whole days between two keys (b − a).
 * Both sides are local midnight, so the raw diff can be 23h or 25h across a
 * DST transition — Math.round absorbs that and still yields 1.
 */
export const daysBetweenKeys = (a: string, b: string): number => {
  const da = parseLocalDateKey(a).getTime();
  const db = parseLocalDateKey(b).getTime();
  return Math.round((db - da) / MS_PER_DAY);
};

/* ============================================================================
 * 2. DECIMAL HOURS  <->  Date  /  STRINGS
 * ========================================================================== */

/**
 * Coerce whatever a call site hands us into a usable local Date.
 * Accepts Date, "YYYY-MM-DD", any Date-parseable string, or epoch ms.
 * Falls back to now() rather than throwing — a malformed date should degrade,
 * never crash the dashboard.
 */
const coerceBaseDate = (value: Date | string | number | undefined): Date => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? new Date() : value;
  }

  if (typeof value === 'number') {
    const fromMs = new Date(value);
    return Number.isNaN(fromMs.getTime()) ? new Date() : fromMs;
  }

  if (typeof value === 'string') {
    // "YYYY-MM-DD" must parse as LOCAL, not UTC — `new Date('2026-11-29')`
    // would be UTC midnight and shift the day for half the planet.
    const keyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (keyMatch) {
      return new Date(
        Number(keyMatch[1]),
        Number(keyMatch[2]) - 1,
        Number(keyMatch[3]),
        12,
        0,
        0,
      );
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  return new Date();
};

/* ============================================================================
 * 2. DECIMAL HOURS  <->  Date  /  STRINGS
 * ========================================================================== */

/**
 * Convert decimal hours (13.5) into a Date on `baseDate`'s local day at 13:30.
 *
 * NOTE THE ARGUMENT ORDER: (baseDate, decimalHours). Every call site in
 * prayerEngine.ts uses `decimalHoursToDate(date, hours)`. Do not swap these.
 *
 * `baseDate` tolerates a "YYYY-MM-DD" key or epoch ms as well as a Date,
 * because call sites in the tracker pass different shapes.
 */
export const decimalHoursToDate = (
  baseDate: Date | string | number = new Date(),
  decimalHours: number = 0,
): Date => {
  const base = coerceBaseDate(baseDate);

  const safeHours = Number.isFinite(decimalHours) ? decimalHours : 0;
  const normalised = ((safeHours % 24) + 24) % 24;
  const totalMinutes = Math.round(normalised * 60);

  const d = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate(),
    0,
    0,
    0,
    0,
  );
  // setMinutes handles the 1439 -> 1440 rollover into the next day correctly.
  d.setMinutes(totalMinutes);
  return d;
};



/** Inverse: a Date's wall-clock time as decimal hours (13:30 -> 13.5). */
export const dateToDecimalHours = (date: Date): number =>
  date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;

/** Decimal hours -> "HH:MM" (24-hour). */
export const decimalHoursToTimeString = (decimalHours: number): string => {
  const safeHours = Number.isFinite(decimalHours) ? decimalHours : 0;
  const totalMinutes = Math.round((((safeHours % 24) + 24) % 24) * 60);
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/* ============================================================================
 * 3. DISPLAY FORMATTERS
 * ========================================================================== */

/** 24-hour "HH:MM", e.g. 05:05, 17:30. */
export const formatTime24 = (date: Date): string => {
  const h = date.getHours();
  const m = date.getMinutes();
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/** 12-hour "H:MM AM/PM", e.g. 5:05 AM, 12:00 PM, 12:00 AM. */
export const formatTime12 = (date: Date): string => {
  const h24 = date.getHours();
  const m = date.getMinutes();
  const period = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
};

/** Dispatcher for a user time-format preference. */
export const formatTime = (date: Date, use24Hour: boolean = false): string =>
  use24Hour ? formatTime24(date) : formatTime12(date);

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS_LONG = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

/**
 * Gregorian display date.
 *   short  -> "29 Nov 2026"
 *   medium -> "29 November 2026"
 *   long   -> "Sunday, 29 November 2026"
 */
export const formatGregorianDate = (
  date: Date,
  style: 'short' | 'medium' | 'long' = 'short',
): string => {
  const d = date.getDate();
  const m = date.getMonth();
  const y = date.getFullYear();

  if (style === 'long') {
    return `${WEEKDAYS_LONG[date.getDay()]}, ${d} ${MONTHS_LONG[m]} ${y}`;
  }
  if (style === 'medium') {
    return `${d} ${MONTHS_LONG[m]} ${y}`;
  }
  return `${d} ${MONTHS_SHORT[m]} ${y}`;
};

/**
 * Countdown display "HH:MM:SS".
 *
 * Accepts EITHER a number = milliseconds remaining, OR a Date = the target
 * instant diffed against `now`. Negative values are prefixed with "-".
 */
export const formatCountdown = (
  target: number | Date,
  now: Date = new Date(),
): string => {
  const msRemaining =
    target instanceof Date ? target.getTime() - now.getTime() : target;

  if (!Number.isFinite(msRemaining)) return '00:00:00';

  const isNegative = msRemaining < 0;
  const totalSeconds = Math.floor(Math.abs(msRemaining) / 1000);

  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${isNegative ? '-' : ''}${pad(h)}:${pad(m)}:${pad(s)}`;
};

/** Compact countdown "5h 12m" / "12m 04s" for tight UI. */
export const formatCountdownShort = (
  target: number | Date,
  now: Date = new Date(),
): string => {
  const msRemaining =
    target instanceof Date ? target.getTime() - now.getTime() : target;

  if (!Number.isFinite(msRemaining)) return '0m';

  const totalSeconds = Math.max(0, Math.floor(Math.abs(msRemaining) / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
};