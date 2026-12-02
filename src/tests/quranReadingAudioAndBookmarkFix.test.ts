import { describe, it, expect, beforeEach } from 'vitest';
import { useQuranStore } from '../stores/useQuranStore';
import { MAX_MUSHAF_PAGE, getSurahByPage, getJuzByPage } from '../data/quranData';

describe('Noble Quran Reading - Audio Hide & Goto Page Bookmark Responsive Verification', () => {
  beforeEach(() => {
    // Reset Quran store to initial clean reading state
    useQuranStore.setState({
      mode: 'read',
      readViewType: 'mushaf',
      mushafPage: 2,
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

  describe('1. Audio Default Hidden & Ayah Play Trigger', () => {
    it('Audio is NOT playing and is idle on default Quran Reading view', () => {
      const state = useQuranStore.getState();
      expect(state.mode).toBe('read');
      expect(state.isPlaying).toBe(false);
      expect(state.audioPlaybackPhase).toBe('idle');
      expect(state.playbackTime).toBe(0);
    });

    it('Starting Ayah recitation via playAyah sets isPlaying to true and registers user playback', () => {
      const store = useQuranStore.getState();
      store.playAyah(1, 1);

      const playingState = useQuranStore.getState();
      expect(playingState.isPlaying).toBe(true);
      expect(playingState.hasUserStartedAudio).toBe(true);
      expect(playingState.activeAudioSurah).toBe(1);
      expect(playingState.activeAudioAyah).toBe(1);
    });

    it('Stopping audio resets isPlaying and audio state so audio player disappears', () => {
      const store = useQuranStore.getState();
      store.playAyah(1, 2);
      expect(useQuranStore.getState().isPlaying).toBe(true);

      store.stopAudio();
      const stoppedState = useQuranStore.getState();
      expect(stoppedState.isPlaying).toBe(false);
      expect(stoppedState.audioPlaybackPhase).toBe('idle');
      expect(stoppedState.playbackTime).toBe(0);
    });
  });

  describe('2. Direct Page Navigation & Bookmark Toggle', () => {
    it('Direct Page Search jumps to valid mushaf page correctly', () => {
      const store = useQuranStore.getState();
      store.goToQuranPage(50);
      expect(useQuranStore.getState().mushafPage).toBe(50);

      store.goToQuranPage(MAX_MUSHAF_PAGE);
      expect(useQuranStore.getState().mushafPage).toBe(MAX_MUSHAF_PAGE);
    });

    it('Toggles Page Bookmark on and off for current page seamlessly', () => {
      const store = useQuranStore.getState();
      const targetPage = 25;
      const surah = getSurahByPage(targetPage);
      const juz = getJuzByPage(targetPage);

      // Bookmark Page 25
      store.toggleBookmark({
        type: 'page',
        pageNumber: targetPage,
        surahNumber: surah.number,
        surahName: surah.name,
        surahArabicName: surah.arabicName,
        juzNumber: juz.number,
        juzName: juz.name,
        juzArabicName: juz.arabicName,
      });

      let bookmarks = useQuranStore.getState().bookmarks;
      expect(bookmarks.some((b) => b.type === 'page' && b.pageNumber === targetPage)).toBe(true);

      // Toggle Bookmark OFF
      store.toggleBookmark({
        type: 'page',
        pageNumber: targetPage,
        surahNumber: surah.number,
        surahName: surah.name,
        surahArabicName: surah.arabicName,
        juzNumber: juz.number,
        juzName: juz.name,
        juzArabicName: juz.arabicName,
      });

      bookmarks = useQuranStore.getState().bookmarks;
      expect(bookmarks.some((b) => b.type === 'page' && b.pageNumber === targetPage)).toBe(false);
    });

    it('Preserves Surah and Para bookmarking alongside Page bookmarks', () => {
      const store = useQuranStore.getState();
      
      // Bookmark Surah 36 (Ya-Sin)
      store.toggleBookmark({
        type: 'surah',
        surahNumber: 36,
        surahName: 'Yaseen',
        surahArabicName: 'يس',
        pageNumber: 440,
        juzNumber: 22,
      });

      // Bookmark Para 30
      store.toggleBookmark({
        type: 'juz',
        juzNumber: 30,
        juzName: 'Amma',
        juzArabicName: 'عم',
        pageNumber: 582,
        surahNumber: 78,
        surahName: 'An-Naba',
      });

      // Bookmark Page 100
      store.toggleBookmark({
        type: 'page',
        pageNumber: 100,
        surahNumber: 4,
        surahName: 'An-Nisa',
        surahArabicName: 'النساء',
        juzNumber: 5,
        juzName: 'Wal Muhsanat',
        juzArabicName: 'وَالْمُحْصَنَاتُ',
      });

      const bookmarks = useQuranStore.getState().bookmarks;
      expect(bookmarks.length).toBe(3);
      expect(bookmarks.find((b) => b.type === 'surah')?.surahNumber).toBe(36);
      expect(bookmarks.find((b) => b.type === 'juz')?.juzNumber).toBe(30);
      expect(bookmarks.find((b) => b.type === 'page')?.pageNumber).toBe(100);
    });
  });

  describe('3. Reading Progress Banner & Mode Switcher State', () => {
    it('Reading progress stores active reading position accurately', () => {
      const store = useQuranStore.getState();
      store.updateReadingProgress(2, 255, '2:255', 'Al-Baqarah', 42);

      const state = useQuranStore.getState();
      expect(state.readingProgress).not.toBeNull();
      expect(state.readingProgress?.surahNumber).toBe(2);
      expect(state.readingProgress?.ayahNumber).toBe(255);
      expect(state.readingProgress?.surahName).toBe('Al-Baqarah');
    });

    it('Switches between read and listen modes cleanly', () => {
      const store = useQuranStore.getState();
      expect(store.mode).toBe('read');

      store.setMode('listen');
      expect(useQuranStore.getState().mode).toBe('listen');

      store.setMode('read');
      expect(useQuranStore.getState().mode).toBe('read');
    });
  });

  describe('4. Ayat Recitation & Audio Control Separation', () => {
    it('Auto Play default is ON and can be toggled OFF', () => {
      const state = useQuranStore.getState();
      expect(state.autoPlayNext).toBe(true);
      state.setAutoPlayNext(false);
      expect(useQuranStore.getState().autoPlayNext).toBe(false);
    });

    it('Ayat recitation advances cleanly via playAyah without changing read mode', () => {
      const store = useQuranStore.getState();
      store.setMode('read');
      store.playAyah(112, 1);

      const state = useQuranStore.getState();
      expect(state.isPlaying).toBe(true);
      expect(state.activeAudioSurah).toBe(112);
      expect(state.activeAudioAyah).toBe(1);
      expect(state.mode).toBe('read');
    });
  });
});
