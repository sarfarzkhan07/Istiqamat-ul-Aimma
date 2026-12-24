import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, createSessionClient, SESSION_COOKIE_NAME } from '@/lib/appwrite-server';
import { sanitizeAuthErrorMessage } from '@/lib/authError';
import { normalizeEmail } from '@/lib/authVerification';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !password) {
    return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
  }

  try {
    const { account, users } = createAdminClient();
    const session = await account.createEmailPasswordSession(normalizedEmail, password);

    console.log('[login] session.userId:', session.userId);
    console.log('[login] session.secret length:', session.secret?.length);
    console.log('[login] session.secret prefix:', session.secret?.slice(0, 10));

    if (!session.secret) {
      console.error('[login] CRITICAL: session.secret empty. API key missing sessions.write scope.');
      return NextResponse.json(
        {
          error: 'Unable to complete sign in right now. Please try again shortly.',
          type: 'empty_secret',
        },
        { status: 500 }
      );
    }

    const { account: sessionAccount } = createSessionClient(session.secret);
    const user = await sessionAccount.get();

    if (!user.emailVerification) {
      await sessionAccount.deleteSession({ sessionId: 'current' }).catch(async () => {
        if (session.$id) {
          await users.deleteSession({ userId: session.userId, sessionId: session.$id }).catch(() => {});
        }
      });
      const unverifiedResponse = NextResponse.json(
        {
          error: sanitizeAuthErrorMessage(
            { type: 'email_not_verified' },
            'Please verify your email address before signing in.'
          ),
          type: 'email_not_verified',
          requiresVerification: true,
          email: normalizedEmail,
        },
        { status: 403 }
      );
      unverifiedResponse.cookies.set(SESSION_COOKIE_NAME, '', {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 0,
      });
      unverifiedResponse.cookies.set('islamic_prayer_has_session', '', {
        path: '/',
        httpOnly: false,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 0,
      });
      return unverifiedResponse;
    }

    const response = NextResponse.json({ success: true, userId: session.userId });
    response.cookies.set(SESSION_COOKIE_NAME, session.secret, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30,
    });
    response.cookies.set('islamic_prayer_has_session', '1', {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch (err: any) {
    console.error('[login] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      { error: sanitizeAuthErrorMessage(err, 'Login failed. Please check your credentials and try again.'), type: err?.type },
      { status: err?.code >= 400 && err?.code < 600 ? err.code : 401 }
    );
  }
}