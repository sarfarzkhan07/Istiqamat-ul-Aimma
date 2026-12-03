import { NextRequest, NextResponse } from 'next/server';
import { createSessionClient, SESSION_COOKIE_NAME } from '@/lib/appwrite-server';
import { sanitizeAuthErrorMessage } from '@/lib/authError';

export async function PATCH(req: NextRequest) {
  const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!secret) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { currentPassword, newPassword } = await req.json();

  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: 'Both passwords required' }, { status: 400 });
  }

  try {
    const { account } = createSessionClient(secret);
    await account.updatePassword(newPassword, currentPassword);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[change-password] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      { error: sanitizeAuthErrorMessage(err, 'Failed to change password.'), type: err?.type },
      { status: err?.code || 400 }
    );
  }
}