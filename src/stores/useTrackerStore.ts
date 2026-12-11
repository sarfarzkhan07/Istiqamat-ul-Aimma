import { create } from 'zustand';
import { useAuthStore } from './useAuthStore';
import {
  getLocalDateKey,
  lastNDateKeys,
  daysBetweenKeys,
  isFutureDateKey,
} from '../utils/dateUtils';

export type TrackerStatus = 'ADA' | 'MISSED' | 'SAFAR' | 'EXCUSED' | 'QAZA' | 'NONE';

export type TrackablePrayer =
  | 'fajr' | 'zuhr' | 'asr' | 'maghrib' | 'isha'
  | 'witr' | 'tahajjud' | 'duha' | 'ishraq' | 'chasht' | 'awwabin';

export interface QazaSummaryState {
  fajr: number;
  zuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
  witr: number;
  dailyTarget: number;
  totalCompleted: number;
}

export interface QazaLogEntry {
  id: string;
  prayer: string;
  quantity: number;
  completedAt: string;
  localDate: string;
  sourceDate?: string;
}

export interface QazaDateRepaymentSummary {
  prayer: string;
  count: number;
  sourceDates: string[];
}

export interface QazaCompletionRecord {
  completedAtDate: string;
  timestamp: string;
}

export interface DateSummary {
  ada: number;
  missed: number;
  qaza: number;
  safarQaza: number;
  safar: number;
  totalTracked: number;
}

export interface MonthSummary {
  ada: number;
  missed: number;
  qaza: number;
  safarQaza: number;
  safar: number;
  qazaRemaining: number;
}

export interface TrackerState {
  recordsByDate: Record<string, Record<string, TrackerStatus>>;
  safarQazaByDate: Record<string, Record<string, boolean>>;
  qazaCompletionsByDate: Record<string, Record<string, QazaCompletionRecord>>;
  qazaSummary: QazaSummaryState;
  qazaLogs: QazaLogEntry[];

  setPrayerStatus: (localDate: string, prayer: string, status: TrackerStatus) => void;
  getPrayerStatus: (localDate: string, prayer: string) => TrackerStatus;
  isPrayerSafarQaza: (localDate: string, prayer: string) => boolean;
  setSafarQaza: (localDate: string, prayer: string, isSafarQaza: boolean) => void;
  toggleSafarQaza: (localDate: string, prayer: string) => void;
  undoPrayerStatus: (localDate: string, prayer: string) => void;

  markQazaAsAda: (originalDate: string, prayer: string, completedOnDate?: string) => void;
  getQazaCompletionInfo: (originalDate: string, prayer: string) => QazaCompletionRecord | undefined;
  getDateSummary: (localDate: string) => DateSummary;
  getMonthSummary: (year: number, month: number) => MonthSummary;

  incrementQaza: (prayer: keyof Omit<QazaSummaryState, 'dailyTarget' | 'totalCompleted'>, amount?: number) => void;
  repayQaza: (prayer: keyof Omit<QazaSummaryState, 'dailyTarget' | 'totalCompleted'>, quantity?: number) => void;
  setQazaCounts: (counts: Partial<QazaSummaryState>) => void;
  hydrateQazaSummaryFromServer: (counts: Partial<QazaSummaryState>) => void;
  setDailyTarget: (target: number) => void;
  resetTrackerState: () => void;
}

/* ------------------------------------------------------------------ *
 *  Keys & constants
 * ------------------------------------------------------------------ */

const STORAGE_KEY = 'islamic_prayer_tracker_v1';
const MIGRATION_KEY = 'islamic_prayer_tracker_migrations_v1';
const TOMBSTONE_KEY = 'islamic_prayer_tracker_tombstones_v1';

/** Real defaults: no prayers owed, nothing completed. */
const DEFAULT_QAZA: QazaSummaryState = {
  fajr: 0,
  zuhr: 0,
  asr: 0,
  maghrib: 0,
  isha: 0,
  witr: 0,
  dailyTarget: 3,
  totalCompleted: 0,
};

const OBLIGATORY_PRAYERS = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'];

/* ------------------------------------------------------------------ *
 *  Persistence
 * ------------------------------------------------------------------ */

type QazaPrayerKey = keyof Omit<QazaSummaryState, 'dailyTarget' | 'totalCompleted'>;

const isPendingQazaStatus = (s: TrackerStatus | undefined): boolean =>
  s === 'MISSED' || s === 'QAZA';

