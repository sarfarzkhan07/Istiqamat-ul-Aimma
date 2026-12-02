import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Headphones,
} from 'lucide-react';
import {
  KANZUL_IMAN_MIN_PAGE,
  getKanzulImanPageForSurah,
  getKanzulImanPageForJuz,
} from '../../data/kanzulImanData';
import { KanzulImanPageViewer } from '../quran/KanzulImanPageViewer';
import { KanzulImanAudioStudio } from '../quran/KanzulImanAudioStudio';
import { BackArrowButton } from '../common/BackArrowButton';

export type KanzulImanMode = 'read' | 'listen';

export const KanzulImanReader: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Mode from URL query param (?mode=read or ?mode=listen)
  const modeParam = searchParams.get('mode');
  const [activeMode, setActiveMode] = useState<KanzulImanMode>(
    modeParam === 'listen' ? 'listen' : 'read'
  );

  // Sync mode with URL param
  useEffect(() => {
    if (modeParam === 'listen' || modeParam === 'read') {
      setActiveMode(modeParam);
    }
  }, [modeParam]);

  // Calculate target page from surah, juz, or page query parameters
  const initialPage = useMemo(() => {
    const pageParam = searchParams.get('page');
    if (pageParam) {
      const p = parseInt(pageParam, 10);
      if (!isNaN(p) && p >= 1) {
        return p;
      }
    }

    const surahParam = searchParams.get('surah');
    if (surahParam) {
      const s = parseInt(surahParam, 10);
      if (!isNaN(s) && s >= 1 && s <= 114) {
        return getKanzulImanPageForSurah(s);
      }
    }

    const juzParam = searchParams.get('juz') || searchParams.get('para');
    if (juzParam) {
      const j = parseInt(juzParam, 10);
      if (!isNaN(j) && j >= 1 && j <= 30) {
        return getKanzulImanPageForJuz(j);
      }
    }

    return KANZUL_IMAN_MIN_PAGE;
  }, [searchParams]);

  const handleModeChange = (newMode: KanzulImanMode) => {
    setActiveMode(newMode);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('mode', newMode);
    setSearchParams(newParams);
  };

  return (
    <div className="kanzul-iman-hub quran-page" style={{ maxWidth: 1040, margin: '0 auto', paddingBottom: 'var(--space-12)' }}>
      {/* Compact Quran-Style Top Row: Back to Library + [Reading | Kanzul Iman Audio] */}
      <div className="kanzul-top-header">
        <BackArrowButton to="/library" label="Back to Library" />

        <div className="quran-mode-switcher-group quran-mode-compact kanzul-mode-switcher">
          <button
            type="button"
            className={`tab-btn ${activeMode === 'read' ? 'active' : ''}`}
            onClick={() => handleModeChange('read')}
            title="Kanzul Iman Reading"
          >
            <BookOpen size={13} />
            <span className="hadith-tab-label-full">Kanzul Iman Reading</span>
            <span className="hadith-tab-label-short">Reading</span>
          </button>

          <button
            type="button"
            className={`tab-btn ${activeMode === 'listen' ? 'active' : ''}`}
            onClick={() => handleModeChange('listen')}
            title="Kanzul Iman Audio"
          >
            <Headphones size={13} />
            <span>Kanzul Iman Audio</span>
          </button>
        </div>
      </div>

      {/* Render Active Section */}
      {activeMode === 'read' ? (
        <div className="kanzul-iman-reading-section">
          <KanzulImanPageViewer initialPage={initialPage} />
        </div>
      ) : (
        <div className="kanzul-iman-audio-section">
          <KanzulImanAudioStudio />
        </div>
      )}
    </div>
  );
};
