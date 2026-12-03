import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { useQuranStore } from '../../stores/useQuranStore';
import {
  SURAHS_LIST,
  JUZ_LIST,
  MAX_MUSHAF_PAGE,
  QURAN_COM_RECITERS,
  QURAN_SPECIAL_SECTIONS,
  getSurahByNumber,
  getJuzByNumber,
} from '../../data/quranData';
import { QuranVerseApi } from '../../services/quranApiService';
import { QuranApiPageViewer } from '../../components/quran/QuranApiPageViewer';
import {
  Search,
  BookOpen,
  Headphones,
  Play,
  Pause,
  Square,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Repeat,
  Volume2,
  VolumeX,
  X,
  List,
} from 'lucide-react';

function getVerseArabicText(verse: QuranVerseApi, script: string = 'indopak'): string {
  if (script === 'uthmani_tajweed' && verse.text_uthmani_tajweed) {
    return verse.text_uthmani_tajweed;
  }
  if (script === 'indopak' && verse.text_indopak) {
    return verse.text_indopak;
  }
  if (script === 'uthmani_simple' && verse.text_uthmani_simple) {
    return verse.text_uthmani_simple;
  }
  if (script === 'imlaei' && verse.text_imlaei) {
    return verse.text_imlaei;
  }
  return verse.text_uthmani || verse.text_indopak || verse.text_imlaei || '';
}

function getArabicFontFamily(script: string): string {
  if (script === 'indopak') {
    return "'IndoPak Quran', 'Amiri Quran', 'Amiri', 'Scheherazade New', serif";
  }
  if (script === 'uthmani' || script === 'uthmani_tajweed') {
    return "'IndoPak Quran', 'Amiri Quran', 'KFGQPC Uthmanic Script HAFS', 'Scheherazade New', 'Amiri', serif";
  }
  return "'IndoPak Quran', 'Amiri Quran', 'Amiri', 'Traditional Arabic', serif";
}

function cleanAyahArabicPreview(text: string): string {
  if (!text) return '';
  return text.length > 80 ? text.substring(0, 80) + '...' : text;
}

