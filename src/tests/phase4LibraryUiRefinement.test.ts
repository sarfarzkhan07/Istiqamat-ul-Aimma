import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Phase 4: Islamic Library UI Refinement (Symmetry, Grid, Spacing & Layout)', () => {
  const rootDir = process.cwd();

  it('1. Verifies consistent responsive grid rules in CSS for .library-book-grid', () => {
    const cssPath = path.join(rootDir, 'src/styles/components.css');
    const cssContent = fs.readFileSync(cssPath, 'utf-8');

    expect(cssContent).toContain('.library-book-grid {');
    // Desktop default: 3 columns with 24px gap
    expect(cssContent).toMatch(/grid-template-columns:\s*repeat\(3,\s*1fr\)/);
    expect(cssContent).toMatch(/gap:\s*24px/);
    // Wide desktop: 4 columns
    expect(cssContent).toMatch(/@media\s*\(min-width:\s*1440px\)[\s\S]*?grid-template-columns:\s*repeat\(4,\s*1fr\)/);
    // Tablet: 2 columns with 16px gap
    expect(cssContent).toMatch(/@media\s*\(max-width:\s*1024px\)[\s\S]*?grid-template-columns:\s*repeat\(2,\s*1fr\)/);
    // Mobile: 1 column with 16px gap
    expect(cssContent).toMatch(/@media\s*\(max-width:\s*640px\)[\s\S]*?grid-template-columns:\s*1fr/);
    // Stretch items to ensure equal row height
    expect(cssContent).toContain('align-items: stretch;');
  });

  it('2. Verifies BookCard has uniform height, aligned baselines, and text line-clamping', () => {
    const cardPath = path.join(rootDir, 'src/components/library/BookCard.tsx');
    const cardContent = fs.readFileSync(cardPath, 'utf-8');

    // Height 100% and space-between layout
    expect(cardContent).toContain("height: '100%'");
    expect(cardContent).toContain("justifyContent: 'space-between'");

    // Fixed 96x132 cover image proportion to prevent layout shift
    expect(cardContent).toContain('width: 96');
    expect(cardContent).toContain('height: 132');
    expect(cardContent).toContain('backgroundColor: \'var(--bg-surface-elevated)\'');

    // Title line clamping (2 lines) and minHeight
    expect(cardContent).toContain('WebkitLineClamp: 2');
    expect(cardContent).toContain("minHeight: '2.7em'");

    // Urdu title reserved baseline
    expect(cardContent).toContain("minHeight: '1.6em'");

    // Writer single-line truncation
    expect(cardContent).toContain("textOverflow: 'ellipsis'");
    expect(cardContent).toContain("whiteSpace: 'nowrap'");
  });

  it('3. Verifies LibrarySearchBar aligns to the 44px height and uniform spacing scale', () => {
    const searchPath = path.join(rootDir, 'src/components/library/LibrarySearchBar.tsx');
    const searchContent = fs.readFileSync(searchPath, 'utf-8');

    // Input height
    expect(searchContent).toContain('height: 44');
    // Filter container height
    expect(searchContent).toContain('height: 44');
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
