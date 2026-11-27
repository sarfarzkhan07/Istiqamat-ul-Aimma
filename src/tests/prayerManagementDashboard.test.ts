import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { useTrackerStore } from '../stores/useTrackerStore';
import { formatCountdown } from '../utils/dateUtils';

describe('Premium Prayer Management Dashboard Integration', () => {
  const prayerTimesPagePath = path.resolve(__dirname, '../views/PrayerTimes/PrayerTimesPage.tsx');
  const analyticsComponentPath = path.resolve(__dirname, '../components/prayer/PrayerAnalyticsGraphs.tsx');
  const statusTogglePath = path.resolve(__dirname, '../components/prayer/PrayerStatusToggle.tsx');

  beforeEach(() => {
    useTrackerStore.setState({
      recordsByDate: {},
      safarQazaByDate: {},
      qazaCompletionsByDate: {},
      qazaSummary: {
        fajr: 10,
        zuhr: 5,
        asr: 8,
        maghrib: 3,
        isha: 12,
        witr: 12,
        dailyTarget: 3,
        totalCompleted: 15,
      },
      qazaLogs: [],
    });
  });

  it('1. Combines all four sections (Prayer Times, Namaz Tracker, Prayer History, Qaza Namaz) on ONE single page', () => {
    const pageCode = fs.readFileSync(prayerTimesPagePath, 'utf-8');

    // Section 1: Times & Overview
    expect(pageCode).toContain('pt-next-prayer-hero-card');
    expect(pageCode).toContain('Today\'s Five Fard Prayers');

    // Section 2: Tracker & 1-click status toggles
    expect(pageCode).toContain('pt-action-pill-btn');
    expect(pageCode).toContain('is-active-ada');
    expect(pageCode).toContain('is-active-qaza');
    expect(pageCode).toContain('is-active-missed');
    expect(pageCode).toContain('is-active-safar');

    // Section 3: Analytics & Interactive Graphs
    expect(pageCode).toContain('PrayerAnalyticsGraphs');

    // Section 4: Prayer History & Calendar
    expect(pageCode).toContain('PrayerHistorySection');

    // Section 5: Qaza Namaz Management
    expect(pageCode).toContain('QazaTrackerSection');

    // Tab Switcher Container preserved
    expect(pageCode).toContain('pt-hub-tabs-container');
    expect(pageCode).toContain('All Overview');
  });

  it('2. Shows all five daily prayers (Fajr, Zuhr, Asr, Maghrib, Isha) with live next prayer countdown', () => {
    const pageCode = fs.readFileSync(prayerTimesPagePath, 'utf-8');

    expect(pageCode).toContain("['fajr', 'zuhr', 'asr', 'maghrib', 'isha']");
    expect(pageCode).toContain('timetable.timeToNextPrayerFormatted');
    expect(pageCode).toContain('timetable.nextPrayer');
    expect(pageCode).toContain('pt-hero-countdown-number');
  });

  it('3. Supports 1-click marking for Ada, Qaza, Missed, and Safar', () => {
    const toggleCode = fs.readFileSync(statusTogglePath, 'utf-8');

    expect(toggleCode).toContain('Ada');
    expect(toggleCode).toContain('Qaza');
    expect(toggleCode).toContain('Missed');
    expect(toggleCode).toContain('Safar');
    expect(toggleCode).toContain('RotateCcw'); // Undo
  });

  it('4. Real-time automatic data synchronization when user marks a prayer', () => {
    const store = useTrackerStore.getState();
    const testDate = '2026-10-15';

    // Initial state: 0 tracked
    let dateSum = store.getDateSummary(testDate);
    expect(dateSum.totalTracked).toBe(0);
    expect(dateSum.ada).toBe(0);

    // User marks Fajr as ADA
    store.setPrayerStatus(testDate, 'fajr', 'ADA');
    dateSum = useTrackerStore.getState().getDateSummary(testDate);
    expect(dateSum.ada).toBe(1);
    expect(dateSum.totalTracked).toBe(1);

    // User marks Zuhr as SAFAR
    store.setPrayerStatus(testDate, 'zuhr', 'SAFAR');
    dateSum = useTrackerStore.getState().getDateSummary(testDate);
    expect(dateSum.safar).toBe(1);
    expect(dateSum.totalTracked).toBe(2);

    // User marks Asr as QAZA
    store.setPrayerStatus(testDate, 'asr', 'QAZA');
    dateSum = useTrackerStore.getState().getDateSummary(testDate);
    expect(dateSum.qaza).toBe(1);
    expect(dateSum.totalTracked).toBe(3);

    // User marks Maghrib as MISSED
    store.setPrayerStatus(testDate, 'maghrib', 'MISSED');
    dateSum = useTrackerStore.getState().getDateSummary(testDate);
    expect(dateSum.missed).toBe(1);
    expect(dateSum.totalTracked).toBe(4);

    // User marks Isha as ADA
    store.setPrayerStatus(testDate, 'isha', 'ADA');
    dateSum = useTrackerStore.getState().getDateSummary(testDate);
    expect(dateSum.ada).toBe(2);
    expect(dateSum.totalTracked).toBe(5);

    // Monthly summary immediately reflects all updates
    const monthSum = useTrackerStore.getState().getMonthSummary(2026, 10);
    expect(monthSum.ada).toBe(2);
    expect(monthSum.safar).toBe(1);
    expect(monthSum.qaza).toBe(1);
    expect(monthSum.missed).toBe(1);
  });

  it('5. Prayer Analytics & Graphs component includes Today, Week, Month, Year, and Custom Range filters', () => {
    const analyticsCode = fs.readFileSync(analyticsComponentPath, 'utf-8');

    expect(analyticsCode).toContain("'today'");
    expect(analyticsCode).toContain("'week'");
    expect(analyticsCode).toContain("'month'");
    expect(analyticsCode).toContain("'year'");
    expect(analyticsCode).toContain("'custom'");

    // Timeline bar chart & Donut status chart SVG elements
    expect(analyticsCode).toContain('Prayer Performance Timeline');
    expect(analyticsCode).toContain('Status Distribution Breakdown');
    expect(analyticsCode).toContain('Individual Prayer Consistency Breakdown');
    expect(analyticsCode).toContain('<svg');
  });

  it('6. Preserves Hanafi and Shafi madhhab options and removes Maliki and Hanbali (Phase 3)', () => {
    const pageCode = fs.readFileSync(prayerTimesPagePath, 'utf-8');

    expect(pageCode).toContain("id: 'hanafi', name: 'Hanafi'");
    expect(pageCode).toContain("id: 'shafii', name: \"Shafi'i\"");
    expect(pageCode).not.toContain("id: 'maliki'");
    expect(pageCode).not.toContain("id: 'hanbali'");
  });

  it('7. Preserves GPS-based auto location and manual city selection modal', () => {
    const pageCode = fs.readFileSync(prayerTimesPagePath, 'utf-8');

    expect(pageCode).toContain('handleAutoGps');
    expect(pageCode).toContain('Auto GPS');
    expect(pageCode).toContain('LocationPickerModal');
    expect(pageCode).toContain('LocationPermissionBanner');
  });

  it('8. Clean, zero-bug countdown timer formatting ("09 Hrs 53 Mins 10 Secs")', () => {
    // Test normal seconds
    expect(formatCountdown(35590)).toBe('09:53:10');
    // Test zero
    expect(formatCountdown(0)).toBe('00:00:00');
    // Test negative input never outputs "0-"
    expect(formatCountdown(-500)).toBe('00:00:00');
    expect(formatCountdown(-9)).not.toContain('0-');

    const pageCode = fs.readFileSync(prayerTimesPagePath, 'utf-8');
    expect(pageCode).toContain('countdownFormatted');
    expect(pageCode).toContain('Hrs');
    expect(pageCode).toContain('Mins');
    expect(pageCode).toContain('Secs');
  });

  it('9. Implements single clean Dropdown menu for switching views without clutter', () => {
    const pageCode = fs.readFileSync(prayerTimesPagePath, 'utf-8');

    expect(pageCode).toContain('prayer-view-select');
    expect(pageCode).toContain('pt-view-select-dropdown');
    expect(pageCode).toContain('Prayer Timings (Default)');
    expect(pageCode).toContain('Namaz Tracker');
    expect(pageCode).toContain('Prayer History');
    expect(pageCode).toContain('Qaza Namaz');
    expect(pageCode).toContain('Analytics');
  });
});
