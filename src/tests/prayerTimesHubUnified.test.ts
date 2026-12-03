import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Prayer Times, Namaz Tracker & Prayer History Unified Hub', () => {
  const prayerTimesPath = path.resolve(__dirname, '../views/PrayerTimes/PrayerTimesPage.tsx');
  const trackerPath = path.resolve(__dirname, '../views/Tracker/TrackerPage.tsx');
  const historyPath = path.resolve(__dirname, '../views/History/HistoryPage.tsx');
  const sidebarPath = path.resolve(__dirname, '../components/layout/Sidebar.tsx');
  const componentsCssPath = path.resolve(__dirname, '../styles/components.css');

  it('1. PrayerTimesPage contains Switcher Tabs for Prayer Times, Namaz Tracker, Prayer History, and Qaza Namaz', () => {
    const pageCode = fs.readFileSync(prayerTimesPath, 'utf-8');

    // Tab switcher container & buttons
    expect(pageCode).toContain('pt-hub-tabs-container');
    expect(pageCode).toContain('Prayer Times');
    expect(pageCode).toContain('Namaz Tracker');
    expect(pageCode).toContain('Prayer History');
    expect(pageCode).toContain('Qaza Namaz');

    // Embedding of modular sections
    expect(pageCode).toContain('NamazTrackerSection');
    expect(pageCode).toContain('PrayerHistorySection');
    expect(pageCode).toContain('QazaTrackerSection');
  });

  it('2. TrackerPage, HistoryPage, and QazaPage connect to unified PrayerTimesPage', () => {
    const trackerCode = fs.readFileSync(trackerPath, 'utf-8');
    const historyCode = fs.readFileSync(historyPath, 'utf-8');
    const qazaPath = path.resolve(__dirname, '../views/Qaza/QazaPage.tsx');
    const qazaCode = fs.readFileSync(qazaPath, 'utf-8');

    expect(trackerCode).toContain('PrayerTimesPage');
    expect(trackerCode).toContain('defaultTab="tracker"');

    expect(historyCode).toContain('PrayerTimesPage');
    expect(historyCode).toContain('defaultTab="history"');

    expect(qazaCode).toContain('PrayerTimesPage');
    expect(qazaCode).toContain('defaultTab="qaza"');
  });

  it('3. Desktop Sidebar binds all 4 Namaz pages line-wise with Jumu\'ah Specials last', () => {
    const sidebarCode = fs.readFileSync(sidebarPath, 'utf-8');
    const prayerIdx = sidebarCode.indexOf("label: 'Prayer Times'");
    const trackerIdx = sidebarCode.indexOf("label: 'Namaz Tracker'");
    const historyIdx = sidebarCode.indexOf("label: 'Prayer History'");
    const qazaIdx = sidebarCode.indexOf("label: 'Qaza Namaz'");
    const jumuahIdx = sidebarCode.indexOf("label: \"Jumu'ah Specials\"");

    expect(prayerIdx).toBeGreaterThan(-1);
    expect(trackerIdx).toBeGreaterThan(prayerIdx);
    expect(historyIdx).toBeGreaterThan(trackerIdx);
    expect(qazaIdx).toBeGreaterThan(historyIdx);
    expect(jumuahIdx).toBeGreaterThan(qazaIdx);

    expect(sidebarCode).toContain('isNamazSubItemActive');
    expect(sidebarCode).toContain("currentPath === '/tracker'");
    expect(sidebarCode).toContain("currentPath === '/history'");

    const pageCode = fs.readFileSync(prayerTimesPath, 'utf-8');
    expect(pageCode).not.toContain('id="prayer-view-select"');
  });

  it('4. CSS defines responsive styling for pt-hub-cards-grid and pt-smart-card', () => {
    const cssContent = fs.readFileSync(componentsCssPath, 'utf-8');

    expect(cssContent).toContain('.pt-hub-cards-grid');
    expect(cssContent).toContain('.pt-smart-card');
    expect(cssContent).toContain('.pt-smart-card.active');
    expect(cssContent).toContain('.pt-hub-tabs-container');
    expect(cssContent).toContain('.pt-date-stepper-group');
    expect(cssContent).toContain('.pt-toolbar-actions-group');
    expect(cssContent).toContain('.pt-prayer-row-times');
  });
});
