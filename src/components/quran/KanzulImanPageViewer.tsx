import React, { useEffect, useRef, useState, useCallback, memo } from 'react';
import {
  KANZUL_IMAN_MIN_PAGE,
  KANZUL_IMAN_MAX_PAGE,
  getKanzulImanPageForSurah,
  getKanzulImanPageForJuz,
  getKanzulImanSurahByPage,
  getKanzulImanJuzByPage,
} from '../../data/kanzulImanData';
import { KanzulImanService } from '../../services/kanzulImanService';
import { SURAHS_LIST, JUZ_LIST } from '../../data/quranData';

interface KanzulImanPageViewerProps {
  initialPage?: number;
}

// Generate the array of all 1,126+ Kanz-ul-Iman Mushaf pages
const ALL_PAGES = Array.from(
  { length: KANZUL_IMAN_MAX_PAGE - KANZUL_IMAN_MIN_PAGE + 1 },
  (_, i) => KANZUL_IMAN_MIN_PAGE + i
);

export const KanzulImanPageViewerComponent: React.FC<KanzulImanPageViewerProps> = ({
  initialPage = KANZUL_IMAN_MIN_PAGE,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(initialPage);

  const activePageRef = useRef<number>(currentPage);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentSurahNum = getKanzulImanSurahByPage(currentPage);
  const currentJuzNum = getKanzulImanJuzByPage(currentPage);

  // Smooth or instant scroll to target Mushaf page
  const scrollToPage = useCallback((page: number, behavior: ScrollBehavior = 'auto') => {
    const clamped = Math.max(KANZUL_IMAN_MIN_PAGE, Math.min(KANZUL_IMAN_MAX_PAGE, page));
    setCurrentPage(clamped);
    activePageRef.current = clamped;
    isProgrammaticScrollRef.current = true;

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    const performScroll = () => {
      const el = document.getElementById(`kanzul-mushaf-page-${clamped}`);
      if (el) {
        const yOffset = -78;
        const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: Math.max(0, y), behavior });
      }
    };

    performScroll();
    requestAnimationFrame(performScroll);

    scrollTimeoutRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 400);
  }, []);

  // Initial scroll on mount and when initialPage prop changes
  useEffect(() => {
    if (initialPage && initialPage >= KANZUL_IMAN_MIN_PAGE && initialPage <= KANZUL_IMAN_MAX_PAGE) {
      scrollToPage(initialPage, 'auto');
    }
  }, [initialPage, scrollToPage]);

  // Track currently visible page during vertical scrolling
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;

        let bestEntry: IntersectionObserverEntry | null = null;
        let maxRatio = 0;

        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            bestEntry = entry;
          }
        });

        if (bestEntry && maxRatio >= 0.2) {
          const pageAttr = (bestEntry as IntersectionObserverEntry).target.getAttribute('data-page');
          const page = parseInt(pageAttr || '', 10);
          if (!isNaN(page) && page !== activePageRef.current) {
            activePageRef.current = page;
            setCurrentPage(page);
          }
        }
      },
      {
        root: null,
        rootMargin: '-10% 0px -30% 0px',
        threshold: [0.1, 0.25, 0.5, 0.75],
      }
    );

    const pageElements = document.querySelectorAll('.kanzul-mushaf-page-card');
    pageElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  // Surah Selection Handler -> Jumps directly to Surah's verified starting Mushaf page
  const handleSurahSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sNum = parseInt(e.target.value, 10);
    if (!isNaN(sNum) && sNum >= 1 && sNum <= 114) {
      const targetPage = getKanzulImanPageForSurah(sNum);
      scrollToPage(targetPage, 'auto');
    }
  };

  // Para / Juz Selection Handler -> Jumps directly to Para's verified starting Mushaf page
  const handleParaSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const pNum = parseInt(e.target.value, 10);
    if (!isNaN(pNum) && pNum >= 1 && pNum <= 30) {
      const targetPage = getKanzulImanPageForJuz(pNum);
      scrollToPage(targetPage, 'auto');
    }
  };

  return (
    <div className="kanzul-reading-wrapper" style={{ width: '100%', maxWidth: 960, margin: '0 auto' }}>
      {/* Compact 2-Column Surah + Para Selector Matching Quran Page */}
      <div className="quran-sticky-selector-wrapper" style={{ marginBottom: 10 }}>
        <div className="quran-compact-nav-grid quran-two-col-bar">
          {/* 1. Surah Select */}
          <div className="selector-control-slot">
            <label htmlFor="kanzul-surah-select" className="sr-only">Select Surah</label>
            <select
              id="kanzul-surah-select"
              value={currentSurahNum}
              onChange={handleSurahSelect}
              className="selector-select-input"
              aria-label="Select Surah"
            >
              {SURAHS_LIST.map((s) => {
                const cleanArabicName = s.arabicName
                  .replace(/^سورة\s+|^سورۃ\s+|^سُوْرَةُ\s+/u, '')
                  .trim();
                const arabicFormatted = `سورۃ ${cleanArabicName}`;
                return (
                  <option key={s.number} value={s.number}>
                    {arabicFormatted} - Surah {s.name}
                  </option>
                );
              })}
            </select>
          </div>

          {/* 2. Para / Juz Select */}
          <div className="selector-control-slot">
            <label htmlFor="kanzul-para-select" className="sr-only">Select Para</label>
            <select
              id="kanzul-para-select"
              value={currentJuzNum}
              onChange={handleParaSelect}
              className="selector-select-input"
              aria-label="Select Para"
            >
              {JUZ_LIST.map((j) => (
                <option key={j.number} value={j.number}>
                  Para {j.number} - {j.arabicName} ({j.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Vertical Continuous Scroll Stream of Complete Kanzul Iman Mushaf Pages */}
      <div
        className="kanzul-vertical-page-stream"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
          width: '100%',
          paddingBottom: 'var(--space-16)',
        }}
      >
        {ALL_PAGES.map((pageNum) => {
          const isNearby = Math.abs(pageNum - currentPage) <= 3;
          const imageUrl = KanzulImanService.getKanzulImanPageImageUrl(pageNum, 'desktop');
          const fallbackUrl = KanzulImanService.getKanzulImanPageFallbackUrl(pageNum);
          const pageSurahNum = getKanzulImanSurahByPage(pageNum);
          const pageJuzNum = getKanzulImanJuzByPage(pageNum);
          const surahMeta = SURAHS_LIST[pageSurahNum - 1] || SURAHS_LIST[0];

          return (
            <div
              key={pageNum}
              id={`kanzul-mushaf-page-${pageNum}`}
              data-page={pageNum}
              className="kanzul-mushaf-page-card"
              style={{
                maxWidth: '820px',
                width: '100%',
                minHeight: '480px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-xl)',
                border: pageNum === currentPage ? '2px solid var(--brand-gold)' : '1px solid var(--border-default)',
                boxShadow: pageNum === currentPage ? '0 8px 30px rgba(245, 158, 11, 0.15)' : 'var(--shadow-sm)',
                overflow: 'hidden',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                scrollMarginTop: '88px',
                scrollSnapAlign: 'start',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              {/* Subtle Page Top Banner */}
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 16px',
                  backgroundColor: pageNum === currentPage ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg-surface-elevated)',
                  borderBottom: '1px solid var(--border-subtle)',
                  fontSize: '0.8rem',
                  color: pageNum === currentPage ? 'var(--brand-gold)' : 'var(--text-secondary)',
                  fontWeight: 600,
                }}
              >
                <span>
                  {surahMeta.name} • Para {pageJuzNum}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>
                  Page {pageNum} of {KANZUL_IMAN_MAX_PAGE}
                </span>
              </div>

              {/* Complete Mushaf Page Image Container */}
              <div
                style={{
                  width: '100%',
                  padding: '4px sm:p-2',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <img
                  src={imageUrl}
                  alt={`Kanzul Iman Mushaf Page ${pageNum} - Surah ${surahMeta.name}`}
                  loading={isNearby ? 'eager' : 'lazy'}
                  decoding="async"
                  fetchPriority={pageNum === currentPage ? 'high' : isNearby ? 'auto' : 'low'}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== fallbackUrl) {
                      img.src = fallbackUrl;
                    }
                  }}
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    borderRadius: 'var(--radius-lg)',
                    objectFit: 'contain',
                  }}
                />
              </div>

              {/* Subtle Page Bottom Footer */}
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '6px 16px',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>کنز الایمان فی ترجمۃ القرآن • صفحہ {pageNum}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const KanzulImanPageViewer = memo(KanzulImanPageViewerComponent);
