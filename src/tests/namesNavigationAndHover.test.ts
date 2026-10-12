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
});
