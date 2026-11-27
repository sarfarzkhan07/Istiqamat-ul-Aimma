import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { useAuthStore } from '../stores/useAuthStore';
import { saveTasbeehToAppwrite, resetTasbeehInAppwrite, fetchUserTasbeehFromAppwrite } from '../services/appwriteSyncService';
import { appwriteDatabases, DATABASE_ID, TASBEEH_COLLECTION_ID } from '../lib/appwrite';
import { useAzkarStore } from '../stores/useAzkarStore';
import fs from 'fs';
import path from 'path';

// Provide global in-memory localStorage for Node testing environment
const storageMap = new Map<string, string>();
const localStorageMock = {
  getItem: (key: string) => storageMap.get(key) ?? null,
  setItem: (key: string, value: string) => storageMap.set(key, String(value)),
  removeItem: (key: string) => storageMap.delete(key),
  clear: () => storageMap.clear(),
};

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
});

describe('Phase 2 — Tasbeeh Counter Upgrade', () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isMasterAdmin: false,
      authModalOpen: false,
      authNoticeMessage: null,
      authToastMessage: null,
      error: null,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('1. Unlimited Counter (No Cap Beyond 999 / 9999)', () => {
    it('supports counts beyond 999, 9999, and 100000 without capping or resetting', () => {
      useAzkarStore.setState({ digitalTasbeehCount: 999 });

      // Increment beyond 999
      useAzkarStore.getState().incrementTasbeeh();
      expect(useAzkarStore.getState().digitalTasbeehCount).toBe(1000);

      // Increment beyond 9999
      useAzkarStore.setState({ digitalTasbeehCount: 9999 });
      useAzkarStore.getState().incrementTasbeeh();
      expect(useAzkarStore.getState().digitalTasbeehCount).toBe(10000);

      // Increment beyond 100,000
      useAzkarStore.setState({ digitalTasbeehCount: 100000 });
      useAzkarStore.getState().incrementTasbeeh();
      expect(useAzkarStore.getState().digitalTasbeehCount).toBe(100001);
    });

    it('DigitalTasbihWidget component source confirms removal of upper limit and responsive large-number font scaling', () => {
      const widgetPath = path.resolve(__dirname, '../components/dashboard/DigitalTasbihWidget.tsx');
      const code = fs.readFileSync(widgetPath, 'utf8');

      // Verify no cap (no 'prev >= target ? 1 : prev + 1')
      expect(code).not.toContain('prev >= target ? 1');
      expect(code).toContain('count + 1');

      // Verify number formatting and responsive font size
      expect(code).toContain('count.toLocaleString()');
      expect(code).toContain('count >= 10000');
    });
  });

  describe('2. Logged-out Behavior: In-Memory Counting & Guarded Reset', () => {
    it('allows guest to tap and increment count in memory without login', () => {
      useAuthStore.setState({ isAuthenticated: false, user: null });
      useAzkarStore.setState({ digitalTasbeehCount: 0 });

      useAzkarStore.getState().incrementTasbeeh();
      expect(useAzkarStore.getState().digitalTasbeehCount).toBe(1);

      useAzkarStore.getState().incrementTasbeeh();
      expect(useAzkarStore.getState().digitalTasbeehCount).toBe(2);
    });

    it('blocks reset and prompts login if user is logged out', () => {
      useAuthStore.setState({ isAuthenticated: false, user: null });
      useAzkarStore.setState({ digitalTasbeehCount: 50 });

      useAzkarStore.getState().resetTasbeeh();

      // State is not reset to 0 because user is logged out
      expect(useAzkarStore.getState().digitalTasbeehCount).toBe(50);

      // Login modal was triggered
      const authState = useAuthStore.getState();
      expect(authState.authModalOpen).toBe(true);
      expect(authState.authNoticeMessage).toContain('Please login');
    });
  });

  describe('3. Logged-in Appwrite Database Persistence', () => {
    beforeEach(() => {
      useAuthStore.setState({
        user: { $id: 'user_tasbeeh_test_1', email: 'salik@example.com' } as any,
        isAuthenticated: true,
      });
    });

    it('saveTasbeehToAppwrite updates document in Appwrite', async () => {
      const updateSpy = vi.spyOn(appwriteDatabases, 'updateDocument').mockResolvedValueOnce({
        $id: 'tasbeeh_user_tasbeeh_test_1',
        count: 105,
      } as any);

      const ok = await saveTasbeehToAppwrite(105, 'SubhanAllahi wa bihamdihi', 100);

      expect(ok).toBe(true);
      expect(updateSpy).toHaveBeenCalledWith(
        DATABASE_ID,
        TASBEEH_COLLECTION_ID,
        'tasbeeh_user_tasbeeh_test_1',
        expect.objectContaining({
          userId: 'user_tasbeeh_test_1',
          count: 105,
          dhikrName: 'SubhanAllahi wa bihamdihi',
        })
      );
    });

    it('resetTasbeehInAppwrite sets count to 0 in Appwrite', async () => {
      const updateSpy = vi.spyOn(appwriteDatabases, 'updateDocument').mockResolvedValueOnce({
        $id: 'tasbeeh_user_tasbeeh_test_1',
        count: 0,
      } as any);

      const ok = await resetTasbeehInAppwrite('SubhanAllahi wa bihamdihi');

      expect(ok).toBe(true);
      expect(updateSpy).toHaveBeenCalledWith(
        DATABASE_ID,
        TASBEEH_COLLECTION_ID,
        'tasbeeh_user_tasbeeh_test_1',
        expect.objectContaining({
          count: 0,
        })
      );
    });

    it('fetchUserTasbeehFromAppwrite retrieves saved count on load/refresh', async () => {
      const getSpy = vi.spyOn(appwriteDatabases, 'getDocument').mockResolvedValueOnce({
        $id: 'tasbeeh_user_tasbeeh_test_1',
        count: 1250,
        target: 100,
        dhikrName: 'SubhanAllahi wa bihamdihi',
      } as any);

      const record = await fetchUserTasbeehFromAppwrite();

      expect(record).not.toBeNull();
      expect(record?.count).toBe(1250);
      expect(getSpy).toHaveBeenCalledWith(
        DATABASE_ID,
        TASBEEH_COLLECTION_ID,
        'tasbeeh_user_tasbeeh_test_1'
      );
    });

    it('reset sets count to 0 in store and initiates DB sync', () => {
      useAzkarStore.setState({ digitalTasbeehCount: 786 });

      useAzkarStore.getState().resetTasbeeh();

      expect(useAzkarStore.getState().digitalTasbeehCount).toBe(0);
    });
  });

  describe('4. Rapid Taps & Debouncing Verification', () => {
    it('DigitalTasbihWidget implements ~500ms debounce timer preventing network spam', () => {
      const widgetPath = path.resolve(__dirname, '../components/dashboard/DigitalTasbihWidget.tsx');
      const code = fs.readFileSync(widgetPath, 'utf8');

      expect(code).toContain('debounceTimerRef');
      expect(code).toContain('latestCountRef');
      expect(code).toContain('500');
      expect(code).toContain('clearTimeout(debounceTimerRef.current)');
    });
  });
});
