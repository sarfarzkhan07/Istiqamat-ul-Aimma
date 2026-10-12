import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Search,
  Check,
  BookOpen,
  Headphones,
} from 'lucide-react';
import {
  KANZUL_IMAN_ENGLISH_TOTAL_PAGES,
  KANZUL_IMAN_ENGLISH_PRINTED_TOTAL_PAGES,
  KANZUL_IMAN_ENGLISH_MIN_PAGE,
  KANZUL_IMAN_ENGLISH_MAX_PAGE,
  getKanzulImanEnglishPdfPage,
  getKanzulImanEnglishPrintedPage,
} from '../../data/kanzulImanEnglishData';
import { KanzulImanEnglishPdfService } from '../../services/kanzulImanEnglishPdfService';
import { ReadingProgressService } from '../../services/readingProgressService';
import { useBookReadingProgress } from '../../hooks/useBookReadingProgress';

interface ZoomOption {
  id: string;
  label: string;
  scale?: number;
  isSpecial?: 'fit-width' | 'reset-default';
}

const ZOOM_PERCENTAGES: number[] = [0.5, 0.75, 0.9, 1.0, 1.1, 1.25, 1.5, 1.75, 2.0, 2.5];

const ZOOM_OPTIONS: ZoomOption[] = [
  { id: '50', label: '50%', scale: 0.5 },
  { id: '75', label: '75%', scale: 0.75 },
  { id: '90', label: '90%', scale: 0.9 },
  { id: '100', label: '100%', scale: 1.0 },
  { id: '110', label: '110%', scale: 1.1 },
  { id: '125', label: '125%', scale: 1.25 },
  { id: '150', label: '150%', scale: 1.5 },
  { id: '175', label: '175%', scale: 1.75 },
  { id: '200', label: '200%', scale: 2.0 },
  { id: '250', label: '250%', scale: 2.5 },
  { id: 'fit-width', label: 'Fit to Width', isSpecial: 'fit-width' },
  { id: 'reset-default', label: 'Reset to Default', isSpecial: 'reset-default' },
];

let sessionKanzulEnglishZoomLevel: number | null = null;
let sessionKanzulEnglishFitWidth: boolean | null = null;

export type KanzulImanViewerMode = 'read' | 'listen' | 'english';

interface KanzulImanEnglishViewerProps {
  initialPage?: number;
  activeMode?: KanzulImanViewerMode;
  onModeChange?: (mode: KanzulImanViewerMode) => void;
}

const ALL_PDF_PAGES = Array.from(
  { length: KANZUL_IMAN_ENGLISH_MAX_PAGE - KANZUL_IMAN_ENGLISH_MIN_PAGE + 1 },
  (_, i) => KANZUL_IMAN_ENGLISH_MIN_PAGE + i
);

