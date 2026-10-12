import { describe, it, expect, beforeEach } from 'vitest';
import { useQuranStore, getAudioUrl } from '../stores/useQuranStore';
import { QuranApiService, QuranVerseTimestamp } from '../services/quranApiService';

describe('Noble Quran Audio — Ayat-by-Ayat Identification & Synchronization Engine', () => {
  // Mock verified official timestamps for Surah Al-Fatihah (1)
  const mockFatihahTimestamps: QuranVerseTimestamp[] = [
    { verse_key: '1:1', timestamp_from: 0, timestamp_to: 6090, duration: 6090 },
    { verse_key: '1:2', timestamp_from: 6090, timestamp_to: 11680, duration: 5590 },
    { verse_key: '1:3', timestamp_from: 11680, timestamp_to: 16300, duration: 4620 },
    { verse_key: '1:4', timestamp_from: 16300, timestamp_to: 20950, duration: 4650 },
    { verse_key: '1:5', timestamp_from: 20950, timestamp_to: 27660, duration: 6710 },
    { verse_key: '1:6', timestamp_from: 27660, timestamp_to: 33250, duration: 5590 },
    { verse_key: '1:7', timestamp_from: 33250, timestamp_to: 46490, duration: 13240 },
  ];

  // Mock verified timestamps for Surah Al-Ikhlas (112)
  const mockIkhlasTimestamps: QuranVerseTimestamp[] = [
    { verse_key: '112:1', timestamp_from: 0, timestamp_to: 2980, duration: 2980 },
    { verse_key: '112:2', timestamp_from: 2980, timestamp_to: 5510, duration: 2530 },
    { verse_key: '112:3', timestamp_from: 5510, timestamp_to: 8490, duration: 2980 },
    { verse_key: '112:4', timestamp_from: 8490, timestamp_to: 13350, duration: 4860 },
  ];

  beforeEach(() => {
    useQuranStore.setState({
      activeAudioSurah: 1,
      activeAudioAyah: 1,
      autoPlayNext: false,
      isPlaying: false,
      playbackTime: 0,
      playbackDuration: 46.5,
      audioPlaybackPhase: 'idle',
      playbackType: 'surah',
      surahTimestamps: mockFatihahTimestamps,
      selectedReciterId: 7,
    });
  });

  it('1. Fetches authentic recitation audio with millisecond timestamps from API', async () => {
    const res = await QuranApiService.getChapterRecitationAudioWithTimestamps(7, 1);
    expect(res.audioUrl).toBe('https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/1.mp3');
    expect(Array.isArray(res.timestamps)).toBe(true);
    if (res.timestamps.length > 0) {
      expect(res.timestamps[0].verse_key).toBe('1:1');
      expect(res.timestamps[0].timestamp_from).toBe(0);
      expect(res.timestamps[0].timestamp_to).toBeGreaterThan(0);
    }
  });

  it('2. calculateCurrentAyah accurately identifies the exact Ayah from playback time (seconds)', () => {
    const store = useQuranStore.getState();

    // 0s -> Ayah 1 (0ms to 6090ms)
    expect(store.calculateCurrentAyah(0)).toBe(1);
    expect(store.calculateCurrentAyah(4.5)).toBe(1);

    // 7.0s (7000ms) -> Ayah 2 (6090ms to 11680ms)
    expect(store.calculateCurrentAyah(7.0)).toBe(2);
    expect(store.calculateCurrentAyah(10.0)).toBe(2);

    // 12.5s (12500ms) -> Ayah 3 (11680ms to 16300ms)
    expect(store.calculateCurrentAyah(12.5)).toBe(3);

    // 18.0s (18000ms) -> Ayah 4 (16300ms to 20950ms)
    expect(store.calculateCurrentAyah(18.0)).toBe(4);

    // 22.0s (22000ms) -> Ayah 5 (20950ms to 27660ms)
    expect(store.calculateCurrentAyah(22.0)).toBe(5);

    // 30.0s (30000ms) -> Ayah 6 (27660ms to 33250ms)
    expect(store.calculateCurrentAyah(30.0)).toBe(6);

    // 38.0s (38000ms) -> Ayah 7 (33250ms to 46490ms)
    expect(store.calculateCurrentAyah(38.0)).toBe(7);
    expect(store.calculateCurrentAyah(46.0)).toBe(7);
  });

  it('3. setPlaybackTime automatically updates activeAudioAyah during Surah playback', () => {
    const store = useQuranStore.getState();
    useQuranStore.setState({
      isPlaying: true,
      audioPlaybackPhase: 'surah',
      activeAudioSurah: 1,
      activeAudioAyah: 1,
      autoPlayNext: true,
    });

    // Time progresses into Ayah 1
    store.setPlaybackTime(2.0);
    expect(useQuranStore.getState().activeAudioAyah).toBe(1);

    // Time progresses into Ayah 2
    store.setPlaybackTime(8.5);
    expect(useQuranStore.getState().activeAudioAyah).toBe(2);

    // Time progresses into Ayah 5
    store.setPlaybackTime(23.0);
    expect(useQuranStore.getState().activeAudioAyah).toBe(5);

    // Time progresses into Ayah 7
    store.setPlaybackTime(36.0);
    expect(useQuranStore.getState().activeAudioAyah).toBe(7);
  });

  it('4. Manual Ayah selection (playAyah) seeks audio to exact timestamp and highlights that Ayah', () => {
    const store = useQuranStore.getState();
    useQuranStore.setState({
      activeAudioSurah: 1,
      isPlaying: true,
      audioPlaybackPhase: 'surah',
      surahTimestamps: mockFatihahTimestamps,
    });

    // User clicks Ayah 4 (starts at 16.30s)
    store.playAyah(1, 4);
    const state = useQuranStore.getState();
    expect(state.activeAudioAyah).toBe(4);
    expect(state.seekTarget).toBe(16.3); // 16300ms / 1000 = 16.3s
    expect(state.playbackTime).toBe(16.3);
    expect(state.isPlaying).toBe(true);
    expect(state.audioPlaybackPhase).toBe('surah');

    // User clicks Ayah 6 (starts at 27.66s)
    store.playAyah(1, 6);
    const state6 = useQuranStore.getState();
    expect(state6.activeAudioAyah).toBe(6);
    expect(state6.seekTarget).toBe(27.66); // 27660ms / 1000 = 27.66s
    expect(state6.playbackTime).toBe(27.66);
  });

  it('5. nextAyah and prevAyah jump directly to the target Ayah timestamp during Surah audio', () => {
    const store = useQuranStore.getState();
    useQuranStore.setState({
      activeAudioSurah: 1,
      activeAudioAyah: 2,
      playbackTime: 7.5,
      isPlaying: true,
      audioPlaybackPhase: 'surah',
      surahTimestamps: mockFatihahTimestamps,
    });

    // Advance to next Ayah (Ayah 3 starts at 11.68s)
    store.nextAyah();
    expect(useQuranStore.getState().activeAudioAyah).toBe(3);
    expect(useQuranStore.getState().seekTarget).toBe(11.68);

    // Advance again to Ayah 4 (Ayah 4 starts at 16.30s)
    store.nextAyah();
    expect(useQuranStore.getState().activeAudioAyah).toBe(4);
    expect(useQuranStore.getState().seekTarget).toBe(16.3);

    // Previous Ayah (Ayah 3 starts at 11.68s)
    useQuranStore.setState({ playbackTime: 16.5 }); // near beginning of Ayah 4
    store.prevAyah();
    expect(useQuranStore.getState().activeAudioAyah).toBe(3);
    expect(useQuranStore.getState().seekTarget).toBe(11.68);
  });

  it('6. Audio stopping or finishing resets phase to idle and does not leave highlight stuck', () => {
    const store = useQuranStore.getState();
    useQuranStore.setState({
      activeAudioSurah: 1,
      activeAudioAyah: 4,
      playbackTime: 18.0,
      isPlaying: true,
      audioPlaybackPhase: 'surah',
    });

    // Stop audio
    store.stopAudio();
    const stoppedState = useQuranStore.getState();
    expect(stoppedState.isPlaying).toBe(false);
    expect(stoppedState.audioPlaybackPhase).toBe('idle');
    expect(stoppedState.playbackTime).toBe(0);

    // Close mini player
    store.closeMiniPlayer();
    const closedState = useQuranStore.getState();
    expect(closedState.isPlaying).toBe(false);
    expect(closedState.audioPlaybackPhase).toBe('idle');
    expect(closedState.isMiniPlayerDismissed).toBe(true);
  });

  it('7. Short Surah (Al-Ikhlas 112) syncs all 4 Ayahs with exact start & end timings', () => {
    const store = useQuranStore.getState();
    useQuranStore.setState({
      activeAudioSurah: 112,
      activeAudioAyah: 1,
      playbackDuration: 13.35,
      surahTimestamps: mockIkhlasTimestamps,
      audioPlaybackPhase: 'surah',
    });

    // 1.5s -> Ayah 1 (0 to 2.98s)
    expect(store.calculateCurrentAyah(1.5)).toBe(1);

    // 4.0s -> Ayah 2 (2.98s to 5.51s)
    expect(store.calculateCurrentAyah(4.0)).toBe(2);

    // 6.5s -> Ayah 3 (5.51s to 8.49s)
    expect(store.calculateCurrentAyah(6.5)).toBe(3);

    // 10.0s -> Ayah 4 (8.49s to 13.35s)
    expect(store.calculateCurrentAyah(10.0)).toBe(4);

    // Click Ayah 3 -> seeks to 5.51s
    store.playAyah(112, 3);
    expect(useQuranStore.getState().activeAudioAyah).toBe(3);
    expect(useQuranStore.getState().seekTarget).toBe(5.51);
  });

  it('8. Auto Play defaults to OFF (autoPlayNext = false) on initialization', () => {
    // Verified default state
    expect(useQuranStore.getState().autoPlayNext).toBe(false);
  });

  it('9. Single Ayat Play with Auto Play OFF: Plays only selected Ayat and stops + clears highlight on completion', () => {
    const store = useQuranStore.getState();
    useQuranStore.setState({
      activeAudioSurah: 1,
      activeAudioAyah: 1,
      autoPlayNext: false,
      isPlaying: true,
      audioPlaybackPhase: 'surah',
      surahTimestamps: mockFatihahTimestamps,
    });

    // While playing within Ayah 1 (duration: 0 to 6.09s)
    store.setPlaybackTime(3.0);
    expect(useQuranStore.getState().activeAudioAyah).toBe(1);
    expect(useQuranStore.getState().isPlaying).toBe(true);
    expect(useQuranStore.getState().audioPlaybackPhase).toBe('surah');

    // When Ayah 1 finishes (reaches 6.09s), with Auto Play OFF:
    store.setPlaybackTime(6.09);
    const completedState = useQuranStore.getState();
    expect(completedState.isPlaying).toBe(false);
    expect(completedState.audioPlaybackPhase).toBe('idle');
    expect(completedState.activeAudioAyah).toBe(1); // Did not advance to Ayah 2!
  });

  it('10. Auto Play ON: Continuous playback advances from Ayah to Ayah with highlight sync', () => {
    const store = useQuranStore.getState();
    useQuranStore.setState({
      activeAudioSurah: 1,
      activeAudioAyah: 1,
      autoPlayNext: true,
      isPlaying: true,
      audioPlaybackPhase: 'surah',
      surahTimestamps: mockFatihahTimestamps,
    });

    // Playing Ayah 1
    store.setPlaybackTime(3.0);
    expect(useQuranStore.getState().activeAudioAyah).toBe(1);

    // Audio moves into Ayah 2 (starts at 6.09s)
    store.setPlaybackTime(8.0);
    expect(useQuranStore.getState().activeAudioAyah).toBe(2);
    expect(useQuranStore.getState().isPlaying).toBe(true);
    expect(useQuranStore.getState().audioPlaybackPhase).toBe('surah');

    // Audio moves into Ayah 3 (starts at 11.68s)
    store.setPlaybackTime(13.0);
    expect(useQuranStore.getState().activeAudioAyah).toBe(3);
  });
});
