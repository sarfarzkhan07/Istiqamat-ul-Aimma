import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ISLAMIC_BOOKS,
  getBookById,
  getBookVolumes,
} from '../data/libraryData';
import {
  FATAWA_ALAMGIRI_BOOK_ID,
  FATAWA_ALAMGIRI_VOLUMES,
  getFatawaAlamgiriVolume,
  getAllFatawaAlamgiriVolumes,
} from '../data/fatawaAlamgiriData';
import { FatawaAlamgiriPdfService } from '../services/fatawaAlamgiriPdfService';

describe('Fatawa-e-Alamgiri (Al-Fatawa al-Hindiyyah): 10-Volume Complete Library Integration', () => {
  it('should be registered correctly in ISLAMIC_BOOKS catalog', () => {
    const book = getBookById(FATAWA_ALAMGIRI_BOOK_ID);
    expect(book).toBeDefined();
    expect(book?.id).toBe('fatawa-e-alamgiri');
    expect(book?.urduTitle).toBe('┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î');
    expect(book?.arabicTitle).toContain('╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐');
    expect(book?.category).toBe('fatawa');
    expect(book?.volumeCount).toBe(10);
    expect(book?.isAvailable).toBe(true);
    expect(book?.localPdfUrl).toBe('/pdf/fatawa_alamgiri_vol_1.pdf');
  });

  it('should have EXACTLY 10 distinct volumes configured with correct page counts and covers', () => {
    const book = getBookById(FATAWA_ALAMGIRI_BOOK_ID)!;
    const volumes = getBookVolumes(book);
    expect(volumes.length).toBe(10);

    const expectedPages = [447, 598, 498, 487, 463, 492, 448, 408, 528, 434];

    volumes.forEach((vol, idx) => {
      const volNum = idx + 1;
      expect(vol.volumeNumber).toBe(volNum);
      expect(vol.volumeKey).toBe(volNum.toString());
      expect(vol.totalPages).toBe(expectedPages[idx]);
      expect(vol.totalPrintedPages).toBe(expectedPages[idx]);
      expect(vol.localPdfUrl).toBe(`/pdf/fatawa_alamgiri_vol_${volNum}.pdf`);
      expect(vol.coverImage).toBe(`/library/fatawa-alamgiri/covers/cover_${volNum}.webp`);
      expect(vol.isAvailable).toBe(true);
    });
  });

  it('should verify that ALL 10 PDFs exist in frontend/public/pdf and match expected page count exactly', async () => {
    const publicDir = path.resolve(__dirname, '../../public');
    const expectedPages = [447, 598, 498, 487, 463, 492, 448, 408, 528, 434];

    for (let v = 1; v <= 10; v++) {
      const pdfPath = path.join(publicDir, `pdf/fatawa_alamgiri_vol_${v}.pdf`);
      expect(fs.existsSync(pdfPath), `Jild ${v} PDF must exist at ${pdfPath}`).toBe(true);
      const stats = fs.statSync(pdfPath);
      expect(stats.size).toBeGreaterThan(15 * 1024 * 1024); // > 15 MB authentic complete PDF

      const data = new Uint8Array(fs.readFileSync(pdfPath));
      const doc = await pdfjsLib.getDocument({ data, isEvalSupported: false }).promise;
      expect(doc.numPages).toBe(expectedPages[v - 1]);
    }
  });

  it('should verify that ALL 10 cover images exist in frontend/public/library/fatawa-alamgiri/covers', () => {
    const publicDir = path.resolve(__dirname, '../../public');

    for (let v = 1; v <= 10; v++) {
      const coverPath = path.join(publicDir, `library/fatawa-alamgiri/covers/cover_${v}.webp`);
      expect(fs.existsSync(coverPath), `Jild ${v} cover must exist at ${coverPath}`).toBe(true);
      const stats = fs.statSync(coverPath);
      expect(stats.size).toBeGreaterThan(5 * 1024); // > 5 KB valid image
    }
  });

  it('should verify FatawaAlamgiriData helpers and volume specification', () => {
    const allVols = getAllFatawaAlamgiriVolumes();
    expect(allVols.length).toBe(10);

    const v1 = getFatawaAlamgiriVolume(1);
    expect(v1.volumeNumber).toBe(1);
    expect(v1.kitabs.length).toBeGreaterThanOrEqual(2);
    expect(v1.kitabs[0].title).toContain('Kitab al-Taharah');

    const v10 = getFatawaAlamgiriVolume(10);
    expect(v10.volumeNumber).toBe(10);
    expect(v10.kitabs.length).toBeGreaterThanOrEqual(6);
    expect(v10.kitabs.some((k) => k.title.includes('FaraΓÇÖid') || k.titleUrdu.includes('┘ü╪▒╪º╪ª╪╢'))).toBe(true);
  });

  it('should verify FatawaAlamgiriPdfService URL resolvers and rotation methods for all 10 volumes', () => {
    for (let v = 1; v <= 10; v++) {
      expect(FatawaAlamgiriPdfService.getPdfUrl(v)).toBe(`/pdf/fatawa_alamgiri_vol_${v}.pdf`);
      expect(FatawaAlamgiriPdfService.getCoverImageUrl(v)).toBe(`/library/fatawa-alamgiri/covers/cover_${v}.webp`);
      expect(FatawaAlamgiriPdfService.getPageImageUrl(50, v)).toBe(`/fatawa_alamgiri/vol_${v}/pages/page_50.webp`);
    }

    // Clamping checks
    expect(FatawaAlamgiriPdfService.getPdfUrl(0)).toBe('/pdf/fatawa_alamgiri_vol_1.pdf');
    expect(FatawaAlamgiriPdfService.getPdfUrl(99)).toBe('/pdf/fatawa_alamgiri_vol_10.pdf');

    // Rotation checks
    FatawaAlamgiriPdfService.setPageRotation(1, 90, 1);
    // Setting rotation should not throw
  });

  it('should verify FatawaAlamgiriReader header Back button and sticky toolbar layout', () => {
    const readerFilePath = path.resolve(__dirname, '../components/library/FatawaAlamgiriReader.tsx');
    expect(fs.existsSync(readerFilePath), 'FatawaAlamgiriReader.tsx must exist').toBe(true);
    const code = fs.readFileSync(readerFilePath, 'utf8');

    // 1. Back button exact text and navigation
    expect(code).toContain("navigate('/library/fatawa-e-alamgiri')");
    expect(code).toContain('<span>Back</span>');
    expect(code).toContain('aria-label="Back"');

    // 2. Sticky toolbar positioning (not fixed left 0)
    expect(code).toContain('className="card alamgiri-top-toolbar"');
    expect(code).toContain("position: 'sticky'");
    expect(code).toContain("top: isFullscreen ? '0px' : 'var(--header-height, 68px)'");

    // 3. No old title, Jild duplicate button, or page count in header
    expect(code).not.toContain('┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» ╪º┘ê┘ä');
    expect(code).not.toContain('<span>╪¼┘ä╪» 1</span>');
  });

  it('should verify Fatawa-e-Alamgiri Jild cards have clean design with only Jild name and no page information', () => {
    const bookDetailPagePath = path.resolve(__dirname, '../pages/Library/BookDetailPage.tsx');
    expect(fs.existsSync(bookDetailPagePath), 'BookDetailPage.tsx must exist').toBe(true);
    const code = fs.readFileSync(bookDetailPagePath, 'utf8');

    // Find the alamgiri cards row in BookDetailPage
    const alamgiriRowIndex = code.indexOf('className="alamgiri-cards-row"');
    expect(alamgiriRowIndex).toBeGreaterThan(-1);

    const alamgiriBlock = code.slice(alamgiriRowIndex, alamgiriRowIndex + 1500);

    // 1. Must contain Jild cover preview and Jild label
    expect(alamgiriBlock).toContain('FatawaAlamgiriSelectionCoverCanvas');
    expect(alamgiriBlock).toContain('{label}');

    // 2. Must NOT contain VolumeProgressBadge or page text
    expect(alamgiriBlock).not.toContain('VolumeProgressBadge');
    expect(alamgiriBlock).not.toContain('totalPages');
    expect(alamgiriBlock).not.toContain('Page ');
  });
});


