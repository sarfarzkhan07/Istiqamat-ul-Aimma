import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { useQuranStore } from '../stores/useQuranStore';
import {
  MIN_MUSHAF_PAGE,
  MAX_MUSHAF_PAGE,
  QURAN_PDF_PARTS,
  resolveQuranPdfPage,
  getSurahByPage,
  getJuzByPage,
} from '../data/quranData';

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

  describe('5. Split 13-Line Tajweed Quran PDF Integrity (Zero Git LFS Pointers)', () => {
    it('QURAN_PDF_PARTS contiguously covers pages 1 to 850 without gaps or overlaps', () => {
      expect(QURAN_PDF_PARTS.length).toBe(5);
      expect(QURAN_PDF_PARTS[0].startPage).toBe(MIN_MUSHAF_PAGE);
      expect(QURAN_PDF_PARTS[QURAN_PDF_PARTS.length - 1].endPage).toBe(MAX_MUSHAF_PAGE);

      for (let i = 0; i < QURAN_PDF_PARTS.length; i++) {
        const part = QURAN_PDF_PARTS[i];
        expect(part.partNumber).toBe(i + 1);
        expect(part.endPage).toBeGreaterThanOrEqual(part.startPage);
        if (i > 0) {
          expect(part.startPage).toBe(QURAN_PDF_PARTS[i - 1].endPage + 1);
        }
      }
    });

    it('resolveQuranPdfPage maps global pages accurately across all part boundaries', () => {
      expect(resolveQuranPdfPage(1)).toMatchObject({ globalPage: 1, localPage: 1, part: { partNumber: 1 } });
      expect(resolveQuranPdfPage(170)).toMatchObject({ globalPage: 170, localPage: 170, part: { partNumber: 1 } });
      expect(resolveQuranPdfPage(171)).toMatchObject({ globalPage: 171, localPage: 1, part: { partNumber: 2 } });
      expect(resolveQuranPdfPage(340)).toMatchObject({ globalPage: 340, localPage: 170, part: { partNumber: 2 } });
      expect(resolveQuranPdfPage(341)).toMatchObject({ globalPage: 341, localPage: 1, part: { partNumber: 3 } });
      expect(resolveQuranPdfPage(510)).toMatchObject({ globalPage: 510, localPage: 170, part: { partNumber: 3 } });
      expect(resolveQuranPdfPage(511)).toMatchObject({ globalPage: 511, localPage: 1, part: { partNumber: 4 } });
      expect(resolveQuranPdfPage(613)).toMatchObject({ globalPage: 613, localPage: 103, part: { partNumber: 4 } });
      expect(resolveQuranPdfPage(680)).toMatchObject({ globalPage: 680, localPage: 170, part: { partNumber: 4 } });
      expect(resolveQuranPdfPage(681)).toMatchObject({ globalPage: 681, localPage: 1, part: { partNumber: 5 } });
      expect(resolveQuranPdfPage(850)).toMatchObject({ globalPage: 850, localPage: 170, part: { partNumber: 5 } });
    });

    it('all split Quran PDF files exist as real binary PDFs (<25 MB each, not LFS pointers)', () => {
      const publicDir = path.resolve(process.cwd(), 'public');
      for (const part of QURAN_PDF_PARTS) {
        const fullPath = path.join(publicDir, part.url);
        expect(fs.existsSync(fullPath), `${fullPath} must exist`).toBe(true);
        const stat = fs.statSync(fullPath);
        expect(stat.size).toBeGreaterThan(1024 * 1024);
        expect(stat.size).toBeLessThan(25 * 1024 * 1024);

        const fd = fs.openSync(fullPath, 'r');
        const header = Buffer.alloc(5);
        fs.readSync(fd, header, 0, 5, 0);
        fs.closeSync(fd);
        expect(header.toString('utf8')).toBe('%PDF-');
      }

      const gitattributes = fs.readFileSync(path.resolve(process.cwd(), '.gitattributes'), 'utf8');
      expect(gitattributes).toContain('public/quran/*.pdf !filter !diff !merge');
    });
  });
});
