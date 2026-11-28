import { create } from 'zustand';
import { useAuthStore } from './useAuthStore';
import {
  getLocalDateKey,
  lastNDateKeys,
  daysBetweenKeys,
  isPastDateKey,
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
  setDailyTarget: (target: number) => void;
}

/* ------------------------------------------------------------------ *
 *  Keys & constants
 * ------------------------------------------------------------------ */

const STORAGE_KEY = 'islamic_prayer_tracker_v1';
const MIGRATION_KEY = 'islamic_prayer_tracker_migrations_v1';
const TOMBSTONE_KEY = 'islamic_prayer_tracker_tombstones_v1';

/** Flip to false to disable the one-time purge of fabricated seed data. */
const PURGE_SEEDED_HISTORY = true;

/** A run of at least this many consecutive all-ADA days is treated as seeded. */
const MIN_SEEDED_RUN = 10;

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

/** Signatures written by the old getDefaultRecords() / DEFAULT_QAZA. */
const SEEDED_ALL_ADA: Record<string, TrackerStatus> = {
  fajr: 'ADA', zuhr: 'ADA', asr: 'ADA', maghrib: 'ADA', isha: 'ADA',
};
const SEEDED_TODAY: Record<string, TrackerStatus> = {
  fajr: 'ADA', zuhr: 'ADA', asr: 'ADA', maghrib: 'ADA', isha: 'NONE',
};
const SEEDED_QAZA: QazaSummaryState = {
  fajr: 12, zuhr: 8, asr: 15, maghrib: 4, isha: 19, witr: 19,
  dailyTarget: 3, totalCompleted: 24,
};

/* ------------------------------------------------------------------ *
 *  Persistence
 * ------------------------------------------------------------------ */

function loadStoredTracker(): Partial<TrackerState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Partial<TrackerState>;
  } catch {}
  return {};
}

