// ============================================================================
// KANZUL IMAN ENGLISH PDF SERVICE: High-Resolution Canvas Rendering Engine
// Renders authentic scanned pages of Kanzul Iman English Edition (All 842 Pages)
// with crisp High-DPI typography, caching & concurrency queue.
// ============================================================================

import * as pdfjsLib from 'pdfjs-dist';
import {
  LOCAL_KANZUL_IMAN_ENGLISH_PDF_PATH,
  LOCAL_KANZUL_IMAN_ENGLISH_COVER_PATH,
  KANZUL_IMAN_ENGLISH_TOTAL_PAGES,
} from '../data/kanzulImanEnglishData';
import { resolveBookPdfUrl } from './appwritePdfUrlService';

// Configure Web Worker in browser environment using static public worker file
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

let cachedDocPromise: Promise<pdfjsLib.PDFDocumentProxy> | null = null;
const pageCache = new Map<number, Promise<pdfjsLib.PDFPageProxy>>();

// Concurrency queue to ensure orderly, high-performance canvas rendering across all 842 pages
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

export class KanzulImanEnglishPdfService {
  /**
   * Resolve local project PDF URL (strictly self-contained in public assets)
   */
  public static getPdfUrl(): string {
    return resolveBookPdfUrl(LOCAL_KANZUL_IMAN_ENGLISH_PDF_PATH);
  }

  /**
   * Resolve book cover image URL
   */
  public static getCoverImageUrl(): string {
    return LOCAL_KANZUL_IMAN_ENGLISH_COVER_PATH;
  }

  /**
   * Resolve pre-rendered page image URL
   */
  public static getPageImageUrl(pageNumber: number): string {
    const validPage = Math.max(1, Math.min(KANZUL_IMAN_ENGLISH_TOTAL_PAGES, pageNumber));
    return `/kanzuliman_english/pages/page_${validPage}.webp`;
  }

  /**
   * Resolve fallback page image URL
   */
  public static getPageFallbackUrl(pageNumber: number): string {
    return this.getPageImageUrl(pageNumber);
  }

  /**
   * Load and cache the PDF document instance with automatic retry on failure
   */
  public static getDocument(): Promise<pdfjsLib.PDFDocumentProxy> {
    if (!cachedDocPromise) {
      const loadingTask = pdfjsLib.getDocument({
        url: this.getPdfUrl(),
        cMapUrl: '/cmaps/',
        cMapPacked: true,
        enableXfa: false,
      });

      cachedDocPromise = loadingTask.promise.catch((err) => {
        // Clear cached promise on failure so subsequent requests can retry
        cachedDocPromise = null;
        pageCache.clear();
        console.error('Failed to load Kanzul Iman English PDF document:', err);
        throw err;
      });
    }
    return cachedDocPromise;
  }

  /**
   * Get cached PDFPageProxy for a specific page number (1 to 842)
   */
  public static async getPage(pageNumber: number): Promise<pdfjsLib.PDFPageProxy> {
    const validPage = Math.max(1, Math.min(KANZUL_IMAN_ENGLISH_TOTAL_PAGES, pageNumber));
    if (pageCache.has(validPage)) {
      return pageCache.get(validPage)!;
    }

    const doc = await this.getDocument();
    const pagePromise = doc.getPage(validPage).catch((err) => {
      pageCache.delete(validPage);
      throw err;
    });

    pageCache.set(validPage, pagePromise);
    return pagePromise;
  }

  /**
   * Render a specific Kanzul Iman English page to a canvas element with High-DPI and custom scale.
   * Uses concurrency queue for smooth, non-blocking scrolling across all 842 pages.
   */
  public static async renderPageToCanvas(
    pageNumber: number,
    canvas: HTMLCanvasElement,
    scale: number = 1.5,
    onRenderTaskCreated?: (task: pdfjsLib.RenderTask) => void
  ): Promise<{ width: number; height: number }> {
    const validPage = Math.max(1, Math.min(KANZUL_IMAN_ENGLISH_TOTAL_PAGES, pageNumber));
    const page = await this.getPage(validPage);

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2.5) : 1;
    const viewport = page.getViewport({ scale: scale * dpr });

    return new Promise<{ width: number; height: number }>((resolve, reject) => {
      enqueueRender(async () => {
        if (!canvas) {
          resolve({ width: viewport.width, height: viewport.height });
          return;
        }

        // Set internal canvas pixel dimensions for crisp rendering
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        // CSS display presentation
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
        canvas.style.maxWidth = '100%';
        canvas.style.display = 'block';

        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) {
          throw new Error('Canvas 2D context not supported');
        }

        // Crisp smoothing settings
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // White background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const renderTask = page.render({
          canvasContext: ctx,
          viewport: viewport,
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
            resolve({ width: viewport.width, height: viewport.height });
            return;
          }
          reject(err);
        }
      }).catch(reject);
    });
  }
}
