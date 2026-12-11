import { describe, it, expect } from 'vitest';
import { ASMA_UL_HUSNA } from '../data/islamic/asmaUlHusnaData';
import { ASMA_E_MUSTAFA } from '../data/islamic/asmaEMustafaData';

describe('Islamic Names Navigation & Integration (Asma-ul-Husna & Asma-e-Mustafa)', () => {
  it('1. Asma-ul-Husna has exactly 99 names with proper categories', () => {
    expect(ASMA_UL_HUSNA).toHaveLength(99);
    for (const item of ASMA_UL_HUSNA) {
      expect(item.category).toBe('allah');
      expect(item.id).toMatch(/^allah-\d{2}$/);
      expect(item.arabic).toBeTruthy();
      expect(item.transliteration).toBeTruthy();
      expect(item.urdu).toBeTruthy();
      expect(item.romanUrdu).toBeTruthy();
      expect(item.romanUrdu).not.toMatch(/[\u0600-\u06FF]/);
    }
  });

  it('2. Asma-e-Mustafa has verified Prophetic names with proper categories', () => {
    expect(ASMA_E_MUSTAFA.length).toBeGreaterThanOrEqual(60);
    for (const item of ASMA_E_MUSTAFA) {
      expect(item.category).toBe('prophet');
      expect(item.id).toMatch(/^prophet-\d{2}$/);
      expect(item.arabic).toBeTruthy();
      expect(item.transliteration).toBeTruthy();
      expect(item.urdu).toBeTruthy();
      expect(item.romanUrdu).toBeTruthy();
      expect(item.romanUrdu).not.toMatch(/[\u0600-\u06FF]/);
      expect(item.reference).toBeTruthy();
    }
  });

  it('3. ID separation prevents collisions between categories', () => {
    const allahIds = new Set(ASMA_UL_HUSNA.map((i) => i.id));
    const prophetIds = new Set(ASMA_E_MUSTAFA.map((i) => i.id));

    expect(allahIds.size).toBe(99);
    for (const id of prophetIds) {
      expect(allahIds.has(id)).toBe(false);
    }
  });

  it('4. Desktop Sidebar contains Asma-ul-Husna and no separate Asma-e-Mustafa link in companionNav', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const sidebarContent = fs.readFileSync(path.resolve(__dirname, '../components/layout/Sidebar.tsx'), 'utf-8');

    expect(sidebarContent).toContain("path: '/allah-names'");
    expect(sidebarContent).toContain("label: 'Asma-ul-Husna'");

    // Ensure Asma-e-Mustafa is NOT a separate item in companionNav
    expect(sidebarContent).not.toMatch(/companionNav\s*=\s*\[[\s\S]*label:\s*['"]Asma-e-Mustafa['"]/);
  });

  it('5. Mobile Drawer and Hamburger Menu do not have a duplicate separate Asma-e-Mustafa item', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const drawerContent = fs.readFileSync(path.resolve(__dirname, '../components/layout/HamburgerMenuDrawer.tsx'), 'utf-8');
    const mobileContent = fs.readFileSync(path.resolve(__dirname, '../components/layout/MobileNavigation.tsx'), 'utf-8');

    expect(drawerContent).not.toMatch(/companionNav\s*=\s*\[[\s\S]*label:\s*['"]Asma-e-Mustafa['"]/);
    expect(mobileContent).not.toMatch(/secondaryTabs\s*=\s*\[[\s\S]*label:\s*['"]Asma-e-Mustafa['"]/);
  });

  it('6. Asma-ul-Husna page integrates Asma-e-Mustafa switcher inside itself', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const asmaPageContent = fs.readFileSync(path.resolve(__dirname, '../views/Names/AsmaUlHusnaPage.tsx'), 'utf-8');

    // Switcher exists inside the page
    expect(asmaPageContent).toContain('asma-category-switcher');
    expect(asmaPageContent).toContain('Asma-ul-Husna (99 Names of Allah)');
    expect(asmaPageContent).toContain('Asma-e-Mustafa ﷺ (Names of the Prophet)');
    expect(asmaPageContent).toContain("navigate('/allah-names?tab=prophet')");
  });

  it('7. AppRoutes redirects /prophet-names and /asma-e-mustafa to /allah-names?tab=prophet', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const routesContent = fs.readFileSync(path.resolve(__dirname, '../routes/AppRoutes.tsx'), 'utf-8');

    expect(routesContent).toContain('<Route path="/prophet-names" element={<Navigate to="/allah-names?tab=prophet" replace />} />');
    expect(routesContent).toContain('<Route path="/asma-e-mustafa" element={<Navigate to="/allah-names?tab=prophet" replace />} />');
  });

  it('8. Displays 3 cards per row on mobile, 5 on desktop, and replaces Urdu meaning with Roman Urdu on NameCard', async () => {
    const fs = await import('fs');
    const path = await import('path');

    const pageCode = fs.readFileSync(path.resolve(__dirname, '../views/Names/AsmaUlHusnaPage.tsx'), 'utf-8');
    const cardCode = fs.readFileSync(path.resolve(__dirname, '../components/names/NameCard.tsx'), 'utf-8');
    const cssCode = fs.readFileSync(path.resolve(__dirname, '../styles/components.css'), 'utf-8');

    // Grid uses 5 columns on desktop, 4 on tablet, 3 on mobile
    expect(pageCode).toContain('asma-names-grid');
    expect(cssCode).toMatch(/\.asma-names-grid\s*\{[\s\S]*grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/);
    expect(cssCode).toMatch(/@media\s*\(max-width:\s*767px\)[\s\S]*\.asma-names-grid\s*\{[\s\S]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);

    // No popup modal or click handler
    expect(pageCode).not.toContain('NameDetailModal');
    expect(cardCode).not.toContain('onClick');
    expect(fs.existsSync(path.resolve(__dirname, '../components/names/NameDetailModal.tsx'))).toBe(false);

    // Replaces Urdu script meaning with Roman Urdu meaning, without English meaning or Jalla Jalaluhu suffix
    expect(cardCode).toContain('item.romanUrdu');
    expect(cardCode).toContain('asma-name-roman-meaning');
    expect(cardCode).not.toContain('asma-name-urdu');
    expect(cardCode).not.toContain('item.urdu');
    expect(cardCode).not.toContain('item.english');
    expect(cardCode).not.toContain('جَلَّ جَلَالُهُ');
    for (const item of [...ASMA_UL_HUSNA, ...ASMA_E_MUSTAFA]) {
      expect(item.romanUrdu).toBeTruthy();
      expect((item as any).english).toBeUndefined();
      expect((item as any).audioUrl).toBeUndefined();
    }

    // No voice/audio controls or files for Names
    expect(pageCode).not.toContain('useNamesStore');
    expect(cardCode).not.toContain('useNamesStore');
    expect(fs.existsSync(path.resolve(__dirname, '../../public/audio/allah'))).toBe(false);
    expect(fs.existsSync(path.resolve(__dirname, '../../public/audio/prophet'))).toBe(false);
    expect(fs.existsSync(path.resolve(__dirname, '../../public/audio/asma_recitation.mp3'))).toBe(false);
  });
});
