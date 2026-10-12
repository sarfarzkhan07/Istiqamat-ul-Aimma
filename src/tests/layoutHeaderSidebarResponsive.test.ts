import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Header, Sidebar Hover & Responsive Card Layout Verification', () => {
  const headerPath = path.resolve(__dirname, '../components/layout/Header.tsx');
  const sidebarPath = path.resolve(__dirname, '../components/layout/Sidebar.tsx');
  const dashboardPath = path.resolve(__dirname, '../views/Dashboard/DashboardPage.tsx');
  const layoutCssPath = path.resolve(__dirname, '../styles/layout.css');

  it('1. Header does not repeat logo and brand on desktop/iPad, and hamburger is mobile-only', () => {
    const headerCode = fs.readFileSync(headerPath, 'utf-8');
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');

    // Hamburger button has mobile-only class
    expect(headerCode).toContain('header-hamburger-mobile');
    // Brand link in header has mobile-only class
    expect(headerCode).toContain('header-brand-mobile-only');
    // Desktop breadcrumb/page title trail is present
    expect(headerCode).toContain('header-desktop-title-trail');

    // CSS strictly hides hamburger and brand link on desktop and iPad (>= 768px)
    expect(layoutCss).toContain('.header-hamburger-mobile');
    expect(layoutCss).toContain('.header-brand-mobile-only');
    expect(layoutCss).toContain('.header-desktop-title-trail');
    expect(layoutCss).toMatch(/@media\s*\(\s*min-width:\s*768px\s*\)[\s\S]*\.header-hamburger-mobile\s*\{\s*display:\s*none\s*!important/);
    expect(layoutCss).toMatch(/@media\s*\(\s*min-width:\s*768px\s*\)[\s\S]*\.header-brand-mobile-only\s*\{\s*display:\s*none\s*!important/);
  });

  it('2. Mobile bottom navigation is strictly hidden on desktop & iPad', () => {
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');
    // Default or min-width: 768px hides mobile-nav-bar
    expect(layoutCss).toMatch(/\.mobile-nav-bar\s*\{[\s\S]*display:\s*none\s*!important/);
    expect(layoutCss).toMatch(/@media\s*\(\s*min-width:\s*768px\s*\)[\s\S]*\.mobile-nav-bar[\s\S]*display:\s*none\s*!important/);
  });

  it('3. Desktop Sidebar implements hover-to-expand rail behavior', () => {
    const sidebarCode = fs.readFileSync(sidebarPath, 'utf-8');
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');

    // Sidebar has proper semantic container classes
    expect(sidebarCode).toContain('sidebar-brand-wrapper');
    expect(sidebarCode).toContain('sidebar-brand-logo-badge');
    expect(sidebarCode).toContain('sidebar-brand-text');
    expect(sidebarCode).toContain('nav-item-icon');
    expect(sidebarCode).toContain('nav-item-label');

    // CSS defines rail width, expanded width, and hover expansion
    expect(layoutCss).toContain('--sidebar-rail-width: 72px;');
    expect(layoutCss).toContain('--sidebar-expanded-width: 254px;');
    expect(layoutCss).toContain('.sidebar:hover');
    expect(layoutCss).toContain('.sidebar:focus-within');
  });

  it('4. Practice Cards Grid maintains consistent, balanced sizing across all devices', () => {
    const dashboardCode = fs.readFileSync(dashboardPath, 'utf-8');
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');

    // Dashboard uses the practice grid class
    expect(dashboardCode).toContain('dashboard-practice-grid');

    // CSS defines 3 columns on desktop, responsive for tablet & mobile
    expect(layoutCss).toContain('.dashboard-practice-grid');
    expect(layoutCss).toMatch(/grid-template-columns:\s*repeat\(3,\s*1fr\)/);
    expect(layoutCss).toMatch(/@media\s*\(\s*max-width:\s*767px\s*\)[\s\S]*\.dashboard-practice-grid[\s\S]*grid-template-columns:\s*1fr/);
  });
});
