// ============================================================================
// FATAWA-E-ALAMGIRI PDF SERVICE: High-Resolution Multi-Page Canvas Rendering Engine
// Renders authentic scanned pages for all 10 Volumes of Fatawa-e-Alamgiri (4,805 total pages)
// with High-DPI typography, pre-rendered WebP priority, and live canvas fallback.
// ============================================================================

import * as pdfjsLib from 'pdfjs-dist';
import {
  getFatawaAlamgiriVolume,
} from '../data/fatawaAlamgiriData';

// Configure Web Worker in browser environment using static public worker file
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

const cachedDocPromises = new Map<number, Promise<pdfjsLib.PDFDocumentProxy>>();
const pageCache = new Map<string, Promise<pdfjsLib.PDFPageProxy>>();
const pageRotationCache = new Map<string, number>();

// Concurrency queue to ensure orderly, high-performance canvas rendering across all 10 volumes
type RenderQueueItem = () => Promise<void>;
const renderQueue: RenderQueueItem[] = [];
let activeRendersCount = 0;
const MAX_CONCURRENT_RENDERS = 3;

function processQueue(): void {
  while (activeRendersCount < MAX_CONCURRENT_RENDERS && renderQueue.length > 0) {
    const nextTask = renderQueue.shift();
    if (nextTask) {
      activeRendersCount++;
      nextTask().finally(() => {
        activeRendersCount--;
        processQueue();
      });
    }
  }
}

function enqueueRender(task: () => Promise<void>): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const wrappedTask = async () => {
      try {
        await task();
        resolve();
      } catch (err) {
        reject(err);
      }
    };

    renderQueue.push(wrappedTask);
    processQueue();
  });
}

export class FatawaAlamgiriPdfService {
  /**
   * Resolve local project PDF URL for the specified volume (1 to 10)
   */
  public static getPdfUrl(volNum: number = 1): string {
    const validVol = Math.max(1, Math.min(10, volNum));
    const volMeta = getFatawaAlamgiriVolume(validVol);
    return volMeta?.localPdfUrl || `/pdf/fatawa_alamgiri_vol_${validVol}.pdf`;
  }

  /**
   * Resolve book cover image URL for the specified volume (1 to 10)
   */
  public static getCoverImageUrl(volNum: number = 1): string {
    const validVol = Math.max(1, Math.min(10, volNum));
    return `/library/fatawa-alamgiri/covers/cover_${validVol}.webp`;
  }

  /**
   * Resolve high-resolution pre-rendered page image URL
   */
  public static getPageImageUrl(pageNumber: number, volNum: number = 1): string {
    const validVol = Math.max(1, Math.min(10, volNum));
    return `/fatawa_alamgiri/vol_${validVol}/pages/page_${pageNumber}.webp`;
  }

  /**
   * Resolve secondary fallback page image URL
   */
  public static getPageFallbackUrl(pageNumber: number, volNum: number = 1): string {
    return this.getPageImageUrl(pageNumber, volNum);
  }

  /**
   * Load and cache the PDF document instance for the given volume with automatic retry on failure
   */
  public static getDocument(volNum: number = 1): Promise<pdfjsLib.PDFDocumentProxy> {
    const validVol = Math.max(1, Math.min(10, volNum));
    if (!cachedDocPromises.has(validVol)) {
      const pdfUrl = this.getPdfUrl(validVol);
      const loadingTask = pdfjsLib.getDocument({
        url: pdfUrl,
        cMapUrl: '/cmaps/',
        cMapPacked: true,
        standardFontDataUrl: '/standard_fonts/',
        enableXfa: false,
      });

      const promise = loadingTask.promise.catch((err) => {
        cachedDocPromises.delete(validVol);
        for (const key of Array.from(pageCache.keys())) {
          if (key.startsWith(`${validVol}_`)) pageCache.delete(key);
        }
        for (const key of Array.from(pageRotationCache.keys())) {
          if (key.startsWith(`${validVol}_`)) pageRotationCache.delete(key);
        }
        console.error(`Fatawa-e-Alamgiri Jild ${validVol} PDF Document Load Failed:`, err);
        throw err;
      });

      cachedDocPromises.set(validVol, promise);
    }

    return cachedDocPromises.get(validVol)!;
  }

