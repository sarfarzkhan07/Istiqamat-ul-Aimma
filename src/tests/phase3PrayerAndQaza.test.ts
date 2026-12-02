import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { calculateQazaBacklogFromBirthdate } from '../utils/qazaCalculator';

describe('Phase 3: Prayer Times, Madhab Selector, User Birthdate & Qaza Tracker', () => {
  const rootDir = process.cwd();

  it('1. Verifies Qibla Finder is completely removed from routes and views', () => {
    const appRoutesPath = path.join(rootDir, 'src/routes/AppRoutes.tsx');
    const routesContent = fs.readFileSync(appRoutesPath, 'utf-8');
    expect(routesContent).not.toContain('/qibla');
    expect(routesContent).not.toContain('QiblaPage');

    const viewsIndexPath = path.join(rootDir, 'src/views/index.ts');
    const viewsIndexContent = fs.readFileSync(viewsIndexPath, 'utf-8');
    expect(viewsIndexContent).not.toContain('QiblaPage');

    const qiblaDir = path.join(rootDir, 'src/views/Qibla');
    expect(fs.existsSync(qiblaDir)).toBe(false);

    const dashboardPath = path.join(rootDir, 'src/views/Dashboard/DashboardPage.tsx');
    const dashboardContent = fs.readFileSync(dashboardPath, 'utf-8');
    expect(dashboardContent).not.toContain('Qibla Finder');
  });

  it('2. Verifies Madhab selector only retains Hanafi and Shafi', () => {
    const ptPagePath = path.join(rootDir, 'src/views/PrayerTimes/PrayerTimesPage.tsx');
    const ptContent = fs.readFileSync(ptPagePath, 'utf-8');
    expect(ptContent).toContain("id: 'hanafi', name: 'Hanafi'");
    expect(ptContent).toContain("id: 'shafii', name: \"Shafi'i\"");
    expect(ptContent).not.toContain("id: 'maliki'");
    expect(ptContent).not.toContain("id: 'hanbali'");

    const selectorPath = path.join(rootDir, 'src/components/prayer/MadhhabSelector.tsx');
    const selectorContent = fs.readFileSync(selectorPath, 'utf-8');
    expect(selectorContent).toContain("'hanafi'");
    expect(selectorContent).toContain("'shafii'");
    expect(selectorContent).not.toContain("'maliki'");
    expect(selectorContent).not.toContain("'hanbali'");
  });

  it('3. Verifies 5 Fard prayers in row layout: Prayer name - Start time - Until time', () => {
    const ptPagePath = path.join(rootDir, 'src/views/PrayerTimes/PrayerTimesPage.tsx');
    const ptContent = fs.readFileSync(ptPagePath, 'utf-8');
    expect(ptContent).toContain("Today's Five Fard Prayers");
    expect(ptContent).toContain('pt-prayer-row');
    expect(ptContent).toContain('Start Time');
    expect(ptContent).toContain('Until');
  });

  it('4. Verifies collapsible More Timings dropdown reveals 7 specified timings', () => {
    const ptPagePath = path.join(rootDir, 'src/views/PrayerTimes/PrayerTimesPage.tsx');
    const ptContent = fs.readFileSync(ptPagePath, 'utf-8');
    expect(ptContent).toContain('showMoreTimings');
    expect(ptContent).toContain('More Timings (Sunrise, Ishraq, Chasht, Zawal, Sunset, Tahajjud, Jumu\'ah)');
    expect(ptContent).toContain('Sunrise / Tulu (Makrooh)');
    expect(ptContent).toContain('Ishraq');
    expect(ptContent).toContain('Chasht');
    expect(ptContent).toContain('Zawal (Makrooh)');
    expect(ptContent).toContain('Sunset / Ghurub (Makrooh)');
    expect(ptContent).toContain('Tahajjud');
    expect(ptContent).toContain("Jumu'ah");
  });

  it('5. Computes Qaza backlog accurately from birthdate and baligh age', () => {
    // Test a fixed date of birth: 20 years ago
    const now = new Date();
    const twentyYearsAgo = new Date(now.getFullYear() - 20, now.getMonth(), now.getDate());
    const birthdateStr = twentyYearsAgo.toISOString().split('T')[0];

    const result = calculateQazaBacklogFromBirthdate(birthdateStr, 15);
    // 20 - 15 = 5 years elapsed ~ 1825 or 1826 days
    expect(result.elapsedDays).toBeGreaterThanOrEqual(1820);
    expect(result.elapsedDays).toBeLessThanOrEqual(1830);
    expect(result.summary.fajr).toBe(result.elapsedDays);
    expect(result.summary.zuhr).toBe(result.elapsedDays);
    expect(result.summary.asr).toBe(result.elapsedDays);
    expect(result.summary.maghrib).toBe(result.elapsedDays);
    expect(result.summary.isha).toBe(result.elapsedDays);
    expect(result.summary.witr).toBe(result.elapsedDays);
  });

  it('6. Verifies Library and Kanzul Iman detail buttons have explicit white text', () => {
    const libraryPath = path.join(rootDir, 'src/views/Library/LibraryPage.tsx');
    const libraryContent = fs.readFileSync(libraryPath, 'utf-8');
    expect(libraryContent).toContain('color: \'#FFFFFF\'');
    expect(libraryContent).toContain('<span style={{ color: \'#FFFFFF\' }}>Ask Library AI</span>');
    expect(libraryContent).not.toContain('FEATURED RESOURCE');

    const detailPath = path.join(rootDir, 'src/views/Library/BookDetailPage.tsx');
    const detailContent = fs.readFileSync(detailPath, 'utf-8');
    expect(detailContent).toContain('<span style={{ color: \'#FFFFFF\' }}>📖 Kanzul Iman Reading</span>');
  });

  it('7. Verifies shadows have been softened with no blinding white glare', () => {
    const varsPath = path.join(rootDir, 'src/styles/variables.css');
    const varsContent = fs.readFileSync(varsPath, 'utf-8');
    // Ensure no harsh white glare (-2px -2px with 0.65+ opacity)
    expect(varsContent).not.toContain('-2px -2px 8px rgba(255, 255, 255, 0.65)');
    expect(varsContent).not.toContain('-2px -2px 10px rgba(255, 255, 255, 0.70)');
  });
});
