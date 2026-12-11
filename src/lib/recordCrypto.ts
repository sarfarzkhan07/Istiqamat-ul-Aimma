import crypto from 'crypto';
import {
  APPWRITE_QAZA_COLLECTION_ID,
} from '../utils/qazaProfile';

const PRAYER_LOGS_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_PRAYER_LOGS_COLLECTION_ID || '6ad8f4490003905f4f24';
const QAZA_COLLECTION_ID = APPWRITE_QAZA_COLLECTION_ID;
const TASBEEH_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_TASBEEH_COLLECTION_ID || '6b0c3adf0027e18e1c99';
const PROJECT_ID =
  process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755';

const CIPHER_PREFIX = 'enc:v1:';
const IV_LENGTH = 12;

export const PROTECTED_RECORD_COLLECTIONS = new Set<string>([
  PRAYER_LOGS_COLLECTION_ID,
  QAZA_COLLECTION_ID,
  TASBEEH_COLLECTION_ID,
]);

function getCipherKey(): Buffer {
  const secret =
    process.env.DATA_ENCRYPTION_KEY?.trim() ||
    process.env.APPWRITE_API_KEY?.trim() ||
    '';

  if (!secret) {
    throw new Error('Server record encryption secret is not configured.');
  }

  return crypto
    .createHmac('sha256', secret)
    .update(`istiqamat-ul-aimma::record-cipher::v1::${PROJECT_ID}`)
    .digest();
}

function buildAad(collectionId: string, ownerUserId: string): Buffer {
  return Buffer.from(`${collectionId}:${ownerUserId}`, 'utf8');
}

export function isProtectedRecordCollection(collectionId: string): boolean {
  return PROTECTED_RECORD_COLLECTIONS.has(collectionId);
}

export function isEncryptedPayloadToken(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(CIPHER_PREFIX);
}