const makeQazaLogId = (prayer: string): string =>
  `log-${Date.now()}-${prayer}-${Math.random().toString(36).slice(2, 6)}`;

const removeMatchingQazaLog = (
  logs: QazaLogEntry[],
  prayer: string,
  sourceDate?: string,
  completedAtDate?: string,
): QazaLogEntry[] => {
  const idx = logs.findIndex(
    (entry) =>
      entry.prayer === prayer &&
      ((sourceDate && entry.sourceDate === sourceDate) ||
        (completedAtDate && entry.localDate === completedAtDate && entry.quantity === 1)),
  );
  if (idx === -1) return logs;
  return [...logs.slice(0, idx), ...logs.slice(idx + 1)];
};

/**
 * Computes Qaza prayers completed on `targetDate` by combining `qazaLogs`
 * recorded on that local date and `qazaCompletionsByDate` fallbacks without
 * double-counting.
 */
export function getQazaRepaymentsForDate(
  qazaLogs: QazaLogEntry[] = [],
  qazaCompletionsByDate: Record<string, Record<string, QazaCompletionRecord>> = {},
  targetDate: string,
): QazaDateRepaymentSummary[] {
  const byPrayer = new Map<string, { count: number; sourceDates: Set<string> }>();

  const ensureEntry = (prayer: string) => {
    let entry = byPrayer.get(prayer);
    if (!entry) {
      entry = { count: 0, sourceDates: new Set<string>() };
      byPrayer.set(prayer, entry);
    }
    return entry;
  };

  for (const log of qazaLogs) {
    if (log.localDate !== targetDate) continue;
    const entry = ensureEntry(log.prayer);
    entry.count += Math.max(1, log.quantity || 1);
    if (log.sourceDate) entry.sourceDates.add(log.sourceDate);
  }

  const completionCounts = new Map<string, { count: number; sourceDates: Set<string> }>();
  for (const [origDate, prayerMap] of Object.entries(qazaCompletionsByDate || {})) {
    for (const [prayer, rec] of Object.entries(prayerMap || {})) {
      if (rec?.completedAtDate !== targetDate) continue;
      let cEntry = completionCounts.get(prayer);
      if (!cEntry) {
        cEntry = { count: 0, sourceDates: new Set<string>() };
        completionCounts.set(prayer, cEntry);
      }
      cEntry.count += 1;
      cEntry.sourceDates.add(origDate);
    }
  }

  for (const [prayer, cEntry] of completionCounts.entries()) {
    const existing = ensureEntry(prayer);
    if (cEntry.count > existing.count) {
      existing.count = cEntry.count;
    }
    for (const d of cEntry.sourceDates) existing.sourceDates.add(d);
  }

  return Array.from(byPrayer.entries()).map(([prayer, info]) => ({
    prayer,
    count: info.count,
    sourceDates: Array.from(info.sourceDates).sort(),
  }));
}

function clearStoredTrackerCache() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(MIGRATION_KEY);
      localStorage.removeItem(TOMBSTONE_KEY);
    }
  } catch {}
}

function saveStoredTracker(state: TrackerState, specificDates?: string | string[]) {
  try {
    triggerCloudSync(state, specificDates);
  } catch {}
}

export function resetTrackerState() {
  clearStoredTrackerCache();
  useTrackerStore.setState({
    recordsByDate: {},
    safarQazaByDate: {},
    qazaCompletionsByDate: {},
    qazaSummary: { ...DEFAULT_QAZA },
    qazaLogs: [],
  });
}

/* ------------------------------------------------------------------ *
 *  Tombstones - dates purged locally that must never be resurrected
 *  from Appwrite on the next fetch.
 * ------------------------------------------------------------------ */

