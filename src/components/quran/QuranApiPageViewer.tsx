import React, { useEffect, useRef, useState, useCallback, memo } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  Maximize2,
  Minimize2,
  Loader2,
} from 'lucide-react';
import {
  MIN_MUSHAF_PAGE,
  MAX_MUSHAF_PAGE,
  QuranPdfPart,
  resolveQuranPdfPage,
  getSurahByPage,
  getJuzByPage,
} from '../../data/quranData';

if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

// Module-level multi-part PDF document & page proxy cache so switching tabs or flipping across parts stays instant
const cachedPartPdfPromises = new Map<number, Promise<pdfjsLib.PDFDocumentProxy>>();
const cachedPageProxies = new Map<number, Promise<pdfjsLib.PDFPageProxy>>();

const renderQueue: Array<() => Promise<void>> = [];
let activeRenders = 0;
const MAX_CONCURRENT_RENDERS = 2;

function runNextRender(): void {
  while (activeRenders < MAX_CONCURRENT_RENDERS && renderQueue.length > 0) {
    const task = renderQueue.shift();
    if (task) {
      activeRenders++;
      task().finally(() => {
        activeRenders--;
        runNextRender();
      });
    }
  }
}

function enqueuePdfRender(task: () => Promise<void>): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    renderQueue.push(async () => {
      try {
        await task();
        resolve();
      } catch (err) {
        reject(err);
      }
    });
    runNextRender();
  });
}

function getQuranPdfDocumentForPart(part: QuranPdfPart): Promise<pdfjsLib.PDFDocumentProxy> {
  let promise = cachedPartPdfPromises.get(part.partNumber);
  if (!promise) {
    const loadingTask = pdfjsLib.getDocument({
      url: encodeURI(part.url),
      rangeChunkSize: 65536 * 8,
      enableXfa: false,
    });
    promise = loadingTask.promise.catch((err) => {
      cachedPartPdfPromises.delete(part.partNumber);
      for (let p = part.startPage; p <= part.endPage; p++) {
        cachedPageProxies.delete(p);
      }
      throw err;
    });
    cachedPartPdfPromises.set(part.partNumber, promise);
  }
  return promise;
}

async function getQuranPdfPage(pageNum: number): Promise<pdfjsLib.PDFPageProxy> {
  const { part, localPage, globalPage } = resolveQuranPdfPage(pageNum);
  let promise = cachedPageProxies.get(globalPage);
  if (!promise) {
    promise = getQuranPdfDocumentForPart(part)
      .then((doc) => doc.getPage(localPage))
      .catch((err) => {
        cachedPageProxies.delete(globalPage);
        throw err;
      });
    cachedPageProxies.set(globalPage, promise);
  }
  return promise;
}

interface PdfPageCanvasProps {
  pageNumber: number;
  maxWidthPx: number;
  maxHeightPx: number;
  className?: string;
}