export function encryptSensitivePayload(
  collectionId: string,
  ownerUserId: string,
  payload: Record<string, unknown>
): string {
  if (!ownerUserId) {
    throw new Error('Authenticated user ID is required to encrypt record.');
  }

  const key = getCipherKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(buildAad(collectionId, ownerUserId));

  const plaintext = Buffer.from(JSON.stringify(payload), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${CIPHER_PREFIX}${iv.toString('base64url')}.${authTag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

export function decryptSensitivePayload<T = Record<string, any>>(
  collectionId: string,
  ownerUserId: string,
  token: string
): T {
  if (!isEncryptedPayloadToken(token)) {
    throw new Error('Invalid encrypted payload token.');
  }
  if (!ownerUserId) {
    throw new Error('Authenticated user ID is required to decrypt record.');
  }

  const encoded = token.slice(CIPHER_PREFIX.length);
  const parts = encoded.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed encrypted payload token.');
  }

  const [ivB64, tagB64, dataB64] = parts;
  const iv = Buffer.from(ivB64, 'base64url');
  const authTag = Buffer.from(tagB64, 'base64url');
  const ciphertext = Buffer.from(dataB64, 'base64url');

  const key = getCipherKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAAD(buildAad(collectionId, ownerUserId));
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return JSON.parse(decrypted.toString('utf8')) as T;
}

const VALID_STATUSES = new Set(['NONE', 'PENDING', 'ADA', 'QAZA', 'MISSED', 'EXCUSED']);

function normalizePrayerStatus(value: unknown): string {
  const s = typeof value === 'string' ? value.trim().toUpperCase() : 'NONE';
  return VALID_STATUSES.has(s) ? s : 'NONE';
}

function toNonNegInt(value: unknown, fallback: number = 0): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
}

export const PROTECTED_FIELD_KEYS_BY_COLLECTION: Record<string, string[]> = {
  [PRAYER_LOGS_COLLECTION_ID]: ['fajr', 'zuhr', 'asr', 'maghrib', 'isha', 'safarQazaFlags'],
  [QAZA_COLLECTION_ID]: [
    'fajr',
    'zuhr',
    'asr',
    'maghrib',
    'isha',
    'witr',
    'dailyTarget',
    'totalCompleted',
  ],
  [TASBEEH_COLLECTION_ID]: ['count', 'target', 'dhikrName'],
};

function normalizeProtectedFields(
  collectionId: string,
  source: Record<string, unknown>
): Record<string, unknown> {
  if (collectionId === PRAYER_LOGS_COLLECTION_ID) {
    return {
      fajr: normalizePrayerStatus(source.fajr),
      zuhr: normalizePrayerStatus(source.zuhr),
      asr: normalizePrayerStatus(source.asr),
      maghrib: normalizePrayerStatus(source.maghrib),
      isha: normalizePrayerStatus(source.isha),
      safarQazaFlags:
        typeof source.safarQazaFlags === 'string'
          ? source.safarQazaFlags
          : JSON.stringify(source.safarQazaFlags || {}),
    };
  }

  if (collectionId === QAZA_COLLECTION_ID) {
    return {
      fajr: toNonNegInt(source.fajr, 0),
      zuhr: toNonNegInt(source.zuhr, 0),
      asr: toNonNegInt(source.asr, 0),
      maghrib: toNonNegInt(source.maghrib, 0),
      isha: toNonNegInt(source.isha, 0),
      witr: toNonNegInt(source.witr, 0),
      dailyTarget: Math.max(1, toNonNegInt(source.dailyTarget, 3)),
      totalCompleted: toNonNegInt(source.totalCompleted, 0),
    };
  }

  if (collectionId === TASBEEH_COLLECTION_ID) {
    return {
      count: toNonNegInt(source.count, 0),
      target: Math.max(1, toNonNegInt(source.target, 100)),
      dhikrName:
        typeof source.dhikrName === 'string' && source.dhikrName.trim()
          ? source.dhikrName.trim()
          : 'SubhanAllahi wa bihamdihi',
    };
  }

  return source;
}

/**
 * Converts a plaintext database write payload into an encrypted Appwrite document
 * for Prayer Logs, Qaza Summary, or Tasbeeh collections so zero raw integers or
 * prayer statuses ("ADA"/"QAZA") ever sit unencrypted in Appwrite.
 */
export function buildEncryptedStorageDocument(
  collectionId: string,
  ownerUserId: string,
  plainData: Record<string, any>
): Record<string, any> {
  if (!isProtectedRecordCollection(collectionId)) {
    return plainData;
  }

  const normalizedSecretFields = normalizeProtectedFields(collectionId, plainData);
  const encryptedPayload = encryptSensitivePayload(
    collectionId,
    ownerUserId,
    normalizedSecretFields
  );

  const storageDoc: Record<string, any> = {
    userId: ownerUserId,
    encryptedPayload,
    updatedAt:
      typeof plainData.updatedAt === 'string' && plainData.updatedAt
        ? plainData.updatedAt
        : new Date().toISOString(),
  };

  if (collectionId === PRAYER_LOGS_COLLECTION_ID && typeof plainData.date === 'string') {
    storageDoc.date = plainData.date;
  }

  return storageDoc;
}

/**
 * Hydrates a stored Appwrite document by decrypting `encryptedPayload` and
 * restoring plain fields in memory for authenticated API responses.
 */
export function hydrateDecryptedStorageDocument<T extends Record<string, any>>(
  collectionId: string,
  doc: T | null | undefined,
  ownerUserIdFallback?: string
): T | null | undefined {
  if (!doc || !isProtectedRecordCollection(collectionId)) {
    return doc;
  }

  const ownerUserId =
    (typeof doc.userId === 'string' && doc.userId.trim()) ||
    ownerUserIdFallback ||
    '';

  if (isEncryptedPayloadToken(doc.encryptedPayload)) {
    const decrypted = decryptSensitivePayload<Record<string, any>>(
      collectionId,
      ownerUserId,
      doc.encryptedPayload
    );
    const { encryptedPayload: _hidden, ...rest } = doc;
    return {
      ...rest,
      ...normalizeProtectedFields(collectionId, decrypted),
    } as T;
  }

  return doc;
}
