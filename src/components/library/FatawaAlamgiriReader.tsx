import React, { useState, useEffect, useRef, useCallback, memo, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ArrowLeft,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Search,
  List,
  X,
  BookOpen,
  Check,
} from 'lucide-react';
import {
  FATAWA_ALAMGIRI_BOOK_ID,
  FatawaAlamgiriKitabItem,
  getFatawaAlamgiriVolume,
} from '../../data/fatawaAlamgiriData';
import { FatawaAlamgiriPdfService } from '../../services/fatawaAlamgiriPdfService';
import { ReadingProgressService } from '../../services/readingProgressService';
import { useBookReadingProgress } from '../../hooks/useBookReadingProgress';
import { DownloadBookButton } from './DownloadBookButton';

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

let sessionAlamgiriZoomLevel: number | null = null;
let sessionAlamgiriFitWidth: boolean | null = null;

export const FatawaAlamgiriReader: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active volume parameter (1 to 10)
  const volParam = searchParams.get('vol');
  const volNum = volParam ? Math.max(1, Math.min(10, parseInt(volParam, 10) || 1)) : 1;
  const volMeta = getFatawaAlamgiriVolume(volNum);
  const totalPages = volMeta.totalPages;

  const pageParam = searchParams.get('page');
  const initialPage = pageParam
    ? Math.max(1, Math.min(totalPages, parseInt(pageParam, 10) || 1))
    : ReadingProgressService.getInitialPage(FATAWA_ALAMGIRI_BOOK_ID, volNum, null, 1);

  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [directPageInput, setDirectPageInput] = useState<string>(initialPage.toString());
  const [zoomLevel, setZoomLevel] = useState<number>(() => sessionAlamgiriZoomLevel ?? 1.0);
  const [isFitWidth, setIsFitWidth] = useState<boolean>(() => sessionAlamgiriFitWidth ?? true);
  const [isZoomMenuOpen, setIsZoomMenuOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isIndexOpen, setIsIndexOpen] = useState<boolean>(false);
  const [indexSearch, setIndexSearch] = useState<string>('');

  // Auto-save reading progress for Fatawa-e-Alamgiri for this specific volume
  useBookReadingProgress({
    bookId: FATAWA_ALAMGIRI_BOOK_ID,
    volumeKey: volNum,
    currentPage: currentPage,
    totalPages: totalPages,
  });

  const activePageRef = useRef<number>(initialPage);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const zoomMenuRef = useRef<HTMLDivElement | null>(null);

  // Sync direct input box with current page
  useEffect(() => {
    setDirectPageInput(currentPage.toString());
  }, [currentPage]);

  // Maintain currently visible page position after zoom adjustment
  const maintainCurrentPagePosition = useCallback((targetPage: number) => {
    requestAnimationFrame(() => {
      const el = document.getElementById(`alamgiri-page-${targetPage}`);
      if (el) {
        const headerOffset = isFullscreen ? 55 : 125;
        const y = el.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        window.scrollTo({ top: Math.max(0, y), behavior: 'instant' as ScrollBehavior });
      }
    });
  }, [isFullscreen]);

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

  // Scroll to a specific page
  const scrollToPage = useCallback(
    (pageNum: number, behavior: ScrollBehavior = 'auto') => {
      const clamped = Math.max(1, Math.min(totalPages, pageNum));
      setCurrentPage(clamped);
      activePageRef.current = clamped;
      isProgrammaticScrollRef.current = true;

      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (volNum > 1) {
          next.set('vol', volNum.toString());
        } else {
          next.delete('vol');
        }
        next.set('page', clamped.toString());
        return next;
      });

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      const performScroll = () => {
        const el = document.getElementById(`alamgiri-page-${clamped}`);
        if (el) {
          const headerOffset = isFullscreen ? 55 : 125;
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
    [totalPages, isFullscreen, setSearchParams, volNum]
  );

  // When volume changes, reset or scroll to volume initial page
  useEffect(() => {
    const p = pageParam
      ? Math.max(1, Math.min(totalPages, parseInt(pageParam, 10) || 1))
      : ReadingProgressService.getInitialPage(FATAWA_ALAMGIRI_BOOK_ID, volNum, null, 1);
    setCurrentPage(p);
    activePageRef.current = p;
    setDirectPageInput(p.toString());
    scrollToPage(p, 'auto');
  }, [volNum]);

  // Initial scroll if URL specified a page > 1
  useEffect(() => {
    if (initialPage > 1) {
      const timer = setTimeout(() => {
        scrollToPage(initialPage, 'auto');
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [initialPage, scrollToPage]);

  // Handle URL param changes (e.g. browser back/forward)
  useEffect(() => {
    if (pageParam) {
      const p = parseInt(pageParam, 10);
      if (!isNaN(p) && p >= 1 && p <= totalPages && p !== activePageRef.current) {
        scrollToPage(p, 'auto');
      }
    }
  }, [pageParam, totalPages, scrollToPage]);

  // Track currently visible page during vertical scrolling
  useEffect(() => {
    const headerOffset = isFullscreen ? 55 : 125;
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
          const pageAttr = activeEntry.target.getAttribute('data-page');
          const p = parseInt(pageAttr || '', 10);
          if (!isNaN(p) && p !== activePageRef.current) {
            activePageRef.current = p;
            setCurrentPage(p);
          }
        }
      },
      {
        root: null,
        rootMargin: isFullscreen ? '-55px 0px -40% 0px' : '-125px 0px -40% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1.0],
      }
    );

    const pageElements = document.querySelectorAll('.alamgiri-page-card');
    pageElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [isFullscreen, totalPages, volNum]);

  // Direct page input submit
  const handleDirectPageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = directPageInput.trim();
    const parsed = parseInt(raw, 10);
    if (isNaN(parsed)) {
      setDirectPageInput(currentPage.toString());
      return;
    }
    const clamped = Math.max(1, Math.min(totalPages, parsed));
    setDirectPageInput(clamped.toString());
    scrollToPage(clamped, 'auto');
  };

  const handleDirectPageBlur = () => {
    const raw = directPageInput.trim();
    const parsed = parseInt(raw, 10);
    if (isNaN(parsed)) {
      setDirectPageInput(currentPage.toString());
    } else {
      const clamped = Math.max(1, Math.min(totalPages, parsed));
      setDirectPageInput(clamped.toString());
    }
  };

  const handleSelectZoomOption = (opt: ZoomOption) => {
    const currentP = activePageRef.current;
    if (opt.isSpecial === 'fit-width') {
      setIsFitWidth(true);
      setZoomLevel(1.0);
      sessionAlamgiriFitWidth = true;
      sessionAlamgiriZoomLevel = 1.0;
    } else if (opt.isSpecial === 'reset-default') {
      setIsFitWidth(false);
      setZoomLevel(1.0);
      sessionAlamgiriFitWidth = false;
      sessionAlamgiriZoomLevel = 1.0;
    } else if (opt.scale !== undefined) {
      setIsFitWidth(false);
      setZoomLevel(opt.scale);
      sessionAlamgiriFitWidth = false;
      sessionAlamgiriZoomLevel = opt.scale;
    }
    setIsZoomMenuOpen(false);
    maintainCurrentPagePosition(currentP);
  };

  const handleZoomIn = () => {
    const currentP = activePageRef.current;
    if (isFitWidth) {
      setIsFitWidth(false);
      setZoomLevel(1.25);
      sessionAlamgiriFitWidth = false;
      sessionAlamgiriZoomLevel = 1.25;
    } else {
      const next = ZOOM_PERCENTAGES.find((z) => z > zoomLevel + 0.05) || 2.5;
      setZoomLevel(next);
      sessionAlamgiriZoomLevel = next;
    }
    maintainCurrentPagePosition(currentP);
  };

  const handleZoomOut = () => {
    const currentP = activePageRef.current;
    if (isFitWidth) {
      setIsFitWidth(false);
      setZoomLevel(0.9);
      sessionAlamgiriFitWidth = false;
      sessionAlamgiriZoomLevel = 0.9;
    } else {
      const reversed = [...ZOOM_PERCENTAGES].reverse();
      const prev = reversed.find((z) => z < zoomLevel - 0.05) || 0.5;
      setZoomLevel(prev);
      sessionAlamgiriZoomLevel = prev;
    }
    maintainCurrentPagePosition(currentP);
  };

  // Filter Fehrist items by search keyword
  const filteredKitabs = useMemo(() => {
    if (!indexSearch.trim()) return volMeta.kitabs;
    const q = indexSearch.toLowerCase().trim();
    return volMeta.kitabs.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.titleArabic.includes(q) ||
        item.titleUrdu.includes(q) ||
        (item.categoryUrdu && item.categoryUrdu.includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q))
    );
  }, [volMeta.kitabs, indexSearch]);

  // Pre-generate array of page numbers 1 to totalPages
  const pagesArray = useMemo(() => {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }, [totalPages]);

  const zoomDisplayLabel = isFitWidth ? 'Fit' : `${Math.round(zoomLevel * 100)}%`;
  const pageContainerMaxWidth = isFitWidth ? '840px' : `${Math.round(840 * zoomLevel)}px`;

  return (
    <div
      className={`alamgiri-reader-page-root ${isFullscreen ? 'fullscreen-mode' : ''}`}
      style={{
        width: '100%',
        maxWidth: isFullscreen ? '100%' : pageContainerMaxWidth,
        margin: '0 auto',
        padding: isFullscreen
          ? 'var(--space-1) var(--space-2)'
          : 'var(--space-1) var(--space-2) var(--space-12)',
        boxSizing: 'border-box',
        overflow: 'visible',
      }}
    >
      {/* ========================================================================= */}
      {/* TOP UNIFIED STICKY CONTROL BAR (CLEAN, COMPACT, RESPONSIVE)                */}
      {/* ========================================================================= */}
      <header
        className="card alamgiri-top-toolbar"
        style={{
          position: 'sticky',
          top: isFullscreen ? '0px' : 'var(--header-height, 68px)',
          zIndex: 45,
          padding: '8px 14px',
          marginBottom: 'var(--space-4)',
          backgroundColor: 'rgba(15, 23, 42, 0.98)',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px 12px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.55)',
          boxSizing: 'border-box',
          borderRadius: 'var(--radius-lg)',
          overflow: 'visible',
        }}
      >
        {/* Left Section: Back Button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/library/fatawa-e-alamgiri')}
            title="Back to Fatawa-e-Alamgiri Jilds"
            aria-label="Back"
            style={{
              padding: '6px 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: '#38bdf8',
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              borderRadius: 'var(--radius-md, 8px)',
              height: '34px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
        </div>

        {/* Right Section: Compact Fehrist, [ Page No. / Search ], [ Zoom ] & Fullscreen Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            flexShrink: 0,
          }}
        >
          {/* Fehrist Modal Button */}
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setIsIndexOpen(true)}
            title="فہرستِ ابواب و مضامین"
            aria-label="Table of Contents"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              color: '#38bdf8',
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              padding: '5px 10px',
              height: '32px',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
              fontSize: '0.8rem',
            }}
          >
            <List size={15} />
            <span className="hidden md:inline font-urdu">فہرست کتب</span>
            <span className="md:hidden">فہرست</span>
          </button>

          {/* Clean Unified [ Page No. / Search ] Box */}
          <form
            onSubmit={handleDirectPageSubmit}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)',
              padding: '0 6px',
              height: '32px',
              gap: 4,
              boxSizing: 'border-box',
            }}
          >
            <span
              style={{
                fontSize: '0.74rem',
                color: 'var(--text-muted)',
                fontWeight: 600,
                paddingRight: '2px',
              }}
              className="hidden sm:inline"
            >
              Page
            </span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={directPageInput}
              onChange={(e) => setDirectPageInput(e.target.value)}
              onBlur={handleDirectPageBlur}
              style={{
                width: '42px',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                fontWeight: 700,
                textAlign: 'center',
                padding: '2px 0',
              }}
              aria-label={`Enter page number (1 to ${totalPages})`}
            />
            <span
              style={{
                fontSize: '0.74rem',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
                paddingRight: '2px',
              }}
            >
              / {totalPages}
            </span>
            <button
              type="submit"
              className="btn btn-ghost btn-xs"
              style={{
                padding: '2px 4px',
                color: '#38bdf8',
                display: 'flex',
                alignItems: 'center',
              }}
              title="Jump to Page"
              aria-label="Jump to Page"
            >
              <Search size={13} />
            </button>
          </form>

          {/* Clean Compact [ Zoom ] Box */}
          <div style={{ position: 'relative' }} ref={zoomMenuRef}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                height: '32px',
                overflow: 'hidden',
                boxSizing: 'border-box',
              }}
            >
              <button
                type="button"
                className="btn btn-xs btn-ghost"
                onClick={handleZoomOut}
                title="Zoom Out (-)"
                aria-label="Zoom Out"
                style={{
                  padding: '4px 7px',
                  height: '100%',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: 0,
                }}
              >
                <ZoomOut size={13} />
              </button>

              <button
                type="button"
                className="btn btn-xs btn-ghost"
                onClick={() => setIsZoomMenuOpen(!isZoomMenuOpen)}
                title="Zoom Options"
                aria-label="Zoom Options"
                style={{
                  padding: '4px 8px',
                  height: '100%',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-primary)',
                  borderLeft: '1px solid var(--border-subtle)',
                  borderRight: '1px solid var(--border-subtle)',
                  minWidth: '50px',
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 0,
                }}
              >
                {zoomDisplayLabel}
              </button>

              <button
                type="button"
                className="btn btn-xs btn-ghost"
                onClick={handleZoomIn}
                title="Zoom In (+)"
                aria-label="Zoom In"
                style={{
                  padding: '4px 7px',
                  height: '100%',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: 0,
                }}
              >
                <ZoomIn size={13} />
              </button>
            </div>

            {/* Dropdown Menu */}
            {isZoomMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  right: 0,
                  zIndex: 50,
                  width: '175px',
                  backgroundColor: 'rgba(15, 23, 42, 0.98)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
                  padding: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                }}
              >
                {ZOOM_OPTIONS.filter((o) => !o.isSpecial).map((opt) => {
                  const isSelected = !isFitWidth && Math.abs((opt.scale || 1.0) - zoomLevel) < 0.01;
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
                        padding: '5px 10px',
                        fontSize: '0.8rem',
                        fontWeight: isSelected ? 700 : 500,
                        color: isSelected ? '#38bdf8' : '#e2e8f0',
                        backgroundColor: isSelected ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                        borderRadius: 4,
                        textAlign: 'left',
                      }}
                    >
                      <span>{opt.label}</span>
                      {isSelected && <Check size={13} />}
                    </button>
                  );
                })}

                <div style={{ height: '1px', backgroundColor: 'var(--border-subtle)', margin: '4px 0' }} />

                <button
                  type="button"
                  className="btn btn-xs btn-ghost"
                  onClick={() => handleSelectZoomOption(ZOOM_OPTIONS.find((o) => o.id === 'fit-width')!)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '5px 10px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: isFitWidth ? '#38bdf8' : '#e2e8f0',
                    backgroundColor: isFitWidth ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                    border: isFitWidth ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid transparent',
                    borderRadius: 4,
                  }}
                >
                  <span>Fit to Width</span>
                  {isFitWidth && <Check size={12} />}
                </button>
                <button
                  type="button"
                  className="btn btn-xs btn-ghost"
                  onClick={() => handleSelectZoomOption(ZOOM_OPTIONS.find((o) => o.id === 'reset-default')!)}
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

          {/* Fullscreen Toggle */}
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Reading'}
            aria-label="Toggle Fullscreen"
            style={{
              padding: '6px 8px',
              height: '32px',
              width: '32px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>

          {/* Download Jild PDF */}
          <DownloadBookButton
            pdfPath={FatawaAlamgiriPdfService.getPdfUrl(volNum)}
            bookTitle="Fatawa-e-Alamgiri"
            volumeLabel={`Jild ${volNum}`}
            variant="icon"
          />
        </div>
      </header>

      {/* ========================================================================= */}
      {/* FEHRIST & KITABS MODAL OVERLAY                                            */}
      {/* ========================================================================= */}
      {isIndexOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 100,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setIsIndexOpen(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '680px',
              maxHeight: '85vh',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '14px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: 'rgba(56, 189, 248, 0.08)',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BookOpen size={20} style={{ color: '#38bdf8' }} />
                <div>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: '1.1rem',
                      color: '#38bdf8',
                      fontWeight: 700,
                      fontFamily: 'var(--font-urdu), var(--font-arabic), serif',
                    }}
                  >
                    فتاویٰ عالمگیری — {volMeta.displayTitle} ({volMeta.kitabs.length} کتب)
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {volMeta.summaryUrdu}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => setIsIndexOpen(false)}
                title="Close Fehrist"
                aria-label="Close Fehrist"
                style={{ color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Search Filter */}
            <div
              style={{
                padding: '12px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-surface-elevated)',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  backgroundColor: 'var(--bg-base)',
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-default)',
                }}
              >
                <Search size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="کتاب یا فقہی موضوع تلاش کریں..."
                  value={indexSearch}
                  onChange={(e) => setIndexSearch(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--text-primary)',
                    fontSize: '0.92rem',
                    lineHeight: 1.5,
                  }}
                  autoFocus
                />
              </div>
            </div>

            {/* Fehrist List */}
            <div
              style={{
                padding: '12px',
                overflowY: 'auto',
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {filteredKitabs.length === 0 ? (
                <div
                  style={{
                    padding: '40px 20px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-urdu), var(--font-arabic), serif',
                    fontSize: '1.05rem',
                  }}
                >
                  کوئی کتاب یا باب نہیں ملا — براہِ کرم دوسرا لفظ تلاش کریں۔
                </div>
              ) : (
                filteredKitabs.map((item: FatawaAlamgiriKitabItem) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      scrollToPage(item.startPage, 'smooth');
                      setIsIndexOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s ease',
                      gap: '12px',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#38bdf8';
                      e.currentTarget.style.backgroundColor = 'rgba(56, 189, 248, 0.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border-subtle)';
                      e.currentTarget.style.backgroundColor = 'var(--bg-surface-elevated)';
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flexGrow: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} dir="rtl">
                        <span
                          style={{
                            fontSize: '0.96rem',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            fontFamily: 'var(--font-urdu), var(--font-arabic), serif',
                          }}
                        >
                          {item.titleUrdu}
                        </span>
                        {item.categoryUrdu && (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              padding: '2px 8px',
                              borderRadius: '8px',
                              backgroundColor: 'rgba(56, 189, 248, 0.15)',
                              color: '#38bdf8',
                              fontWeight: 600,
                            }}
                          >
                            {item.categoryUrdu}
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {item.title} {item.description ? `• ${item.description}` : ''}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          fontSize: '0.78rem',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          color: '#38bdf8',
                          backgroundColor: 'rgba(56, 189, 248, 0.12)',
                          padding: '3px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        Page {item.startPage}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VERTICAL CONTINUOUS SCROLL STREAM                                         */}
      {/* ========================================================================= */}
      <main
        className="alamgiri-vertical-reading-stream"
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
        {pagesArray.map((pageNum) => (
          <FatawaAlamgiriPageCard
            key={`${volNum}-${pageNum}`}
            volumeNumber={volNum}
            pageNumber={pageNum}
            totalPages={totalPages}
            maxWidth={pageContainerMaxWidth}
            isCurrent={pageNum === currentPage}
            initialPage={initialPage}
            zoomLevel={zoomLevel}
            isFitWidth={isFitWidth}
          />
        ))}
      </main>
    </div>
  );
};

// ============================================================================
// SINGLE FATAWA-E-ALAMGIRI PAGE CARD (HIGH-DPI AUTHENTIC BOOK RENDERING)
// ============================================================================
interface FatawaAlamgiriPageCardProps {
  volumeNumber: number;
  pageNumber: number;
  totalPages: number;
  maxWidth: string;
  isCurrent: boolean;
  initialPage: number;
  zoomLevel: number;
  isFitWidth: boolean;
}

const FatawaAlamgiriPageCard: React.FC<FatawaAlamgiriPageCardProps> = memo(
  ({
    volumeNumber,
    pageNumber,
    totalPages,
    maxWidth: _maxWidth,
    isCurrent,
    initialPage,
    zoomLevel,
    isFitWidth,
  }) => {
    const isNearbyInitial = Math.abs(pageNumber - initialPage) <= 3;
    // Vol 1 and Vol 2 (pages 1-508) have pre-rendered WebP images; Vol 3-10 directly render via High-DPI canvas
    const [useFallbackCanvas, setUseFallbackCanvas] = useState<boolean>(volumeNumber > 2);
    const [imgLoaded, setImgLoaded] = useState<boolean>(false);
    const [canvasRendered, setCanvasRendered] = useState<boolean>(false);
    const [renderError, setRenderError] = useState<boolean>(false);
    const [isVisible, setIsVisible] = useState<boolean>(isNearbyInitial || isCurrent);
    const cardRef = useRef<HTMLElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const activeRenderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

    const imageUrl = FatawaAlamgiriPdfService.getPageImageUrl(pageNumber, volumeNumber);

    // Reset state on volume / page change
    useEffect(() => {
      setImgLoaded(false);
      setCanvasRendered(false);
      setRenderError(false);
      setUseFallbackCanvas(volumeNumber > 2);
      if (Math.abs(pageNumber - initialPage) <= 3) {
        setIsVisible(true);
      }
    }, [volumeNumber, pageNumber, initialPage]);

    // Viewport IntersectionObserver for lazy High-DPI canvas streaming
    useEffect(() => {
      const card = cardRef.current;
      if (!card) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsVisible(true);
            }
          });
        },
        {
          rootMargin: '1200px 0px 1200px 0px',
          threshold: 0.01,
        }
      );

      observer.observe(card);
      return () => observer.disconnect();
    }, []);

    // Live High-DPI Canvas Rendering when visible (for Vol 3-10, and fallback for Vol 1-2)
    useEffect(() => {
      // If we are using WebP image and it loaded, do not render live canvas
      if (!isVisible || (!useFallbackCanvas && imgLoaded) || canvasRendered || !canvasRef.current) {
        return;
      }

      let isCancelled = false;

      // Cancel any active render task on this canvas before starting a new one
      if (activeRenderTaskRef.current) {
        try {
          activeRenderTaskRef.current.cancel();
        } catch {
          // ignore cancellation
        }
        activeRenderTaskRef.current = null;
      }

      const render = async () => {
        try {
          if (canvasRef.current && !isCancelled) {
            setRenderError(false);
            await FatawaAlamgiriPdfService.renderPageToCanvas(
              pageNumber,
              canvasRef.current,
              Math.max(1.35, zoomLevel * 1.35),
              (task) => {
                activeRenderTaskRef.current = task;
              },
              0,
              volumeNumber
            );
            if (!isCancelled) {
              setCanvasRendered(true);
              setRenderError(false);
            }
          }
        } catch (err: unknown) {
          const error = err as { name?: string; message?: string };
          if (
            error?.name === 'RenderingCancelledException' ||
            error?.message?.includes('cancelled')
          ) {
            // Harmless cancellation during rapid scrolling or zoom changes
            return;
          }
          console.error(
            `Canvas render failed for Fatawa-e-Alamgiri Jild ${volumeNumber} page ${pageNumber}:`,
            err
          );
          if (!isCancelled) {
            setRenderError(true);
          }
        } finally {
          activeRenderTaskRef.current = null;
        }
      };

      render();

      return () => {
        isCancelled = true;
        if (activeRenderTaskRef.current) {
          try {
            activeRenderTaskRef.current.cancel();
          } catch {
            // ignore
          }
          activeRenderTaskRef.current = null;
        }
      };
    }, [isVisible, useFallbackCanvas, imgLoaded, canvasRendered, pageNumber, zoomLevel, volumeNumber]);

    return (
      <article
        ref={cardRef}
        id={`alamgiri-page-${pageNumber}`}
        data-page={pageNumber}
        className="alamgiri-page-card card"
        style={{
          width: isFitWidth ? '100%' : `${Math.round(840 * zoomLevel)}px`,
          maxWidth: isFitWidth ? '840px' : zoomLevel <= 1.0 ? `${Math.round(840 * zoomLevel)}px` : 'none',
          minWidth: isFitWidth ? 'auto' : zoomLevel > 1.0 ? `${Math.round(840 * zoomLevel)}px` : 'auto',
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
          scrollMarginTop: '80px',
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
            backgroundColor: isCurrent ? 'rgba(56, 189, 248, 0.12)' : 'var(--bg-surface-elevated)',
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
            Jild {volumeNumber} • Page {pageNumber}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.76rem',
              color: 'var(--text-muted)',
            }}
          >
            {pageNumber} / {totalPages}
          </span>
        </div>

        {/* Complete Book Page Container (Aspect Ratio: 700 / 1020) */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#ffffff',
            position: 'relative',
            minHeight: '320px',
            aspectRatio: '700 / 1020',
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {/* 1. Pre-rendered webp image if available (Vol 1 & 2) */}
          {!useFallbackCanvas && (
            <img
              src={imageUrl}
              alt={`فتاویٰ عالمگیری (جلد ${volumeNumber}) - الصفحة ${pageNumber}`}
              loading={isNearbyInitial || isCurrent ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={isCurrent ? 'high' : 'auto'}
              onLoad={() => {
                setImgLoaded(true);
                setRenderError(false);
              }}
              onError={() => {
                // If WebP is missing (e.g. Vol 2 page > 508), fallback to live canvas
                setUseFallbackCanvas(true);
              }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                opacity: imgLoaded ? 1 : 0,
                transition: 'opacity 0.2s ease-in-out',
                zIndex: imgLoaded ? 2 : 0,
              }}
            />
          )}

          {/* 2. High-DPI Live Canvas for Authentic PDF Scanning */}
          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: (useFallbackCanvas || !imgLoaded) && canvasRendered ? 'block' : 'none',
              zIndex: canvasRendered ? 2 : 0,
            }}
          />

          {/* 3. Loading Skeleton */}
          {((!imgLoaded && !useFallbackCanvas) || (useFallbackCanvas && !canvasRendered)) && !renderError && (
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
                gap: 12,
                backgroundColor: 'rgba(248, 250, 252, 0.95)',
                color: '#64748b',
                zIndex: 1,
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  border: '3px solid rgba(56, 189, 248, 0.2)',
                  borderTopColor: '#38bdf8',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
              <span style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                Loading Jild {volumeNumber} Page {pageNumber}...
              </span>
            </div>
          )}

          {/* 4. Error Message & Retry */}
          {renderError && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                color: '#ef4444',
                textAlign: 'center',
                backgroundColor: '#ffffff',
                zIndex: 3,
              }}
            >
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Failed to load page {pageNumber}</span>
              <button
                type="button"
                className="btn btn-xs btn-outline"
                onClick={() => {
                  setRenderError(false);
                  setCanvasRendered(false);
                  setUseFallbackCanvas(true);
                  setIsVisible(true);
                }}
                style={{ marginTop: '10px' }}
              >
                Retry Loading
              </button>
            </div>
          )}
        </div>
      </article>
    );
  }
);
FatawaAlamgiriPageCard.displayName = 'FatawaAlamgiriPageCard';
