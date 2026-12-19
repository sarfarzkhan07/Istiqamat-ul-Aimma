import { NextRequest, NextResponse } from 'next/server';
import { ID } from 'node-appwrite';
import {
  createAdminClient,
  createSessionClient,
  SESSION_COOKIE_NAME,
  upsertServerUserDocument,
} from '@/lib/appwrite-server';
import { sanitizeAuthErrorMessage } from '@/lib/authError';
import {
  buildEmailVerificationUrl,
  isDisposableEmail,
  isValidEmailFormat,
  normalizeEmail,
} from '@/lib/authVerification';
import { buildEncryptedStorageDocument } from '@/lib/recordCrypto';
import { calculateQazaBacklogFromBirthdate } from '@/utils/qazaCalculator';
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_QAZA_COLLECTION_ID,
  APPWRITE_USER_PROFILES_COLLECTION_ID,
  APPWRITE_USERS_COLLECTION_ID,
  formatQazaDocId,
  normalizeGenderAndBalighAge,
} from '@/utils/qazaProfile';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    email,
    password,
    name,
    birthdate,
    balighAge,
    gender,
    bulughDate,
    qazaSummary,
    madhhab,
    country,
    city,
    calculationMethod,
  } = body || {};

  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || typeof password !== 'string' || !password) {
    return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
  }
  if (!isValidEmailFormat(normalizedEmail)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (isDisposableEmail(normalizedEmail)) {
    return NextResponse.json(
      { error: 'Temporary or disposable email addresses are not allowed. Please use a real email address.' },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
  }

  const trimmedBirthdate = typeof birthdate === 'string' ? birthdate.trim() : '';
  if (trimmedBirthdate) {
    if (!DATE_RE.test(trimmedBirthdate)) {
      return NextResponse.json({ error: 'Invalid date of birth format (YYYY-MM-DD required).' }, { status: 400 });
    }
    const parsedDob = new Date(`${trimmedBirthdate}T12:00:00`);
    if (isNaN(parsedDob.getTime()) || parsedDob >= new Date() || parsedDob.getFullYear() < 1920) {
      return NextResponse.json({ error: 'Date of birth must be a valid past date from 1920 onward.' }, { status: 400 });
    }
  }

  const { account, databases, users } = createAdminClient();
  let createdUserId = '';
  let tempSessionId = '';
  let tempSessionSecret = '';

  try {
    const displayName = (typeof name === 'string' && name.trim()) || normalizedEmail.split('@')[0];
    const createdUser = await account.create(ID.unique(), normalizedEmail, password, displayName);
    createdUserId = createdUser.$id;

    const session = await account.createEmailPasswordSession(normalizedEmail, password);
    tempSessionId = session.$id;
    tempSessionSecret = session.secret;

    console.log('[register] session.secret length:', session.secret?.length);

    if (!session.secret) {
      console.error('[register] CRITICAL: session.secret empty. API key missing sessions.write scope.');
      await users.delete({ userId: createdUserId }).catch(() => {});
      return NextResponse.json(
        {
          error: 'Unable to complete registration right now. Please try again shortly.',
          type: 'empty_secret',
        },
        { status: 500 }
      );
    }

    const { account: sessionAccount } = createSessionClient(session.secret);
    const verifyUrl = buildEmailVerificationUrl(req);
    try {
      await sessionAccount.createEmailVerification({ url: verifyUrl });
    } catch (verifyErr: any) {
      console.error('[register] verification email failed:', verifyErr?.type, verifyErr?.code, verifyErr?.message);
      await sessionAccount.deleteSession({ sessionId: 'current' }).catch(async () => {
        if (tempSessionId) {
          await users.deleteSession({ userId: createdUserId, sessionId: tempSessionId }).catch(() => {});
        }
      });
      tempSessionSecret = '';
      tempSessionId = '';
      await users.delete({ userId: createdUserId }).catch((delErr: any) => {
        console.error('[register] rollback user delete failed:', delErr?.type, delErr?.code, delErr?.message);
      });
      return NextResponse.json(
        {
          error: sanitizeAuthErrorMessage(
            verifyErr,
            'Unable to send verification email right now. Please try again shortly.'
          ),
          type: verifyErr?.type,
        },
        { status: verifyErr?.code >= 400 && verifyErr?.code < 600 ? verifyErr.code : 500 }
      );
    }

    const { gender: resolvedGender, balighAge: resolvedBalighAge } = normalizeGenderAndBalighAge({
      gender,
      balighAge,
      birthdate: trimmedBirthdate || undefined,
      bulughDate: typeof bulughDate === 'string' ? bulughDate.trim() : undefined,
    });

    let profilePayloadResponse: Record<string, any> | null = null;
    let qazaPayloadResponse: Record<string, any> | null = null;

    if (trimmedBirthdate) {
      const calc = calculateQazaBacklogFromBirthdate(trimmedBirthdate, resolvedBalighAge);
      const resolvedBulughDate =
        typeof bulughDate === 'string' && DATE_RE.test(bulughDate.trim())
          ? bulughDate.trim()
          : calc.bulughDate;

      const toCount = (val: unknown, fallback: number) => {
        const n = Number(val);
        return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
      };

      const qazaPayload = {
        userId: session.userId,
        fajr: toCount(qazaSummary?.fajr, calc.summary.fajr),
        zuhr: toCount(qazaSummary?.zuhr, calc.summary.zuhr),
        asr: toCount(qazaSummary?.asr, calc.summary.asr),
        maghrib: toCount(qazaSummary?.maghrib, calc.summary.maghrib),
        isha: toCount(qazaSummary?.isha, calc.summary.isha),
        witr: toCount(qazaSummary?.witr, calc.summary.witr),
        dailyTarget: toCount(qazaSummary?.dailyTarget, 3),
        totalCompleted: toCount(qazaSummary?.totalCompleted, 0),
        updatedAt: new Date().toISOString(),
      };

      const qazaDbDoc = buildEncryptedStorageDocument(
        APPWRITE_QAZA_COLLECTION_ID,
        session.userId,
        qazaPayload
      );

      const userProfileDoc = {
        userId: session.userId,
        name: displayName,
        email: normalizedEmail,
        birthdate: trimmedBirthdate,
        bulughDate: resolvedBulughDate,
        gender: resolvedGender,
      };

      const usersDoc = {
        userId: session.userId,
        name: displayName,
        email: normalizedEmail,
        role: 'user',
        country: typeof country === 'string' ? country : '',
        city: typeof city === 'string' ? city : '',
        calculationMethod: typeof calculationMethod === 'string' && calculationMethod ? calculationMethod : 'Karachi',
        madhhab: typeof madhhab === 'string' && madhhab ? madhhab : 'hanafi',
      };

      await Promise.allSettled([
        upsertServerUserDocument(
          databases,
          APPWRITE_DATABASE_ID,
          APPWRITE_USER_PROFILES_COLLECTION_ID,
          session.userId,
          userProfileDoc,
          session.userId
        ),
        upsertServerUserDocument(
          databases,
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          session.userId,
          usersDoc,
          session.userId
        ),
        upsertServerUserDocument(
          databases,
          APPWRITE_DATABASE_ID,
          APPWRITE_QAZA_COLLECTION_ID,
          formatQazaDocId(session.userId),
          qazaDbDoc,
          session.userId
        ),
        sessionAccount.updatePrefs({
          birthdate: trimmedBirthdate,
          balighAge: resolvedBalighAge,
          gender: resolvedGender,
        }),
      ]);

      profilePayloadResponse = {
        birthdate: trimmedBirthdate,
        bulughDate: resolvedBulughDate,
        gender: resolvedGender,
        balighAge: resolvedBalighAge,
      };
      qazaPayloadResponse = {
        fajr: qazaPayload.fajr,
        zuhr: qazaPayload.zuhr,
        asr: qazaPayload.asr,
        maghrib: qazaPayload.maghrib,
        isha: qazaPayload.isha,
        witr: qazaPayload.witr,
        dailyTarget: qazaPayload.dailyTarget,
        totalCompleted: qazaPayload.totalCompleted,
      };
    }

    const response = NextResponse.json({
      success: true,
      requiresVerification: true,
      email: normalizedEmail,
      userId: session.userId,
      profile: profilePayloadResponse,
      qaza: qazaPayloadResponse,
    });
    response.cookies.set(SESSION_COOKIE_NAME, '', {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 0,
    });
    return response;
  } catch (err: any) {
    console.error('[register] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      { error: sanitizeAuthErrorMessage(err, 'Registration failed. Please check your details and try again.'), type: err?.type },
      { status: err?.code >= 400 && err?.code < 600 ? err.code : 400 }
    );
  } finally {
    if (tempSessionSecret) {
      const { account: sessionAccount } = createSessionClient(tempSessionSecret);
      await sessionAccount.deleteSession({ sessionId: 'current' }).catch(async () => {
        if (createdUserId && tempSessionId) {
          await users.deleteSession({ userId: createdUserId, sessionId: tempSessionId }).catch(() => {});
        }
      });
    } else if (createdUserId && tempSessionId) {
      await users.deleteSession({ userId: createdUserId, sessionId: tempSessionId }).catch(() => {});
    }
  }
}
