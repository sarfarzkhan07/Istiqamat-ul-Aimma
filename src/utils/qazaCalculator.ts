import { getLocalDateKey } from './dateUtils.js';

/**
 * Islamic Qaza-e-Umri Backlog Calculator
 * ==============================================================================
 * In Islamic Jurisprudence (Hanafi Fiqh), Salah obligation (Takleef / Bulugh)
 * begins at the onset of puberty. By standard juristic rule (when physical
 * signs do not appear earlier), minimum/standard Bulugh is 8 years for females
 * and 15 years for males.
 *
 * Computes the elapsed days and owed prayers (Fajr, Zuhr, Asr, Maghrib, Isha,
 * Witr) from the date of Bulugh to today, using LOCAL calendar days only.
 * ==============================================================================
 */

export const FEMALE_BULUGH_AGE = 8;
export const MALE_BULUGH_AGE = 15;

export interface QazaCalculationResult {
  birthdate: string;
  balighAge: number;
  bulughDate: string;
  elapsedDays: number;
  elapsedYears: number;
  totalPerPrayer: number;
  /** False when the input could not be parsed; all counts are 0 in that case. */
  isValid?: boolean;
  summary: {
    fajr: number;
    zuhr: number;
    asr: number;
    maghrib: number;
    isha: number;
    witr: number;
  };
}

const MS_PER_DAY = 86_400_000;

const emptyResult = (
  birthdate: string,
  balighAge: number
): QazaCalculationResult => ({
  birthdate,
  balighAge,
  bulughDate: '',
  elapsedDays: 0,
  elapsedYears: 0,
  totalPerPrayer: 0,
  isValid: false,
  summary: { fajr: 0, zuhr: 0, asr: 0, maghrib: 0, isha: 0, witr: 0 },
});

/**
 * Parse YYYY-MM-DD as a LOCAL noon date. Returns null for anything
 * unparseable or out of range (e.g. 2020-02-31), so callers never see NaN.
 */
function parseLocalDateNoon(str: string): Date | null {
  if (!str) return null;

  const parts = str.split('-').map(Number);
  if (
    parts.length === 3 &&
    parts.every((n) => Number.isFinite(n))
  ) {
    const [y, m, d] = parts;
    const dt = new Date(y, m - 1, d, 12, 0, 0);
    // Reject silent overflow such as 2020-02-31 -> Mar 2
    if (
      dt.getFullYear() !== y ||
      dt.getMonth() !== m - 1 ||
      dt.getDate() !== d
    ) {
      return null;
    }
    return dt;
  }

  const fallback = new Date(str);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

/** Add years, clamping Feb 29 to Feb 28 in non-leap target years. */
function addYearsClamped(date: Date, years: number): Date {
  const y = date.getFullYear() + years;
  const m = date.getMonth();
  const d = date.getDate();

  const candidate = new Date(y, m, d, 12, 0, 0);
  if (candidate.getMonth() !== m) {
    // Rolled into the next month -> clamp to last day of the intended month
    return new Date(y, m + 1, 0, 12, 0, 0);
  }
  return candidate;
}

export function calculateQazaBacklogFromBirthdate(
  birthdateStr: string,
  balighAge: number = 15
): QazaCalculationResult {
  const birthDate = parseLocalDateNoon(birthdateStr);
  if (!birthDate) {
    return emptyResult(birthdateStr, balighAge);
  }

  const bulughDate = addYearsClamped(birthDate, balighAge);

  const now = new Date();
  // Anchor BOTH ends at local noon and round: this is DST-proof (a 23h or 25h
  // day still rounds to 1) and clock-time-proof (opening the app at 09:00 or
  // 23:00 gives the same answer).
  const todayNoon = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    12,
    0,
    0
  );

  const elapsedDays = Math.max(
    0,
    Math.round((todayNoon.getTime() - bulughDate.getTime()) / MS_PER_DAY)
  );
  const elapsedYears = +(elapsedDays / 365.25).toFixed(1);

  return {
    birthdate: birthdateStr,
    balighAge,
    bulughDate: getLocalDateKey(bulughDate),
    elapsedDays,
    elapsedYears,
    totalPerPrayer: elapsedDays,
    isValid: true,
    summary: {
      fajr: elapsedDays,
      zuhr: elapsedDays,
      asr: elapsedDays,
      maghrib: elapsedDays,
      isha: elapsedDays,
      witr: elapsedDays,
    },
  };
}