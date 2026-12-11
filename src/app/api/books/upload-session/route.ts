import { NextRequest, NextResponse } from 'next/server';
import { ID, Permission, Role } from 'node-appwrite';
import {
  createAdminClient,
  createSessionClient,
  SESSION_COOKIE_NAME,
  isMasterAdminUser,
} from '@/lib/appwrite-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1';
const PROJECT_ID = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755';
const BUCKET_ID = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || '6ac4dcc1000cf2754514';
const MAX_BUCKET_BYTES = 50 * 1000 * 1000;

/**
 * Issues a short-lived Appwrite JWT for the verified Master Admin so the browser
 * can chunk-upload PDFs up to 50 MB directly to Appwrite Storage, bypassing
 * Vercel's 4.5 MB serverless request body limit.
 */
export async function POST(req: NextRequest) {
  try {
    const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!secret) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { account } = createSessionClient(secret);
    const currentUser = await account.get().catch(() => null);
    if (!currentUser) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    if (!isMasterAdminUser(currentUser)) {
      return NextResponse.json(
        { error: 'Only Master Admin can upload book files.' },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const fileSize = Number(body?.fileSize || 0);
    if (Number.isFinite(fileSize) && fileSize > MAX_BUCKET_BYTES) {
      const mb = (fileSize / (1024 * 1024)).toFixed(1);
      return NextResponse.json(
        {
          error: `File size (${mb} MB) exceeds Appwrite Storage limit (47.6 MB / 50 MB). Please compress or split the PDF.`,
        },
        { status: 413 }
      );
    }

    const { storage: adminStorage, users: adminUsers } = createAdminClient();
    const bucket = await adminStorage.getBucket(BUCKET_ID);
    const adminCreatePerm = Permission.create(Role.user(currentUser.$id));
    const currentPerms: string[] = Array.isArray((bucket as any).$permissions)
      ? (bucket as any).$permissions
      : [Permission.read(Role.any())];

    if (!currentPerms.includes(adminCreatePerm)) {
      const nextPerms = Array.from(new Set([...currentPerms, adminCreatePerm]));
      await adminStorage.updateBucket(
        BUCKET_ID,
        bucket.name,
        nextPerms,
        bucket.fileSecurity,
        bucket.enabled,
        bucket.maximumFileSize,
        bucket.allowedFileExtensions,
        bucket.compression as any,
        bucket.encryption,
        bucket.antivirus
      );
    }

    const jwtRes = await adminUsers.createJWT({ userId: currentUser.$id, duration: 900 });
    if (!jwtRes?.jwt) {
      return NextResponse.json(
        { error: 'Could not initialize direct upload session.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      jwt: jwtRes.jwt,
      endpoint: ENDPOINT,
      projectId: PROJECT_ID,
      bucketId: BUCKET_ID,
      fileId: ID.unique(),
    });
  } catch (err: any) {
    console.error('[books/upload-session] error:', err?.type, err?.code, err?.message);
    return NextResponse.json(
      { error: err?.message || 'Could not initialize file upload session' },
      { status: 500 }
    );
  }
}
