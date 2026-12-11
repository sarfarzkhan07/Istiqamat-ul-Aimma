import { NextRequest, NextResponse } from 'next/server';
import { createSessionClient, SESSION_COOKIE_NAME, isMasterAdminUser } from '@/lib/appwrite-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BUCKET_ID = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || '6ac4dcc1000cf2754514';

export async function GET(req: NextRequest) {
  const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!secret) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const fileId = (searchParams.get('fileId') || '').trim();
  const bucketParam = (searchParams.get('bucketId') || BUCKET_ID).trim();
  const wantDownload = searchParams.get('download') === '1';

  if (!fileId || !/^[a-zA-Z0-9._-]+$/.test(fileId)) {
    return NextResponse.json({ error: 'Valid fileId is required' }, { status: 400 });
  }

  if (bucketParam !== BUCKET_ID) {
    return NextResponse.json({ error: 'Invalid storage bucket' }, { status: 403 });
  }

  try {
    const { account, storage } = createSessionClient(secret);
    const currentUser = await account.get().catch(() => null);
    if (!currentUser) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    if (wantDownload && !isMasterAdminUser(currentUser)) {
      return NextResponse.json(
        { error: 'Only Master Admin can download source PDFs.' },
        { status: 403 }
      );
    }

    const [meta, fileBuffer] = await Promise.all([
      storage.getFile(BUCKET_ID, fileId),
      storage.getFileView(BUCKET_ID, fileId),
    ]);

    const safeFileName = (meta.name || `${fileId}.pdf`).replace(/[^\w.\-\s]/g, '_');
    const contentType = meta.mimeType || 'application/pdf';

    return new NextResponse(Buffer.from(fileBuffer), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `${wantDownload ? 'attachment' : 'inline'}; filename="${safeFileName}"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err: any) {
    const status = err?.code && Number.isInteger(err.code) ? err.code : 500;
    return NextResponse.json(
      { error: err?.message || 'Failed to read book file' },
      { status }
    );
  }
}
