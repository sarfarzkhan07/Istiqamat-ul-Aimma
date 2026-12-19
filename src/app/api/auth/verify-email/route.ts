import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/appwrite-server';
import { sanitizeAuthErrorMessage } from '@/lib/authError';

export async function POST(req: NextRequest) {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
  const secret = typeof body?.secret === 'string' ? body.secret.trim() : '';

  if (!userId || !secret) {
    return NextResponse.json(
      { error: 'Verification link is missing required parameters.' },
      { status: 400 }
    );
  }

  try {
    const { account } = createAdminClient();
    await account.updateEmailVerification({ userId, secret });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[verify-email] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      {
        error: sanitizeAuthErrorMessage(
          err,
          'This verification link is invalid or has expired. Please request a new one.'
        ),
        type: err?.type,
      },
      { status: err?.code >= 400 && err?.code < 600 ? err.code : 400 }
    );
  }
}
