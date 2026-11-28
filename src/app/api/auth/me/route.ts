import { NextRequest, NextResponse } from 'next/server';
import { createSessionClient, SESSION_COOKIE_NAME } from '@/lib/appwrite-server';

export async function GET(req: NextRequest) {
  const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  console.log('[me] expected cookie name:', SESSION_COOKIE_NAME);
  console.log('[me] cookie present:', !!secret);
  console.log('[me] secret length:', secret?.length);
  console.log('[me] all cookies:', req.cookies.getAll().map((c) => c.name).join(', '));

  if (!secret) {
    return NextResponse.json({ error: 'No session cookie found' }, { status: 401 });
  }

  try {
    const { account } = createSessionClient(secret);
    const user = await account.get();
    return NextResponse.json(user);
  } catch (err: any) {
    console.error('[me] Appwrite error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      { error: err?.message || 'Invalid session', type: err?.type },
      { status: 401 }
    );
  }
}