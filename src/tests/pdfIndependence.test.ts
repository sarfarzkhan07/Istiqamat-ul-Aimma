import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { ISLAMIC_BOOKS, getBookVolumes } from '../data/libraryData';

describe('Global PDF Storage Rule: Full Independence & Local Asset Verification', () => {
  it('should verify that all registered books with local PDFs exist inside the project public directory', () => {
    const publicDir = fs.existsSync(path.resolve(process.cwd(), 'public'))
      ? path.resolve(process.cwd(), 'public')
      : path.resolve(__dirname, '../../public');
    expect(fs.existsSync(publicDir)).toBe(true);

    for (const book of ISLAMIC_BOOKS) {
      if (book.localPdfUrl) {
        expect(book.localPdfUrl.startsWith('/')).toBe(true);
        expect(book.localPdfUrl).not.toContain('C:');
        expect(book.localPdfUrl).not.toContain('file:');
        expect(book.localPdfUrl).not.toContain('Users');
        expect(book.localPdfUrl).not.toContain('Downloads');

        const localPath = path.join(publicDir, book.localPdfUrl);
        expect(
          fs.existsSync(localPath),
          `Book ${book.id} PDF should exist locally at ${localPath}`
        ).toBe(true);
      }

      const volumes = getBookVolumes(book);
      for (const vol of volumes) {
        if (vol.localPdfUrl) {
          expect(vol.localPdfUrl.startsWith('/')).toBe(true);
          expect(vol.localPdfUrl).not.toContain('C:');
          expect(vol.localPdfUrl).not.toContain('file:');
          expect(vol.localPdfUrl).not.toContain('Users');
          expect(vol.localPdfUrl).not.toContain('Downloads');

          const volLocalPath = path.join(publicDir, vol.localPdfUrl);
          expect(
            fs.existsSync(volLocalPath),
            `Volume ${vol.volumeNumber} of ${book.id} PDF should exist locally at ${volLocalPath}`
          ).toBe(true);
        }

        // For books with imported PDFs, verify their cover image exists locally
        if (book.localPdfUrl || vol.localPdfUrl) {
          if (vol.coverImage && vol.coverImage.startsWith('/library/')) {
            const coverLocalPath = path.join(publicDir, vol.coverImage);
            expect(
              fs.existsSync(coverLocalPath),
              `Volume ${vol.volumeNumber} of ${book.id} cover should exist locally at ${coverLocalPath}`
            ).toBe(true);
          }
        }
      }
    }
  });

  it('should verify STRICT GLOBAL INDEPENDENCE: Zero PC filesystem or Downloads paths in frontend source code', () => {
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
          // Must not contain Windows user home / Downloads paths or file:/// links
          expect(content.toLowerCase()).not.toContain('c:\\users\\');
          expect(content.toLowerCase()).not.toContain('c:/users/');
          expect(content).not.toContain('file:///');
        }
      }
    }

    srcDirs.forEach(scanDir);
  });

  it('should verify that Git LFS is configured in .gitattributes for all PDF assets', () => {
    const gitattributesPath = fs.existsSync(path.resolve(process.cwd(), '.gitattributes'))
      ? path.resolve(process.cwd(), '.gitattributes')
      : path.resolve(__dirname, '../../../.gitattributes');
    expect(fs.existsSync(gitattributesPath)).toBe(true);
    const content = fs.readFileSync(gitattributesPath, 'utf8');
    expect(content).toContain('*.pdf filter=lfs');
  });

  it('should confirm that all books no longer depend on original PC PDFs', () => {
    const booksWithLocalPdf = ISLAMIC_BOOKS.filter((b) => b.localPdfUrl || getBookVolumes(b).some((v) => v.localPdfUrl));
    expect(booksWithLocalPdf.length).toBeGreaterThan(0);

    for (const book of booksWithLocalPdf) {
      // Confirmed: Every book is self-contained in frontend/public
      expect(book.isAvailable).toBe(true);
    }
  });
});