export const KanzulImanEnglishViewer: React.FC<KanzulImanEnglishViewerProps> = ({
  initialPage: propInitialPage,
  activeMode: propActiveMode,
  onModeChange,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const effectiveMode = propActiveMode || (searchParams.get('mode') as KanzulImanViewerMode) || 'english';

  const handleModeSwitch = (mode: KanzulImanViewerMode) => {
    if (onModeChange) {
      onModeChange(mode);
    } else {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('mode', mode);
        return next;
      });
    }
  };
  const totalPdfPages = KANZUL_IMAN_ENGLISH_TOTAL_PAGES; // 842 total PDF scans
  const totalPrintedPages = KANZUL_IMAN_ENGLISH_PRINTED_TOTAL_PAGES; // 832 printed Quran text pages

  const pageParam = searchParams.get('page');
  const initialPrintedPage = propInitialPage
    ? Math.max(1, Math.min(totalPrintedPages, propInitialPage))
    : pageParam
    ? Math.max(1, Math.min(totalPrintedPages, parseInt(pageParam, 10) || 1))
    : ReadingProgressService.getInitialPage('kanzul-iman-english', 1, null, 1);

  const [currentPrintedPage, setCurrentPrintedPage] = useState<number>(initialPrintedPage);
  const [directPageInput, setDirectPageInput] = useState<string>(initialPrintedPage.toString());
  const [zoomLevel, setZoomLevel] = useState<number>(() => sessionKanzulEnglishZoomLevel ?? 1.0);
  const [isFitWidth, setIsFitWidth] = useState<boolean>(() => sessionKanzulEnglishFitWidth ?? true);
  const [isZoomMenuOpen, setIsZoomMenuOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Auto-save reading progress for Kanzul Iman English Reading using printed pages
  useBookReadingProgress({
    bookId: 'kanzul-iman-english',
    volumeKey: 1,
    currentPage: currentPrintedPage,
    totalPages: totalPrintedPages,
  });

  const activePrintedPageRef = useRef<number>(initialPrintedPage);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const zoomMenuRef = useRef<HTMLDivElement | null>(null);

  // Sync direct input box with current printed page
  useEffect(() => {
    setDirectPageInput(currentPrintedPage.toString());
  }, [currentPrintedPage]);

  // Maintain currently visible page position after zoom adjustment
  const maintainCurrentPagePosition = useCallback(
    (targetPrintedPage: number) => {
      requestAnimationFrame(() => {
        const targetPdfPage = getKanzulImanEnglishPdfPage(targetPrintedPage);
        const el = document.getElementById(`kanzul-english-page-${targetPdfPage}`);
        if (el) {
          const headerOffset = isFullscreen ? 55 : 130;
          const y = el.getBoundingClientRect().top + window.pageYOffset - headerOffset;
          window.scrollTo({ top: Math.max(0, y), behavior: 'instant' as ScrollBehavior });
        }
      });
    },
    [isFullscreen]
  );

  // Close zoom dropdown when clicking outside
  useEffect(() => {
    if (!isZoomMenuOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (zoomMenuRef.current && !zoomMenuRef.current.contains(event.target as Node)) {
        setIsZoomMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isZoomMenuOpen]);

  // Scroll to a specific printed page
  const scrollToPrintedPage = useCallback(
    (printedPageNum: number, behavior: ScrollBehavior = 'auto') => {
      const clampedPrinted = Math.max(1, Math.min(totalPrintedPages, printedPageNum));
      const targetPdfPage = getKanzulImanEnglishPdfPage(clampedPrinted);

      setCurrentPrintedPage(clampedPrinted);
      activePrintedPageRef.current = clampedPrinted;
      isProgrammaticScrollRef.current = true;

      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('mode', 'english');
        next.set('page', clampedPrinted.toString());
        return next;
      });

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      const performScroll = () => {
        const el = document.getElementById(`kanzul-english-page-${targetPdfPage}`);
        if (el) {
          const headerOffset = isFullscreen ? 55 : 130;
          const y = el.getBoundingClientRect().top + window.pageYOffset - headerOffset;
          window.scrollTo({ top: Math.max(0, y), behavior });
        }
      };

      performScroll();
      requestAnimationFrame(performScroll);
      setTimeout(performScroll, 80);
      setTimeout(performScroll, 250);

      const lockDuration = behavior === 'smooth' ? 1200 : 350;
      scrollTimeoutRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, lockDuration);
    },
    [totalPrintedPages, isFullscreen, setSearchParams]
  );

  // Initial scroll to initialPrintedPage
  useEffect(() => {
    if (initialPrintedPage > 1) {
      const timer = setTimeout(() => {
        scrollToPrintedPage(initialPrintedPage, 'auto');
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [initialPrintedPage, scrollToPrintedPage]);

  // Handle URL param changes (e.g. browser back/forward)
  useEffect(() => {
    if (pageParam) {
      const p = parseInt(pageParam, 10);
      if (!isNaN(p) && p >= 1 && p <= totalPrintedPages && p !== activePrintedPageRef.current) {
        scrollToPrintedPage(p, 'auto');
      }
    }
  }, [pageParam, totalPrintedPages, scrollToPrintedPage]);

  // Track currently visible page during vertical scrolling
  useEffect(() => {
    const headerOffset = isFullscreen ? 55 : 130;
    const focusY = headerOffset + 30;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;

        let activeEntry: IntersectionObserverEntry | null = null;
        let maxVisibleHeight = 0;

        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const rect = entry.boundingClientRect;

          if (rect.top <= focusY && rect.bottom > focusY) {
            activeEntry = entry;
            break;
          }

          const visibleTop = Math.max(rect.top, headerOffset);
          const visibleBottom = Math.min(rect.bottom, window.innerHeight);
          const visibleHeight = Math.max(0, visibleBottom - visibleTop);
          if (visibleHeight > maxVisibleHeight) {
            maxVisibleHeight = visibleHeight;
            activeEntry = entry;
          }
        }

        if (activeEntry) {
          const pageAttr = activeEntry.target.getAttribute('data-pdf-page');
          const pdfP = parseInt(pageAttr || '', 10);
          if (!isNaN(pdfP)) {
            const printedP = getKanzulImanEnglishPrintedPage(pdfP);
            if (printedP !== activePrintedPageRef.current) {
              activePrintedPageRef.current = printedP;
              setCurrentPrintedPage(printedP);
            }
          }
        }
      },
      {
        root: null,
        rootMargin: isFullscreen ? '-55px 0px -40% 0px' : '-130px 0px -40% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1.0],
      }
    );

    const pageElements = document.querySelectorAll('.kanzul-english-page-card');
    pageElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [isFullscreen, totalPdfPages]);

  // Direct page input submit
  const handleDirectPageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = directPageInput.trim();
    const parsed = parseInt(raw, 10);
    if (isNaN(parsed)) {
      setDirectPageInput(currentPrintedPage.toString());
      return;
    }
    const clamped = Math.max(1, Math.min(totalPrintedPages, parsed));
    setDirectPageInput(clamped.toString());
    scrollToPrintedPage(clamped, 'auto');
  };

  const handleDirectPageBlur = () => {
    const raw = directPageInput.trim();
    const parsed = parseInt(raw, 10);
    if (isNaN(parsed)) {
      setDirectPageInput(currentPrintedPage.toString());
    } else {
      const clamped = Math.max(1, Math.min(totalPrintedPages, parsed));
      setDirectPageInput(clamped.toString());
    }
  };

  const handleSelectZoomOption = (opt: ZoomOption) => {
    const currentP = activePrintedPageRef.current;
    if (opt.isSpecial === 'fit-width') {
      setIsFitWidth(true);
      setZoomLevel(1.0);
      sessionKanzulEnglishFitWidth = true;
      sessionKanzulEnglishZoomLevel = 1.0;
    } else if (opt.isSpecial === 'reset-default') {
      setIsFitWidth(false);
      setZoomLevel(1.0);
      sessionKanzulEnglishFitWidth = false;
      sessionKanzulEnglishZoomLevel = 1.0;
    } else if (opt.scale !== undefined) {
      setIsFitWidth(false);
      setZoomLevel(opt.scale);
      sessionKanzulEnglishFitWidth = false;
      sessionKanzulEnglishZoomLevel = opt.scale;
    }
    setIsZoomMenuOpen(false);
    maintainCurrentPagePosition(currentP);
  };

  const handleZoomIn = () => {
    const currentP = activePrintedPageRef.current;
    setIsFitWidth(false);
    setZoomLevel((prev) => {
      const next = ZOOM_PERCENTAGES.find((p) => p > prev + 0.02);
      const val = next ? next : Math.min(2.5, +(prev + 0.15).toFixed(2));
      sessionKanzulEnglishZoomLevel = val;
      sessionKanzulEnglishFitWidth = false;
      return val;
    });
    maintainCurrentPagePosition(currentP);
  };

  const handleZoomOut = () => {
    const currentP = activePrintedPageRef.current;
    setIsFitWidth(false);
    setZoomLevel((prev) => {
      const prevArr = [...ZOOM_PERCENTAGES].reverse();
      const prevMatch = prevArr.find((p) => p < prev - 0.02);
      const val = prevMatch ? prevMatch : Math.max(0.5, +(prev - 0.15).toFixed(2));
      sessionKanzulEnglishZoomLevel = val;
      sessionKanzulEnglishFitWidth = false;
      return val;
    });
    maintainCurrentPagePosition(currentP);
  };

  const pageContainerMaxWidth = isFitWidth
    ? '100%'
    : `${Math.min(1400, Math.max(340, Math.round(820 * zoomLevel)))}px`;

  return (
    <div
      className={`kanzul-english-reader-root ${isFullscreen ? 'fullscreen-mode' : ''}`}
      style={{
        width: '100%',
        maxWidth: isFullscreen
          ? '100%'
          : !isFitWidth && zoomLevel > 1.0
          ? `${Math.max(1400, Math.round(820 * zoomLevel) + 60)}px`
          : '1400px',
        margin: '0 auto',
        padding: isFullscreen
          ? 'var(--space-1) var(--space-2)'
          : 'var(--space-1) var(--space-2) var(--space-12)',
        boxSizing: 'border-box',
        overflow: 'visible',
      }}
    >
      <style>{`
        .kanzul-english-reader-root {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          box-sizing: border-box;
          padding: 0 0 var(--space-12) 0;
          position: relative;
        }

        .kanzul-english-reader-root.fullscreen-mode {
          padding: var(--space-2);
          max-width: 100%;
        }

        .kanzul-english-top-toolbar {
          position: sticky;
          top: var(--header-height, 68px);
          z-index: 45;
          width: 100%;
          box-sizing: border-box;
          padding: 8px 14px;
          margin-bottom: var(--space-4);
          background-color: rgba(15, 23, 42, 0.98);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(56, 189, 248, 0.25);
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px 14px;
          box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.45);
        }

        @media (max-width: 768px) {
          .kanzul-english-top-toolbar {
            top: 56px;
            padding: 6px 10px;
            gap: 6px 10px;
          }
        }

        .fullscreen-mode .kanzul-english-top-toolbar {
          top: 8px;
        }

        .kanzul-english-modes-group {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .kanzul-mode-tab-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 14px;
          border-radius: var(--radius-md);
          border: 1px solid transparent;
          cursor: pointer;
          font-size: 0.84rem;
          font-weight: 700;
          background: rgba(30, 41, 59, 0.85);
          color: var(--text-secondary);
          transition: all var(--transition-fast);
          white-space: nowrap;
        }

        .kanzul-mode-tab-btn:hover {
          background: rgba(51, 65, 85, 0.95);
          color: #f8fafc;
        }

        .kanzul-mode-tab-btn.active-read {
          background-color: var(--brand-gold);
          color: #1a1204;
          border-color: var(--brand-gold);
          box-shadow: 0 2px 10px rgba(245, 158, 11, 0.25);
        }

        .kanzul-mode-tab-btn.active-english {
          background-color: #38bdf8;
          color: #0f172a;
          border-color: #38bdf8;
          box-shadow: 0 2px 10px rgba(56, 189, 248, 0.25);
        }

        .kanzul-mode-tab-btn.active-listen {
          background-color: var(--brand-primary);
          color: #041f14;
          border-color: var(--brand-primary);
          box-shadow: 0 2px 10px rgba(16, 185, 129, 0.25);
        }

        @media (max-width: 640px) {
          .kanzul-mode-tab-btn {
            padding: 5px 8px;
            font-size: 0.76rem;
            gap: 4px;
          }
        }

        .kanzul-english-toolbar-group {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .kanzul-english-icon-btn {
          width: 32px;
          height: 32px;
          border-radius: var(--radius-md);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(30, 41, 59, 0.85);
          color: #f1f5f9;
          border: 1px solid rgba(148, 163, 184, 0.25);
          cursor: pointer;
          transition: all 0.15s ease;
          padding: 0;
        }

        .kanzul-english-icon-btn:hover:not(:disabled) {
          background: rgba(51, 65, 85, 0.95);
          border-color: #38bdf8;
          color: #38bdf8;
        }

        .kanzul-english-icon-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .kanzul-english-page-search-form {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(30, 41, 59, 0.85);
          border: 1px solid rgba(148, 163, 184, 0.25);
          padding: 3px 8px;
          border-radius: var(--radius-md);
        }

        .kanzul-english-page-search-label {
          font-size: 0.76rem;
          color: #94a3b8;
          font-weight: 600;
          white-space: nowrap;
        }

        .kanzul-english-page-input {
          width: 56px;
          padding: 3px 4px;
          font-size: 0.84rem;
          font-weight: 700;
          font-family: var(--font-mono);
          text-align: center;
          color: #f8fafc;
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid rgba(56, 189, 248, 0.4);
          border-radius: 4px;
          outline: none;
        }

        .kanzul-english-page-input:focus {
          border-color: #38bdf8;
          box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.25);
        }

        .kanzul-english-page-total {
          font-size: 0.76rem;
          color: #94a3b8;
          font-family: var(--font-mono);
          white-space: nowrap;
        }

        .kanzul-english-search-go-btn {
          width: 26px;
          height: 26px;
          border-radius: 4px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #0284c7;
          color: #ffffff;
          border: none;
          cursor: pointer;
          transition: all 0.15s ease;
          padding: 0;
        }

        .kanzul-english-search-go-btn:hover {
          background: #38bdf8;
          color: #0f172a;
        }
      `}</style>

      {/* ========================================================================= */}
      {/* UNIFIED COMPREHENSIVE STICKY TOOLBAR (READING + AUDIO + CONTROLS)         */}
      {/* ========================================================================= */}
      <header
        className="kanzul-english-top-toolbar"
        role="region"
        aria-label="Kanzul Iman Reading & Audio Controls"
      >
        {/* Left Section: 1. Reading, 2. English Reading, 3. Audio */}
        <div className="kanzul-english-modes-group">
          <button
            type="button"
            onClick={() => handleModeSwitch('read')}
            className={`kanzul-mode-tab-btn ${effectiveMode === 'read' ? 'active-read' : ''}`}
            title="Kanzul Iman Reading (Urdu Mushaf)"
          >
            <BookOpen size={16} />
            <span>Kanzul Iman Reading</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('english')}
            className={`kanzul-mode-tab-btn ${effectiveMode === 'english' ? 'active-english' : ''}`}
            title="Kanzul Iman English Reading"
          >
            <BookOpen size={16} />
            <span>Kanzul Iman English Reading</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('listen')}
            className={`kanzul-mode-tab-btn ${effectiveMode === 'listen' ? 'active-listen' : ''}`}
            title="Kanzul Iman Audio"
          >
            <Headphones size={16} />
            <span>Kanzul Iman Audio</span>
          </button>
        </div>

        {/* Right Section: Zoom Controls & Direct Page Jump Form */}
        <div className="kanzul-english-toolbar-group">
          {/* Zoom In & Out Buttons */}
          <button
            type="button"
            className="kanzul-english-icon-btn"
            onClick={handleZoomOut}
            title="Zoom Out"
            aria-label="Zoom Out"
            disabled={zoomLevel <= 0.5}
          >
            <ZoomOut size={15} />
          </button>

          <button
            type="button"
            className="kanzul-english-icon-btn"
            onClick={handleZoomIn}
            title="Zoom In"
            aria-label="Zoom In"
            disabled={zoomLevel >= 2.5}
          >
            <ZoomIn size={15} />
          </button>

          {/* Zoom Dropdown Trigger */}
          <div style={{ position: 'relative' }} ref={zoomMenuRef}>
            <button
              type="button"
              className="btn btn-xs"
              onClick={() => setIsZoomMenuOpen(!isZoomMenuOpen)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 8px',
                fontSize: '0.76rem',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
                backgroundColor: 'rgba(30, 41, 59, 0.85)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: '#f1f5f9',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
              }}
              title="Select Zoom Percentage"
            >
              <span>{isFitWidth ? 'Fit' : `${Math.round(zoomLevel * 100)}%`}</span>
            </button>

            {isZoomMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: 6,
                  zIndex: 50,
                  width: 200,
                  backgroundColor: '#0f172a',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 12px 28px rgba(0, 0, 0, 0.6)',
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: '#94a3b8',
                    fontWeight: 700,
                    padding: '2px 6px',
                  }}
                >
                  ZOOM LEVEL
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                  {ZOOM_OPTIONS.filter((o) => !o.isSpecial).map((opt) => {
                    const isSelected =
                      !isFitWidth && Math.abs((opt.scale || 1.0) - zoomLevel) < 0.03;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className="btn btn-xs btn-ghost"
                        onClick={() => handleSelectZoomOption(opt)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '4px 8px',
                          fontSize: '0.78rem',
                          fontFamily: 'var(--font-mono)',
                          color: isSelected ? '#38bdf8' : '#e2e8f0',
                          backgroundColor: isSelected
                            ? 'rgba(56, 189, 248, 0.15)'
                            : 'transparent',
                          border: isSelected
                            ? '1px solid rgba(56, 189, 248, 0.4)'
                            : '1px solid transparent',
                          borderRadius: 4,
                        }}
                      >
                        <span>{opt.label}</span>
                        {isSelected && <Check size={12} />}
                      </button>
                    );
                  })}
                </div>

                <div
                  style={{
                    height: 1,
                    backgroundColor: 'rgba(148, 163, 184, 0.2)',
                    margin: '4px 0',
                  }}
                />

                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() =>
                    handleSelectZoomOption(ZOOM_OPTIONS.find((o) => o.id === 'fit-width')!)
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '5px 8px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: isFitWidth ? '#38bdf8' : '#e2e8f0',
                    backgroundColor: isFitWidth ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                    border: isFitWidth
                      ? '1px solid rgba(56, 189, 248, 0.4)'
                      : '1px solid transparent',
                    borderRadius: 4,
                  }}
                >
                  <span>Fit to Width</span>
                  {isFitWidth && <Check size={12} />}
                </button>
                <button
                  type="button"
                  className="btn btn-xs btn-ghost"
                  onClick={() =>
                    handleSelectZoomOption(ZOOM_OPTIONS.find((o) => o.id === 'reset-default')!)
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '5px 8px',
                    fontSize: '0.78rem',
                    color: '#94a3b8',
                  }}
                >
                  <RotateCcw size={12} />
                  <span>Reset to Default</span>
                </button>
              </div>
            )}
          </div>

          {/* Page Search / Jump Form */}
          <form onSubmit={handleDirectPageSubmit} className="kanzul-english-page-search-form">
            <span className="kanzul-english-page-search-label">Page No.</span>
            <input
              type="number"
              min={1}
              max={totalPrintedPages}
              value={directPageInput}
              onChange={(e) => setDirectPageInput(e.target.value)}
              onBlur={handleDirectPageBlur}
              className="kanzul-english-page-input"
              aria-label={`Enter page number (1 to ${totalPrintedPages})`}
            />
            <span className="kanzul-english-page-total">/ {totalPrintedPages}</span>
            <button
              type="submit"
              className="kanzul-english-search-go-btn"
              title="Go to Page"
              aria-label="Go to Page"
            >
              <Search size={13} />
            </button>
          </form>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            className="kanzul-english-icon-btn"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen / Theater Reading'}
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* VERTICAL CONTINUOUS SCROLL STREAM (ALL 842 AUTHENTIC PAGES)               */}
      {/* ========================================================================= */}
      <main
        className="kanzul-english-vertical-stream"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-5)',
          width: '100%',
          scrollSnapType: 'y proximity',
          paddingBottom: 'var(--space-16)',
        }}
      >
        {ALL_PDF_PAGES.map((pdfPageNum) => {
          const pagePrintedNumber = getKanzulImanEnglishPrintedPage(pdfPageNum);
          return (
            <KanzulImanEnglishPageCard
              key={pdfPageNum}
              pdfPageNumber={pdfPageNum}
              totalPdfPages={totalPdfPages}
              totalPrintedPages={totalPrintedPages}
              maxWidth={pageContainerMaxWidth}
              isCurrent={pagePrintedNumber === currentPrintedPage}
              initialPrintedPage={initialPrintedPage}
              zoomLevel={zoomLevel}
              isFitWidth={isFitWidth}
              isFullscreen={isFullscreen}
            />
          );
        })}
      </main>
    </div>
  );
};

