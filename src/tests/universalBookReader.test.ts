import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

const ROOT = path.resolve(__dirname, '../..');

describe('UniversalBookPdfViewer — Clean Book-Like Canvas Reader', () => {
  const viewerPath = path.join(ROOT, 'src/components/library/UniversalBookPdfViewer.tsx');
  const cssPath = path.join(ROOT, 'src/styles/components.css');
  const viewerSource = fs.readFileSync(viewerPath, 'utf8');
  const cssSource = fs.readFileSync(cssPath, 'utf8');

  it('does not render a browser PDF iframe or #toolbar=1 extension chrome', () => {
    expect(viewerSource).not.toMatch(/<iframe/i);
    expect(viewerSource).not.toContain('toolbar=1');
    expect(viewerSource).not.toContain('navpanes=1');
  });

  it('does not expose download, print, or external New Tab buttons in the book reader UI', () => {
    expect(viewerSource).not.toContain('Download PDF');
    expect(viewerSource).not.toContain('ExternalLink');
    expect(viewerSource).not.toContain('download=1');
    expect(viewerSource).toContain('onContextMenu={(e) => e.preventDefault()}');
  });

  it('uses pdfjs-dist worker canvas rendering with high-DPI scaling and progress tracking', () => {
    expect(viewerSource).toContain("pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'");
    expect(viewerSource).toContain('pdfjsLib.getDocument');
    expect(viewerSource).toContain('<canvas ref={canvasRef}');
    expect(viewerSource).toContain('window.devicePixelRatio');
    expect(viewerSource).toContain('saveVolumeProgress(book.id, 1, currentPage, numPages)');
    expect(viewerSource).toContain('getVolumeProgress(book.id, 1)');
  });

  it('prevents unintended horizontal overflow on mobile and desktop viewports', () => {
    expect(viewerSource).toContain('ResizeObserver');
    expect(viewerSource).toContain('fitScale * zoomScale');
    expect(cssSource).toMatch(/\.universal-book-reader\s*\{[^}]*overflow-x:\s*hidden/s);
    expect(cssSource).toMatch(/\.universal-reader-stage\s*\{[^}]*overflow-x:\s*hidden/s);
    expect(cssSource).toMatch(/\.universal-reader-canvas\s*\{[^}]*max-width:\s*100%/s);
  });

  it('keeps the top header minimal and moves page/zoom navigation to the book dock without overlapping the page', () => {
    expect(viewerSource).toContain('universal-reader-header');
    expect(viewerSource).toContain('universal-reader-dock');
    expect(viewerSource).toContain('Previous page');
    expect(viewerSource).toContain('Next page');
    expect(viewerSource).toContain('ArrowLeft');
    expect(viewerSource).toContain('ArrowRight');
    expect(cssSource).toMatch(/\.universal-reader-dock\s*\{[^}]*position:\s*relative/s);
    expect(cssSource).not.toMatch(/\.universal-reader-dock\s*\{[^}]*position:\s*sticky/s);
  });

  it('removes delete actions, saved bookmark button, and shelf progress bar while matching site emerald/sage palette', () => {
    const bookCardSource = fs.readFileSync(path.join(ROOT, 'src/components/library/BookCard.tsx'), 'utf8');
    const libraryPageSource = fs.readFileSync(path.join(ROOT, 'src/views/Library/LibraryPage.tsx'), 'utf8');
    expect(bookCardSource).not.toContain('Trash2');
    expect(bookCardSource).not.toContain('book-card-delete-btn');
    expect(bookCardSource).not.toContain('>Delete<');
    expect(bookCardSource).not.toContain('book-card-shelf-progress');
    expect(libraryPageSource).not.toContain('Saved Bookmarks');
    expect(cssSource).toMatch(/\.library-shelf-ledge\s*\{[^}]*#1e3a2f/s);
  });
});
