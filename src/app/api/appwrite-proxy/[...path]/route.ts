import { NextRequest, NextResponse } from 'next/server';

const ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1';
const PROJECT = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755';

async function handler(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: pathParts } = await params;
  const path = pathParts.join('/');
  const url = `${ENDPOINT}/${path}${req.nextUrl.search}`;

  const headers = new Headers();
  headers.set('X-Appwrite-Project', PROJECT);
  const contentType = req.headers.get('content-type');
  if (contentType) headers.set('Content-Type', contentType);

  const cookie = req.headers.get('cookie');
  if (cookie) headers.set('Cookie', cookie);

  const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await req.text();

  const res = await fetch(url, { method: req.method, headers, body });
  const data = await res.text();

  const response = new NextResponse(data, { status: res.status });
  response.headers.set('Content-Type', res.headers.get('Content-Type') || 'application/json');

  const setCookie = res.headers.get('set-cookie');
  if (setCookie) {
    response.headers.append(
      'Set-Cookie',
      setCookie.replace(/;\s*Domain=[^;]+/gi, '').replace(/;\s*Secure/gi, '')
    );
  }
  return response;
}

export { handler as GET, handler as POST, handler as PUT, handler as DELETE, handler as PATCH };