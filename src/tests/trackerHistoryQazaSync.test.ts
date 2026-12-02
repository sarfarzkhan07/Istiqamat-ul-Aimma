import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  useTrackerStore,
  getQazaRepaymentsForDate,
} from '../stores/useTrackerStore';
import {
  calculateQazaBacklogFromBirthdate,
  FEMALE_BULUGH_AGE,
  MALE_BULUGH_AGE,
} from '../utils/qazaCalculator';
import { getLocalDateKey } from '../utils/dateUtils';

describe('Connected Prayer Tracker, History Daily Prayer Chart & Qaza Namaz Sync', () => {
  const todayStr = getLocalDateKey();

  beforeEach(() => {
    useTrackerStore.setState({
      recordsByDate: {},
      safarQazaByDate: {},
      qazaCompletionsByDate: {},
      qazaSummary: {
        fajr: 0,
        zuhr: 0,
        asr: 0,
        maghrib: 0,
        isha: 0,
        witr: 0,
        dailyTarget: 3,
        totalCompleted: 0,
      },
      qazaLogs: [],
    });
  });

  it('1. Marking Today Qaza/Missed in Namaz Tracker and paying Today fulfills without isPast block', () => {
    const store = useTrackerStore.getState();
    store.setQazaCounts({ fajr: 1, totalCompleted: 0 });

    // User misses Today's Fajr and marks it QAZA in Namaz Tracker
    useTrackerStore.getState().setPrayerStatus(todayStr, 'fajr', 'QAZA');
    expect(useTrackerStore.getState().getPrayerStatus(todayStr, 'fajr')).toBe('QAZA');

    // Switching QAZA <-> MISSED keeps pending status cleanly
    useTrackerStore.getState().setPrayerStatus(todayStr, 'fajr', 'MISSED');
    expect(useTrackerStore.getState().getPrayerStatus(todayStr, 'fajr')).toBe('MISSED');

    // Later TODAY, user prays Today's Fajr Qaza and marks it Ada / Qaza Prayed
    useTrackerStore.getState().setPrayerStatus(todayStr, 'fajr', 'ADA');

    const stateAfter = useTrackerStore.getState();
    expect(stateAfter.getPrayerStatus(todayStr, 'fajr')).toBe('ADA');
    expect(stateAfter.qazaSummary.fajr).toBe(0);
    expect(stateAfter.qazaSummary.totalCompleted).toBe(1);

    // Completion record MUST exist even for Today (not gated by isPast)
    const info = stateAfter.getQazaCompletionInfo(todayStr, 'fajr');
    expect(info).toBeDefined();
    expect(info?.completedAtDate).toBe(todayStr);

    // Daily Prayer Chart / Tracker Qaza Repayment summary reflects Today's Qaza prayer once
    const repaidToday = getQazaRepaymentsForDate(
      stateAfter.qazaLogs,
      stateAfter.qazaCompletionsByDate,
      todayStr,
    );
    expect(repaidToday).toEqual([
      { prayer: 'fajr', count: 1, sourceDates: [todayStr] },
    ]);
  });

  it('2. markQazaAsAda prevents duplicate Qaza completion (no double deduction / no repeating)', () => {
    const store = useTrackerStore.getState();
    store.setQazaCounts({ zuhr: 1, totalCompleted: 0 });
    useTrackerStore.getState().setPrayerStatus(todayStr, 'zuhr', 'QAZA');

    // Mark Zuhr Qaza prayed once
    useTrackerStore.getState().markQazaAsAda(todayStr, 'zuhr', todayStr);
    expect(useTrackerStore.getState().qazaSummary.zuhr).toBe(0);
    expect(useTrackerStore.getState().qazaSummary.totalCompleted).toBe(1);

    // Attempting duplicate markQazaAsAda on already fulfilled ADA prayer is a safe no-op
    useTrackerStore.getState().markQazaAsAda(todayStr, 'zuhr', todayStr);
    expect(useTrackerStore.getState().qazaSummary.zuhr).toBe(0);
    expect(useTrackerStore.getState().qazaSummary.totalCompleted).toBe(1);
    expect(
      getQazaRepaymentsForDate(
        useTrackerStore.getState().qazaLogs,
        useTrackerStore.getState().qazaCompletionsByDate,
        todayStr,
      ),
    ).toEqual([{ prayer: 'zuhr', count: 1, sourceDates: [todayStr] }]);
  });

  it('3. Repaying Qaza from Qaza Namaz settles pending Today Tracker & Daily Prayer Chart records automatically', () => {
    const store = useTrackerStore.getState();

    // Pending missed prayer in Today's Tracker + 3 backlog Qazas
    store.setQazaCounts({ fajr: 3, totalCompleted: 0 });
    useTrackerStore.getState().setPrayerStatus(todayStr, 'fajr', 'QAZA');

    // User repays 1 Fajr Qaza in Qaza Namaz tab
    useTrackerStore.getState().repayQaza('fajr', 1);

    const state = useTrackerStore.getState();
    expect(state.getPrayerStatus(todayStr, 'fajr')).toBe('ADA');
    expect(state.getQazaCompletionInfo(todayStr, 'fajr')?.completedAtDate).toBe(todayStr);
    expect(state.qazaSummary.fajr).toBe(2);
    expect(state.qazaSummary.totalCompleted).toBe(1);

    const repaidToday = getQazaRepaymentsForDate(
      state.qazaLogs,
      state.qazaCompletionsByDate,
      todayStr,
    );
    expect(repaidToday).toEqual([{ prayer: 'fajr', count: 1, sourceDates: [todayStr] }]);
  });

  it('4. Undoing a fulfilled Qaza rolls back completion record and log cleanly', () => {
    useTrackerStore.getState().setQazaCounts({ asr: 1, totalCompleted: 0 });
    useTrackerStore.getState().setPrayerStatus(todayStr, 'asr', 'QAZA');
    useTrackerStore.getState().markQazaAsAda(todayStr, 'asr', todayStr);
    expect(useTrackerStore.getState().qazaSummary.totalCompleted).toBe(1);

    useTrackerStore.getState().undoPrayerStatus(todayStr, 'asr');
    const afterUndo = useTrackerStore.getState();
    expect(afterUndo.getPrayerStatus(todayStr, 'asr')).toBe('NONE');
    expect(afterUndo.getQazaCompletionInfo(todayStr, 'asr')).toBeUndefined();
    expect(afterUndo.qazaSummary.totalCompleted).toBe(0);
    expect(
      getQazaRepaymentsForDate(afterUndo.qazaLogs, afterUndo.qazaCompletionsByDate, todayStr),
    ).toEqual([]);
  });

  it('5. Verifies UI components share selectedDate, local dates, and Qaza completion sync', () => {
    const ptPageCode = fs.readFileSync(
      path.resolve(__dirname, '../views/PrayerTimes/PrayerTimesPage.tsx'),
      'utf-8',
    );
    const historyCode = fs.readFileSync(
      path.resolve(__dirname, '../components/prayer/PrayerHistorySection.tsx'),
      'utf-8',
    );
    const trackerCode = fs.readFileSync(
      path.resolve(__dirname, '../components/prayer/NamazTrackerSection.tsx'),
      'utf-8',
    );
    const widgetCode = fs.readFileSync(
      path.resolve(__dirname, '../components/dashboard/DailyNamazTrackerWidget.tsx'),
      'utf-8',
    );

    // PrayerTimesPage connects both NamazTrackerSection & PrayerHistorySection to same selectedDate
    expect(ptPageCode).toContain('selectedDate={selectedDate}');
    expect(ptPageCode).toContain('onSelectDate={setSelectedDate}');
    expect(ptPageCode).toContain('getQazaCompletionInfo');

    // Daily Prayer Chart shows synced Qaza repayments and Qaza Prayed action
    expect(historyCode).toContain('getQazaRepaymentsForDate');
    expect(historyCode).toContain('getQazaCompletionInfo');
    expect(historyCode).toContain('Qaza Prayed');
    expect(historyCode).toContain('Synced with Namaz Tracker');

    // NamazTrackerSection shows Qaza repayments and cross-links to Daily Prayer Chart
    expect(trackerCode).toContain('getQazaRepaymentsForDate');
    expect(trackerCode).toContain('getQazaCompletionInfo');
    expect(trackerCode).toContain('View in Daily Prayer Chart');

    // Dashboard widget uses local calendar date (not UTC toISOString) and real tracked status
    expect(widgetCode).toContain('getLocalDateKey()');
    expect(widgetCode).not.toContain('.toISOString()');
    expect(widgetCode).not.toContain('index < 4');
  });

  it('6. Bulugh age options use Female (8 years) and Male (15 years) instead of 12 years', () => {
    expect(FEMALE_BULUGH_AGE).toBe(8);
    expect(MALE_BULUGH_AGE).toBe(15);

    const now = new Date();
    const twentyYearsAgo = `${now.getFullYear() - 20}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const femaleResult = calculateQazaBacklogFromBirthdate(twentyYearsAgo, FEMALE_BULUGH_AGE);
    expect(femaleResult.balighAge).toBe(8);
    expect(femaleResult.elapsedDays).toBeGreaterThanOrEqual(4380);
    expect(femaleResult.elapsedDays).toBeLessThanOrEqual(4386);

    const maleResult = calculateQazaBacklogFromBirthdate(twentyYearsAgo, MALE_BULUGH_AGE);
    expect(maleResult.balighAge).toBe(15);
    expect(maleResult.elapsedDays).toBeGreaterThanOrEqual(1820);
    expect(maleResult.elapsedDays).toBeLessThanOrEqual(1830);

    const modalCode = fs.readFileSync(
      path.resolve(__dirname, '../components/auth/BirthdateModal.tsx'),
      'utf-8',
    );
    const qazaSectionCode = fs.readFileSync(
      path.resolve(__dirname, '../components/prayer/QazaTrackerSection.tsx'),
      'utf-8',
    );

    expect(modalCode).toContain('Female (8 Years Old)');
    expect(modalCode).toContain('Male (15 Years Old)');
    expect(modalCode).not.toContain('12 Years');
    expect(modalCode).not.toContain('setBalighAge(12)');

    expect(qazaSectionCode).toContain('Female: 8 yrs / Male: 15 yrs');
    expect(qazaSectionCode).toContain('Female • 8 yrs');
    expect(qazaSectionCode).toContain('Male • 15 yrs');
    expect(qazaSectionCode).not.toContain('age 12 or 15');
  });

  it('7. Verifies Appwrite sync writes totalCompleted & updatedAt and hydrates user_profiles gender/birthdate', () => {
    const syncCode = fs.readFileSync(
      path.resolve(__dirname, '../services/appwriteSyncService.ts'),
      'utf-8',
    );
    const authCode = fs.readFileSync(
      path.resolve(__dirname, '../stores/useAuthStore.ts'),
      'utf-8',
    );

    expect(syncCode).toContain('totalCompleted: Math.round(Number(summary.totalCompleted) || 0)');
    expect(syncCode).toContain('updatedAt: new Date().toISOString()');
    expect(syncCode).toContain('fetchUserProfileFromAppwrite');
    expect(syncCode).toContain("if (gender === 'female') balighAge = 8;");
    expect(syncCode).toContain("else if (gender === 'male') balighAge = 15;");

    expect(authCode).toContain('fetchUserProfileFromAppwrite');
  });
});
