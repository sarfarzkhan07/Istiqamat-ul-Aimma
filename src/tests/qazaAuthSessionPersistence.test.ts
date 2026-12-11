import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { useAuthStore } from '../stores/useAuthStore';
import { useTrackerStore, resetTrackerState } from '../stores/useTrackerStore';
import { calculateQazaBacklogFromBirthdate, FEMALE_BULUGH_AGE, MALE_BULUGH_AGE } from '../utils/qazaCalculator';
import * as syncService from '../services/appwriteSyncService';

const storageMap = new Map<string, string>();
const localStorageMock = {
  getItem: (key: string) => storageMap.get(key) ?? null,
  setItem: (key: string, value: string) => storageMap.set(key, String(value)),
  removeItem: (key: string) => storageMap.delete(key),
  clear: () => storageMap.clear(),
  get length() {
    return storageMap.size;
  },
  key: (idx: number) => Array.from(storageMap.keys())[idx] ?? null,
};

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
});

describe('Qaza Namaz Session & Registration Database Persistence', () => {
  beforeEach(() => {
    storageMap.clear();
    vi.restoreAllMocks();
    resetTrackerState();
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isMasterAdmin: false,
      isLoading: false,
      birthdate: null,
      balighAge: MALE_BULUGH_AGE,
      isBirthdateModalOpen: false,
      authModalOpen: false,
      authModalMode: 'login',
      authNoticeMessage: null,
      error: null,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Blocks opening BirthdateModal or saving DOB/Qaza calculations when unauthenticated', async () => {
    useAuthStore.getState().openBirthdateModal();

    const stateAfterOpen = useAuthStore.getState();
    expect(stateAfterOpen.isBirthdateModalOpen).toBe(false);
    expect(stateAfterOpen.authModalOpen).toBe(true);
    expect(stateAfterOpen.authModalMode).toBe('login');

    const saved = await useAuthStore.getState().saveBirthdate('2000-01-15', FEMALE_BULUGH_AGE);
    expect(saved).toBe(false);
    expect(useAuthStore.getState().birthdate).toBeNull();
    expect(useTrackerStore.getState().qazaSummary.fajr).toBe(0);
    expect(useTrackerStore.getState().qazaSummary.witr).toBe(0);
  });

  it('2. Registration calculates Qaza from DOB & gender and persists directly to database', async () => {
    const dob = '2000-05-10';
    const expectedCalc = calculateQazaBacklogFromBirthdate(dob, FEMALE_BULUGH_AGE);

    const saveProfileSpy = vi
      .spyOn(syncService, 'saveUserProfileToAppwrite')
      .mockResolvedValue(true);
    const saveQazaSpy = vi
      .spyOn(syncService, 'saveQazaSummaryToAppwrite')
      .mockResolvedValue(true);

    let capturedRegisterPayload: any = null;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/auth/register')) {
        capturedRegisterPayload = JSON.parse(String(init?.body || '{}'));
        return new Response(
          JSON.stringify({
            success: true,
            userId: 'user_reg_1',
            profile: {
              birthdate: dob,
              bulughDate: expectedCalc.bulughDate,
              gender: 'female',
              balighAge: FEMALE_BULUGH_AGE,
            },
            qaza: {
              ...expectedCalc.summary,
              dailyTarget: 3,
              totalCompleted: 0,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/auth/me')) {
        return new Response(
          JSON.stringify({
            $id: 'user_reg_1',
            email: 'amina@example.com',
            name: 'Amina',
            labels: [],
            prefs: {
              birthdate: dob,
              balighAge: FEMALE_BULUGH_AGE,
              gender: 'female',
            },
            profile: {
              birthdate: dob,
              bulughDate: expectedCalc.bulughDate,
              gender: 'female',
              balighAge: FEMALE_BULUGH_AGE,
            },
            qaza: {
              ...expectedCalc.summary,
              dailyTarget: 3,
              totalCompleted: 0,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('{}', { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const ok = await useAuthStore.getState().register('amina@example.com', 'StrongPass123!', 'Amina', {
      birthdate: dob,
      gender: 'female',
      balighAge: FEMALE_BULUGH_AGE,
    });

    expect(ok).toBe(true);
    expect(capturedRegisterPayload?.birthdate).toBe(dob);
    expect(capturedRegisterPayload?.gender).toBe('female');
    expect(capturedRegisterPayload?.balighAge).toBe(FEMALE_BULUGH_AGE);
    expect(capturedRegisterPayload?.qazaSummary?.fajr).toBe(expectedCalc.summary.fajr);

    const authAfter = useAuthStore.getState();
    expect(authAfter.isAuthenticated).toBe(true);
    expect(authAfter.birthdate).toBe(dob);
    expect(authAfter.balighAge).toBe(FEMALE_BULUGH_AGE);
    expect(authAfter.isBirthdateModalOpen).toBe(false);

    const trackerAfter = useTrackerStore.getState();
    expect(trackerAfter.qazaSummary.fajr).toBe(expectedCalc.summary.fajr);
    expect(trackerAfter.qazaSummary.witr).toBe(expectedCalc.summary.witr);

    expect(saveProfileSpy).toHaveBeenCalledWith(
      expect.objectContaining({ $id: 'user_reg_1' }),
      expect.objectContaining({ birthdate: dob, gender: 'female' })
    );
    expect(saveQazaSpy).toHaveBeenCalled();
  });

  it('3. Session restore hydrates DOB, gender, and Qaza directly from /api/auth/me DB payload without reopening DOB modal', async () => {
    const dob = '1998-03-20';
    vi.spyOn(syncService, 'fetchUserProfileFromAppwrite').mockResolvedValue({
      birthdate: dob,
      gender: 'male',
      balighAge: MALE_BULUGH_AGE,
    });
    vi.spyOn(syncService, 'fetchUserTrackerFromAppwrite').mockResolvedValue(true);
    vi.spyOn(syncService, 'fetchUserTasbeehFromAppwrite').mockResolvedValue(null);

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith('/api/auth/me')) {
        return new Response(
          JSON.stringify({
            $id: 'user_session_1',
            email: 'zayd@example.com',
            name: 'Zayd',
            labels: [],
            prefs: {},
            profile: {
              birthdate: dob,
              bulughDate: '2013-03-20',
              gender: 'male',
              balighAge: MALE_BULUGH_AGE,
            },
            qaza: {
              fajr: 310,
              zuhr: 305,
              asr: 300,
              maghrib: 295,
              isha: 290,
              witr: 290,
              dailyTarget: 5,
              totalCompleted: 120,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('{}', { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);

    await useAuthStore.getState().checkSession();

    const authState = useAuthStore.getState();
    expect(authState.isAuthenticated).toBe(true);
    expect(authState.birthdate).toBe(dob);
    expect(authState.balighAge).toBe(MALE_BULUGH_AGE);
    expect(authState.isBirthdateModalOpen).toBe(false);

    const qaza = useTrackerStore.getState().qazaSummary;
    expect(qaza.fajr).toBe(310);
    expect(qaza.dailyTarget).toBe(5);
    expect(qaza.totalCompleted).toBe(120);
  });

  it('4. Verifies UI & backend routes enforce auth before Qaza DOB and store DOB/gender/Qaza on register', () => {
    const authModalCode = fs.readFileSync(
      path.resolve(__dirname, '../components/auth/AuthModal.tsx'),
      'utf-8'
    );
    const qazaSectionCode = fs.readFileSync(
      path.resolve(__dirname, '../components/prayer/QazaTrackerSection.tsx'),
      'utf-8'
    );
    const birthdateModalCode = fs.readFileSync(
      path.resolve(__dirname, '../components/auth/BirthdateModal.tsx'),
      'utf-8'
    );
    const registerRouteCode = fs.readFileSync(
      path.resolve(__dirname, '../app/api/auth/register/route.ts'),
      'utf-8'
    );
    const meRouteCode = fs.readFileSync(
      path.resolve(__dirname, '../app/api/auth/me/route.ts'),
      'utf-8'
    );

    // Registration UI collects DOB & Gender + previews calculated Qaza
    expect(authModalCode).toContain('Date of Birth');
    expect(authModalCode).toContain('Gender &amp; Bulugh Age');
    expect(authModalCode).toContain('calculateQazaBacklogFromBirthdate');

    // QazaTrackerSection prompts login/register for guests before DOB entry
    expect(qazaSectionCode).toContain('Sign In to Track Qaza Namaz');
    expect(qazaSectionCode).not.toContain('PPWRITE_API_KEYz');
    expect(qazaSectionCode).toContain('openLoginModal');
    expect(qazaSectionCode).toContain('openRegisterModal');
    expect(qazaSectionCode).toContain('requireAuth(() => openBirthdateModal()');

    // BirthdateModal never opens for unauthenticated users
    expect(birthdateModalCode).toContain('if (!isBirthdateModalOpen || !isAuthenticated) return null;');

    // Server endpoints persist & hydrate profile + qaza directly in Appwrite DB
    expect(registerRouteCode).toContain('APPWRITE_USER_PROFILES_COLLECTION_ID');
    expect(registerRouteCode).toContain('APPWRITE_QAZA_COLLECTION_ID');
    expect(meRouteCode).toContain('APPWRITE_USER_PROFILES_COLLECTION_ID');
    expect(meRouteCode).toContain('APPWRITE_QAZA_COLLECTION_ID');
  });

  it('5. Authoritatively replaces stale local prayer/qaza state when hydrating empty or updated DB session', async () => {
    useTrackerStore.setState({
      recordsByDate: { '2026-01-01': { fajr: 'ADA' } },
      qazaSummary: {
        fajr: 999,
        zuhr: 999,
        asr: 999,
        maghrib: 999,
        isha: 999,
        witr: 999,
        dailyTarget: 3,
        totalCompleted: 88,
      },
    });

    vi.spyOn(syncService, 'fetchUserProfileFromAppwrite').mockResolvedValue(null);
    vi.spyOn(syncService, 'fetchUserTrackerFromAppwrite').mockResolvedValue(true);
    vi.spyOn(syncService, 'fetchUserTasbeehFromAppwrite').mockResolvedValue(null);

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith('/api/auth/me')) {
        return new Response(
          JSON.stringify({
            $id: 'user_db_truth_1',
            email: 'truth@example.com',
            name: 'Truth',
            labels: [],
            prefs: {},
            profile: null,
            qaza: null,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('{}', { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);

    await useAuthStore.getState().checkSession();

    const qaza = useTrackerStore.getState().qazaSummary;
    expect(qaza.fajr).toBe(0);
    expect(qaza.totalCompleted).toBe(0);
  });
});
