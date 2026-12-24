import { NextRequest, NextResponse } from 'next/server';
import { createSessionClient, SESSION_COOKIE_NAME } from '@/lib/appwrite-server';
import { hydrateDecryptedStorageDocument } from '@/lib/recordCrypto';
import { calculateQazaBacklogFromBirthdate } from '@/utils/qazaCalculator';
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_QAZA_COLLECTION_ID,
  APPWRITE_USER_PROFILES_COLLECTION_ID,
  formatQazaDocId,
  isSeededQazaDoc,
  normalizeGenderAndBalighAge,
} from '@/utils/qazaProfile';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!secret) {
    const res = NextResponse.json({ error: 'No session cookie found' }, { status: 401 });
    res.cookies.set('islamic_prayer_has_session', '', {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 0,
    });
    return res;
  }

  try {
    const { account, databases } = createSessionClient(secret);
    const user = await account.get();

    if (!user.emailVerification) {
      await account.deleteSession({ sessionId: 'current' }).catch(() => {});
      const unverifiedRes = NextResponse.json(
        {
          error: 'Please verify your email address before signing in.',
          type: 'email_not_verified',
          requiresVerification: true,
        },
        { status: 401 }
      );
      unverifiedRes.cookies.set(SESSION_COOKIE_NAME, '', {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 0,
      });
      unverifiedRes.cookies.set('islamic_prayer_has_session', '', {
        path: '/',
        httpOnly: false,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 0,
      });
      return unverifiedRes;
    }

    // Hydrate saved DOB/gender profile and Qaza summary alongside the session
    const [profileDoc, rawQazaDoc] = await Promise.all([
      databases
        .getDocument(APPWRITE_DATABASE_ID, APPWRITE_USER_PROFILES_COLLECTION_ID, user.$id)
        .catch(() => null),
      databases
        .getDocument(APPWRITE_DATABASE_ID, APPWRITE_QAZA_COLLECTION_ID, formatQazaDocId(user.$id))
        .catch(() => null),
    ]);

    const qazaDoc = rawQazaDoc
      ? (() => {
          try {
            return hydrateDecryptedStorageDocument(
              APPWRITE_QAZA_COLLECTION_ID,
              rawQazaDoc as Record<string, any>,
              user.$id
            );
          } catch {
            return null;
          }
        })()
      : null;

    const rawBirthdate =
      (typeof (profileDoc as any)?.birthdate === 'string' && (profileDoc as any).birthdate.trim()) ||
      (typeof (user.prefs as any)?.birthdate === 'string' && (user.prefs as any).birthdate.trim()) ||
      '';
    const rawBulughDate =
      typeof (profileDoc as any)?.bulughDate === 'string' ? (profileDoc as any).bulughDate.trim() : '';

    const { gender, balighAge } = normalizeGenderAndBalighAge({
      gender: (profileDoc as any)?.gender ?? (user.prefs as any)?.gender,
      balighAge: (user.prefs as any)?.balighAge,
      birthdate: rawBirthdate || undefined,
      bulughDate: rawBulughDate || undefined,
    });

    const profile = rawBirthdate
      ? {
          birthdate: rawBirthdate,
          bulughDate: rawBulughDate || calculateQazaBacklogFromBirthdate(rawBirthdate, balighAge).bulughDate,
          gender,
          balighAge,
        }
      : null;

    let qaza: Record<string, number> | null = null;
    if (qazaDoc && !isSeededQazaDoc(qazaDoc)) {
      qaza = {
        fajr: (qazaDoc as any).fajr ?? 0,
        zuhr: (qazaDoc as any).zuhr ?? 0,
        asr: (qazaDoc as any).asr ?? 0,
        maghrib: (qazaDoc as any).maghrib ?? 0,
        isha: (qazaDoc as any).isha ?? 0,
        witr: (qazaDoc as any).witr ?? 0,
        dailyTarget: (qazaDoc as any).dailyTarget ?? 3,
        totalCompleted: (qazaDoc as any).totalCompleted ?? 0,
      };
    } else if (profile?.birthdate) {
      const calc = calculateQazaBacklogFromBirthdate(profile.birthdate, profile.balighAge);
      qaza = {
        ...calc.summary,
        dailyTarget: 3,
        totalCompleted: 0,
      };
    }

    const okRes = NextResponse.json({
      ...user,
      profile,
      qaza,
    });
    okRes.cookies.set('islamic_prayer_has_session', '1', {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30,
    });
    return okRes;
  } catch (err: any) {
    console.error('[me] Appwrite error:', err?.type, err?.code, err?.message);
    const errRes = NextResponse.json(
      { error: err?.message || 'Invalid session', type: err?.type },
      { status: 401 }
    );
    errRes.cookies.set('islamic_prayer_has_session', '', {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 0,
    });
    return errRes;
  }
}
