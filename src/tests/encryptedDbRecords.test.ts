import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  buildEncryptedStorageDocument,
  decryptSensitivePayload,
  hydrateDecryptedStorageDocument,
  isEncryptedPayloadToken,
} from '../lib/recordCrypto';

const PRAYER_LOGS_COL = process.env.NEXT_PUBLIC_APPWRITE_PRAYER_LOGS_COLLECTION_ID || '6ad8f4490003905f4f24';
const QAZA_COL = process.env.NEXT_PUBLIC_APPWRITE_QAZA_COLLECTION_ID || '6ad8f3a7001a987de815';
const TASBEEH_COL = process.env.NEXT_PUBLIC_APPWRITE_TASBEEH_COLLECTION_ID || '6b0c3adf0027e18e1c99';

describe('AES-256-GCM Encrypted Storage for Qaza, Prayer Logs & Tasbeeh', () => {
  const prevDataKey = process.env.DATA_ENCRYPTION_KEY;

  beforeEach(() => {
    process.env.DATA_ENCRYPTION_KEY = 'vitest-secret-key-for-record-encryption-32b';
  });

  afterEach(() => {
    if (prevDataKey === undefined) {
      delete process.env.DATA_ENCRYPTION_KEY;
    } else {
      process.env.DATA_ENCRYPTION_KEY = prevDataKey;
    }
  });

  it('encrypts Qaza integers into an opaque string without storing plain integers in DB document', () => {
    const plain = {
      userId: 'user_123',
      fajr: 2663,
      zuhr: 2663,
      asr: 2660,
      maghrib: 2661,
      isha: 2662,
      witr: 2663,
      dailyTarget: 5,
      totalCompleted: 14,
      updatedAt: '2026-12-10T10:00:00.000Z',
    };

    const stored = buildEncryptedStorageDocument(QAZA_COL, 'user_123', plain);

    expect(Object.keys(stored).sort()).toEqual(['encryptedPayload', 'updatedAt', 'userId']);
    expect(stored.fajr).toBeUndefined();
    expect(stored.zuhr).toBeUndefined();
    expect(stored.totalCompleted).toBeUndefined();
    expect(isEncryptedPayloadToken(stored.encryptedPayload)).toBe(true);
    expect(stored.encryptedPayload).not.toContain('2663');
    expect(stored.encryptedPayload).not.toContain('fajr');

    const stored2 = buildEncryptedStorageDocument(QAZA_COL, 'user_123', plain);
    expect(stored2.encryptedPayload).not.toBe(stored.encryptedPayload);

    const hydrated = hydrateDecryptedStorageDocument(QAZA_COL, stored, 'user_123');
    expect(hydrated?.fajr).toBe(2663);
    expect(hydrated?.asr).toBe(2660);
    expect(hydrated?.dailyTarget).toBe(5);
    expect(hydrated?.totalCompleted).toBe(14);
    expect(hydrated?.encryptedPayload).toBeUndefined();
  });

  it('encrypts daily ADA/QAZA prayer statuses and safarQazaFlags without exposing status text in DB', () => {
    const plain = {
      userId: 'user_abc',
      date: '2026-12-10',
      fajr: 'ADA',
      zuhr: 'ADA',
      asr: 'QAZA',
      maghrib: 'MISSED',
      isha: 'PENDING',
      safarQazaFlags: JSON.stringify({ asr: true }),
      updatedAt: '2026-12-10T10:00:00.000Z',
    };

    const stored = buildEncryptedStorageDocument(PRAYER_LOGS_COL, 'user_abc', plain);

    expect(Object.keys(stored).sort()).toEqual(['date', 'encryptedPayload', 'updatedAt', 'userId']);
    expect(stored.fajr).toBeUndefined();
    expect(stored.asr).toBeUndefined();
    expect(stored.safarQazaFlags).toBeUndefined();
    expect(isEncryptedPayloadToken(stored.encryptedPayload)).toBe(true);
    expect(stored.encryptedPayload).not.toContain('ADA');
    expect(stored.encryptedPayload).not.toContain('QAZA');
    expect(stored.encryptedPayload).not.toContain('MISSED');

    const hydrated = hydrateDecryptedStorageDocument(PRAYER_LOGS_COL, stored, 'user_abc');
    expect(hydrated?.date).toBe('2026-12-10');
    expect(hydrated?.fajr).toBe('ADA');
    expect(hydrated?.asr).toBe('QAZA');
    expect(hydrated?.maghrib).toBe('MISSED');
    expect(hydrated?.isha).toBe('PENDING');
    expect(hydrated?.safarQazaFlags).toBe('{"asr":true}');
  });

  it('encrypts Tasbeeh count, target and dhikrName and rejects tampered/wrong-user decryption', () => {
    const stored = buildEncryptedStorageDocument(TASBEEH_COL, 'user_tasbeeh', {
      userId: 'user_tasbeeh',
      count: 4789,
      target: 100,
      dhikrName: 'SubhanAllahi wa bihamdihi',
    });

    expect(Object.keys(stored).sort()).toEqual(['encryptedPayload', 'updatedAt', 'userId']);
    expect(stored.count).toBeUndefined();
    expect(stored.dhikrName).toBeUndefined();
    expect(stored.encryptedPayload).not.toContain('4789');
    expect(stored.encryptedPayload).not.toContain('SubhanAllahi');

    const hydrated = hydrateDecryptedStorageDocument(TASBEEH_COL, stored, 'user_tasbeeh');
    expect(hydrated?.count).toBe(4789);
    expect(hydrated?.target).toBe(100);
    expect(hydrated?.dhikrName).toBe('SubhanAllahi wa bihamdihi');

    expect(() =>
      decryptSensitivePayload(TASBEEH_COL, 'different_user', stored.encryptedPayload)
    ).toThrow();
    expect(() =>
      decryptSensitivePayload(QAZA_COL, 'user_tasbeeh', stored.encryptedPayload)
    ).toThrow();

    const tampered = stored.encryptedPayload.slice(0, -2) + 'AA';
    expect(() => decryptSensitivePayload(TASBEEH_COL, 'user_tasbeeh', tampered)).toThrow();
  });

  it('verifies all API routes handling Qaza, Prayer Logs & Tasbeeh enforce record encryption', () => {
    const appwriteDataCode = fs.readFileSync(
      path.resolve(__dirname, '../app/api/appwrite-data/route.ts'),
      'utf-8'
    );
    const registerCode = fs.readFileSync(
      path.resolve(__dirname, '../app/api/auth/register/route.ts'),
      'utf-8'
    );
    const meCode = fs.readFileSync(
      path.resolve(__dirname, '../app/api/auth/me/route.ts'),
      'utf-8'
    );

    expect(appwriteDataCode).toContain('buildEncryptedStorageDocument');
    expect(appwriteDataCode).toContain('hydrateDecryptedStorageDocument');
    expect(registerCode).toContain('buildEncryptedStorageDocument');
    expect(meCode).toContain('hydrateDecryptedStorageDocument');
  });
});
