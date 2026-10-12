import { describe, it, expect, beforeEach } from 'vitest';
import { useQuranStore } from '../stores/useQuranStore';
import { MAX_MUSHAF_PAGE, getSurahByPage, getJuzByPage, getSurahByNumber, getJuzByNumber } from '../data/quranData';

// Polyfill localStorage in test environment
const storageMock: Record<string, string> = {};
if (typeof globalThis.localStorage === 'undefined') {
  (globalThis as any).localStorage = {
    getItem: (k: string) => storageMock[k] || null,
    setItem: (k: string, v: string) => { storageMock[k] = v; },
    removeItem: (k: string) => { delete storageMock[k]; },
    clear: () => { Object.keys(storageMock).forEach((k) => delete storageMock[k]); },
    key: (i: number) => Object.keys(storageMock)[i] || null,
    get length() { return Object.keys(storageMock).length; },
  };
}

describe('Noble Quran — Auto Scroll Prevention, Auto Resume Last Reading & Page Number Sync', () => {
  beforeEach(() => {
    if (typeof globalThis.localStorage !== 'undefined') {
      globalThis.localStorage.clear();
    }
    useQuranStore.setState({
      mode: 'read',
      readViewType: 'mushaf',
      mushafPage: 2,
      pageJumpNonce: 0,
      selectedPara: 1,
      currentSurahNumber: 1,
      isPlaying: false,
      hasUserStartedAudio: false,
      audioPlaybackPhase: 'idle',
      playbackTime: 0,
      playbackDuration: 0,
      bookmarks: [],
      readingProgress: null,
    });
  });

  describe('1. Nonce-Driven Scroll Safety (Manual Scrolling vs Explicit Navigation)', () => {
    it('Natural manual scrolling via setMushafPagePassive updates page state WITHOUT incrementing pageJumpNonce', () => {
      const initialNonce = useQuranStore.getState().pageJumpNonce;
      
      // User manually scrolls down to page 3, 4, 5
      useQuranStore.getState().setMushafPagePassive(5);

      const state = useQuranStore.getState();
      expect(state.mushafPage).toBe(5);
      expect(state.pageJumpNonce).toBe(initialNonce); // MUST NOT change nonce, preventing auto-jump to top
      expect(state.currentSurahNumber).toBe(getSurahByPage(5).number);
      expect(state.selectedPara).toBe(getJuzByPage(5).number);
    });

    it('Explicit Goto Page navigation updates page AND issues a new pageJumpNonce', () => {
      const initialNonce = useQuranStore.getState().pageJumpNonce;

      useQuranStore.getState().goToQuranPage(50);

      const state = useQuranStore.getState();
      expect(state.mushafPage).toBe(50);
      expect(state.pageJumpNonce).toBeGreaterThan(initialNonce); // MUST increment nonce for programmatic jump
    });

    it('Explicit Surah selection from dropdown updates page AND issues a new pageJumpNonce', () => {
      const initialNonce = useQuranStore.getState().pageJumpNonce;

      useQuranStore.getState().jumpToSurahPage(36); // Surah Ya-Sin

      const state = useQuranStore.getState();
      expect(state.currentSurahNumber).toBe(36);
      expect(state.mushafPage).toBe(getSurahByNumber(36).pageStart);
      expect(state.pageJumpNonce).toBeGreaterThan(initialNonce);
    });

    it('Explicit Para selection from dropdown updates page AND issues a new pageJumpNonce', () => {
      const initialNonce = useQuranStore.getState().pageJumpNonce;

      useQuranStore.getState().jumpToJuzPage(30); // Para 30

      const state = useQuranStore.getState();
      expect(state.selectedPara).toBe(30);
      expect(state.mushafPage).toBe(getJuzByNumber(30).pageStart);
      expect(state.pageJumpNonce).toBeGreaterThan(initialNonce);
    });

    it('Audio playback ticks, volume, speed, or highlight changes do NOT change pageJumpNonce or disturb scroll', () => {
      useQuranStore.getState().setMushafPagePassive(10);
      const stableNonce = useQuranStore.getState().pageJumpNonce;

      // Simulate audio ticks and state changes
      useQuranStore.getState().setPlaybackTime(15.4);
      useQuranStore.getState().setAudioVolume(0.8);
      useQuranStore.getState().setPlaybackSpeed(1.25);
      useQuranStore.getState().setIsLooping(true);

      const state = useQuranStore.getState();
      expect(state.mushafPage).toBe(10);
      expect(state.pageJumpNonce).toBe(stableNonce);
    });
  });

  describe('2. Automatic Last Reading Persistence & Auto Resume', () => {
    it('Automatically saves latest reading page to localStorage during passive scrolling', () => {
      useQuranStore.getState().setMushafPagePassive(120);

      const raw = globalThis.localStorage.getItem('islamic_quran_progress_v4');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw!);
      expect(parsed.pageNumber).toBe(120);
      expect(parsed.surahNumber).toBe(getSurahByPage(120).number);
    });

    it('Automatically saves latest reading page to localStorage on explicit page search', () => {
      useQuranStore.getState().goToQuranPage(75);

      const raw = globalThis.localStorage.getItem('islamic_quran_progress_v4');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw!);
      expect(parsed.pageNumber).toBe(75);
      expect(parsed.surahNumber).toBe(getSurahByPage(75).number);
    });

    it('Automatically saves latest reading page to localStorage on Surah selection', () => {
      useQuranStore.getState().jumpToSurahPage(18); // Al-Kahf

      const raw = globalThis.localStorage.getItem('islamic_quran_progress_v4');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw!);
      expect(parsed.surahNumber).toBe(18);
      expect(parsed.pageNumber).toBe(getSurahByNumber(18).pageStart);
    });

    it('Automatically saves latest reading page to localStorage on Para selection', () => {
      useQuranStore.getState().jumpToJuzPage(15);

      const raw = globalThis.localStorage.getItem('islamic_quran_progress_v4');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw!);
      expect(parsed.juzNumber).toBe(15);
      expect(parsed.pageNumber).toBe(getJuzByNumber(15).pageStart);
    });
  });

  describe('3. Page Search Number Sync Across Navigation', () => {
    it('Page state is synchronized to target page 50 on search', () => {
      useQuranStore.getState().goToQuranPage(50);
      expect(useQuranStore.getState().mushafPage).toBe(50);
    });

    it('Page state is synchronized to target page 100 on search', () => {
      useQuranStore.getState().goToQuranPage(100);
      expect(useQuranStore.getState().mushafPage).toBe(100);
    });

    it('Page state is synchronized to target page 611 on search', () => {
      useQuranStore.getState().goToQuranPage(611);
      expect(useQuranStore.getState().mushafPage).toBe(611);
    });

    it('Next and Previous page navigation updates mushafPage correctly', () => {
      useQuranStore.getState().goToQuranPage(25);
      expect(useQuranStore.getState().mushafPage).toBe(25);

      useQuranStore.getState().nextMushafPage();
      expect(useQuranStore.getState().mushafPage).toBe(26);

      useQuranStore.getState().prevMushafPage();
      expect(useQuranStore.getState().mushafPage).toBe(25);
    });
  });
});