  /**
   * Fetch and cache a specific page proxy from the PDF document for the given volume
   */
  public static async getPage(pageNumber: number, volNum: number = 1): Promise<pdfjsLib.PDFPageProxy> {
    const validVol = Math.max(1, Math.min(10, volNum));
    const volMeta = getFatawaAlamgiriVolume(validVol);
    const validPage = Math.max(1, Math.min(volMeta.totalPages, pageNumber));
    const cacheKey = `${validVol}_${validPage}`;

    if (pageCache.has(cacheKey)) {
      return pageCache.get(cacheKey)!;
    }

    const doc = await this.getDocument(validVol);
    const pagePromise = doc.getPage(validPage).catch((err) => {
      pageCache.delete(cacheKey);
      throw err;
    });

    pageCache.set(cacheKey, pagePromise);
    return pagePromise;
  }

  /**
   * Detect required orientation rotation for a given page.
   */
  public static async getPageRotation(pageNumber: number, volNum: number = 1): Promise<number> {
    const validVol = Math.max(1, Math.min(10, volNum));
    const volMeta = getFatawaAlamgiriVolume(validVol);
    const validPage = Math.max(1, Math.min(volMeta.totalPages, pageNumber));
    const cacheKey = `${validVol}_${validPage}`;

    if (pageRotationCache.has(cacheKey)) {
      return pageRotationCache.get(cacheKey)!;
    }

    try {
      const page = await this.getPage(validPage, validVol);
      const metaRotate = page.rotate || 0;
      const calculatedRotation = ((metaRotate % 360) + 360) % 360;

      pageRotationCache.set(cacheKey, calculatedRotation);
      return calculatedRotation;
    } catch {
      return 0;
    }
  }

  /**
   * Set custom rotation override for a specific page
   */
  public static setPageRotation(pageNumber: number, rotation: number, volNum: number = 1): void {
    const validVol = Math.max(1, Math.min(10, volNum));
    const volMeta = getFatawaAlamgiriVolume(validVol);
    const validPage = Math.max(1, Math.min(volMeta.totalPages, pageNumber));
    pageRotationCache.set(`${validVol}_${validPage}`, ((rotation % 360) + 360) % 360);
  }

  /**
   * Render a PDF page onto an HTML Canvas element at High-DPI resolution with cancellation handling
   */
  public static async renderPageToCanvas(
    pageNumber: number,
    canvas: HTMLCanvasElement,
    scale: number = 1.5,
    onRenderTaskCreated?: (task: pdfjsLib.RenderTask) => void,
    rotationOverride?: number,
    volNum: number = 1
  ): Promise<{ width: number; height: number }> {
    const validVol = Math.max(1, Math.min(10, volNum));
    const volMeta = getFatawaAlamgiriVolume(validVol);
    const validPage = Math.max(1, Math.min(volMeta.totalPages, pageNumber));
    const page = await this.getPage(validPage, validVol);

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2.5) : 1;
    const baseRotation = await this.getPageRotation(validPage, validVol);
    const effectiveRotation =
      rotationOverride !== undefined
        ? (((baseRotation + rotationOverride) % 360) + 360) % 360
        : baseRotation;

    const viewport = page.getViewport({
      scale: scale * dpr,
      rotation: effectiveRotation,
    });

    return new Promise<{ width: number; height: number }>((resolve, reject) => {
      enqueueRender(async () => {
        if (!canvas) {
          resolve({ width: viewport.width, height: viewport.height });
          return;
        }

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        canvas.style.width = '100%';
        canvas.style.height = 'auto';
        canvas.style.maxWidth = '100%';
        canvas.style.display = 'block';

        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) {
          throw new Error('Failed to obtain 2D canvas context');
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const renderTask = page.render({
          canvasContext: ctx,
          viewport: viewport,
          intent: 'display',
        });

        if (onRenderTaskCreated) {
          onRenderTaskCreated(renderTask);
        }

        try {
          await renderTask.promise;
          resolve({ width: viewport.width, height: viewport.height });
        } catch (err: unknown) {
          const error = err as { name?: string; message?: string };
          if (
            error?.name === 'RenderingCancelledException' ||
            error?.message?.includes('cancelled')
          ) {
            // Cancellation is an expected flow during rapid scrolling/zooming
            resolve({ width: viewport.width, height: viewport.height });
            return;
          }
          reject(err);
        }
      }).catch(reject);
    });
  }

  /**
   * Preload adjacent pages into cache for smoother scrolling
   */
  public static preloadAdjacentPages(currentPage: number, volNum: number = 1, range: number = 2): void {
    const validVol = Math.max(1, Math.min(10, volNum));
    const volMeta = getFatawaAlamgiriVolume(validVol);
    const start = Math.max(1, currentPage - range);
    const end = Math.min(volMeta.totalPages, currentPage + range);
    for (let p = start; p <= end; p++) {
      if (p !== currentPage) {
        this.getPage(p, validVol).catch(() => {});
      }
    }
  }
}
