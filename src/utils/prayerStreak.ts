import type { TrackerStatus } from '../stores/useTrackerStore.js';
import { getLocalDateKey } from './dateUtils.js';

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

/**
 * A day counts toward the streak when all five obligatory prayers are logged as
 * ADA, SAFAR, or EXCUSED. Missing/unlogged/QAZA days break it.
 */
export function isDayCompleted(
  dayRecords?: Record<string, TrackerStatus | string>
): boolean {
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
  const todayStr = getLocalDateKey(today);
  const isTodayCompleted = isDayCompleted(recordsByDate[todayStr]);

  let currentStreak = 0;

  // Anchor the walk at local noon so a backward step can never land on the
  // same calendar day across a DST boundary.
  const checkDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0);

  // If today is completed, the streak includes today.
  // If today is still in progress, start from yesterday so an unfinished day
  // does not prematurely zero out the streak.
  if (!isTodayCompleted) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Scan backwards up to 365 days
  for (let i = 0; i < 365; i++) {
    const dStr = getLocalDateKey(checkDate);

    if (isDayCompleted(recordsByDate[dStr])) {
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