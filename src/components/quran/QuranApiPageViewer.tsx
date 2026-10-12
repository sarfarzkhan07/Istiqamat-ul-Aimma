import React, { useEffect, useRef, memo } from 'react';
import {
  MIN_MUSHAF_PAGE,
  MAX_MUSHAF_PAGE,
} from '../../data/quranData';
import { QuranApiService } from '../../services/quranApiService';

interface QuranApiPageViewerProps {
  currentPage: number;
  pageJumpNonce?: number;
  onPageChange: (page: number) => void;
  surahNumber?: number;
}

// All Pakistani 15-Line Mushaf pages (Pages 2 to 611)
const ALL_MUSHAF_PAGES = Array.from(
  { length: MAX_MUSHAF_PAGE - MIN_MUSHAF_PAGE + 1 },
  (_, i) => MIN_MUSHAF_PAGE + i
);

const MushafPageViewerComponent: React.FC<QuranApiPageViewerProps> = ({
  currentPage,
  pageJumpNonce = 0,
  onPageChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const activePageRef = useRef<number>(currentPage);
  const lastHandledNonceRef = useRef<number>(pageJumpNonce);
  const hasScrolledInitialRef = useRef<boolean>(false);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preloadedPagesRef = useRef<Set<number>>(new Set());

  // High-speed device-aware preloader for current and adjacent pages
  useEffect(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640;
    const targetSize: 'mobile' | 'desktop' = isMobile ? 'mobile' : 'desktop';

    // 1. Immediately preload active page image if not already cached
    const preloadPage = (page: number, highPriority = false) => {
      if (page < MIN_MUSHAF_PAGE || page > MAX_MUSHAF_PAGE) return;
      if (preloadedPagesRef.current.has(page)) return;
      preloadedPagesRef.current.add(page);

      const url = QuranApiService.getMushafPageImageUrl(page, targetSize);
      const img = new Image();
      if (highPriority && 'fetchPriority' in img) {
        (img as any).fetchPriority = 'high';
      }
      img.decoding = 'async';
      img.src = url;

      // Also warm up mobile fallback/desktop in Cache API if supported
      if ('caches' in window) {
        caches.open('quran-mushaf-images-v1').then((cache) => {
          cache.match(url).then((match) => {
            if (!match) {
              fetch(url, { mode: 'no-cors' }).then((res) => {
                if (res) cache.put(url, res).catch(() => {});
              }).catch(() => {});
            }
          });
        }).catch(() => {});
      }
    };

    // Preload current page immediately with highest priority
    preloadPage(currentPage, true);

    // 2. Preload adjacent reading pages during idle time so they don't block current page
    const timer = setTimeout(() => {
      const adjacentPages = [
        currentPage + 1,
        currentPage - 1,
        currentPage + 2,
        currentPage - 2,
      ];
      adjacentPages.forEach((p) => preloadPage(p, false));
    }, 60);

    return () => clearTimeout(timer);
  }, [currentPage]);

  // Initial scroll to starting page on mount ONLY ONCE (e.g. restoring saved progress)
  useEffect(() => {
    if (!hasScrolledInitialRef.current) {
      hasScrolledInitialRef.current = true;
      if (currentPage > MIN_MUSHAF_PAGE) {
        isProgrammaticScrollRef.current = true;
        const scrollToInitial = () => {
          const pageEl = document.getElementById(`mushaf-page-${currentPage}`);
          if (pageEl) {
            pageEl.scrollIntoView({ block: 'start', behavior: 'auto' });
          }
        };
        scrollToInitial();
        requestAnimationFrame(scrollToInitial);

        const timer = setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  // Programmatic scroll ONLY when explicit pageJumpNonce changes (Go To Page, Select Surah, Select Para, Bookmark, Resume)
  useEffect(() => {
    if (pageJumpNonce && pageJumpNonce !== lastHandledNonceRef.current) {
      lastHandledNonceRef.current = pageJumpNonce;
      activePageRef.current = currentPage;
      isProgrammaticScrollRef.current = true;

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      const scrollToTarget = () => {
        const pageEl = document.getElementById(`mushaf-page-${currentPage}`);
        if (pageEl) {
          pageEl.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
      };

      scrollToTarget();
      requestAnimationFrame(scrollToTarget);

      scrollTimeoutRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 700);
    }
  }, [pageJumpNonce, currentPage]);

  // Real-time viewport focal-point detector for visible Mushaf page
  useEffect(() => {
    let ticking = false;

    const detectVisiblePage = () => {
      if (isProgrammaticScrollRef.current) return;

      const pageElements = document.querySelectorAll<HTMLElement>('.mushaf-page-item');
      if (!pageElements.length) return;

      // Focal reading line: 38% from top of window
      const focalY = window.innerHeight * 0.38;
      let detectedPage: number | null = null;

      for (let i = 0; i < pageElements.length; i++) {
        const el = pageElements[i];
        const rect = el.getBoundingClientRect();
        if (rect.top <= focalY && rect.bottom > focalY) {
          const pageNum = parseInt(el.getAttribute('data-page') || '', 10);
          if (!isNaN(pageNum) && pageNum >= MIN_MUSHAF_PAGE && pageNum <= MAX_MUSHAF_PAGE) {
            detectedPage = pageNum;
            break;
          }
        }
      }

      if (!detectedPage) {
        let minDistance = Infinity;
        for (let i = 0; i < pageElements.length; i++) {
          const el = pageElements[i];
          const rect = el.getBoundingClientRect();
          const distance = Math.abs(rect.top - focalY);
          if (distance < minDistance) {
            minDistance = distance;
            const pageNum = parseInt(el.getAttribute('data-page') || '', 10);
            if (!isNaN(pageNum) && pageNum >= MIN_MUSHAF_PAGE && pageNum <= MAX_MUSHAF_PAGE) {
              detectedPage = pageNum;
            }
          }
        }
      }

      if (detectedPage && detectedPage !== activePageRef.current) {
        activePageRef.current = detectedPage;
        onPageChange(detectedPage);
      }
    };

    const handleScroll = () => {
      if (isProgrammaticScrollRef.current) return;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        detectVisiblePage();
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [onPageChange]);

  return (
    <div
      ref={containerRef}
      className="quran-api-page-viewer select-text flex flex-col items-center w-full"
    >
      {/* Continuous Vertical Scroll Stream of Pakistani 15-Line Mushaf Pages */}
      <div className="mushaf-page-frame-container w-full max-w-[620px] mx-auto flex flex-col items-center gap-6 py-2 pb-24">
        {ALL_MUSHAF_PAGES.map((pageNum) => {
          const isCurrent = pageNum === currentPage;
          const isNearby = Math.abs(pageNum - currentPage) <= 2;
          const primaryUrl = QuranApiService.getMushafPageImageUrl(pageNum, 'desktop');
          const fallbackUrl = QuranApiService.getMushafPageImageFallbackUrl(pageNum);
          const srcSet = QuranApiService.getMushafPageSrcSet(pageNum);

          return (
            <div
              key={pageNum}
              id={`mushaf-page-${pageNum}`}
              data-page={pageNum}
              className="mushaf-page-item w-full max-w-[620px] mx-auto relative flex flex-col items-center"
            >
              {/* Mushaf Page Image Container */}
              <div className="mushaf-image-container relative w-full flex justify-center items-center rounded-xl">
                <img
                  src={primaryUrl}
                  srcSet={srcSet}
                  sizes="(max-width: 640px) 100vw, 620px"
                  alt={`Pakistani Hafiz Quran Mushaf Page ${pageNum}`}
                  loading={isNearby ? 'eager' : 'lazy'}
                  decoding="async"
                  fetchPriority={isCurrent ? 'high' : isNearby ? 'auto' : 'low'}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== fallbackUrl) {
                      img.srcset = '';
                      img.src = fallbackUrl;
                    }
                  }}
                  className="mushaf-img-responsive"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const QuranApiPageViewer = memo(MushafPageViewerComponent);