const PdfPageCanvas: React.FC<PdfPageCanvasProps> = memo(
  ({ pageNumber, maxWidthPx, maxHeightPx, className = '' }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [isRendering, setIsRendering] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      let cancelled = false;
      let renderTask: pdfjsLib.RenderTask | null = null;
      setIsRendering(true);
      setError(null);

      enqueuePdfRender(async () => {
        if (cancelled) return;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const page = await getQuranPdfPage(pageNumber);
            if (cancelled) return;

            const canvas = canvasRef.current;
            if (!canvas) return;

            const baseViewport = page.getViewport({ scale: 1 });
            const aspect = baseViewport.height / baseViewport.width;
            const widthFromHeight = Math.floor(maxHeightPx / aspect);
            const targetCssWidth = Math.max(220, Math.min(maxWidthPx, widthFromHeight));
            const cssScale = targetCssWidth / baseViewport.width;
            const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2.25) : 1.5;

            const renderViewport = page.getViewport({ scale: cssScale * dpr });
            const ctx = canvas.getContext('2d', { alpha: false });
            if (!ctx) return;

            canvas.width = Math.floor(renderViewport.width);
            canvas.height = Math.floor(renderViewport.height);
            canvas.style.width = `${Math.floor(renderViewport.width / dpr)}px`;
            canvas.style.height = `${Math.floor(renderViewport.height / dpr)}px`;

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            renderTask = page.render({
              canvasContext: ctx,
              viewport: renderViewport,
            });

            await renderTask.promise;
            if (!cancelled) {
              setIsRendering(false);
            }
            return;
          } catch (err: any) {
            if (err?.name === 'RenderingCancelledException' || cancelled) return;
            cachedPageProxies.delete(pageNumber);
            if (attempt === 1) {
              setError('Unable to render page');
              setIsRendering(false);
            }
          }
        }
      });

      return () => {
        cancelled = true;
        if (renderTask) {
          try {
            renderTask.cancel();
          } catch {
            // ignore cancellation errors
          }
        }
      };
    }, [pageNumber, maxWidthPx, maxHeightPx]);

    return (
      <div className={`quran-pdf-page-frame ${className}`} data-page={pageNumber}>
        {isRendering && (
          <div className="quran-pdf-page-loading">
            <Loader2 size={24} className="animate-spin text-emerald-600" />
            <span>Page {pageNumber}</span>
          </div>
        )}
        {error ? (
          <div className="quran-pdf-page-error">
            <span>{error} (Page {pageNumber})</span>
          </div>
        ) : (
          <canvas ref={canvasRef} className="quran-pdf-canvas" />
        )}
        <div className="quran-pdf-page-badge">Page {pageNumber}</div>
      </div>
    );
  }
);

PdfPageCanvas.displayName = 'PdfPageCanvas';

interface QuranApiPageViewerProps {
  currentPage: number;
  pageJumpNonce?: number;
  onPageChange: (page: number) => void;
  surahNumber?: number;
}

