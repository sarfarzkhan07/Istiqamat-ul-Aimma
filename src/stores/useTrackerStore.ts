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

function saveStoredTracker(state: TrackerState, specificDates?: string | string[]) {
  try {
    const toSave = {
      recordsByDate: state.recordsByDate,
      safarQazaByDate: state.safarQazaByDate,
      qazaCompletionsByDate: state.qazaCompletionsByDate,
      qazaSummary: state.qazaSummary,
      qazaLogs: state.qazaLogs,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    triggerCloudSync(state, specificDates);
  } catch {}
}

export function resetTrackerState() {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(MIGRATION_KEY);
      localStorage.removeItem(TOMBSTONE_KEY);
    } catch {}
  }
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
    set((state) => {
      const updated = { ...state.qazaSummary, ...counts };
      const newState: TrackerState = { ...state, qazaSummary: updated };
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            recordsByDate: newState.recordsByDate,
            safarQazaByDate: newState.safarQazaByDate,
            qazaCompletionsByDate: newState.qazaCompletionsByDate,
            qazaSummary: newState.qazaSummary,
            qazaLogs: newState.qazaLogs,
          }),
        );
      } catch {}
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

  resetTrackerState: () => {
    resetTrackerState();
  },
}));