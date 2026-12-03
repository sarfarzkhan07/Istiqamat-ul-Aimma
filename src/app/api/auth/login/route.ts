import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, SESSION_COOKIE_NAME } from '@/lib/appwrite-server';
import { sanitizeAuthErrorMessage } from '@/lib/authError';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
  }

  try {
    const { account } = createAdminClient();
    const session = await account.createEmailPasswordSession(email, password);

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

    const response = NextResponse.json({ success: true, userId: session.userId });
    response.cookies.set(SESSION_COOKIE_NAME, session.secret, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch (err: any) {
    console.error('[login] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      { error: sanitizeAuthErrorMessage(err, 'Login failed. Please check your credentials and try again.'), type: err?.type },
      { status: err?.code || 401 }
    );
  }
}