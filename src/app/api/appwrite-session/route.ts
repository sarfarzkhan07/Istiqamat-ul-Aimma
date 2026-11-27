import { NextRequest, NextResponse } from 'next/server';

const ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1';
const PROJECT = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  let deviceCookie = '';
  try {
    const deviceRes = await fetch(`${ENDPOINT}/account/devices`, {
      method: 'POST',
      headers: { 'X-Appwrite-Project': PROJECT, 'Content-Type': 'application/json' },
    });
    const setCookie = deviceRes.headers.get('set-cookie');
    if (setCookie) deviceCookie = setCookie.split(';')[0];
  } catch {}

  const sessionRes = await fetch(`${ENDPOINT}/account/sessions/email`, {
    method: 'POST',
    headers: {
      'X-Appwrite-Project': PROJECT,
      'Content-Type': 'application/json',
      ...(deviceCookie ? { Cookie: deviceCookie } : {}),
    },
    body: JSON.stringify({ email, password }),
  });

  if (!sessionRes.ok) {
    const err = await sessionRes.json().catch(() => ({}));
    return NextResponse.json({ error: err }, { status: sessionRes.status });
  }

  const sessionData = await sessionRes.json();
  const sessionSetCookie = sessionRes.headers.get('set-cookie');

  const response = NextResponse.json({
    success: true,
    userId: sessionData.userId,
    secret: sessionData.secret,
  });

  if (sessionSetCookie) {
    const cookieValue = sessionSetCookie.split(';')[0];
    const maxAge = 60 * 60 * 24 * 30;
    response.headers.append(
      'Set-Cookie',
      `${cookieValue}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`
    );
  }
  return response;
}