import { TrackerStatus } from '../stores/useTrackerStore';

export const TARGET_STREAK_DAYS = 40;

const OBLIGATORY_PRAYERS = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'];

export interface NamazStreakInfo {
  currentStreak: number;
  targetStreak: number; // 40
  progressPercent: number; // 0-100
  remainingDays: number;
  isTodayCompleted: boolean;
  streakStatus: 'active' | 'completed' | 'not_started';
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isDayCompleted(dayRecords?: Record<string, TrackerStatus | string>): boolean {
  if (!dayRecords) return false;
  return OBLIGATORY_PRAYERS.every((p) => {
    const s = dayRecords[p];
    return s === 'ADA' || s === 'SAFAR' || s === 'EXCUSED';
  });
}

export function calculateNamazStreak(
  recordsByDate: Record<string, Record<string, TrackerStatus | string>>
): NamazStreakInfo {
  const today = new Date();
  const todayStr = formatDate(today);
  const isTodayCompleted = isDayCompleted(recordsByDate[todayStr]);

  let currentStreak = 0;
  let checkDate = new Date(today);

  // If today is completed, streak includes today.
  // If today is still ongoing / not fully completed, start evaluating from yesterday so the streak isn't prematurely broken.
  if (!isTodayCompleted) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Scan backwards up to 365 days
  for (let i = 0; i < 365; i++) {
    const dStr = formatDate(checkDate);
    const recs = recordsByDate[dStr];

    if (isDayCompleted(recs)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  const targetStreak = TARGET_STREAK_DAYS;
  const progressPercent = Math.min(100, Math.round((currentStreak / targetStreak) * 100));
  const remainingDays = Math.max(0, targetStreak - currentStreak);
  const streakStatus: 'active' | 'completed' | 'not_started' =
    currentStreak >= targetStreak
      ? 'completed'
      : currentStreak > 0
      ? 'active'
      : 'not_started';

  return {
    currentStreak,
    targetStreak,
    progressPercent,
    remainingDays,
    isTodayCompleted,
    streakStatus,
  };
}
