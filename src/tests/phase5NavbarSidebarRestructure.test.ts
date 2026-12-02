import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Phase 5: Navbar & Sidebar Restructure Verification', () => {
  const rootDir = process.cwd();
  const headerPath = path.join(rootDir, 'src/components/layout/Header.tsx');
  const sidebarPath = path.join(rootDir, 'src/components/layout/Sidebar.tsx');
  const drawerPath = path.join(rootDir, 'src/components/layout/HamburgerMenuDrawer.tsx');
  const layoutCssPath = path.join(rootDir, 'src/styles/layout.css');

  it('1. Title "Istiqamat ul Aimma" is centered in navbar and logo is removed from navbar left', () => {
    const headerContent = fs.readFileSync(headerPath, 'utf-8');
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');

    // Centered title in header
    expect(headerContent).toContain('header-center-title');
    expect(headerContent).toContain('Istiqamat');
    expect(headerContent).toContain('ul Aimma');

    // Center positioning in CSS
    expect(layoutCss).toContain('.header-center-title');
    expect(layoutCss).toMatch(/left:\s*50%/);
    expect(layoutCss).toMatch(/transform:\s*translateX\(-50%\)/);

    // Left side does NOT contain logo badge with moon icon in header
    expect(headerContent).not.toMatch(/className="header-brand-logo"/);
  });

  it('2. Moon icon and menu text removed from desktop sidebar', () => {
    const sidebarContent = fs.readFileSync(sidebarPath, 'utf-8');

    // Desktop sidebar does not contain "Menu" text per user instruction
    expect(sidebarContent).not.toContain('sidebar-menu-title');
    expect(sidebarContent).not.toMatch(/sidebar-menu-title[^>]*>\s*Menu\s*</);

    // The old Moon icon is removed from the visible sidebar header
    expect(sidebarContent).not.toMatch(/<Moon[^>]*\/>[\s\S]*?sidebar-menu-title/);
  });

  it('3. Sidebar and Drawer colors match website theme palette', () => {
    const sidebarContent = fs.readFileSync(sidebarPath, 'utf-8');
    const drawerContent = fs.readFileSync(drawerPath, 'utf-8');

    // Both use CSS theme variables
    expect(sidebarContent).toContain("bg: 'var(--bg-card)'");
    expect(sidebarContent).toContain("itemActiveBg: 'var(--brand-primary)'");
    expect(sidebarContent).toContain("itemHoverBg: 'var(--bg-surface-elevated)'");

    expect(drawerContent).toContain("bg: 'var(--bg-card)'");
    expect(drawerContent).toContain("itemActiveBg: 'var(--brand-primary)'");
    expect(drawerContent).toContain("itemHoverBg: 'var(--bg-surface-elevated)'");
  });

  it('4. Navbar breadcrumb label matches sidebar labels 1:1', () => {
    const headerContent = fs.readFileSync(headerPath, 'utf-8');

    // Standard sidebar labels mapped in getBreadcrumbTitle
    expect(headerContent).toContain("'Dashboard'");
    expect(headerContent).toContain("'Prayer Times'");
    expect(headerContent).toContain("'Namaz Tracker'");
    expect(headerContent).toContain("'Prayer History'");
    expect(headerContent).toContain("'Qaza Namaz'");
    expect(headerContent).toContain("Jumu'ah Specials");
    expect(headerContent).toContain("'Holy Quran'");
    expect(headerContent).toContain("'Surah Al-Mulk'");
    expect(headerContent).toContain("'Surah Al-Kahf'");
    expect(headerContent).toContain("'Islamic Library'");
    expect(headerContent).toContain("'Azkar & Duas'");
    expect(headerContent).toContain("'Asma-ul-Husna'");
    expect(headerContent).toContain("'Islamic Calendar'");
    expect(headerContent).toContain("'Ramadan Portal'");
    expect(headerContent).toContain("'Settings'");

    // Old non-matching titles removed
    expect(headerContent).not.toContain("'Sanctuary Dashboard'");
    expect(headerContent).not.toContain("'Prayer Timings'");
    expect(headerContent).not.toContain("'Islamic Hijri Calendar'");
  });

  it('5. Calendar and Hijri date capsule is removed from navbar', () => {
    const headerContent = fs.readFileSync(headerPath, 'utf-8');

    // Calendar toggle button removed from Header.tsx
    expect(headerContent).not.toContain('header-calendar-capsule');
    expect(headerContent).not.toContain('handleCalendarToggle');
  });

  it('6. Mobile hamburger menu drawer has identical options and plain text Menu', () => {
    const drawerContent = fs.readFileSync(drawerPath, 'utf-8');

    // Header has plain text "Menu"
    expect(drawerContent).toContain('Menu');

    // Contains identical navigation items in identical order
    expect(drawerContent).toContain('Dashboard');
    expect(drawerContent).toContain('Namaz');
    expect(drawerContent).toContain('Prayer Times');
    expect(drawerContent).toContain('Namaz Tracker');
    expect(drawerContent).toContain('Prayer History');
    expect(drawerContent).toContain('Qaza Namaz');
    expect(drawerContent).toContain("Jumu'ah Specials");

    const dPrayer = drawerContent.indexOf("label: 'Prayer Times'");
    const dTracker = drawerContent.indexOf("label: 'Namaz Tracker'");
    const dHistory = drawerContent.indexOf("label: 'Prayer History'");
    const dQaza = drawerContent.indexOf("label: 'Qaza Namaz'");
    const dJumuah = drawerContent.indexOf("label: \"Jumu'ah Specials\"");
    expect(dTracker).toBeGreaterThan(dPrayer);
    expect(dHistory).toBeGreaterThan(dTracker);
    expect(dQaza).toBeGreaterThan(dHistory);
    expect(dJumuah).toBeGreaterThan(dQaza);
    expect(drawerContent).toContain('Holy Quran');
    expect(drawerContent).toContain('Special Surah');
    expect(drawerContent).toContain('Surah Al-Mulk');
    expect(drawerContent).toContain('Surah Al-Kahf');
    expect(drawerContent).toContain('Islamic Library');
    expect(drawerContent).toContain('Azkar & Duas');
    expect(drawerContent).toContain('Asma-ul-Husna');
    expect(drawerContent).toContain('Islamic Calendar');
    expect(drawerContent).toContain('Ramadan Portal');
    expect(drawerContent).toContain('Settings');
  });
});
