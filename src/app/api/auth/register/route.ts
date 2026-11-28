import { NextRequest, NextResponse } from 'next/server';
import { ID } from 'node-appwrite';
import { createAdminClient, SESSION_COOKIE_NAME } from '@/lib/appwrite-server';

export async function POST(req: NextRequest) {
  const { email, password, name } = await req.json();

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
  }

  try {
    const { account } = createAdminClient();
    await account.create(ID.unique(), email, password, name || email.split('@')[0]);

    const session = await account.createEmailPasswordSession(email, password);

    console.log('[register] session.secret length:', session.secret?.length);

    if (!session.secret) {
      return NextResponse.json(
        {
          error: 'Account created but empty session secret. Add sessions.write scope to APPWRITE_API_KEY.',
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
    console.error('[register] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      { error: err?.message || 'Registration failed', type: err?.type },
      { status: err?.code || 400 }
    );
  }
}