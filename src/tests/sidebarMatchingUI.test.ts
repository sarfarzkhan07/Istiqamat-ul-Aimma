import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Sidebar UI Matching Website Design Language', () => {
  const rootDir = process.cwd();
  const sidebarPath = path.join(rootDir, 'src/components/layout/Sidebar.tsx');
  const layoutCssPath = path.join(rootDir, 'src/styles/layout.css');

  it('1. Sidebar rail boundary has architectural border and soft elevation', () => {
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');
    expect(layoutCss).toContain('border-right: 1px solid var(--border-subtle);');
    expect(layoutCss).toContain('--sidebar-rail-width: 72px;');
    expect(layoutCss).toContain('--sidebar-expanded-width: 254px;');
  });

  it('2. Nav items in rail mode use soft neumorphic tiles (46px, 14px radius, raised shadow)', () => {
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');
    expect(layoutCss).toContain('width: 46px !important;');
    expect(layoutCss).toContain('height: 46px !important;');
    expect(layoutCss).toContain('border-radius: 14px !important;');
    expect(layoutCss).toContain('margin: 0 auto 6px !important;');
  });

  it('3. Active nav items match website signature emerald & gold aesthetic', () => {
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');
    expect(layoutCss).toMatch(/\.sidebar\s+\.nav-item\.active\s*\{[\s\S]*background-color:\s*#1E3A2F/);
    expect(layoutCss).toMatch(/\.sidebar\s+\.nav-item\.active\s*\{[\s\S]*color:\s*#FFFFFF/);
  });

  it('4. Expanded mode smoothly transitions to full capsule pills with 9999px radius', () => {
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');
    expect(layoutCss).toMatch(/\.sidebar:hover\s+\.nav-item[\s\S]*border-radius:\s*9999px/);
    expect(layoutCss).toMatch(/\.sidebar:hover\s+\.nav-item[\s\S]*padding:\s*10px\s*16px/);
  });

  it('5. Footer features matching settings & theme toggle neumorphic tiles', () => {
    const sidebarContent = fs.readFileSync(sidebarPath, 'utf-8');
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');

    expect(sidebarContent).toContain('sidebar-footer-settings-btn');
    expect(sidebarContent).toContain('sidebar-footer-theme-btn');
    expect(layoutCss).toContain('.sidebar-footer-settings-btn');
    expect(layoutCss).toContain('.sidebar-footer-theme-btn');
  });

  it('6. Closed sidebar rail centers Home icon with clean top padding', () => {
    const layoutCss = fs.readFileSync(layoutCssPath, 'utf-8');
    expect(layoutCss).toContain('padding: 14px 0 !important;');
  });

  it('7. Mobile hamburger menu drawer uses matching capsule pills and emerald/gold styling', () => {
    const drawerPath = path.join(rootDir, 'src/components/layout/HamburgerMenuDrawer.tsx');
    const drawerContent = fs.readFileSync(drawerPath, 'utf-8');

    expect(drawerContent).toContain("backgroundColor: isActive ? '#1E3A2F'");
    expect(drawerContent).toContain("border: isActive");
    expect(drawerContent).toContain("'1.5px solid var(--brand-gold, #C5A059)'");
    expect(drawerContent).toContain("borderRadius: 9999");
    expect(drawerContent).toMatch(/padding:\s*'[0-9]+px 16px'/);
  });
});