export const QuranPage: React.FC = () => {
  const {
    mode,
    mushafPage,
    pageJumpNonce,
    currentSurahNumber,
    currentSurahVerses,
    isVersesLoading,
    selectedPara,
    playbackType,
    activeAudioJuz,
    activeAudioSurah,
    activeAudioAyah,
    selectedReciterId,
    audioPlaybackPhase,
    isPlaying,
    playbackTime,
    playbackDuration,
    audioVolume,
    playbackSpeed,
    isLooping,
    autoPlayNext,
    selectedScript,
    arabicFontSize,
    searchTerm,
    activeTab,
    setMode,
    goToQuranPage,
    setMushafPagePassive,
    jumpToSurahPage,
    jumpToJuzPage,
    loadSurah,
    playSurahAudio,
    playJuzAudio,
    playAyah,
    pauseAudio,
    playNextSurahAudio,
    playPrevSurahAudio,
    toggleAudioPlay,
    stopAudio,
    seekAudio,
    setAudioVolume,
    setPlaybackSpeed,
    setIsLooping,
    setAutoPlayNext,
    setSelectedReciterId,
    setSearchTerm,
    setActiveTab,
  } = useQuranStore();

  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isIndexOpen, setIsIndexOpen] = useState<boolean>(false);
  const [indexTab, setIndexTab] = useState<'juz' | 'surahs' | 'sections'>('juz');
  const [indexSearch, setIndexSearch] = useState<string>('');

  // Metadata for active audio
  const activeAudioSurahMeta = getSurahByNumber(activeAudioSurah);
  const activeAudioJuzMeta = activeAudioJuz ? getJuzByNumber(activeAudioJuz) : null;
  const activeReciterObj =
    QURAN_COM_RECITERS.find((r) => r.id === selectedReciterId) || QURAN_COM_RECITERS[0];

  // Search filtered surahs and juz for listen tab
  const filteredSurahs = useMemo(
    () =>
      SURAHS_LIST.filter(
        (s) =>
          s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          `surah ${s.name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.meaning.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.number.toString() === searchTerm ||
          s.arabicName.includes(searchTerm) ||
          `سورۃ ${s.arabicName}`.includes(searchTerm) ||
          `سورة ${s.arabicName}`.includes(searchTerm)
      ),
    [searchTerm]
  );

  const filteredJuz = useMemo(
    () =>
      JUZ_LIST.filter(
        (j) =>
          j.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          j.startSurahName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          j.number.toString() === searchTerm ||
          j.arabicName.includes(searchTerm) ||
          `para ${j.number}`.includes(searchTerm.toLowerCase()) ||
          `juz ${j.number}`.includes(searchTerm.toLowerCase())
      ),
    [searchTerm]
  );

  const formatTime = (sec: number, forceHours: boolean = false) => {
    if (isNaN(sec) || !isFinite(sec) || sec < 0) {
      return forceHours ? '00:00:00' : '00:00';
    }
    const totalSeconds = Math.floor(sec);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (forceHours || hours > 0) {
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handleSurahSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const surahNum = parseInt(e.target.value, 10);
    if (!isNaN(surahNum)) {
      jumpToSurahPage(surahNum);
    }
  };

  const handleToggleMute = () => {
    if (isMuted) {
      setAudioVolume(0.9);
      setIsMuted(false);
    } else {
      setAudioVolume(0);
      setIsMuted(true);
    }
  };

  const [searchParams] = useSearchParams();

  // Support direct query param navigation, e.g. /quran?surah=18 for Surah Al-Kahf
  useEffect(() => {
    const surahParam = searchParams.get('surah');
    if (surahParam) {
      const sNum = parseInt(surahParam, 10);
      if (!isNaN(sNum) && sNum >= 1 && sNum <= 114) {
        jumpToSurahPage(sNum);
        loadSurah(sNum);
        setMode('read');
      }
    }
  }, [searchParams, jumpToSurahPage, loadSurah, setMode]);

  // Ensure verses for activeAudioSurah are loaded ONLY in Listen mode (never hijack Read mode page flips)
  useEffect(() => {
    if (mode !== 'listen') return;
    if (activeAudioSurah && currentSurahNumber !== activeAudioSurah) {
      loadSurah(activeAudioSurah);
    } else if (activeAudioSurah && currentSurahVerses.length === 0 && !isVersesLoading) {
      loadSurah(activeAudioSurah);
    }
  }, [mode, activeAudioSurah, currentSurahNumber, currentSurahVerses.length, isVersesLoading, loadSurah]);

  // Smoothly keep the current reciting Ayat visible during audio studio playback (listen mode only)
  useEffect(() => {
    if (mode === 'listen' && isPlaying && audioPlaybackPhase === 'surah' && activeAudioAyah) {
      const el = document.getElementById(`quran-audio-ayah-${activeAudioAyah}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [mode, activeAudioAyah, isPlaying, audioPlaybackPhase]);

  return (
    <div className="quran-page" style={{ maxWidth: '1480px', margin: '0 auto', paddingBottom: '24px' }}>
      {/* Compact Top Mode Switcher + Para Selection / Playing Surah Badge */}
      <div className="quran-header-actions quran-top-header-row">
        <div className="quran-mode-switcher-group quran-mode-compact">
          <button
            type="button"
            className={`tab-btn ${mode === 'read' ? 'active' : ''}`}
            onClick={() => setMode('read')}
            title="Quran Reading"
          >
            <BookOpen size={13} />
            <span>Quran Reading</span>
          </button>

          <button
            type="button"
            className={`tab-btn ${mode === 'listen' ? 'active' : ''}`}
            onClick={() => {
              setMode('listen');
              if (activeTab === 'bookmarks') setActiveTab('surahs');
            }}
            title="Quran Audio"
          >
            <Headphones size={13} />
            <span>Quran Audio</span>
          </button>
        </div>

        {mode === 'read' ? (
          <button
            type="button"
            className="quran-para-selection-btn"
            onClick={() => {
              setIndexTab('juz');
              setIsIndexOpen(true);
            }}
            title="Open Para Selection"
          >
            <List size={14} className="quran-para-btn-icon" />
            <span>Para Selection</span>
          </button>
        ) : (
          <div className="quran-audio-top-surah-badge" title={activeAudioSurahMeta.name}>
            <span className="mushaf-text" dir="rtl" style={{ color: 'var(--brand-gold)', fontSize: '0.95rem', lineHeight: 1 }}>
              {activeAudioSurahMeta.arabicName}
            </span>
            <span className="quran-audio-top-surah-en">
              {playbackType === 'juz' && activeAudioJuzMeta
                ? `Para ${activeAudioJuzMeta.number}`
                : activeAudioSurahMeta.name}
            </span>
          </div>
        )}
      </div>

      {/* ========================================================
          MODE 1: MAIN QURAN MUSHAF READING MODE (ARABIC ONLY)
          ======================================================== */}
      {mode === 'read' && (
        <div className="flex flex-col gap-2">
          {/* Polished Non-Intrusive Quran Audio Player Strip (Active when reciting audio in Reading Mode) */}
          {isPlaying && (
            <div className="quran-audio-strip">
              {/* Header Info: Surah metadata + Qari Selector */}
              <div className="quran-audio-strip-header">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="quran-audio-avatar flex-shrink-0">
                    <Headphones size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="quran-audio-title-row flex items-center gap-2 flex-wrap">
                      {playbackType === 'juz' && activeAudioJuzMeta ? (
                        <span className="truncate">🎧 {activeAudioJuzMeta.name} - Surah {activeAudioSurahMeta.name} ({activeAudioSurahMeta.number}:{activeAudioAyah || activeAudioJuzMeta.startAyah})</span>
                      ) : (
                        <span className="truncate">🎧 Surah {activeAudioSurahMeta.number}. {activeAudioSurahMeta.name} ({activeAudioSurahMeta.arabicName.startsWith('سورۃ') || activeAudioSurahMeta.arabicName.startsWith('سورة') || activeAudioSurahMeta.arabicName.startsWith('سُورَةُ') ? activeAudioSurahMeta.arabicName : `سورۃ ${activeAudioSurahMeta.arabicName}`})</span>
                      )}
                      {isPlaying && audioPlaybackPhase === 'taawwuz' && (
                        <span className="phase-badge phase-badge-gold flex-shrink-0">
                          Ta'awwuz (أَعُوذُ بِاللَّهِ)
                        </span>
                      )}
                      {isPlaying && audioPlaybackPhase === 'bismillah' && (
                        <span className="phase-badge phase-badge-emerald flex-shrink-0">
                          Bismillah (بِسْمِ اللَّهِ)
                        </span>
                      )}
                    </div>
                    <div className="quran-audio-subtitle truncate">
                      {playbackType === 'juz' && activeAudioJuzMeta ? (
                        <>Reciter: {activeReciterObj.name}</>
                      ) : (
                        <>Reciter: {activeReciterObj.name} • {activeAudioSurahMeta.versesCount} Verses</>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Reciter Dropdown */}
                  <div className="quran-audio-reciter-select-group flex items-center gap-2">
                    <span className="qari-label hidden sm:inline">
                      Voice:
                    </span>
                    <select
                      className="mushaf-select-dropdown"
                      value={selectedReciterId}
                      onChange={(e) => setSelectedReciterId(parseInt(e.target.value, 10))}
                      style={{ minWidth: '150px', padding: '4px 8px', fontSize: 'var(--text-xs)' }}
                      aria-label="Select Voice"
                    >
                      {QURAN_COM_RECITERS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Close / Dismiss Audio Strip Button */}
                  <button
                    type="button"
                    className="btn btn-xs btn-outline-secondary p-1 rounded-full text-secondary hover:text-white"
                    onClick={stopAudio}
                    title="Close / Stop Audio Player"
                    aria-label="Close Audio Player"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Dedicated Clean Audio Player Box */}
              <div className="quran-player-box">
                {/* Scrubber timeline */}
                <div className="player-box-scrubber flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs text-secondary font-mono">
                    <span>{formatTime(playbackTime, (playbackDuration >= 3600 || playbackTime >= 3600))}</span>
                    <span>{formatTime(playbackDuration, (playbackDuration >= 3600 || playbackTime >= 3600))}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={playbackDuration || 100}
                    step={0.5}
                    value={playbackTime}
                    onChange={(e) => seekAudio(parseFloat(e.target.value))}
                    className="quran-scrubber-slider"
                    style={{
                      background: `linear-gradient(to right, var(--brand-primary) 0%, var(--brand-primary) ${playbackDuration > 0 ? Math.min(100, Math.max(0, (playbackTime / playbackDuration) * 100)) : 0}%, var(--border-default) ${playbackDuration > 0 ? Math.min(100, Math.max(0, (playbackTime / playbackDuration) * 100)) : 0}%, var(--border-default) 100%)`,
                    }}
                    aria-label="Audio Timeline"
                  />
                </div>

                {/* Controls Bar inside the Player Box */}
                <div className="player-box-controls-row">
                  {/* Playback Controls Group: Prev, Play/Pause, Stop, Next */}
                  <div className="player-playback-group">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary player-nav-btn"
                      onClick={playPrevSurahAudio}
                      title="Previous Surah"
                    >
                      <SkipBack size={15} />
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm btn-primary player-main-play-btn"
                      onClick={toggleAudioPlay}
                      title={isPlaying ? 'Pause Recitation' : 'Play Recitation'}
                    >
                      {isPlaying ? (
                        <>
                          <Pause size={16} /> <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play size={16} /> <span>Play</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary player-stop-btn"
                      onClick={stopAudio}
                      title="Stop Recitation"
                    >
                      <Square size={14} /> <span>Stop</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary player-nav-btn"
                      onClick={playNextSurahAudio}
                      title="Next Surah"
                    >
                      <SkipForward size={15} />
                    </button>
                  </div>

                  {/* Auxiliary Controls Group: Repeat, Speed, Sound / Volume */}
                  <div className="player-aux-group">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className={`btn btn-xs ${isLooping ? 'btn-primary' : 'btn-outline-secondary'}`}
                        onClick={() => setIsLooping(!isLooping)}
                        title={isLooping ? 'Repeat Enabled' : 'Repeat Surah'}
                      >
                        <Repeat size={13} />
                        <span>Repeat</span>
                      </button>

                      <button
                        type="button"
                        className={`btn btn-xs ${autoPlayNext ? 'btn-primary' : 'btn-outline-secondary'}`}
                        onClick={() => setAutoPlayNext(!autoPlayNext)}
                        title={autoPlayNext ? 'Auto Play is ON (Next Ayat will play automatically)' : 'Auto Play is OFF (Single Ayat Play only)'}
                      >
                        <span>Auto Play: {autoPlayNext ? 'ON' : 'OFF'}</span>
                      </button>

                      <select
                        className="mushaf-select-dropdown player-speed-select"
                        value={playbackSpeed}
                        onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                        aria-label="Speed"
                      >
                        <option value={0.75}>0.75x</option>
                        <option value={1.0}>1.0x</option>
                        <option value={1.25}>1.25x</option>
                        <option value={1.5}>1.5x</option>
                      </select>
                    </div>

                    {/* Sound / Volume Control Box */}
                    <div className="player-volume-control-box">
                      <button
                        type="button"
                        className="volume-icon-btn"
                        onClick={handleToggleMute}
                        title={isMuted ? 'Unmute' : 'Mute'}
                        aria-label={isMuted ? 'Unmute' : 'Mute'}
                      >
                        {isMuted || audioVolume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={isMuted ? 0 : audioVolume}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          setAudioVolume(v);
                          if (v > 0 && isMuted) setIsMuted(false);
                        }}
                        className="player-volume-slider"
                        aria-label="Volume Slider"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* Compact 2-Column Surah + Special Surahs Row */}
          <div className="quran-sticky-selector-wrapper">
            <div className="quran-compact-nav-grid quran-two-col-bar">
              {/* 1. Surah Dropdown */}
              <div className="selector-control-slot quran-nav-surah">
                <label htmlFor="surah-select" className="sr-only">Select Surah</label>
                <select
                  id="surah-select"
                  className="selector-select-input"
                  value={currentSurahNumber}
                  onChange={handleSurahSelect}
                  aria-label="Select Surah"
                >
                  {SURAHS_LIST.map((s) => {
                    const arabicName = s.arabicName.startsWith('سورۃ') || s.arabicName.startsWith('سورة') || s.arabicName.startsWith('سُورَةُ')
                      ? s.arabicName
                      : `سورۃ ${s.arabicName}`;
                    const englishName = s.name.startsWith('Surah ') ? s.name : `Surah ${s.name}`;
                    return (
                      <option key={s.number} value={s.number}>
                        {arabicName} - {englishName}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* 2. Special Surahs Dropdown (Al-Fatiha, Yasin, Ar-Rahman, Al-Mulk, 30th Para, Dua Khatam) */}
              <div className="selector-control-slot quran-nav-quick">
                <label htmlFor="quick-jump-select" className="sr-only">Special Surahs</label>
                <select
                  id="quick-jump-select"
                  className="selector-select-input"
                  value={QURAN_SPECIAL_SECTIONS.some((sec) => sec.page === mushafPage) ? mushafPage : ''}
                  onChange={(e) => {
                    const p = parseInt(e.target.value, 10);
                    if (!isNaN(p)) goToQuranPage(p);
                  }}
                  aria-label="Special Surahs"
                >
                  <option value="" disabled>Special Surahs</option>
                  {QURAN_SPECIAL_SECTIONS.map((sec) => (
                    <option key={sec.id} value={sec.page}>
                      {sec.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Searchable Surah & Para Index Modal */}
          {isIndexOpen && (
            <div className="quran-index-modal-backdrop" onClick={() => setIsIndexOpen(false)}>
              <div className="quran-index-modal" onClick={(e) => e.stopPropagation()}>
                <div className="quran-index-modal-header">
                  <div className="quran-index-tabs">
                    <button
                      type="button"
                      className={`quran-index-tab ${indexTab === 'juz' ? 'is-active' : ''}`}
                      onClick={() => setIndexTab('juz')}
                    >
                      30 Paras (Juz)
                    </button>
                    <button
                      type="button"
                      className={`quran-index-tab ${indexTab === 'surahs' ? 'is-active' : ''}`}
                      onClick={() => setIndexTab('surahs')}
                    >
                      114 Surahs
                    </button>
                    <button
                      type="button"
                      className={`quran-index-tab ${indexTab === 'sections' ? 'is-active' : ''}`}
                      onClick={() => setIndexTab('sections')}
                    >
                      Sections
                    </button>
                  </div>
                  <button
                    type="button"
                    className="quran-index-close-btn"
                    onClick={() => setIsIndexOpen(false)}
                    aria-label="Close Index"
                  >
                    <X size={18} />
                  </button>
                </div>

                {indexTab !== 'sections' && (
                  <div className="quran-index-search-box">
                    <Search size={15} />
                    <input
                      type="text"
                      value={indexSearch}
                      onChange={(e) => setIndexSearch(e.target.value)}
                      placeholder={indexTab === 'juz' ? 'Search Para number or name...' : 'Search Surah name or number...'}
                      aria-label="Search Quran index"
                    />
                  </div>
                )}

                <div className="quran-index-grid">
                  {indexTab === 'juz' &&
                    JUZ_LIST.filter(
                      (j) =>
                        !indexSearch ||
                        j.number.toString() === indexSearch.trim() ||
                        j.name.toLowerCase().includes(indexSearch.toLowerCase()) ||
                        j.arabicName.includes(indexSearch) ||
                        j.startSurahName.toLowerCase().includes(indexSearch.toLowerCase())
                    ).map((j) => (
                      <button
                        key={j.number}
                        type="button"
                        className={`quran-index-item ${selectedPara === j.number ? 'is-active' : ''}`}
                        onClick={() => {
                          jumpToJuzPage(j.number);
                          setIsIndexOpen(false);
                        }}
                      >
                        <span className="quran-index-num">{j.number}</span>
                        <span className="quran-index-main">
                          <strong>Para {j.number} • {j.name}</strong>
                          <small>{j.arabicName} • Page {j.pageStart}</small>
                        </span>
                      </button>
                    ))}

                  {indexTab === 'surahs' &&
                    SURAHS_LIST.filter(
                      (s) =>
                        !indexSearch ||
                        s.number.toString() === indexSearch.trim() ||
                        s.name.toLowerCase().includes(indexSearch.toLowerCase()) ||
                        s.arabicName.includes(indexSearch)
                    ).map((s) => (
                      <button
                        key={s.number}
                        type="button"
                        className={`quran-index-item ${currentSurahNumber === s.number ? 'is-active' : ''}`}
                        onClick={() => {
                          jumpToSurahPage(s.number);
                          setIsIndexOpen(false);
                        }}
                      >
                        <span className="quran-index-num">{s.number}</span>
                        <span className="quran-index-main">
                          <strong>{s.name}</strong>
                          <small>{s.arabicName} • Page {s.pageStart}</small>
                        </span>
                      </button>
                    ))}

                  {indexTab === 'sections' &&
                    QURAN_SPECIAL_SECTIONS.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        className={`quran-index-item ${mushafPage === sec.page ? 'is-active' : ''}`}
                        onClick={() => {
                          goToQuranPage(sec.page);
                          setIsIndexOpen(false);
                        }}
                      >
                        <span className="quran-index-num">P.{sec.page}</span>
                        <span className="quran-index-main">
                          <strong>{sec.label}</strong>
                          <small>{sec.arabicLabel} • Page {sec.page}</small>
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Main Mushaf Book & Mobile PDF Viewer */}
          <div className="w-full">
            <QuranApiPageViewer
              currentPage={mushafPage}
              pageJumpNonce={pageJumpNonce}
              onPageChange={setMushafPagePassive}
              surahNumber={currentSurahNumber}
            />
          </div>
        </div>
      )}



      {/* ========================================================
          MODE 2: QURAN AUDIO STUDIO & CATALOG
          ======================================================== */}
      {mode === 'listen' && (
        <div className="quran-listen-container flex flex-col gap-3">
          {/* Ultra-Compact Audio Player Card: Left = Voice Dropdown, Right = Player Buttons */}
          <Card className="audio-studio-hero-card quran-audio-compact-card">
            <div className="audio-compact-layout">
              {/* Row 1: Voice Dropdown (Left) + Player Transport Buttons (Right) */}
              <div className="audio-compact-top-row">
                <div className="audio-compact-voice-slot">
                  <Headphones size={14} className="audio-compact-voice-icon" aria-hidden="true" />
                  <select
                    className="audio-compact-voice-select"
                    value={selectedReciterId}
                    onChange={(e) => {
                      const recId = parseInt(e.target.value, 10);
                      setSelectedReciterId(recId);
                    }}
                    aria-label="Select Qari / Reciter"
                  >
                    {QURAN_COM_RECITERS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="audio-compact-transport">
                  <button
                    type="button"
                    className="btn btn-outline-secondary studio-circle-btn audio-compact-btn"
                    onClick={playPrevSurahAudio}
                    title="Previous Surah"
                    aria-label="Previous Surah"
                  >
                    <SkipBack size={15} />
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary studio-circle-btn audio-compact-btn audio-compact-hide-xs"
                    onClick={() => seekAudio(Math.max(0, playbackTime - 10))}
                    title="Rewind 10 seconds"
                    aria-label="Rewind 10 seconds"
                  >
                    <RotateCcw size={14} />
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary studio-main-play-btn audio-compact-play-btn"
                    onClick={toggleAudioPlay}
                    title={isPlaying ? 'Pause' : 'Play'}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: '2px' }} />}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary studio-circle-btn audio-compact-btn"
                    onClick={stopAudio}
                    title="Stop Recitation"
                    aria-label="Stop Recitation"
                  >
                    <Square size={13} />
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary studio-circle-btn audio-compact-btn audio-compact-hide-xs"
                    onClick={() => seekAudio(Math.min(playbackDuration, playbackTime + 10))}
                    title="Forward 10 seconds"
                    aria-label="Forward 10 seconds"
                  >
                    <RotateCw size={14} />
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary studio-circle-btn audio-compact-btn"
                    onClick={playNextSurahAudio}
                    title="Next Surah"
                    aria-label="Next Surah"
                  >
                    <SkipForward size={15} />
                  </button>
                </div>
              </div>

              {/* Row 2: Slim Scrubber & Timers */}
              <div className="audio-compact-scrubber-row">
                <span className="audio-compact-time">
                  {formatTime(playbackTime, (playbackDuration >= 3600 || playbackTime >= 3600))}
                </span>
                <input
                  type="range"
                  min={0}
                  max={playbackDuration || 100}
                  step={0.5}
                  value={playbackTime}
                  onChange={(e) => seekAudio(parseFloat(e.target.value))}
                  className="quran-scrubber-slider"
                  style={{
                    flex: 1,
                    background: `linear-gradient(to right, var(--brand-primary) 0%, var(--brand-primary) ${playbackDuration > 0 ? Math.min(100, Math.max(0, (playbackTime / playbackDuration) * 100)) : 0}%, var(--border-default) ${playbackDuration > 0 ? Math.min(100, Math.max(0, (playbackTime / playbackDuration) * 100)) : 0}%, var(--border-default) 100%)`,
                  }}
                  aria-label="Audio Playback Progress"
                />
                <span className="audio-compact-time">
                  {formatTime(playbackDuration, (playbackDuration >= 3600 || playbackTime >= 3600))}
                </span>
              </div>

              {/* Row 3: Compact Aux Controls & Volume */}
              <div className="audio-compact-bottom-row">
                <div className="studio-aux-group">
                  <button
                    type="button"
                    className={`btn btn-sm ${isLooping ? 'btn-primary' : 'btn-outline-secondary'} studio-aux-btn`}
                    onClick={() => setIsLooping(!isLooping)}
                    title={isLooping ? 'Looping Enabled' : 'Enable Repeat Surah'}
                  >
                    <Repeat size={13} />
                    <span>Repeat</span>
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${autoPlayNext ? 'btn-primary' : 'btn-outline-secondary'} studio-aux-btn`}
                    onClick={() => setAutoPlayNext(!autoPlayNext)}
                    title={autoPlayNext ? 'Auto Play is ON (Next Ayat will play automatically)' : 'Auto Play is OFF (Single Ayat Play only)'}
                  >
                    <span>Auto: {autoPlayNext ? 'ON' : 'OFF'}</span>
                  </button>

                  <select
                    className="mushaf-select-dropdown player-speed-select"
                    value={playbackSpeed}
                    onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                    aria-label="Playback Speed"
                  >
                    <option value={0.75}>0.75x</option>
                    <option value={1.0}>1.0x</option>
                    <option value={1.25}>1.25x</option>
                    <option value={1.5}>1.5x</option>
                  </select>
                </div>

                <div className="player-volume-control-box studio-volume-box">
                  <button
                    type="button"
                    className="volume-icon-btn"
                    onClick={handleToggleMute}
                    title={isMuted ? 'Unmute' : 'Mute'}
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted || audioVolume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : audioVolume}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      setAudioVolume(v);
                      if (v > 0 && isMuted) setIsMuted(false);
                    }}
                    className="player-volume-slider"
                    aria-label="Volume Slider"
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* ========================================================
              LIVE SURAH AYAT RECITATION & SYNCHRONIZATION CARD
              ======================================================== */}
          <Card className="quran-live-ayahs-card" style={{ padding: '14px 16px' }}>
            <div className="quran-live-ayahs-header" style={{ marginBottom: '10px', paddingBottom: '8px' }}>
              <div className="flex items-center gap-2 min-w-0">
                <h3 style={{ fontSize: '0.94rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                  {activeAudioSurahMeta.number}. {activeAudioSurahMeta.name} • {currentSurahVerses.length || activeAudioSurahMeta.versesCount} Ayahs
                </h3>
              </div>

              <div className={`quran-live-status-pill ${isPlaying ? 'is-active' : ''}`}>
                {isPlaying && audioPlaybackPhase === 'taawwuz' && (
                  <>
                    <span className="live-dot animate-pulse">●</span>
                    <span>Ta'awwuz</span>
                  </>
                )}
                {isPlaying && audioPlaybackPhase === 'bismillah' && (
                  <>
                    <span className="live-dot animate-pulse">●</span>
                    <span>Bismillah</span>
                  </>
                )}
                {isPlaying && audioPlaybackPhase === 'surah' && (
                  <>
                    <span className="live-dot animate-pulse">●</span>
                    <span>Ayah {activeAudioAyah || 1} / {currentSurahVerses.length || activeAudioSurahMeta.versesCount}</span>
                  </>
                )}
                {(!isPlaying || audioPlaybackPhase === 'idle') && (
                  <span>{autoPlayNext ? 'Tap Ayah • Auto Play ON' : 'Tap any Ayah to play'}</span>
                )}
              </div>
            </div>

            {/* Ayats Live Stream Container (Pure Authentic Arabic Text Only) */}
            {isVersesLoading && currentSurahVerses.length === 0 ? (
              <div style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <p style={{ fontSize: 'var(--text-sm)', margin: 0 }}>Loading Surah {activeAudioSurahMeta.name} Ayats...</p>
              </div>
            ) : (
              <div className="quran-live-ayahs-stream">
                {currentSurahVerses.map((v) => {
                  const isCurrentlyReciting = isPlaying && audioPlaybackPhase === 'surah' && activeAudioAyah === v.verse_number;
                  const arabicText = getVerseArabicText(v, selectedScript);

                  return (
                    <div
                      key={v.verse_number}
                      id={`quran-audio-ayah-${v.verse_number}`}
                      data-ayah={v.verse_number}
                      className={`quran-ayah-card ${isCurrentlyReciting ? 'is-reciting' : ''}`}
                    >
                      {/* LEFT SIDE: Play / Pause Button */}
                      <div className="quran-ayah-left-actions">
                        <button
                          type="button"
                          className={`quran-ayah-action-btn quran-ayah-play-btn ${isCurrentlyReciting ? 'is-playing' : ''}`}
                          onClick={() => {
                            if (isCurrentlyReciting) {
                              pauseAudio();
                            } else {
                              playAyah(activeAudioSurah, v.verse_number);
                            }
                          }}
                          title={isCurrentlyReciting ? `Pause Ayah ${v.verse_number}` : `Play Ayah ${v.verse_number}`}
                          aria-label={isCurrentlyReciting ? `Pause Ayah ${v.verse_number}` : `Play Ayah ${v.verse_number}`}
                        >
                          {isCurrentlyReciting ? (
                            <Pause size={14} className="action-icon" />
                          ) : (
                            <Play size={14} className="action-icon" style={{ marginLeft: '1px' }} />
                          )}
                        </button>
                      </div>

                      {/* RIGHT / MAIN AREA: Quran Arabic Text with Simple Text Number (1), (2), (3) */}
                      <div
                        className="quran-ayah-arabic-text"
                        dir="rtl"
                        style={{
                          fontFamily: getArabicFontFamily(selectedScript),
                          fontSize: `${arabicFontSize || 28}px`,
                        }}
                      >
                        {arabicText}
                        <span className="quran-ayah-number-text" dir="ltr">
                          ({v.verse_number})
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Surahs & Juz Catalog Tabs */}
          <Card style={{ padding: 'var(--space-6)' }}>
            <div className="flex flex-col gap-4">
              {/* Search Bar & Tabs */}
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 'min(200px, 100%)' }}>
                  <Search
                    size={18}
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-secondary)',
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Search Surah name, number, meaning..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.6rem 1rem 0.6rem 2.4rem',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-lg)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div className="tabs-container">
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'surahs' ? 'active' : ''}`}
                    onClick={() => setActiveTab('surahs')}
                  >
                    All 114 Surahs
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'juz' ? 'active' : ''}`}
                    onClick={() => setActiveTab('juz')}
                  >
                    30 Paras / Juz
                  </button>
                </div>
              </div>

              {/* Surahs Grid */}
              {activeTab === 'surahs' && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: 'var(--space-3)',
                    maxHeight: '520px',
                    overflowY: 'auto',
                    paddingRight: '4px',
                  }}
                >
                  {filteredSurahs.map((s) => {
                    const isSelected = playbackType === 'surah' && s.number === activeAudioSurah;
                    return (
                      <div
                        key={s.number}
                        onClick={() => playSurahAudio(s.number, selectedReciterId)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-surface-elevated)',
                          border: `1px solid ${isSelected ? 'var(--brand-primary)' : 'var(--border-default)'}`,
                          borderRadius: 'var(--radius-lg)',
                          cursor: 'pointer',
                          transition: 'all var(--transition-fast)',
                        }}
                      >
                        <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                          <span
                            style={{
                              width: '32px',
                              height: '32px',
                              minWidth: '32px',
                              borderRadius: 'var(--radius-md)',
                              backgroundColor: isSelected ? 'var(--brand-primary)' : 'var(--bg-surface)',
                              color: isSelected ? '#ffffff' : 'var(--brand-primary)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 'bold',
                              fontSize: '0.8rem',
                              fontFamily: 'var(--font-mono)',
                              flexShrink: 0,
                            }}
                          >
                            {s.number}
                          </span>
                          <div
                            style={{
                              fontWeight: 'var(--weight-semibold)',
                              fontSize: 'var(--text-sm)',
                              color: isSelected ? 'var(--brand-primary)' : 'var(--text-primary)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              minWidth: 0,
                            }}
                          >
                            {s.name.startsWith('Surah ') ? s.name : `Surah ${s.name}`}
                          </div>
                        </div>

                        <div style={{ textAlign: 'right', flexShrink: 0, paddingLeft: '8px' }}>
                          <span
                            className="mushaf-text"
                            dir="rtl"
                            style={{
                              fontSize: '1.25rem',
                              color: isSelected ? 'var(--brand-gold)' : 'var(--text-secondary)',
                              lineHeight: 1.2,
                              display: 'block',
                            }}
                          >
                            {s.arabicName.startsWith('سورۃ') || s.arabicName.startsWith('سورة') || s.arabicName.startsWith('سُورَةُ')
                              ? s.arabicName
                              : `سورۃ ${s.arabicName}`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Juz List (Clean Para Cards with Fixed Number Box & Visible Arabic Text) */}
              {activeTab === 'juz' && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
                    gap: 'var(--space-3)',
                    maxHeight: '520px',
                    overflowY: 'auto',
                    paddingRight: '4px',
                  }}
                >
                  {filteredJuz.map((j) => {
                    const isSelected = playbackType === 'juz' && selectedPara === j.number;
                    return (
                      <div
                        key={j.number}
                        onClick={() => playJuzAudio(j.number, selectedReciterId)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          minHeight: '54px',
                          padding: '8px 14px',
                          backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-surface-elevated)',
                          border: `1px solid ${isSelected ? 'var(--brand-primary)' : 'var(--border-default)'}`,
                          borderRadius: 'var(--radius-lg)',
                          cursor: 'pointer',
                          transition: 'all var(--transition-fast)',
                          boxSizing: 'border-box',
                          gap: '10px',
                        }}
                      >
                        {/* Fixed Equal-Sized Number Box */}
                        <span
                          style={{
                            width: '36px',
                            minWidth: '36px',
                            maxWidth: '36px',
                            height: '36px',
                            borderRadius: 'var(--radius-md)',
                            backgroundColor: isSelected ? 'var(--brand-primary)' : 'var(--bg-surface)',
                            color: isSelected ? '#ffffff' : 'var(--brand-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            fontSize: '0.9rem',
                            fontFamily: 'var(--font-mono)',
                            flexShrink: 0,
                          }}
                        >
                          {j.number}
                        </span>

                        {/* Arabic Para/Juz Name on the Right (Completely visible, no clipping) */}
                        <span
                          className="mushaf-text"
                          dir="rtl"
                          style={{
                            fontSize: 'clamp(0.95rem, 1.8vw, 1.15rem)',
                            color: isSelected ? 'var(--brand-gold)' : 'var(--brand-gold)',
                            lineHeight: 1.4,
                            textAlign: 'right',
                            flex: 1,
                            overflow: 'visible',
                            whiteSpace: 'normal',
                            wordBreak: 'normal',
                          }}
                        >
                          {j.arabicName}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
