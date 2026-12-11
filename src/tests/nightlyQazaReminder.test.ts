import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  getNightlyQazaReminderInfo,
  NIGHTLY_REMINDER_HOUR,
  NIGHTLY_REMINDER_MINUTE,
} from '../components/prayer/NightlyQazaReminderPopup';

const ROOT = path.resolve(__dirname, '../..');

describe('NightlyQazaReminderPopup (9:30 PM Reminder)', () => {
  it('uses exact 21:30 (9:30 PM) cutoff', () => {
    expect(NIGHTLY_REMINDER_HOUR).toBe(21);
    expect(NIGHTLY_REMINDER_MINUTE).toBe(30);
  });

  it('does not show before 9:30 PM even if prayers are unlogged or missed', () => {
    const beforeCutoff = new Date(2026, 11, 11, 21, 29, 0);
    const res = getNightlyQazaReminderInfo(beforeCutoff, { fajr: 'MISSED' });
    expect(res.isPastCutoff).toBe(false);
    expect(res.shouldShow).toBe(false);
  });

  it('shows at or after 9:30 PM when any prayer today is MISSED or QAZA', () => {
    const atCutoff = new Date(2026, 11, 11, 21, 30, 0);
    const res = getNightlyQazaReminderInfo(atCutoff, {
      fajr: 'ADA',
      zuhr: 'QAZA',
      asr: 'ADA',
      maghrib: 'MISSED',
      isha: 'ADA',
    });
    expect(res.isPastCutoff).toBe(true);
    expect(res.shouldShow).toBe(true);
    expect(res.missedPrayers).toEqual(['Zuhr', 'Maghrib']);
    expect(res.untrackedPrayers).toEqual([]);
  });

  it('shows at or after 9:30 PM when prayers today have not been logged yet', () => {
    const atNight = new Date(2026, 11, 11, 22, 15, 0);
    const res = getNightlyQazaReminderInfo(atNight, {
      fajr: 'ADA',
      zuhr: 'ADA',
    });
    expect(res.shouldShow).toBe(true);
    expect(res.untrackedPrayers).toEqual(['Asr', 'Maghrib', 'Isha']);
  });

  it('stays hidden after 9:30 PM if all 5 prayers today are completed/covered', () => {
    const atCutoff = new Date(2026, 11, 11, 21, 30, 0);
    const res = getNightlyQazaReminderInfo(atCutoff, {
      fajr: 'ADA',
      zuhr: 'ADA',
      asr: 'SAFAR',
      maghrib: 'ADA',
      isha: 'EXCUSED',
    });
    expect(res.isPastCutoff).toBe(true);
    expect(res.shouldShow).toBe(false);
  });

  it('mounts NightlyQazaReminderPopup globally inside App.tsx without an infinite effect loop', () => {
    const appSource = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
    const popupSource = fs.readFileSync(
      path.join(ROOT, 'src/components/prayer/NightlyQazaReminderPopup.tsx'),
      'utf8'
    );
    expect(appSource).toContain('NightlyQazaReminderPopup');
    expect(popupSource).toContain('}, []);');
    expect(popupSource).not.toContain('}, [now]);');
  });
});