function loadTombstones(): Set<string> {
  try {
    const raw = localStorage.getItem(TOMBSTONE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

const tombstones = loadTombstones();

export function isTombstoned(date: string): boolean {
  return tombstones.has(date);
}

export function getTombstonedDates(): string[] {
  return [...tombstones];
}

/* ------------------------------------------------------------------ *
 *  Cloud sync
 * ------------------------------------------------------------------ */

let syncTimer: ReturnType<typeof setTimeout> | null = null;

export function triggerCloudSync(state: TrackerState, specificDates?: string | string[]) {
  if (typeof window === 'undefined') return;
  const { isAuthenticated, user } = useAuthStore.getState();
  if (!isAuthenticated || !user) return;

  if (syncTimer) clearTimeout(syncTimer);

  const explicitList = Array.isArray(specificDates)
    ? specificDates
    : specificDates
      ? [specificDates]
      : [];

  syncTimer = setTimeout(async () => {
    try {
      const { saveDailyPrayerToAppwrite, saveQazaSummaryToAppwrite } = await import(
        '../services/appwriteSyncService'
      );

      const synced = new Set<string>();
      for (const dateStr of explicitList) {
        if (!dateStr || isTombstoned(dateStr) || synced.has(dateStr)) continue;
        synced.add(dateStr);
        const recs = state.recordsByDate[dateStr] || {};
        const safar = state.safarQazaByDate[dateStr] || {};
        saveDailyPrayerToAppwrite(dateStr, recs, safar);
      }

      // Last 7 LOCAL days - never UTC.
      for (const dateStr of lastNDateKeys(7)) {
        if (synced.has(dateStr)) continue;
        if (isTombstoned(dateStr)) continue;
        const recs = state.recordsByDate[dateStr] || {};
        if (Object.keys(recs).length === 0) continue;
        const safar = state.safarQazaByDate[dateStr] || {};
        saveDailyPrayerToAppwrite(dateStr, recs, safar);
      }

      saveQazaSummaryToAppwrite(state.qazaSummary);
    } catch (err) {
      console.error('❌ Cloud sync trigger error:', err);
    }
  }, 200);
}

/* ------------------------------------------------------------------ *
 *  Bootstrap (Database-backed: always start clean; hydrate from DB)
 * ------------------------------------------------------------------ */

clearStoredTrackerCache();

const bootRecords: Record<string, Record<string, TrackerStatus>> = {};
const bootQaza: QazaSummaryState = { ...DEFAULT_QAZA };
const bootLogs: QazaLogEntry[] = [];

/* ------------------------------------------------------------------ *
 *  Store
 * ------------------------------------------------------------------ */

export const useTrackerStore = create<TrackerState>((set, get) => ({
  recordsByDate: bootRecords,
  safarQazaByDate: {},
  qazaCompletionsByDate: {},
  qazaSummary: bootQaza,
  qazaLogs: bootLogs,

  setPrayerStatus: (localDate, prayer, status) => {
    set((state) => {
      const todayStr = getLocalDateKey();
      const nowIso = new Date().toISOString();
      const dateRecords = state.recordsByDate[localDate] || {};
      const previousStatus = dateRecords[prayer] || 'NONE';

      if (previousStatus === status) return state;

      const updated: Record<string, Record<string, TrackerStatus>> = {
        ...state.recordsByDate,
        [localDate]: { ...dateRecords, [prayer]: status },
      };

      let updatedFlags = state.safarQazaByDate || {};
      if (status === 'ADA' || status === 'SAFAR' || status === 'EXCUSED' || status === 'NONE') {
        if (updatedFlags[localDate]?.[prayer]) {
          const dateFlags = { ...(updatedFlags[localDate] || {}) };
          delete dateFlags[prayer];
          updatedFlags = { ...updatedFlags, [localDate]: dateFlags };
        }
      }

      const currentCompletionsByDate = state.qazaCompletionsByDate || {};
      const completions = { ...(currentCompletionsByDate[localDate] || {}) };
      const hadQazaCompletion = Boolean(completions[prayer]);
      const completionDateForRemoval = completions[prayer]?.completedAtDate;
      let updatedCompletions = currentCompletionsByDate;
      let updatedQazaSummary = state.qazaSummary || { ...DEFAULT_QAZA };
      let updatedLogs = state.qazaLogs || [];

      const wasPending = isPendingQazaStatus(previousStatus);
      const isNowPending = isPendingQazaStatus(status);
      const isQazaTrackedPrayer =
        prayer in updatedQazaSummary && prayer !== 'dailyTarget' && prayer !== 'totalCompleted';
      const pKey = prayer as QazaPrayerKey;

      if (status === 'ADA' && wasPending) {
        completions[prayer] = {
          completedAtDate: todayStr,
          timestamp: nowIso,
        };
        updatedCompletions = {
          ...currentCompletionsByDate,
          [localDate]: completions,
        };

        if (isQazaTrackedPrayer) {
          updatedQazaSummary = {
            ...updatedQazaSummary,
            [pKey]: Math.max(0, (updatedQazaSummary[pKey] || 0) - 1),
            totalCompleted: (updatedQazaSummary.totalCompleted || 0) + 1,
          };
        }
        const newLog: QazaLogEntry = {
          id: makeQazaLogId(prayer),
          prayer,
          quantity: 1,
          completedAt: nowIso,
          localDate: todayStr,
          sourceDate: localDate,
        };
        updatedLogs = [newLog, ...updatedLogs].slice(0, 50);
      } else if (status !== 'ADA' && hadQazaCompletion) {
        // Reverting a fulfilled Qaza prayer back to pending or unmarked
        delete completions[prayer];
        updatedCompletions = {
          ...currentCompletionsByDate,
          [localDate]: completions,
        };
        updatedLogs = removeMatchingQazaLog(
          updatedLogs,
          prayer,
          localDate,
          completionDateForRemoval,
        );
        updatedQazaSummary = {
          ...updatedQazaSummary,
          totalCompleted: Math.max(0, (updatedQazaSummary.totalCompleted || 0) - 1),
        };
      }

      const newState: TrackerState = {
        ...state,
        recordsByDate: updated,
        safarQazaByDate: updatedFlags,
        qazaCompletionsByDate: updatedCompletions,
        qazaSummary: updatedQazaSummary,
        qazaLogs: updatedLogs,
      };
      saveStoredTracker(newState, localDate);
      return newState;
    });
  },

  getPrayerStatus: (localDate, prayer) => {
    const state = get();
    return state.recordsByDate[localDate]?.[prayer] || 'NONE';
  },

  isPrayerSafarQaza: (localDate, prayer) => {
    const state = get();
    return Boolean(state.safarQazaByDate?.[localDate]?.[prayer]);
  },

  setSafarQaza: (localDate, prayer, isSafarQaza) => {
    set((state) => {
      const currentFlagsByDate = state.safarQazaByDate || {};
      const dateFlags = { ...(currentFlagsByDate[localDate] || {}) };
      if (isSafarQaza) dateFlags[prayer] = true;
      else delete dateFlags[prayer];
      const updatedFlags = { ...currentFlagsByDate, [localDate]: dateFlags };

      let updatedRecords = state.recordsByDate;
      const currentStatus = state.recordsByDate[localDate]?.[prayer] || 'NONE';
      if (isSafarQaza && !isPendingQazaStatus(currentStatus)) {
        const dateRecords = state.recordsByDate[localDate] || {};
        updatedRecords = {
          ...state.recordsByDate,
          [localDate]: { ...dateRecords, [prayer]: 'MISSED' as TrackerStatus },
        };
      }

      const newState: TrackerState = {
        ...state,
        safarQazaByDate: updatedFlags,
        recordsByDate: updatedRecords,
      };
      saveStoredTracker(newState, localDate);
      return newState;
    });
  },

  toggleSafarQaza: (localDate, prayer) => {
    const current = get().isPrayerSafarQaza(localDate, prayer);
    get().setSafarQaza(localDate, prayer, !current);
  },

  undoPrayerStatus: (localDate, prayer) => {
    set((state) => {
      const dateRecords = { ...(state.recordsByDate[localDate] || {}) };
      delete dateRecords[prayer];
      const updatedRecords = { ...state.recordsByDate, [localDate]: dateRecords };

      const currentFlagsByDate = state.safarQazaByDate || {};
      const dateFlags = { ...(currentFlagsByDate[localDate] || {}) };
      delete dateFlags[prayer];
      const updatedFlags = { ...currentFlagsByDate, [localDate]: dateFlags };

      const currentCompletions = state.qazaCompletionsByDate || {};
      const dateCompletions = { ...(currentCompletions[localDate] || {}) };
      const hadQazaCompletion = Boolean(dateCompletions[prayer]);
      const completionDate = dateCompletions[prayer]?.completedAtDate;
      delete dateCompletions[prayer];
      const updatedCompletions = {
        ...currentCompletions,
        [localDate]: dateCompletions,
      };

      let updatedSummary = state.qazaSummary || { ...DEFAULT_QAZA };
      let updatedLogs = state.qazaLogs || [];

      if (hadQazaCompletion) {
        updatedLogs = removeMatchingQazaLog(updatedLogs, prayer, localDate, completionDate);
        updatedSummary = {
          ...updatedSummary,
          totalCompleted: Math.max(0, (updatedSummary.totalCompleted || 0) - 1),
        };
      }

      const newState: TrackerState = {
        ...state,
        recordsByDate: updatedRecords,
        safarQazaByDate: updatedFlags,
        qazaCompletionsByDate: updatedCompletions,
        qazaSummary: updatedSummary,
        qazaLogs: updatedLogs,
      };
      saveStoredTracker(newState, localDate);
      return newState;
    });
  },

  markQazaAsAda: (originalDate, prayer, completedOnDate) => {
    const todayStr = completedOnDate || getLocalDateKey();
    const nowIso = new Date().toISOString();
    set((state) => {
      const dateRecords = state.recordsByDate[originalDate] || {};
      if (dateRecords[prayer] === 'ADA') return state;

      const updatedRecords = {
        ...state.recordsByDate,
        [originalDate]: { ...dateRecords, [prayer]: 'ADA' as TrackerStatus },
      };

      const currentCompletions = state.qazaCompletionsByDate || {};
      const completions = { ...(currentCompletions[originalDate] || {}) };
      completions[prayer] = {
        completedAtDate: todayStr,
        timestamp: nowIso,
      };
      const updatedCompletions = {
        ...currentCompletions,
        [originalDate]: completions,
      };

      const currentFlagsByDate = state.safarQazaByDate || {};
      const dateFlags = { ...(currentFlagsByDate[originalDate] || {}) };
      delete dateFlags[prayer];
      const updatedFlags = { ...currentFlagsByDate, [originalDate]: dateFlags };

      let updatedSummary = state.qazaSummary || { ...DEFAULT_QAZA };
      if (prayer in updatedSummary && prayer !== 'dailyTarget' && prayer !== 'totalCompleted') {
        const pKey = prayer as QazaPrayerKey;
        const current = updatedSummary[pKey] || 0;
        updatedSummary = {
          ...updatedSummary,
          [pKey]: Math.max(0, current - 1),
          totalCompleted: (updatedSummary.totalCompleted || 0) + 1,
        };
      }

      const newLog: QazaLogEntry = {
        id: makeQazaLogId(prayer),
        prayer,
        quantity: 1,
        completedAt: nowIso,
        localDate: todayStr,
        sourceDate: originalDate,
      };
      const updatedLogs = [newLog, ...(state.qazaLogs || [])].slice(0, 50);

      const newState: TrackerState = {
        ...state,
        recordsByDate: updatedRecords,
        safarQazaByDate: updatedFlags,
        qazaCompletionsByDate: updatedCompletions,
        qazaSummary: updatedSummary,
        qazaLogs: updatedLogs,
      };
      saveStoredTracker(newState, originalDate);
      return newState;
    });
  },

  getQazaCompletionInfo: (originalDate, prayer) => {
    const state = get();
    return state.qazaCompletionsByDate[originalDate]?.[prayer];
  },

  getDateSummary: (localDate) => {
    const state = get();
    const dayRecords = state.recordsByDate[localDate] || {};
    const daySafarFlags = state.safarQazaByDate[localDate] || {};

    let ada = 0;
    let missed = 0;
    let qaza = 0;
    let safarQaza = 0;
    let safar = 0;
    let totalTracked = 0;

    for (const p of OBLIGATORY_PRAYERS) {
      const status = dayRecords[p] || 'NONE';
      const isSq = Boolean(daySafarFlags[p]);
      if (status !== 'NONE') totalTracked++;

      if (status === 'ADA') ada++;
      else if (status === 'SAFAR' || status === 'EXCUSED') safar++;
      else if (isSq) safarQaza++;
      else if (status === 'MISSED') missed++;
      else if (status === 'QAZA') qaza++;
    }
    return { ada, missed, qaza, safarQaza, safar, totalTracked };
  },

  getMonthSummary: (year, month) => {
    const state = get();
    const prefix = `${year}-${String(month).padStart(2, '0')}-`;

    let totalAda = 0;
    let totalMissed = 0;
    let totalQaza = 0;
    let totalSafarQaza = 0;
    let totalSafar = 0;

    for (const [dateStr, prayers] of Object.entries(state.recordsByDate)) {
      if (!dateStr.startsWith(prefix)) continue;
      if (isTombstoned(dateStr)) continue;
      const safarFlags = state.safarQazaByDate[dateStr] || {};

      for (const p of OBLIGATORY_PRAYERS) {
        const status = prayers[p] || 'NONE';
        const isSq = Boolean(safarFlags[p]);

        if (status === 'ADA') totalAda++;
        else if (status === 'SAFAR' || status === 'EXCUSED') totalSafar++;
        else if (isSq) totalSafarQaza++;
        else if (status === 'MISSED') totalMissed++;
        else if (status === 'QAZA') totalQaza++;
      }
    }

    const qazaRemaining =
      state.qazaSummary.fajr +
      state.qazaSummary.zuhr +
      state.qazaSummary.asr +
      state.qazaSummary.maghrib +
      state.qazaSummary.isha;

    return {
      ada: totalAda,
      missed: totalMissed,
      qaza: totalQaza,
      safarQaza: totalSafarQaza,
      safar: totalSafar,
      qazaRemaining,
    };
  },

  incrementQaza: (prayer, amount = 1) => {
    set((state) => {
      const updated = { ...state.qazaSummary, [prayer]: state.qazaSummary[prayer] + amount };
      const newState: TrackerState = { ...state, qazaSummary: updated };
      saveStoredTracker(newState);
      return newState;
    });
  },

  repayQaza: (prayer, quantity = 1) => {
    set((state) => {
      const currentSummary = state.qazaSummary || { ...DEFAULT_QAZA };
      const current = currentSummary[prayer] || 0;
      if (current < quantity || quantity <= 0) return state;

      const todayStr = getLocalDateKey();
      const nowIso = new Date().toISOString();

      const updatedSummary = {
        ...currentSummary,
        [prayer]: Math.max(0, current - quantity),
        totalCompleted: (currentSummary.totalCompleted || 0) + quantity,
      };

      // Settle matching pending (MISSED / QAZA) records from Namaz Tracker & History,
      // prioritizing Today first and then most recent dates, so all views stay synced
      // and the user never repeats a Qaza prayer they already repaid.
      const pendingDates = Object.keys(state.recordsByDate || {})
        .filter((d) => {
          if (isTombstoned(d) || isFutureDateKey(d)) return false;
          return isPendingQazaStatus(state.recordsByDate[d]?.[prayer]);
        })
        .sort((a, b) => {
          if (a === todayStr) return -1;
          if (b === todayStr) return 1;
          return b.localeCompare(a);
        })
        .slice(0, quantity);

      const updatedRecords = { ...state.recordsByDate };
      const updatedFlags = { ...(state.safarQazaByDate || {}) };
      const updatedCompletions = { ...(state.qazaCompletionsByDate || {}) };
      const newLogs: QazaLogEntry[] = [];

      for (const dateKey of pendingDates) {
        updatedRecords[dateKey] = {
          ...(updatedRecords[dateKey] || {}),
          [prayer]: 'ADA' as TrackerStatus,
        };
        if (updatedFlags[dateKey]?.[prayer]) {
          const flagsForDate = { ...updatedFlags[dateKey] };
          delete flagsForDate[prayer];
          updatedFlags[dateKey] = flagsForDate;
        }
        updatedCompletions[dateKey] = {
          ...(updatedCompletions[dateKey] || {}),
          [prayer]: { completedAtDate: todayStr, timestamp: nowIso },
        };
        newLogs.push({
          id: makeQazaLogId(prayer),
          prayer,
          quantity: 1,
          completedAt: nowIso,
          localDate: todayStr,
          sourceDate: dateKey,
        });
      }

      const backlogQty = quantity - pendingDates.length;
      if (backlogQty > 0) {
        newLogs.push({
          id: makeQazaLogId(prayer),
          prayer,
          quantity: backlogQty,
          completedAt: nowIso,
          localDate: todayStr,
        });
      }

      const updatedLogs = [...newLogs, ...(state.qazaLogs || [])].slice(0, 50);
      const newState: TrackerState = {
        ...state,
        recordsByDate: updatedRecords,
        safarQazaByDate: updatedFlags,
        qazaCompletionsByDate: updatedCompletions,
        qazaSummary: updatedSummary,
        qazaLogs: updatedLogs,
      };
      saveStoredTracker(newState, pendingDates);
      return newState;
    });
  },

  setQazaCounts: (counts) => {
    set((state) => {
      const updated = { ...state.qazaSummary, ...counts };
      const newState: TrackerState = { ...state, qazaSummary: updated };
      saveStoredTracker(newState);
      return newState;
    });
  },

  hydrateQazaSummaryFromServer: (counts) => {
    set(() => ({
      qazaSummary: {
        ...DEFAULT_QAZA,
        ...counts,
      },
    }));
  },

  setDailyTarget: (target) => {
    set((state) => {
      const updated = { ...state.qazaSummary, dailyTarget: Math.max(1, target) };
      const newState: TrackerState = { ...state, qazaSummary: updated };
      saveStoredTracker(newState);
      return newState;
    });
  },

  resetTrackerState: () => {
    resetTrackerState();
  },
}));