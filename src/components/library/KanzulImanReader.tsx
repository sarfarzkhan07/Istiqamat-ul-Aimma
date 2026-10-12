import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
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
import { KanzulImanEnglishViewer } from './KanzulImanEnglishViewer';

export type KanzulImanMode = 'read' | 'listen' | 'english';

export const KanzulImanReader: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Mode from URL query param (?mode=read, ?mode=listen, or ?mode=english)
  const modeParam = searchParams.get('mode');
  const [activeMode, setActiveMode] = useState<KanzulImanMode>(
    modeParam === 'listen' ? 'listen' : modeParam === 'english' ? 'english' : 'read'
  );

  // Sync mode with URL param
  useEffect(() => {
    if (modeParam === 'listen' || modeParam === 'read' || modeParam === 'english') {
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
    <div className="kanzul-iman-hub" style={{ maxWidth: 1040, margin: '0 auto', paddingBottom: 'var(--space-12)' }}>
      {/* Top Header & Breadcrumb Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'var(--space-3)',
          gap: 'var(--space-2)',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => navigate('/library')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <ArrowLeft size={16} />
          <span>Back to Library</span>
        </button>

        <div
          className="text-xs text-muted"
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <span
            onClick={() => navigate('/library')}
            style={{ cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            Islamic Library
          </span>
          <span>/</span>
          <span style={{ color: 'var(--brand-gold)', fontWeight: 'var(--weight-semibold)' }}>
            Kanzul Iman
          </span>
          <span>/</span>
          <span style={{ color: 'var(--text-primary)' }}>
            {activeMode === 'read'
              ? 'Kanzul Iman Reading'
              : activeMode === 'listen'
              ? 'Kanzul Iman Audio'
              : 'Kanzul Iman English Reading'}
          </span>
        </div>
      </div>

      {/* Render Active Section */}
      {activeMode === 'read' ? (
        <div className="kanzul-iman-reading-section">
          {/* Complete Authentic Printed Kanzul Iman Mushaf Page Viewer */}
          <KanzulImanPageViewer
            initialPage={initialPage}
            activeMode={activeMode}
            onModeChange={handleModeChange}
          />
        </div>
      ) : activeMode === 'listen' ? (
        <div className="kanzul-iman-audio-section">
          {/* Unified Sticky Header for Audio Studio */}
          <div
            style={{
              position: 'sticky',
              top: 'var(--header-height, 68px)',
              zIndex: 45,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 14px',
              marginBottom: 'var(--space-4)',
              backgroundColor: 'rgba(15, 23, 42, 0.98)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 8px 24px -4px rgba(0, 0, 0, 0.45)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleModeChange('read')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '7px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  backgroundColor: 'rgba(30, 41, 59, 0.85)',
                  color: 'var(--text-secondary)',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <BookOpen size={16} />
                <span>Kanzul Iman Reading</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('english')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '7px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  backgroundColor: 'rgba(30, 41, 59, 0.85)',
                  color: 'var(--text-secondary)',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <BookOpen size={16} />
                <span>Kanzul Iman English Reading</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('listen')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '7px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  backgroundColor: 'var(--brand-primary)',
                  color: '#041f14',
                  boxShadow: '0 2px 10px rgba(16, 185, 129, 0.25)',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <Headphones size={16} />
                <span>Kanzul Iman Audio</span>
              </button>
            </div>
          </div>
          <KanzulImanAudioStudio />
        </div>
      ) : (
        <div className="kanzul-iman-english-section">
          {/* Complete Authentic English Kanzul Iman Translation Page Viewer */}
          <KanzulImanEnglishViewer
            initialPage={initialPage}
            activeMode={activeMode}
            onModeChange={handleModeChange}
          />
        </div>
      )}
    </div>
  );
};
