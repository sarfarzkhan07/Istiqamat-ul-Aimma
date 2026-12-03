import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/appwrite-server';
import { sanitizeAuthErrorMessage } from '@/lib/authError';

export async function POST(req: NextRequest) {
  const { email, url } = await req.json();
  if (!email || !url) {
    return NextResponse.json({ error: 'Email and url required' }, { status: 400 });
  }
  try {
    const { account } = createAdminClient();
    await account.createRecovery(email, url);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[recovery POST] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      { error: sanitizeAuthErrorMessage(err, 'Unable to send recovery email right now.'), type: err?.type },
      { status: err?.code || 400 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const { userId, secret, password } = await req.json();
  if (!userId || !secret || !password) {
    return NextResponse.json({ error: 'userId, secret, password required' }, { status: 400 });
  }
  try {
    const { account } = createAdminClient();
    await account.updateRecovery(userId, secret, password);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[recovery PUT] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      { error: sanitizeAuthErrorMessage(err, 'Unable to reset password right now.'), type: err?.type },
      { status: err?.code || 400 }
    );
  }
}