// ============================================================================
// SINGLE KANZUL IMAN ENGLISH PAGE CARD COMPONENT (HIGH-DPI AUTHENTIC RENDERING)
// ============================================================================
interface KanzulImanEnglishPageCardProps {
  pdfPageNumber: number;
  totalPdfPages: number;
  totalPrintedPages: number;
  maxWidth: string;
  isCurrent: boolean;
  initialPrintedPage: number;
  zoomLevel: number;
  isFitWidth: boolean;
  isFullscreen?: boolean;
}

const KanzulImanEnglishPageCard: React.FC<KanzulImanEnglishPageCardProps> = memo(
  ({
    pdfPageNumber,
    totalPdfPages,
    totalPrintedPages,
    maxWidth: _maxWidth,
    isCurrent,
    initialPrintedPage,
    zoomLevel,
    isFitWidth,
    isFullscreen = false,
  }) => {
    const initialPdf = getKanzulImanEnglishPdfPage(initialPrintedPage);
    const isNearbyInitial = Math.abs(pdfPageNumber - initialPdf) <= 2;
    const [imgLoaded, setImgLoaded] = useState<boolean>(false);
    const [useFallbackCanvas, setUseFallbackCanvas] = useState<boolean>(true);
    const [canvasRendered, setCanvasRendered] = useState<boolean>(false);
    const [renderError, setRenderError] = useState<boolean>(false);
    const imgRef = useRef<HTMLImageElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const imageUrl = KanzulImanEnglishPdfService.getPageImageUrl(pdfPageNumber);
    const fallbackUrl = KanzulImanEnglishPdfService.getPageFallbackUrl(pdfPageNumber);

    useEffect(() => {
      setImgLoaded(false);
      setUseFallbackCanvas(true);
      setCanvasRendered(false);
      setRenderError(false);

      if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
        setImgLoaded(true);
      }
    }, [pdfPageNumber, imageUrl]);

    // Fallback live canvas rendering via PDF.js if static webp image fails
    useEffect(() => {
      if (!useFallbackCanvas || canvasRendered || !canvasRef.current) return;

      let isCancelled = false;
      const render = async () => {
        try {
          if (canvasRef.current) {
            await KanzulImanEnglishPdfService.renderPageToCanvas(
              pdfPageNumber,
              canvasRef.current,
              Math.max(1.5, zoomLevel * 1.5)
            );
            if (!isCancelled) {
              setCanvasRendered(true);
              setRenderError(false);
            }
          }
        } catch (err) {
          console.error(`Fallback canvas render failed for Kanzul Iman English page ${pdfPageNumber}:`, err);
          if (!isCancelled) {
            setRenderError(true);
          }
        }
      };

      render();
      return () => {
        isCancelled = true;
      };
    }, [useFallbackCanvas, canvasRendered, pdfPageNumber, zoomLevel]);

    // Compute banner display texts
    let bannerTitle = `Page ${pdfPageNumber - 6}`;
    let bannerSubtitle = `Page ${pdfPageNumber - 6} of ${totalPrintedPages}`;
    if (pdfPageNumber <= 6) {
      bannerTitle = `Front Matter (${pdfPageNumber})`;
      bannerSubtitle = `Intro Scan ${pdfPageNumber} / ${totalPdfPages}`;
    } else if (pdfPageNumber > 838) {
      bannerTitle = `Index / Back Matter (${pdfPageNumber})`;
      bannerSubtitle = `Scan ${pdfPageNumber} / ${totalPdfPages}`;
    }

    return (
      <article
        ref={containerRef}
        id={`kanzul-english-page-${pdfPageNumber}`}
        data-pdf-page={pdfPageNumber}
        className="kanzul-english-page-card card"
        style={{
          width: isFitWidth ? '100%' : `${Math.round(820 * zoomLevel)}px`,
          maxWidth: isFitWidth
            ? '820px'
            : zoomLevel <= 1.0
            ? `${Math.round(820 * zoomLevel)}px`
            : 'none',
          minWidth: isFitWidth ? 'auto' : zoomLevel > 1.0 ? `${Math.round(820 * zoomLevel)}px` : 'auto',
          flexShrink: 0,
          margin: '0 auto',
          padding: 0,
          backgroundColor: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          boxShadow: isCurrent
            ? '0 10px 30px rgba(56, 189, 248, 0.25), 0 0 1px rgba(0,0,0,0.5)'
            : '0 4px 18px rgba(0, 0, 0, 0.25)',
          border: isCurrent ? '2px solid #38bdf8' : '1px solid var(--border-default)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          scrollMarginTop: isFullscreen ? '60px' : '135px',
          boxSizing: 'border-box',
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        }}
      >
        {/* Page Top Banner */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 14px',
            backgroundColor: isCurrent
              ? 'rgba(56, 189, 248, 0.12)'
              : 'var(--bg-surface-elevated)',
            borderBottom: '1px solid var(--border-subtle)',
            fontSize: '0.78rem',
            color: isCurrent ? '#38bdf8' : 'var(--text-secondary)',
            fontWeight: 600,
            boxSizing: 'border-box',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: isCurrent ? '#38bdf8' : 'var(--text-secondary)',
            }}
          >
            {bannerTitle}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.76rem',
              color: 'var(--text-muted)',
            }}
          >
            {bannerSubtitle}
          </span>
        </div>

        {/* Complete Book Page Container */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#ffffff',
            position: 'relative',
            minHeight: '320px',
            aspectRatio: '700 / 920',
            boxSizing: 'border-box',
          }}
        >
          {!useFallbackCanvas ? (
            <img
              ref={imgRef}
              src={imageUrl}
              alt={`The Holy Qur'an — Kanzul Iman (English Translation) - ${bannerTitle}`}
              loading={isNearbyInitial || isCurrent ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={isCurrent ? 'high' : 'auto'}
              onLoad={() => {
                setImgLoaded(true);
                setRenderError(false);
              }}
              onError={(e) => {
                const img = e.currentTarget;
                if (img.src !== fallbackUrl && !img.src.endsWith(fallbackUrl)) {
                  img.src = fallbackUrl;
                } else {
                  setUseFallbackCanvas(true);
                }
              }}
              style={{
                width: '100%',
                height: '100%',
                display: 'block',
                maxWidth: '100%',
                objectFit: 'contain',
                opacity: imgLoaded ? 1 : 0.9,
                transition: 'opacity 0.2s ease',
              }}
            />
          ) : (
            <canvas
              ref={canvasRef}
              style={{
                display: 'block',
                width: '100%',
                maxWidth: '100%',
                height: 'auto',
                margin: '0 auto',
              }}
            />
          )}

          {/* Loading Skeleton */}
          {!imgLoaded && !canvasRendered && !renderError && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                gap: 8,
                zIndex: 2,
              }}
            >
              <div
                className="spinner"
                style={{
                  width: 32,
                  height: 32,
                  border: '3px solid rgba(56, 189, 248, 0.2)',
                  borderTopColor: '#38bdf8',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Loading {bannerTitle}...
              </span>
            </div>
          )}

          {/* Error Message */}
          {renderError && (
            <div
              style={{
                padding: '30px 20px',
                textAlign: 'center',
                color: '#ef4444',
                fontSize: '0.85rem',
              }}
            >
              Unable to load {bannerTitle}
            </div>
          )}
        </div>
      </article>
    );
  }
);
KanzulImanEnglishPageCard.displayName = 'KanzulImanEnglishPageCard';