function saveStoredTracker(state: TrackerState) {
  try {
    const toSave = {
      recordsByDate: state.recordsByDate,
      safarQazaByDate: state.safarQazaByDate,
      qazaCompletionsByDate: state.qazaCompletionsByDate,
      qazaSummary: state.qazaSummary,
      qazaLogs: state.qazaLogs,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    triggerCloudSync(state);
  } catch {}
}

/* ------------------------------------------------------------------ *
 *  Tombstones — dates purged locally that must never be resurrected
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

function addTombstones(dates: string[]) {
  if (!dates.length) return;
  for (const d of dates) tombstones.add(d);
  try {
    localStorage.setItem(TOMBSTONE_KEY, JSON.stringify([...tombstones]));
  } catch {}
}

export function isTombstoned(date: string): boolean {
  return tombstones.has(date);
}

export function getTombstonedDates(): string[] {
  return [...tombstones];
}

/* ------------------------------------------------------------------ *
 *  One-time migration: remove fabricated history
 * ------------------------------------------------------------------ */

interface MigrationFlags {
  seededHistoryPurged?: boolean;
}

function loadMigrationFlags(): MigrationFlags {
  try {
    const raw = localStorage.getItem(MIGRATION_KEY);
    return raw ? (JSON.parse(raw) as MigrationFlags) : {};
  } catch {
    return {};
  }
}

function saveMigrationFlags(flags: MigrationFlags) {
  try {
    localStorage.setItem(MIGRATION_KEY, JSON.stringify(flags));
  } catch {}
}

const sameSignature = (
  rec: Record<string, TrackerStatus> | undefined,
  sig: Record<string, TrackerStatus>,
): boolean => {
  if (!rec) return false;
  const a = Object.keys(rec);
  const b = Object.keys(sig);
  if (a.length !== b.length) return false;
  return b.every((k) => rec[k] === sig[k]);
};

const hasOwnMarkers = (
  date: string,
  safar: Record<string, Record<string, boolean>>,
  completions: Record<string, Record<string, QazaCompletionRecord>>,
): boolean =>
  Object.keys(safar[date] || {}).length > 0 ||
  Object.keys(completions[date] || {}).length > 0;

/**
 * Deletes only records that exactly match the old fabricated defaults:
 *  - a run of >= MIN_SEEDED_RUN consecutive days, all five prayers exactly ADA, and
 *  - the seeded "today" record {ADA,ADA,ADA,ADA,NONE}, only when such a run exists,
 * and in both cases only when the day has no safar flags and no qaza completions.
 *
 * A user who genuinely marked all five prayers on a single day keeps that day;
 * they would have to have marked all five, for ten consecutive days, and never
 * touched safar or qaza, to be misidentified.
 */
function purgeSeededHistory(
  records: Record<string, Record<string, TrackerStatus>>,
  safar: Record<string, Record<string, boolean>>,
  completions: Record<string, Record<string, QazaCompletionRecord>>,
): { records: Record<string, Record<string, TrackerStatus>>; removed: string[] } {
  const candidates = Object.keys(records)
    .filter(
      (date) =>
        sameSignature(records[date], SEEDED_ALL_ADA) && !hasOwnMarkers(date, safar, completions),
    )
    .sort();

  const runs: string[][] = [];
  for (const d of candidates) {
    const last = runs[runs.length - 1];
    if (last && daysBetweenKeys(last[last.length - 1], d) === 1) last.push(d);
    else runs.push([d]);
  }

  const removed = runs.filter((r) => r.length >= MIN_SEEDED_RUN).flat();

  if (removed.length > 0) {
    for (const date of Object.keys(records)) {
      if (removed.includes(date)) continue;
      if (!sameSignature(records[date], SEEDED_TODAY)) continue;
      if (hasOwnMarkers(date, safar, completions)) continue;
      removed.push(date);
    }
  }

  const next = { ...records };
  for (const d of removed) delete next[d];
  return { records: next, removed };
}

function isSeededQaza(summary: QazaSummaryState, logs: QazaLogEntry[]): boolean {
  const matches =
    summary.fajr === SEEDED_QAZA.fajr &&
    summary.zuhr === SEEDED_QAZA.zuhr &&
    summary.asr === SEEDED_QAZA.asr &&
    summary.maghrib === SEEDED_QAZA.maghrib &&
    summary.isha === SEEDED_QAZA.isha &&
    summary.witr === SEEDED_QAZA.witr &&
    summary.totalCompleted === SEEDED_QAZA.totalCompleted;
  if (!matches) return false;
  // Only the two fabricated log entries, or none at all.
  return logs.every((l) => l.id === 'log-1' || l.id === 'log-2');
}

/* ------------------------------------------------------------------ *
 *  Cloud sync
 * ------------------------------------------------------------------ */

let syncTimer: ReturnType<typeof setTimeout> | null = null;

function triggerCloudSync(state: TrackerState) {
  if (typeof window === 'undefined') return;
  const { isAuthenticated, user } = useAuthStore.getState();
  if (!isAuthenticated || !user) return;

  if (syncTimer) clearTimeout(syncTimer);

  syncTimer = setTimeout(async () => {
    try {
      const { saveDailyPrayerToAppwrite, saveQazaSummaryToAppwrite } = await import(
        '../services/appwriteSyncService'
      );

      // Last 5 LOCAL days — never UTC.
      for (const dateStr of lastNDateKeys(5)) {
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
  }, 500);
}

/* ------------------------------------------------------------------ *
 *  Bootstrap
 * ------------------------------------------------------------------ */

const initial = loadStoredTracker();

let bootRecords = initial.recordsByDate ?? {};
let bootQaza = initial.qazaSummary ?? DEFAULT_QAZA;
let bootLogs = initial.qazaLogs ?? [];

if (PURGE_SEEDED_HISTORY && typeof window !== 'undefined') {
  const flags = loadMigrationFlags();
  if (!flags.seededHistoryPurged) {
    const { records, removed } = purgeSeededHistory(
      bootRecords,
      initial.safarQazaByDate ?? {},
      initial.qazaCompletionsByDate ?? {},
    );
    bootRecords = records;
    if (removed.length) {
      addTombstones(removed);
      console.info(`[tracker] Purged ${removed.length} seeded prayer day(s).`);
    }
    if (isSeededQaza(bootQaza, bootLogs)) {
      bootQaza = { ...DEFAULT_QAZA };
      bootLogs = [];
      console.info('[tracker] Reset seeded qaza defaults.');
    }
    saveMigrationFlags({ ...flags, seededHistoryPurged: true });
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          recordsByDate: bootRecords,
          safarQazaByDate: initial.safarQazaByDate ?? {},
          qazaCompletionsByDate: initial.qazaCompletionsByDate ?? {},
          qazaSummary: bootQaza,
          qazaLogs: bootLogs,
        }),
      );
    } catch {}
  }
}

