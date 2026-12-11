import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Phase 4: Islamic Library UI Refinement (Symmetry, Grid, Spacing & Layout)', () => {
  const rootDir = process.cwd();

  it('1. Verifies consistent responsive grid rules in CSS for .library-book-grid', () => {
    const cssPath = path.join(rootDir, 'src/styles/components.css');
    const cssContent = fs.readFileSync(cssPath, 'utf-8');

    expect(cssContent).toContain('.library-book-grid {');
    // Desktop default: 4 columns with compact 16px gap
    expect(cssContent).toMatch(/grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
    expect(cssContent).toMatch(/gap:\s*16px/);
    // Wide desktop: 5 columns
    expect(cssContent).toMatch(/@media\s*\(min-width:\s*1440px\)[\s\S]*?grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/);
    // Tablet: 3 columns with 12px gap
    expect(cssContent).toMatch(/@media\s*\(max-width:\s*1024px\)[\s\S]*?grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
    // Mobile: 2 books per line on shelf
    expect(cssContent).toMatch(/@media\s*\(max-width:\s*640px\)[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
    // Stretch items to ensure equal row height
    expect(cssContent).toContain('align-items: stretch;');
  });

  it('2. Verifies BookCard uses compact semantic layout classes with uniform baselines and silent pinning', () => {
    const cardPath = path.join(rootDir, 'src/components/library/BookCard.tsx');
    const cardContent = fs.readFileSync(cardPath, 'utf-8');
    const cssPath = path.join(rootDir, 'src/styles/components.css');
    const cssContent = fs.readFileSync(cssPath, 'utf-8');

    // Height 100% and space-between layout
    expect(cardContent).toContain("height: '100%'");
    expect(cardContent).toContain("justifyContent: 'space-between'");

    // Compact responsive classes (English book title + author only, no Urdu/Writer label/POSTED badge)
    expect(cardContent).toContain('className="book-card-cover-wrap"');
    expect(cardContent).toContain('className="book-card-title"');
    expect(cardContent).not.toContain('urduTitle');
    expect(cardContent).toContain('className="book-card-author"');

    // No pinned / special / POSTED badge or "Writer:" prefix on BookCard
    expect(cardContent).not.toContain('Pinned');
    expect(cardContent).not.toContain('Special Book');
    expect(cardContent).not.toContain('POSTED');
    expect(cardContent).not.toContain('Writer:');
    expect(cssContent).toContain('.library-shelf-ledge');

    // CSS enforces 2-line title clamp and writer ellipsis truncation
    expect(cssContent).toContain('-webkit-line-clamp: 2;');
    expect(cssContent).toContain('text-overflow: ellipsis;');
    expect(cssContent).toContain('white-space: nowrap;');
  });

  it('3. Verifies LibrarySearchBar aligns to the 44px height with side-by-side filter dropdown', () => {
    const searchPath = path.join(rootDir, 'src/components/library/LibrarySearchBar.tsx');
    const searchContent = fs.readFileSync(searchPath, 'utf-8');

    // Input & filter dropdown button height
    expect(searchContent).toContain('height: 44');
    // Filter button stays beside search input cleanly
    expect(searchContent).toContain("flexWrap: 'nowrap'");
    expect(searchContent).toContain('library-filter-trigger');
    expect(searchContent).toContain('library-filter-menu');
    // Gap 16px
    expect(searchContent).toContain('gap: 16');
  });

  it('4. Verifies LibraryPage container and hero card have symmetric padding and uniform button heights', () => {
    const pagePath = path.join(rootDir, 'src/views/Library/LibraryPage.tsx');
    const pageContent = fs.readFileSync(pagePath, 'utf-8');

    // Page container max width and margin auto
    expect(pageContent).toContain("maxWidth: 1440, margin: '0 auto'");
    // Hero padding symmetric 24px
    expect(pageContent).toContain("padding: '24px'");
    // Hero buttons uniform height 42px and white text
    expect(pageContent).toContain('height: 42');
    expect(pageContent).toContain("color: '#FFFFFF'");
    // Sub-tabs bar height 38px
    expect(pageContent).toContain('height: 38');
    // Catalog view does not have inline gridTemplateColumns override
    expect(pageContent).not.toMatch(/className="library-book-grid"\s*style=\{\{\s*display:\s*'grid',\s*gridTemplateColumns/);
  });
});
