import { NextRequest, NextResponse } from 'next/server';
import { createSessionClient, SESSION_COOKIE_NAME } from '@/lib/appwrite-server';

export async function POST(req: NextRequest) {
  const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (secret) {
    try {
      const { account } = createSessionClient(secret);
      await account.deleteSession('current');
    } catch (err: any) {
      console.log('[logout] Appwrite delete note:', err?.type, err?.message);
    }
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete('islamic_prayer_has_session');
  return response;
}