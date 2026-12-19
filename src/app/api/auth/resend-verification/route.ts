import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, createSessionClient } from '@/lib/appwrite-server';
import { sanitizeAuthErrorMessage } from '@/lib/authError';
import {
  buildEmailVerificationUrl,
  isValidEmailFormat,
  normalizeEmail,
} from '@/lib/authVerification';

export async function POST(req: NextRequest) {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const normalizedEmail = normalizeEmail(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!normalizedEmail || !password) {
    return NextResponse.json(
      { error: 'Enter your email and password to resend the verification link.' },
      { status: 400 }
    );
  }
  if (!isValidEmailFormat(normalizedEmail)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  const { account, users } = createAdminClient();
  let sessionId = '';
  let userId = '';
  let sessionSecret = '';

  try {
    const session = await account.createEmailPasswordSession(normalizedEmail, password);
    sessionId = session.$id;
    userId = session.userId;
    sessionSecret = session.secret;

    if (!sessionSecret) {
      return NextResponse.json(
        { error: 'Unable to send verification email right now. Please try again shortly.' },
        { status: 500 }
      );
    }

    const { account: sessionAccount } = createSessionClient(sessionSecret);
    const user = await sessionAccount.get();

    if (user.emailVerification) {
      return NextResponse.json({ success: true, alreadyVerified: true });
    }

    const verifyUrl = buildEmailVerificationUrl(req);
    await sessionAccount.createEmailVerification({ url: verifyUrl });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[resend-verification] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      {
        error: sanitizeAuthErrorMessage(
          err,
          'Unable to send verification email right now. Please try again shortly.'
        ),
        type: err?.type,
      },
      { status: err?.code >= 400 && err?.code < 600 ? err.code : 400 }
    );
  } finally {
    if (sessionSecret) {
      const { account: sessionAccount } = createSessionClient(sessionSecret);
      await sessionAccount.deleteSession({ sessionId: 'current' }).catch(async () => {
        if (userId && sessionId) {
          await users.deleteSession({ userId, sessionId }).catch(() => {});
        }
      });
    } else if (userId && sessionId) {
      await users.deleteSession({ userId, sessionId }).catch(() => {});
    }
  }
}
