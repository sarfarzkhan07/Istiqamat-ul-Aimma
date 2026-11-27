import { describe, it, expect } from 'vitest';
import { calculateNamazStreak, TARGET_STREAK_DAYS } from '../utils/prayerStreak';
import { TrackerStatus } from '../stores/useTrackerStore';
import fs from 'fs';
import path from 'path';

describe('Namaz Streak 40 Days Target & Tasbeeh 0-Start Upgrade', () => {
  describe('1. 40-Day Namaz Streak Calculation', () => {
    it('has target set to 40 days', () => {
      expect(TARGET_STREAK_DAYS).toBe(40);
    });

    it('calculates running streak accurately from records', () => {
      const records: Record<string, Record<string, TrackerStatus>> = {};
      const today = new Date();
      const formatDate = (d: Date) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      };

      // Past 14 days complete
      for (let i = 1; i <= 14; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        records[formatDate(d)] = {
          fajr: 'ADA',
          zuhr: 'ADA',
          asr: 'ADA',
          maghrib: 'ADA',
          isha: 'ADA',
        };
      }

      // Today in progress (not all 5 done yet)
      records[formatDate(today)] = {
        fajr: 'ADA',
        zuhr: 'ADA',
        asr: 'NONE',
        maghrib: 'NONE',
        isha: 'NONE',
      };

      const result = calculateNamazStreak(records);
      expect(result.currentStreak).toBe(14);
      expect(result.targetStreak).toBe(40);
      expect(result.remainingDays).toBe(26);
      expect(result.progressPercent).toBe(35); // (14 / 40) * 100 = 35%
      expect(result.streakStatus).toBe('active');
    });

    it('increments streak when today is completely fulfilled', () => {
      const records: Record<string, Record<string, TrackerStatus>> = {};
      const today = new Date();
      const formatDate = (d: Date) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      };

      // Past 14 days complete
      for (let i = 1; i <= 14; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        records[formatDate(d)] = {
          fajr: 'ADA',
          zuhr: 'ADA',
          asr: 'ADA',
          maghrib: 'ADA',
          isha: 'ADA',
        };
      }

      // Today completely fulfilled
      records[formatDate(today)] = {
        fajr: 'ADA',
        zuhr: 'ADA',
        asr: 'ADA',
        maghrib: 'ADA',
        isha: 'ADA',
      };

      const result = calculateNamazStreak(records);
      expect(result.currentStreak).toBe(15);
      expect(result.targetStreak).toBe(40);
      expect(result.remainingDays).toBe(25);
      expect(result.progressPercent).toBe(38);
    });
  });

  describe('2. UI Verification: Tasbeeh starts at 0 & Widget Displays 40-Day Target', () => {
    it('DigitalTasbihWidget initializes fallback at 0 and removes "/ 100" cap', () => {
      const tasbihPath = path.resolve(__dirname, '../components/dashboard/DigitalTasbihWidget.tsx');
      const code = fs.readFileSync(tasbihPath, 'utf8');

      expect(code).toContain('return 0;');
      expect(code).not.toContain('return 33;');
      expect(code).not.toContain('/ {target}');
      expect(code).toContain('Unlimited Counter');
    });

    it('DailyNamazTrackerWidget displays 40 Days streak target', () => {
      const widgetPath = path.resolve(__dirname, '../components/dashboard/DailyNamazTrackerWidget.tsx');
      const code = fs.readFileSync(widgetPath, 'utf8');

      expect(code).toContain('/ 40 Days');
      expect(code).not.toContain('Streak: 14 Days</span>');
    });

    it('PrayerHistorySection includes dedicated 40-Day Streak banner and stat card', () => {
      const historyPath = path.resolve(__dirname, '../components/prayer/PrayerHistorySection.tsx');
      const code = fs.readFileSync(historyPath, 'utf8');

      expect(code).toContain('40-Day Namaz Streak Challenge');
      expect(code).toContain('/ 40 d');
      expect(code).toContain('Chilla Istiqamat');
    });
  });
});
