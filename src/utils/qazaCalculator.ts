/**
 * Islamic Qaza-e-Umri Backlog Calculator
 * ==============================================================================
 * In Islamic Jurisprudence (Hanafi & Shafi'i Fiqh), Salah obligation (Takleef / Bulugh)
 * begins at the onset of puberty. If physical signs do not appear, the juristic standard
 * age of puberty is 15 years (or 12 years as early puberty / Tamyeez).
 *
 * This calculator computes the exact elapsed days and owed prayers (Fajr, Zuhr, Asr,
 * Maghrib, Isha, and Witr) from the date of Bulugh up to the current day.
 * ==============================================================================
 */

export interface QazaCalculationResult {
  birthdate: string;
  balighAge: number;
  bulughDate: string;
  elapsedDays: number;
  elapsedYears: number;
  totalPerPrayer: number;
  summary: {
    fajr: number;
    zuhr: number;
    asr: number;
    maghrib: number;
    isha: number;
    witr: number;
  };
}

export function calculateQazaBacklogFromBirthdate(
  birthdateStr: string,
  balighAge: number = 15
): QazaCalculationResult {
  const parts = birthdateStr.split('-').map(Number);
  let birthDate: Date;
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    birthDate = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  } else {
    birthDate = new Date(birthdateStr);
  }

  const bulughDate = new Date(birthDate);
  bulughDate.setFullYear(bulughDate.getFullYear() + balighAge);

  const today = new Date();
  const diffTime = Math.max(0, today.getTime() - bulughDate.getTime());
  const elapsedDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const elapsedYears = +(elapsedDays / 365.25).toFixed(1);

  const y = bulughDate.getFullYear();
  const m = String(bulughDate.getMonth() + 1).padStart(2, '0');
  const d = String(bulughDate.getDate()).padStart(2, '0');
  const bulughDateStr = `${y}-${m}-${d}`;

  return {
    birthdate: birthdateStr,
    balighAge,
    bulughDate: bulughDateStr,
    elapsedDays,
    elapsedYears,
    totalPerPrayer: elapsedDays,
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
