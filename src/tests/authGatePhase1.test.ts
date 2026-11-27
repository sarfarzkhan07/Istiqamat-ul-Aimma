import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '../stores/useAuthStore';
import { requireAuth, requireAuthAsync, DEFAULT_AUTH_REQUIRED_MESSAGE } from '../utils/requireAuth';
import { saveDailyPrayerToAppwrite, saveQazaSummaryToAppwrite } from '../services/appwriteSyncService';
import { saveBookToAppwrite, uploadBookFileToAppwrite } from '../services/appwriteBookService';
import fs from 'fs';
import path from 'path';

describe('Phase 1 — Auth Gate for Database-Driven Features', () => {
  beforeEach(() => {
    // Reset to logged-out guest state
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isMasterAdmin: false,
      authModalOpen: false,
      authModalMode: 'login',
      authNoticeMessage: null,
      authToastMessage: null,
      error: null,
    });
  });

  describe('1. Centralized requireAuth Guard Utility', () => {
    it('blocks action, shows toast, and opens login modal when logged out', () => {
      let actionExecuted = false;
      const protectedAction = () => {
        actionExecuted = true;
      };

      const result = requireAuth(protectedAction);

      expect(result).toBe(false);
      expect(actionExecuted).toBe(false);

      const authState = useAuthStore.getState();
      expect(authState.authModalOpen).toBe(true);
      expect(authState.authModalMode).toBe('login');
      expect(authState.authNoticeMessage).toBe(DEFAULT_AUTH_REQUIRED_MESSAGE);
      expect(authState.authToastMessage).toBe(DEFAULT_AUTH_REQUIRED_MESSAGE);
    });

    it('executes action smoothly with zero friction when logged in', () => {
      // Simulate logged in user
      useAuthStore.setState({
        user: { $id: 'user_active_789', email: 'believer@example.com', name: 'Ahmad' } as any,
        isAuthenticated: true,
        authModalOpen: false,
      });

      let actionExecuted = false;
      const protectedAction = () => {
        actionExecuted = true;
      };

      const result = requireAuth(protectedAction);

      expect(result).toBe(true);
      expect(actionExecuted).toBe(true);

      const authState = useAuthStore.getState();
      expect(authState.authModalOpen).toBe(false);
    });

    it('async version requireAuthAsync blocks execution when logged out', async () => {
      let asyncExecuted = false;
      const asyncAction = async () => {
        asyncExecuted = true;
        return 'success';
      };

      const res = await requireAuthAsync(asyncAction);

      expect(res).toBeUndefined();
      expect(asyncExecuted).toBe(false);
      expect(useAuthStore.getState().authModalOpen).toBe(true);
    });

    it('async version requireAuthAsync resolves value when logged in', async () => {
      useAuthStore.setState({
        user: { $id: 'user_active_789', email: 'believer@example.com' } as any,
        isAuthenticated: true,
      });

      let asyncExecuted = false;
      const asyncAction = async () => {
        asyncExecuted = true;
        return 'data-loaded';
      };

      const res = await requireAuthAsync(asyncAction);

      expect(res).toBe('data-loaded');
      expect(asyncExecuted).toBe(true);
    });
  });

  describe('2. Protection Against Unauthorized DB Writes', () => {
    it('saveDailyPrayerToAppwrite rejects write when logged out', async () => {
      const ok = await saveDailyPrayerToAppwrite('2026-09-13', { fajr: 'ADA' });
      expect(ok).toBe(false);
    });

    it('saveQazaSummaryToAppwrite rejects write when logged out', async () => {
      const ok = await saveQazaSummaryToAppwrite({
        fajr: 10,
        zuhr: 5,
        asr: 3,
        maghrib: 2,
        isha: 1,
        witr: 1,
        dailyTarget: 3,
        totalCompleted: 15,
      });
      expect(ok).toBe(false);
    });

    it('saveBookToAppwrite blocks database write when logged out', async () => {
      const res = await saveBookToAppwrite({
        id: 'test-book',
        title: 'Unauthorized Test Book',
        author: 'Unknown',
        category: 'other',
        language: 'Urdu',
        primaryLanguage: 'Urdu',
      } as any);

      expect(res.success).toBe(false);
      expect(res.appwriteSaved).toBe(false);
      expect(res.errorMessage).toContain('Authentication required');
    });

    it('uploadBookFileToAppwrite throws error when logged out', async () => {
      const fakeFile = new File(['dummy'], 'sample.pdf', { type: 'application/pdf' });
      await expect(uploadBookFileToAppwrite(fakeFile)).rejects.toThrow('Authentication required');
    });
  });

  describe('3. Component Guard Integration Verification', () => {
    it('DailyNamazTrackerWidget guards toggling with requireAuth', () => {
      const widgetPath = path.resolve(__dirname, '../components/dashboard/DailyNamazTrackerWidget.tsx');
      const code = fs.readFileSync(widgetPath, 'utf8');

      expect(code).toContain('requireAuth');
      expect(code).toContain('requireAuth(() =>');
    });

    it('PrayerStatusToggle guards all prayer status buttons with requireAuth', () => {
      const togglePath = path.resolve(__dirname, '../components/prayer/PrayerStatusToggle.tsx');
      const code = fs.readFileSync(togglePath, 'utf8');

      expect(code).toContain('requireAuth');
      expect(code).toContain('requireAuth(() => onStatusChange(prayerKey, newStatus))');
    });

    it('PrayerHistorySection guards calendar prayer status updates with requireAuth', () => {
      const historyPath = path.resolve(__dirname, '../components/prayer/PrayerHistorySection.tsx');
      const code = fs.readFileSync(historyPath, 'utf8');

      expect(code).toContain('requireAuth');
      expect(code).toContain('requireAuth(() => setPrayerStatus(');
    });

    it('DigitalTasbihWidget guards increment and reset with requireAuth', () => {
      const tasbihPath = path.resolve(__dirname, '../components/dashboard/DigitalTasbihWidget.tsx');
      const code = fs.readFileSync(tasbihPath, 'utf8');

      expect(code).toContain('requireAuth');
      expect(code).toContain('requireAuth(() =>');
    });

    it('QazaTrackerSection guards full-day actions, inline edits, and increments with requireAuth', () => {
      const qazaPath = path.resolve(__dirname, '../components/prayer/QazaTrackerSection.tsx');
      const code = fs.readFileSync(qazaPath, 'utf8');

      expect(code).toContain('requireAuth');
      expect(code).toContain('requireAuth(() => repayQaza(');
      expect(code).toContain('requireAuth(() => incrementQaza(');
    });

    it('SettingsPage guards user preferences with requireAuth', () => {
      const settingsPath = path.resolve(__dirname, '../views/Settings/SettingsPage.tsx');
      const code = fs.readFileSync(settingsPath, 'utf8');

      expect(code).toContain('requireAuth');
      expect(code).toContain('requireAuth(() => {');
    });
  });

  describe('4. Local Fonts Only (Zero Google Fonts / CDN Requests)', () => {
    it('layout.tsx contains NO Google Fonts / CDN links', () => {
      const layoutPath = path.resolve(__dirname, '../app/layout.tsx');
      const code = fs.readFileSync(layoutPath, 'utf8');

      expect(code).not.toContain('fonts.googleapis.com');
      expect(code).not.toContain('fonts.gstatic.com');
      expect(code).toContain('./globals.css');
    });

    it('globals.css defines @font-face with local /fonts/ paths', () => {
      const globalsPath = path.resolve(__dirname, '../app/globals.css');
      expect(fs.existsSync(globalsPath)).toBe(true);

      const css = fs.readFileSync(globalsPath, 'utf8');
      expect(css).toContain('@font-face');
      expect(css).toContain('/fonts/');
      expect(css).not.toContain('fonts.gstatic.com');
    });

    it('public/fonts directory contains authentic font files locally', () => {
      const fontsDir = path.resolve(__dirname, '../../public/fonts');
      expect(fs.existsSync(fontsDir)).toBe(true);

      const files = fs.readdirSync(fontsDir);
      const fontFiles = files.filter((f) => f.endsWith('.woff2') || f.endsWith('.ttf'));
      expect(fontFiles.length).toBeGreaterThanOrEqual(10);
    });
  });
});