export const QuranApiPageViewer: React.FC<QuranApiPageViewerProps> = ({
  currentPage,
  onPageChange,
}) => {
  const viewerRootRef = useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev' | null>(null);
  const [docReady, setDocReady] = useState<boolean>(false);
  const [docError, setDocError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState<number>(0);
  const [containerWidth, setContainerWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1080
  );
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 820
  );

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => {
      setIsMobile(mq.matches);
      setViewportHeight(window.innerHeight);
    };
    update();
    mq.addEventListener('change', update);
    window.addEventListener('resize', update);
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    const el = viewerRootRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(Math.floor(entry.contentRect.width));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.forEach((key) => {
          caches.open(key).then((cache) => {
            cache.keys().then((reqs) => {
              reqs.forEach((req) => {
                if (req.url.toLowerCase().includes('.pdf')) {
                  cache.delete(req).catch(() => {});
                }
              });
            }).catch(() => {});
          }).catch(() => {});
        });
      }).catch(() => {});
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.update().catch(() => {}));
      }).catch(() => {});
    }
  }, []);

  const activePartNumber = resolveQuranPdfPage(currentPage).part.partNumber;

  useEffect(() => {
    let mounted = true;
    const { part } = resolveQuranPdfPage(currentPage);

    getQuranPdfDocumentForPart(part)
      .then(() => {
        if (mounted) {
          setDocReady(true);
          setDocError(null);
        }
      })
      .catch(() => {
        if (mounted) {
          setDocError('Could not load the 13-Line Tajweed Quran PDF.');
        }
      });

    return () => {
      mounted = false;
    };
  }, [activePartNumber, currentPage, retryNonce]);

  // Pre-warm adjacent PDF page proxies for instant flips
  useEffect(() => {
    if (!docReady) return;
    const timer = setTimeout(() => {
      [-2, -1, 1, 2, 3].forEach((offset) => {
        const p = currentPage + offset;
        if (p >= MIN_MUSHAF_PAGE && p <= MAX_MUSHAF_PAGE) {
          getQuranPdfPage(p).catch(() => {});
        }
      });
    }, 80);
    return () => clearTimeout(timer);
  }, [currentPage, docReady]);

  // Desktop 2-page RTL spread: Page 1 centered cover, Pages 2+ = (even on right, odd on left)
  const rightPage =
    currentPage <= 1
      ? 1
      : currentPage % 2 === 0
      ? currentPage
      : currentPage - 1;
  const leftPage =
    currentPage <= 1
      ? null
      : rightPage + 1 <= MAX_MUSHAF_PAGE
      ? rightPage + 1
      : null;

  const triggerTurnAnimation = useCallback((dir: 'next' | 'prev') => {
    setTurnDirection(dir);
    setTimeout(() => setTurnDirection(null), 280);
  }, []);

  const handleNext = useCallback(() => {
    if (isMobile) {
      if (currentPage < MAX_MUSHAF_PAGE) {
        triggerTurnAnimation('next');
        onPageChange(currentPage + 1);
      }
      return;
    }
    if (currentPage <= 1) {
      triggerTurnAnimation('next');
      onPageChange(2);
    } else {
      const nextSpread = rightPage + 2;
      if (nextSpread <= MAX_MUSHAF_PAGE) {
        triggerTurnAnimation('next');
        onPageChange(nextSpread);
      }
    }
  }, [isMobile, currentPage, rightPage, onPageChange, triggerTurnAnimation]);

  const handlePrev = useCallback(() => {
    if (isMobile) {
      if (currentPage > MIN_MUSHAF_PAGE) {
        triggerTurnAnimation('prev');
        onPageChange(currentPage - 1);
      }
      return;
    }
    if (rightPage <= 2) {
      if (currentPage > 1) {
        triggerTurnAnimation('prev');
        onPageChange(1);
      }
    } else {
      triggerTurnAnimation('prev');
      onPageChange(Math.max(2, rightPage - 2));
    }
  }, [isMobile, currentPage, rightPage, onPageChange, triggerTurnAnimation]);

  // Keyboard navigation (RTL Mushaf: ArrowLeft = Next page, ArrowRight = Prev page)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isMobile || touchStartXRef.current === null || touchStartYRef.current === null) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    const dy = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const toggleFullscreen = () => {
    const el = viewerRootRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      setViewportHeight(window.innerHeight);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const currentSurah = getSurahByPage(currentPage);
  const currentJuz = getJuzByPage(currentPage);

  // Responsive page dimensions maximizing fill in both normal and fullscreen modes
  const desktopSideButtonsReserve = 128;
  const desktopPageMaxWidth = isFullscreen
    ? Math.max(320, Math.floor((window.innerWidth - 130) / 2))
    : Math.max(300, Math.floor((containerWidth - desktopSideButtonsReserve) / 2));

  const desktopPageMaxHeight = isFullscreen
    ? Math.max(480, viewportHeight - 76)
    : Math.max(540, viewportHeight - 175);

  const mobilePageMaxWidth = isFullscreen
    ? Math.max(280, window.innerWidth - 10)
    : Math.max(260, containerWidth - 10);

  const mobilePageMaxHeight = isFullscreen
    ? Math.max(440, viewportHeight - 82)
    : Math.max(440, viewportHeight - 215);

  const canPrev = currentPage > MIN_MUSHAF_PAGE;
  const canNext = isMobile
    ? currentPage < MAX_MUSHAF_PAGE
    : leftPage
    ? leftPage < MAX_MUSHAF_PAGE
    : rightPage < MAX_MUSHAF_PAGE;

  return (
    <div
      ref={viewerRootRef}
      className={`quran-book-viewer-root ${isFullscreen ? 'is-fullscreen' : ''}`}
    >
      {/* Main Book Stage (Starts immediately with zero top toolbar clutter) */}
      {docError ? (
        <div className="quran-pdf-error-box">
          <p>{docError}</p>
          <button
            type="button"
            className="quran-bottom-turn-btn"
            style={{ marginTop: 12 }}
            onClick={() => {
              setDocError(null);
              setRetryNonce((n) => n + 1);
            }}
          >
            Retry
          </button>
        </div>
      ) : !docReady ? (
        <div className="quran-pdf-loading-box">
          <Loader2 size={32} className="animate-spin text-emerald-600" />
          <p>Loading 13-Line Color-Coded Tajweed Quran...</p>
        </div>
      ) : (
        <div
          className="quran-book-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Desktop Left Side Button = Next (text only) */}
          {!isMobile && (
            <button
              type="button"
              className="quran-book-nav-btn quran-book-nav-left"
              onClick={handleNext}
              disabled={!canNext}
              title="Next Page (Arrow Left)"
              aria-label="Next Page"
            >
              Next
            </button>
          )}

          {/* Book Spread Container */}
          <div
            className={`quran-book-spread ${
              !isMobile && leftPage ? 'is-double-spread' : 'is-single-spread'
            } ${turnDirection === 'next' ? 'anim-turn-next' : ''} ${
              turnDirection === 'prev' ? 'anim-turn-prev' : ''
            }`}
          >
            {isMobile ? (
              <div className="quran-book-leaf is-single">
                <PdfPageCanvas
                  key={`m-${currentPage}`}
                  pageNumber={currentPage}
                  maxWidthPx={mobilePageMaxWidth}
                  maxHeightPx={mobilePageMaxHeight}
                />
              </div>
            ) : currentPage <= 1 ? (
              <div className="quran-book-leaf is-cover">
                <PdfPageCanvas
                  key="d-cover-1"
                  pageNumber={1}
                  maxWidthPx={desktopPageMaxWidth}
                  maxHeightPx={desktopPageMaxHeight}
                />
              </div>
            ) : (
              <>
                <div className="quran-book-leaf is-left-page">
                  {leftPage ? (
                    <PdfPageCanvas
                      key={`d-l-${leftPage}`}
                      pageNumber={leftPage}
                      maxWidthPx={desktopPageMaxWidth}
                      maxHeightPx={desktopPageMaxHeight}
                    />
                  ) : (
                    <div className="quran-book-end-leaf">
                      <span>صدق الله العظيم</span>
                    </div>
                  )}
                </div>
                <div className="quran-book-spine" aria-hidden="true" />
                <div className="quran-book-leaf is-right-page">
                  <PdfPageCanvas
                    key={`d-r-${rightPage}`}
                    pageNumber={rightPage}
                    maxWidthPx={desktopPageMaxWidth}
                    maxHeightPx={desktopPageMaxHeight}
                  />
                </div>
              </>
            )}
          </div>

          {/* Desktop Right Side Button = Previous (text only) */}
          {!isMobile && (
            <button
              type="button"
              className="quran-book-nav-btn quran-book-nav-right"
              onClick={handlePrev}
              disabled={!canPrev}
              title="Previous Page (Arrow Right)"
              aria-label="Previous Page"
            >
              Previous
            </button>
          )}
        </div>
      )}

      {/* Bottom Navigation + Current Page Info Bar */}
      {docReady && (
        <div className="quran-book-bottom-dock">
          <div className="quran-book-bottom-bar">
            <button
              type="button"
              className="quran-bottom-turn-btn"
              onClick={handlePrev}
              disabled={!canPrev}
            >
              Previous
            </button>

            <div className="quran-book-status-info quran-bottom-meta-pills">
              <span className="quran-book-surah-pill">
                {currentSurah.arabicName} • {currentSurah.name}
              </span>
              <span className="quran-book-para-pill">
                Para {currentJuz.number} ({currentJuz.arabicName})
              </span>
              <span className="quran-book-page-pill">
                {!isMobile && leftPage
                  ? `Pages ${rightPage}–${leftPage} / ${MAX_MUSHAF_PAGE}`
                  : `Page ${currentPage} / ${MAX_MUSHAF_PAGE}`}
              </span>
            </div>

            <div className="quran-bottom-right-actions">
              <button
                type="button"
                className="quran-tool-btn"
                onClick={toggleFullscreen}
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                aria-label="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
              <button
                type="button"
                className="quran-bottom-turn-btn"
                onClick={handleNext}
                disabled={!canNext}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