/* ------------------------------------------------------------------ *
 *  Store
 * ------------------------------------------------------------------ */

export const useTrackerStore = create<TrackerState>((set, get) => ({
  recordsByDate: bootRecords,
  safarQazaByDate: initial.safarQazaByDate ?? {},
  qazaCompletionsByDate: initial.qazaCompletionsByDate ?? {},
  qazaSummary: bootQaza,
  qazaLogs: bootLogs,

  setPrayerStatus: (localDate, prayer, status) => {
    set((state) => {
      const dateRecords = state.recordsByDate[localDate] || {};
      const previousStatus = dateRecords[prayer] || 'NONE';
      const isPast = isPastDateKey(localDate);

      const updated = {
        ...state.recordsByDate,
        [localDate]: { ...dateRecords, [prayer]: status },
      };

      let updatedFlags = state.safarQazaByDate;
      if (status === 'ADA' || status === 'SAFAR' || status === 'NONE') {
        if (state.safarQazaByDate[localDate]?.[prayer]) {
          const dateFlags = { ...(state.safarQazaByDate[localDate] || {}) };
          delete dateFlags[prayer];
          updatedFlags = { ...state.safarQazaByDate, [localDate]: dateFlags };
        }
      }

      const completions = { ...(state.qazaCompletionsByDate[localDate] || {}) };
      let updatedCompletions = state.qazaCompletionsByDate;
      let updatedQazaSummary = state.qazaSummary;
      let updatedLogs = state.qazaLogs;

      if (
        status === 'ADA' &&
        isPast &&
        (previousStatus === 'MISSED' || previousStatus === 'QAZA')
      ) {
        const todayStr = getLocalDateKey();
        completions[prayer] = {
          completedAtDate: todayStr,
          timestamp: new Date().toISOString(),
        };
        updatedCompletions = {
          ...state.qazaCompletionsByDate,
          [localDate]: completions,
        };

        if (prayer in state.qazaSummary) {
          const pKey = prayer as keyof Omit<QazaSummaryState, 'dailyTarget' | 'totalCompleted'>;
          const curr = state.qazaSummary[pKey] || 0;
          updatedQazaSummary = {
            ...state.qazaSummary,
            [pKey]: Math.max(0, curr - 1),
            totalCompleted: state.qazaSummary.totalCompleted + 1,
          };
          const newLog: QazaLogEntry = {
            id: `log-${Date.now()}`,
            prayer,
            quantity: 1,
            completedAt: new Date().toISOString(),
            localDate: todayStr,
          };
               updatedLogs = [newLog, ...state.qazaLogs].slice(0, 50);
        }
      } else if (status !== 'ADA' && completions[prayer]) {
        delete completions[prayer];
        updatedCompletions = {
          ...state.qazaCompletionsByDate,
          [localDate]: completions,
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
      saveStoredTracker(newState);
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
      const dateFlags = { ...(state.safarQazaByDate[localDate] || {}) };
      if (isSafarQaza) dateFlags[prayer] = true;
      else delete dateFlags[prayer];
      const updatedFlags = { ...state.safarQazaByDate, [localDate]: dateFlags };

      let updatedRecords = state.recordsByDate;
      const currentStatus = state.recordsByDate[localDate]?.[prayer] || 'NONE';
      if (isSafarQaza && currentStatus !== 'MISSED' && currentStatus !== 'QAZA') {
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
      saveStoredTracker(newState);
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

      const dateFlags = { ...(state.safarQazaByDate[localDate] || {}) };
      delete dateFlags[prayer];
      const updatedFlags = { ...state.safarQazaByDate, [localDate]: dateFlags };

      const dateCompletions = { ...(state.qazaCompletionsByDate[localDate] || {}) };
      delete dateCompletions[prayer];
      const updatedCompletions = {
        ...state.qazaCompletionsByDate,
        [localDate]: dateCompletions,
      };

      const newState: TrackerState = {
        ...state,
        recordsByDate: updatedRecords,
        safarQazaByDate: updatedFlags,
        qazaCompletionsByDate: updatedCompletions,
      };
      saveStoredTracker(newState);
      return newState;
    });
  },

  markQazaAsAda: (originalDate, prayer, completedOnDate) => {
    const todayStr = completedOnDate || getLocalDateKey();
    set((state) => {
      const dateRecords = state.recordsByDate[originalDate] || {};
      const updatedRecords = {
        ...state.recordsByDate,
        [originalDate]: { ...dateRecords, [prayer]: 'ADA' as TrackerStatus },
      };

      const completions = { ...(state.qazaCompletionsByDate[originalDate] || {}) };
      completions[prayer] = {
        completedAtDate: todayStr,
        timestamp: new Date().toISOString(),
      };
      const updatedCompletions = {
        ...state.qazaCompletionsByDate,
        [originalDate]: completions,
      };

      const dateFlags = { ...(state.safarQazaByDate[originalDate] || {}) };
      delete dateFlags[prayer];
      const updatedFlags = { ...state.safarQazaByDate, [originalDate]: dateFlags };

      let updatedSummary = state.qazaSummary;
      if (prayer in state.qazaSummary) {
        const pKey = prayer as keyof Omit<QazaSummaryState, 'dailyTarget' | 'totalCompleted'>;
        const current = state.qazaSummary[pKey] || 0;
        updatedSummary = {
          ...state.qazaSummary,
          [pKey]: Math.max(0, current - 1),
          totalCompleted: state.qazaSummary.totalCompleted + 1,
        };
      }

      const newLog: QazaLogEntry = {
        id: `log-${Date.now()}`,
        prayer,
        quantity: 1,
        completedAt: new Date().toISOString(),
        localDate: todayStr,
      };
      const updatedLogs = [newLog, ...state.qazaLogs].slice(0, 50);

      const newState: TrackerState = {
        ...state,
        recordsByDate: updatedRecords,
        safarQazaByDate: updatedFlags,
        qazaCompletionsByDate: updatedCompletions,
        qazaSummary: updatedSummary,
        qazaLogs: updatedLogs,
      };
      saveStoredTracker(newState);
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
      const current = state.qazaSummary[prayer] || 0;
      if (current < quantity) return state;

      const updatedSummary = {
        ...state.qazaSummary,
        [prayer]: Math.max(0, current - quantity),
        totalCompleted: state.qazaSummary.totalCompleted + quantity,
      };

      const newLog: QazaLogEntry = {
        id: `log-${Date.now()}`,
        prayer,
        quantity,
        completedAt: new Date().toISOString(),
        localDate: getLocalDateKey(),
      };
      const updatedLogs = [newLog, ...state.qazaLogs].slice(0, 50);
      const newState: TrackerState = {
        ...state,
        qazaSummary: updatedSummary,
        qazaLogs: updatedLogs,
      };
      saveStoredTracker(newState);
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

  setDailyTarget: (target) => {
    set((state) => {
      const updated = { ...state.qazaSummary, dailyTarget: Math.max(1, target) };
      const newState: TrackerState = { ...state, qazaSummary: updated };
      saveStoredTracker(newState);
      return newState;
    });
  },
}));