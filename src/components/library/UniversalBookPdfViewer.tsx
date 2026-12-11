import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { IslamicBook } from '../../types/library.types';
import { toAuthenticatedStorageUrl } from '../../services/appwriteBookService';
import { useLibraryStore } from '../../stores/useLibraryStore';
import { BackArrowButton } from '../common/BackArrowButton';

if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

const ZOOM_STEPS = [0.85, 1.0, 1.15, 1.3, 1.5, 1.75];

function decodePdfDataUri(dataUri: string): Uint8Array | null {
  if (!dataUri.startsWith('data:')) return null;
  const marker = ';base64,';
  const idx = dataUri.indexOf(marker);
  if (idx === -1) return null;

  try {
    const base64 = dataUri.slice(idx + marker.length);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

interface UniversalBookPdfViewerProps {
  book: IslamicBook;
}

export const UniversalBookPdfViewer: React.FC<UniversalBookPdfViewerProps> = ({ book }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const saveVolumeProgress = useLibraryStore((s) => s.saveVolumeProgress);
  const getVolumeProgress = useLibraryStore((s) => s.getVolumeProgress);

  const readerRootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pageCacheRef = useRef<Map<number, Promise<pdfjsLib.PDFPageProxy>>>(new Map());
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const shouldScrollTopRef = useRef<boolean>(false);

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(book.volumes?.[0]?.totalPages || 0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>('1');
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [stageWidth, setStageWidth] = useState<number>(0);

  const [isDocLoading, setIsDocLoading] = useState<boolean>(true);
  const [loadProgressPct, setLoadProgressPct] = useState<number | null>(null);
  const [isPageRendering, setIsPageRendering] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const rawPdfUrl = book.pdfData || book.localPdfUrl;
  const pdfUrl = useMemo(() => {
    if (!rawPdfUrl) return undefined;
    return book.pdfData ? book.pdfData : toAuthenticatedStorageUrl(rawPdfUrl);
  }, [book.pdfData, rawPdfUrl]);

  // Keep page input synchronized with active page
  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  // Track stage container width accurately to eliminate horizontal overflow on mobile/desktop
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const width = Math.floor(el.clientWidth);
      if (width > 0) {
        setStageWidth(width);
      }
    };

    measure();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [pdfUrl, loadError]);

  // Sync native fullscreen exits (Escape key or system gesture)
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    const handleKeyEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen && !document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('keydown', handleKeyEsc);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('keydown', handleKeyEsc);
    };
  }, [isFullscreen]);

  // Lock body scroll in CSS-fallback fullscreen overlay
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  // Load PDF document in PDF.js worker (no browser iframe PDF viewer)
  useEffect(() => {
    if (!pdfUrl) {
      setPdfDoc(null);
      setIsDocLoading(false);
      return;
    }

    let cancelled = false;
    let activeDoc: pdfjsLib.PDFDocumentProxy | null = null;
    pageCacheRef.current.clear();

    setIsDocLoading(true);
    setLoadProgressPct(null);
    setLoadError(null);
    setPdfDoc(null);

    const inlineBytes = decodePdfDataUri(pdfUrl);
    const loadingTask = inlineBytes
      ? pdfjsLib.getDocument({
          data: inlineBytes,
          enableXfa: false,
        })
      : pdfjsLib.getDocument({
          url: pdfUrl,
          withCredentials: true,
          disableRange: true,
          disableStream: true,
          enableXfa: false,
        });

    loadingTask.onProgress = (progress: { loaded: number; total?: number }) => {
      if (cancelled || !progress.total || progress.total <= 0) return;
      const pct = Math.min(99, Math.max(1, Math.round((progress.loaded / progress.total) * 100)));
      setLoadProgressPct(pct);
    };

    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          doc.destroy().catch(() => {});
          return;
        }
        activeDoc = doc;
        const total = doc.numPages || book.volumes?.[0]?.totalPages || 1;
        setPdfDoc(doc);
        setNumPages(total);
        setIsDocLoading(false);
        setLoadProgressPct(100);

        const paramPage = parseInt(searchParams.get('page') || '', 10);
        const saved = getVolumeProgress(book.id, 1);
        const initial = Number.isFinite(paramPage) && paramPage >= 1
          ? Math.min(total, paramPage)
          : saved?.pageNumber
            ? Math.max(1, Math.min(total, saved.pageNumber))
            : 1;
        setCurrentPage(initial);
        setPageInput(String(initial));
      })
      .catch(() => {
        if (!cancelled) {
          setIsDocLoading(false);
          setLoadError('Could not open this book right now. Please check your connection and try again.');
        }
      });

    return () => {
      cancelled = true;
      pageCacheRef.current.clear();
      loadingTask.destroy().catch(() => {});
      if (activeDoc) {
        activeDoc.destroy().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfUrl, book.id, retryCount]);

  // Retrieve cached page proxy helper
  const getCachedPage = useCallback(
    (doc: pdfjsLib.PDFDocumentProxy, pageNum: number): Promise<pdfjsLib.PDFPageProxy> => {
      const existing = pageCacheRef.current.get(pageNum);
      if (existing) return existing;
      const promise = doc.getPage(pageNum).catch((err) => {
        pageCacheRef.current.delete(pageNum);
        throw err;
      });
      pageCacheRef.current.set(pageNum, promise);
      return promise;
    },
    []
  );

  // Render active page cleanly at high DPR to fit container width without horizontal overflow
  useEffect(() => {
    if (!pdfDoc || isDocLoading || stageWidth <= 0 || numPages <= 0) return;
    const targetPage = Math.max(1, Math.min(numPages, currentPage));
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    setIsPageRendering(true);

    (async () => {
      try {
        const page = await getCachedPage(pdfDoc, targetPage);
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const horizontalPadding = stageWidth < 640 ? 18 : 44;
        const maxComfortableWidth = isFullscreen ? 940 : 820;
        const fitWidth = Math.max(220, Math.min(stageWidth - horizontalPadding, maxComfortableWidth));
        const fitScale = fitWidth / baseViewport.width;
        const effectiveScale = fitScale * zoomScale;
        const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2.25) : 1.5;

        const renderViewport = page.getViewport({ scale: effectiveScale * dpr });
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        const displayW = Math.floor(renderViewport.width / dpr);
        const displayH = Math.floor(renderViewport.height / dpr);

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${displayW}px`;
        canvas.style.height = `${displayH}px`;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({
          canvasContext: ctx,
          viewport: renderViewport,
        });

        await renderTask.promise;
        if (cancelled) return;

        setIsPageRendering(false);

        if (shouldScrollTopRef.current) {
          shouldScrollTopRef.current = false;
          if (stageRef.current) {
            stageRef.current.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }

        // Prefetch adjacent pages for snappy turning
        if (targetPage + 1 <= numPages) {
          getCachedPage(pdfDoc, targetPage + 1).catch(() => {});
        }
        if (targetPage - 1 >= 1) {
          getCachedPage(pdfDoc, targetPage - 1).catch(() => {});
        }
      } catch (err: any) {
        if (err?.name === 'RenderingCancelledException' || cancelled) return;
        setIsPageRendering(false);
      }
    })();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // ignore render task cancel noise
        }
      }
    };
  }, [pdfDoc, isDocLoading, currentPage, numPages, zoomScale, stageWidth, isFullscreen, getCachedPage]);

  // Persist reading progress automatically and keep URL page synced
  useEffect(() => {
    if (!pdfDoc || numPages <= 0 || currentPage < 1) return;
    saveVolumeProgress(book.id, 1, currentPage, numPages);
    setSearchParams({ page: String(currentPage) }, { replace: true });
  }, [pdfDoc, book.id, currentPage, numPages, saveVolumeProgress, setSearchParams]);

  const goToPage = useCallback(
    (next: number) => {
      if (numPages <= 0) return;
      const clamped = Math.max(1, Math.min(numPages, next));
      if (clamped !== currentPage) {
        shouldScrollTopRef.current = true;
        setCurrentPage(clamped);
      }
    },
    [currentPage, numPages]
  );

  // Keyboard navigation (skip when typing inside page input)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPage(currentPage - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToPage(currentPage + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentPage, goToPage]);

  const commitPageInput = useCallback(() => {
    const parsed = parseInt(pageInput.trim(), 10);
    if (Number.isFinite(parsed) && parsed >= 1 && numPages > 0) {
      goToPage(parsed);
    } else {
      setPageInput(String(currentPage));
    }
  }, [pageInput, numPages, currentPage, goToPage]);

  const stepZoom = useCallback(
    (dir: 1 | -1) => {
      const idx = ZOOM_STEPS.findIndex((z) => Math.abs(z - zoomScale) < 0.05);
      const currentIdx = idx === -1 ? 1 : idx;
      const nextIdx = Math.max(0, Math.min(ZOOM_STEPS.length - 1, currentIdx + dir));
      setZoomScale(ZOOM_STEPS[nextIdx]);
    },
    [zoomScale]
  );

  const toggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      const target = readerRootRef.current;
      if (target && target.requestFullscreen) {
        target.requestFullscreen().catch(() => {
          // CSS overlay fallback remains active
        });
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  }, [isFullscreen]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (zoomScale > 1.02 || e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || zoomScale > 1.02 || e.changedTouches.length !== 1) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    const dt = Date.now() - start.time;

    if (dt < 550 && Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.45) {
      if (dx < 0) {
        goToPage(currentPage + 1);
      } else {
        goToPage(currentPage - 1);
      }
    }
  };

  const isZoomed = zoomScale > 1.02;

  return (
    <div
      ref={readerRootRef}
      className={`universal-book-reader ${isFullscreen ? 'is-fullscreen' : ''}`}
      data-testid="universal-book-reader"
    >
      {/* Minimal calm book header — no download, print, or cluttered extension bars */}
      <header className="universal-reader-header">
        <div className="universal-reader-header-left">
          <BackArrowButton to={`/library/${book.id}`} />
          <div className="universal-reader-title-group">
            <h1 className="universal-reader-title" title={book.title}>
              {book.title}
            </h1>
            {book.author ? (
              <p className="universal-reader-author" title={book.author}>
                {book.author}
              </p>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="universal-reader-icon-btn"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Read in fullscreen'}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen reading mode'}
        >
          {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>
      </header>

      {/* Book reading surface */}
      {!pdfUrl ? (
        <div className="universal-reader-empty">
          <AlertCircle size={34} />
          <h3>PDF Document Unavailable</h3>
          <p>This book entry does not currently have a PDF attached.</p>
        </div>
      ) : loadError ? (
        <div className="universal-reader-empty">
          <AlertCircle size={34} />
          <h3>Unable to Open Book</h3>
          <p>{loadError}</p>
          <button
            type="button"
            className="btn-primary universal-reader-retry-btn"
            onClick={() => setRetryCount((c) => c + 1)}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div
            ref={stageRef}
            className={`universal-reader-stage ${isZoomed ? 'is-zoomed' : ''}`}
            onContextMenu={(e) => e.preventDefault()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {isDocLoading ? (
              <div className="universal-reader-loading">
                <div className="universal-reader-loading-icon">
                  <BookOpen size={26} />
                </div>
                <div className="universal-reader-loading-label">
                  <Loader2 size={16} className="animate-spin" />
                  <span>
                    Opening book{loadProgressPct !== null ? ` (${loadProgressPct}%)` : '...'}
                  </span>
                </div>
                {loadProgressPct !== null && (
                  <div className="universal-reader-progress-track">
                    <div
                      className="universal-reader-progress-fill"
                      style={{ width: `${loadProgressPct}%` }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="universal-reader-page-wrapper">
                <div className="universal-reader-sheet">
                  {isPageRendering && (
                    <div className="universal-reader-page-busy" aria-hidden="true">
                      <Loader2 size={18} className="animate-spin" />
                    </div>
                  )}
                  <canvas ref={canvasRef} className="universal-reader-canvas" />
                </div>
              </div>
            )}
          </div>

          {/* Clean bottom book control dock */}
          <footer className="universal-reader-dock" aria-label="Book page navigation">
            <div className="universal-reader-nav-group">
              <button
                type="button"
                className="universal-reader-nav-btn"
                onClick={() => goToPage(currentPage - 1)}
                disabled={isDocLoading || currentPage <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
                <span className="universal-reader-nav-text">Prev</span>
              </button>

              <form
                className="universal-reader-page-jump"
                onSubmit={(e) => {
                  e.preventDefault();
                  commitPageInput();
                }}
              >
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value.replace(/[^0-9]/g, ''))}
                  onBlur={commitPageInput}
                  aria-label="Current page number"
                  className="universal-reader-page-input"
                  disabled={isDocLoading || numPages <= 0}
                />
                <span className="universal-reader-page-total">/ {numPages || '—'}</span>
              </form>

              <button
                type="button"
                className="universal-reader-nav-btn"
                onClick={() => goToPage(currentPage + 1)}
                disabled={isDocLoading || numPages <= 0 || currentPage >= numPages}
                aria-label="Next page"
              >
                <span className="universal-reader-nav-text">Next</span>
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="universal-reader-zoom-group">
              <button
                type="button"
                className="universal-reader-zoom-btn"
                onClick={() => stepZoom(-1)}
                disabled={isDocLoading || zoomScale <= ZOOM_STEPS[0]}
                aria-label="Zoom out"
                title="Zoom out"
              >
                <ZoomOut size={15} />
              </button>
              <button
                type="button"
                className="universal-reader-zoom-reset"
                onClick={() => setZoomScale(1.0)}
                disabled={isDocLoading}
                title="Fit page width"
              >
                {Math.abs(zoomScale - 1) < 0.02 ? (
                  'Fit'
                ) : (
                  <>
                    <RotateCcw size={11} />
                    <span>{Math.round(zoomScale * 100)}%</span>
                  </>
                )}
              </button>
              <button
                type="button"
                className="universal-reader-zoom-btn"
                onClick={() => stepZoom(1)}
                disabled={isDocLoading || zoomScale >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                aria-label="Zoom in"
                title="Zoom in"
              >
                <ZoomIn size={15} />
              </button>
            </div>
          </footer>
        </>
      )}
    </div>
  );
};
