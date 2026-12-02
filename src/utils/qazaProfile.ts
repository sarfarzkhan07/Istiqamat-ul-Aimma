import { FEMALE_BULUGH_AGE, MALE_BULUGH_AGE } from './qazaCalculator';

export const APPWRITE_DATABASE_ID =
  process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '6ac4dcae002c33dcce06';
export const APPWRITE_USER_PROFILES_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_USER_PROFILES_COLLECTION_ID || '6ad8f3400025628037d3';
export const APPWRITE_USERS_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID || '6ace27570014be452006';
export const APPWRITE_QAZA_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_QAZA_COLLECTION_ID || '6ad8f3a7001a987de815';

export const SEEDED_QAZA_SIGNATURE = {
  fajr: 12,
  zuhr: 8,
  asr: 15,
  maghrib: 4,
  isha: 19,
  witr: 19,
  totalCompleted: 24,
} as const;

export function isSeededQazaDoc(doc: any): boolean {
  if (!doc) return false;
  return (
    doc.fajr === SEEDED_QAZA_SIGNATURE.fajr &&
    doc.zuhr === SEEDED_QAZA_SIGNATURE.zuhr &&
    doc.asr === SEEDED_QAZA_SIGNATURE.asr &&
    doc.maghrib === SEEDED_QAZA_SIGNATURE.maghrib &&
    doc.isha === SEEDED_QAZA_SIGNATURE.isha &&
    doc.witr === SEEDED_QAZA_SIGNATURE.witr &&
    (doc.totalCompleted ?? 0) === SEEDED_QAZA_SIGNATURE.totalCompleted
  );
}

export function formatQazaDocId(userId: string): string {
  return `qaza_${userId}`.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);
}

export function normalizeGenderAndBalighAge(opts: {
  gender?: unknown;
  balighAge?: unknown;
  birthdate?: string;
  bulughDate?: string;
}): { gender: 'female' | 'male'; balighAge: number } {
  const g = typeof opts.gender === 'string' ? opts.gender.trim().toLowerCase() : '';
  const ageNum = Number(opts.balighAge);

  if (g === 'female' || ageNum === FEMALE_BULUGH_AGE || ageNum === 9) {
    return { gender: 'female', balighAge: FEMALE_BULUGH_AGE };
  }
  if (g === 'male' || ageNum === MALE_BULUGH_AGE) {
    return { gender: 'male', balighAge: MALE_BULUGH_AGE };
  }

  if (opts.birthdate && opts.bulughDate) {
    const birthYear = parseInt(opts.birthdate.slice(0, 4), 10);
    const bulughYear = parseInt(opts.bulughDate.slice(0, 4), 10);
    if (Number.isFinite(birthYear) && Number.isFinite(bulughYear)) {
      const diff = bulughYear - birthYear;
      if (diff === FEMALE_BULUGH_AGE || diff === 9) {
        return { gender: 'female', balighAge: FEMALE_BULUGH_AGE };
      }
      if (diff === MALE_BULUGH_AGE || diff === 12) {
        return { gender: 'male', balighAge: diff };
      }
    }
  }

  return { gender: 'male', balighAge: MALE_BULUGH_AGE };
}
