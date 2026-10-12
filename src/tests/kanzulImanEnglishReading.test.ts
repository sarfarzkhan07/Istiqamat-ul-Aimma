import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  KANZUL_IMAN_ENGLISH_TOTAL_PAGES,
  KANZUL_IMAN_ENGLISH_MIN_PAGE,
  KANZUL_IMAN_ENGLISH_MAX_PAGE,
  LOCAL_KANZUL_IMAN_ENGLISH_PDF_PATH,
  LOCAL_KANZUL_IMAN_ENGLISH_COVER_PATH,
  getKanzulImanEnglishPdfPage,
  getKanzulImanEnglishPrintedPage,
} from '../data/kanzulImanEnglishData';
import { KanzulImanEnglishPdfService } from '../services/kanzulImanEnglishPdfService';
import { getBookById } from '../data/libraryData';
import { ReadingProgressService, resetReadingProgressCache } from '../services/readingProgressService';

describe('Kanzul Iman English Edition: Permanent Storage & Reading Experience', () => {
  it('should verify permanent local PDF asset exists in public assets with 842 authentic pages', () => {
    const publicPdfPath = path.resolve(__dirname, '../../public/pdf/kanzul_iman_english.pdf');
    expect(fs.existsSync(publicPdfPath)).toBe(true);
    const stats = fs.statSync(publicPdfPath);
    expect(stats.size).toBeGreaterThan(35000000); // Authentic English Kanzul Iman PDF ~39.4 MB
    expect(LOCAL_KANZUL_IMAN_ENGLISH_PDF_PATH).toBe('/pdf/kanzul_iman_english.pdf');
    expect(KANZUL_IMAN_ENGLISH_TOTAL_PAGES).toBe(842);
    expect(KANZUL_IMAN_ENGLISH_MIN_PAGE).toBe(1);
    expect(KANZUL_IMAN_ENGLISH_MAX_PAGE).toBe(842);
  });

  it('should verify cover URL resolves to cloud database storage for English Kanzul Iman', () => {
    expect(LOCAL_KANZUL_IMAN_ENGLISH_COVER_PATH).toContain('cloud.appwrite.io');
    expect(KanzulImanEnglishPdfService.getCoverImageUrl()).toContain('cloud.appwrite.io');
  });

  it('should verify STRICT INDEPENDENCE: Zero runtime dependencies on Downloads folder or file://', () => {
    const srcDirs = [
      path.resolve(__dirname, '../data'),
      path.resolve(__dirname, '../services'),
      path.resolve(__dirname, '../components'),
      path.resolve(__dirname, '../views'),
      path.resolve(__dirname, '../stores'),
      path.resolve(__dirname, '../routes'),
    ];
    const checkedExtensions = ['.ts', '.tsx', '.json', '.js', '.cjs', '.mjs'];

    function scanDir(dir: string) {
      if (!fs.existsSync(dir)) return;
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          scanDir(fullPath);
        } else if (checkedExtensions.some((ext) => entry.name.endsWith(ext))) {
          const content = fs.readFileSync(fullPath, 'utf8');
          expect(content.toLowerCase()).not.toContain('c:\\users\\user\\downloads');
          expect(content.toLowerCase()).not.toContain('c:/users/user/downloads');
          expect(content).not.toContain('file:///');
        }
      }
    }

    srcDirs.forEach(scanDir);
  });

  it('should verify KanzulImanEnglishPdfService resolves correct asset URLs', () => {
    expect(KanzulImanEnglishPdfService.getPdfUrl()).toBe('/pdf/kanzul_iman_english.pdf');
    expect(KanzulImanEnglishPdfService.getCoverImageUrl()).toContain('cloud.appwrite.io');
  });

  it('should verify page number mapping functions map printed pages 50 and 100 accurately to PDF scans', () => {
    // Printed -> PDF mapping (6 front-matter offset)
    expect(getKanzulImanEnglishPdfPage(0)).toBe(7); // Clamped to min printed page 1 -> PDF 7
    expect(getKanzulImanEnglishPdfPage(1)).toBe(7); // Printed Page 1 -> PDF Page 7
    expect(getKanzulImanEnglishPdfPage(50)).toBe(56); // Printed Page 50 -> PDF Page 56
    expect(getKanzulImanEnglishPdfPage(100)).toBe(106); // Printed Page 100 -> PDF Page 106
    expect(getKanzulImanEnglishPdfPage(832)).toBe(838); // Printed Page 832 -> PDF Page 838
    expect(getKanzulImanEnglishPdfPage(999)).toBe(838); // Clamped to max printed page 832 -> PDF 838

    // PDF -> Printed mapping
    expect(getKanzulImanEnglishPrintedPage(0)).toBe(1);
    expect(getKanzulImanEnglishPrintedPage(1)).toBe(1); // Front matter
    expect(getKanzulImanEnglishPrintedPage(6)).toBe(1); // Front matter
    expect(getKanzulImanEnglishPrintedPage(7)).toBe(1); // First Quran text page
    expect(getKanzulImanEnglishPrintedPage(56)).toBe(50); // Exact printed page 50
    expect(getKanzulImanEnglishPrintedPage(106)).toBe(100); // Exact printed page 100
    expect(getKanzulImanEnglishPrintedPage(838)).toBe(832);
    expect(getKanzulImanEnglishPrintedPage(842)).toBe(832);
    expect(getKanzulImanEnglishPrintedPage(999)).toBe(832);
  });

  it('should verify UI entry points in LibraryPage, BookDetailPage, and KanzulImanReader', () => {
    // 1. LibraryPage
    const libraryPageContent = fs.readFileSync(path.resolve(__dirname, '../views/Library/LibraryPage.tsx'), 'utf8');
    expect(libraryPageContent).toContain("navigate('/library/kanzul-iman/read?mode=read')");
    expect(libraryPageContent).toContain("navigate('/library/kanzul-iman/read?mode=listen')");
    expect(libraryPageContent).toContain("navigate('/library/kanzul-iman/read?mode=english')");
    expect(libraryPageContent).toContain('📖 Kanzul Iman English Reading');

    // 2. BookDetailPage
    const detailPageContent = fs.readFileSync(path.resolve(__dirname, '../views/Library/BookDetailPage.tsx'), 'utf8');
    expect(detailPageContent).toContain("navigate('/library/kanzul-iman/read?mode=read')");
    expect(detailPageContent).toContain("navigate('/library/kanzul-iman/read?mode=listen')");
    expect(detailPageContent).toContain("navigate('/library/kanzul-iman/read?mode=english')");
    expect(detailPageContent).toContain('📖 Kanzul Iman English Reading');

    // 3. KanzulImanReader tab switcher
    const readerContent = fs.readFileSync(path.resolve(__dirname, '../components/library/KanzulImanReader.tsx'), 'utf8');
    expect(readerContent).toContain("handleModeChange('read')");
    expect(readerContent).toContain("handleModeChange('listen')");
    expect(readerContent).toContain("handleModeChange('english')");
    expect(readerContent).toContain('Kanzul Iman English Reading');
    expect(readerContent).toContain('<KanzulImanEnglishViewer');

    // 4. BookReaderPage routing
    const routerContent = fs.readFileSync(path.resolve(__dirname, '../views/Library/BookReaderPage.tsx'), 'utf8');
    expect(routerContent).toContain("bookId === 'kanzul-iman'");
    expect(routerContent).toContain("bookId === 'kanzul-iman-english'");
  });

  it('should verify ReadingProgressService auto-save and initial page restoration for English edition', () => {
    resetReadingProgressCache();

    // Default fallback
    expect(ReadingProgressService.getInitialPage('kanzul-iman-english', 1, null, 1)).toBe(1);

    // Save reading progress for English edition
    ReadingProgressService.saveProgressImmediate('kanzul-iman-english', 1, 45, 842);
    expect(ReadingProgressService.getInitialPage('kanzul-iman-english', 1, null, 1)).toBe(45);

    // Urdu reading progress remains independent
    expect(ReadingProgressService.getInitialPage('kanzul-iman', 1, null, 1)).toBe(1);
  });

  it('should verify alias resolution for kanzul-iman-english in library catalog', () => {
    const book = getBookById('kanzul-iman-english');
    expect(book).toBeDefined();
    expect(book?.id).toBe('kanzul-iman-english');
    expect(book?.title).toContain('English');
    expect(book?.primaryLanguage).toBe('English');
  });
});
