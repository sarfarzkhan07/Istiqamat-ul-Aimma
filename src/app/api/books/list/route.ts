import { NextRequest, NextResponse } from 'next/server';
import { Query } from 'node-appwrite';
import {
  createAdminClient,
  createSessionClient,
  SESSION_COOKIE_NAME,
  isMasterAdminUser,
} from '@/lib/appwrite-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '6ac4dcae002c33dcce06';
const BOOKS_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_BOOKS_COLLECTION_ID || '6ac4dd1f000e9fbcbe1b';
const BUCKET_ID = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || '6ac4dcc1000cf2754514';
const PINNED_BOOK_IDS = ['kanzul-iman'];

function extractBucketFileId(rawUrl?: string): { bucketId: string; fileId: string } | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;

  const storageMatch = rawUrl.match(
    /\/storage\/buckets\/([a-zA-Z0-9._-]+)\/files\/([a-zA-Z0-9._-]+)\//
  );
  if (storageMatch) {
    return { bucketId: storageMatch[1], fileId: storageMatch[2] };
  }

  const proxyMatch = rawUrl.match(/\/api\/books\/file\?([^#]+)/);
  if (proxyMatch) {
    const params = new URLSearchParams(proxyMatch[1]);
    const fId = params.get('fileId');
    const bId = params.get('bucketId') || BUCKET_ID;
    if (fId) return { bucketId: bId, fileId: fId };
  }

  return null;
}

async function listAllBucketFileIds(): Promise<Set<string> | null> {
  try {
    const { storage } = createAdminClient();
    const ids = new Set<string>();
    let offset = 0;
    const limit = 100;

    while (true) {
      const res = await storage.listFiles(BUCKET_ID, [
        Query.limit(limit),
        Query.offset(offset),
      ]);
      for (const file of res.files || []) {
        ids.add(file.$id);
      }
      if (!res.files || res.files.length < limit || ids.size >= res.total) {
        break;
      }
      offset += limit;
    }

    return ids;
  } catch (err) {
    console.warn('[books/list] Could not list Appwrite bucket files:', err);
    return null;
  }
}

export async function GET(req: NextRequest) {
  const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!secret) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const { account, databases } = createSessionClient(secret);
    const currentUser = await account.get().catch(() => null);
    if (!currentUser) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    const [docsRes, existingFileIds] = await Promise.all([
      databases.listDocuments(DATABASE_ID, BOOKS_COLLECTION_ID, [Query.limit(100)]),
      listAllBucketFileIds(),
    ]);

    const docs = docsRes.documents || [];
    const validDocs = [];

    for (const doc of docs as any[]) {
      // A posted book without any PDF URL cannot be opened/read; hide it.
      if (!doc.pdfFileUrl || !String(doc.pdfFileUrl).trim()) {
        continue;
      }

      const pdfRef = extractBucketFileId(doc.pdfFileUrl);
      const coverRef = extractBucketFileId(doc.coverImageUrl);

      // If the book's PDF resides in the Appwrite bucket and was deleted from the bucket,
      // omit it completely from Library UI.
      if (
        existingFileIds &&
        pdfRef &&
        pdfRef.bucketId === BUCKET_ID &&
        !existingFileIds.has(pdfRef.fileId)
      ) {
        continue;
      }

      const sanitizedCover =
        existingFileIds &&
        coverRef &&
        coverRef.bucketId === BUCKET_ID &&
        !existingFileIds.has(coverRef.fileId)
          ? ''
          : doc.coverImageUrl;

      validDocs.push({
        ...doc,
        coverImageUrl: sanitizedCover,
      });
    }

    const pinRank = (doc: any) => {
      const idx = PINNED_BOOK_IDS.indexOf(doc.bookId || doc.$id || '');
      return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
    };
    validDocs.sort((a, b) => pinRank(a) - pinRank(b));

    return NextResponse.json({
      success: true,
      pinnedBookIds: PINNED_BOOK_IDS,
      documents: validDocs,
    });
  } catch (err: any) {
    const status = err?.code && Number.isInteger(err.code) ? err.code : 500;
    return NextResponse.json(
      { error: err?.message || 'Failed to load books' },
      { status }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!secret) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const idOrSlug = (req.nextUrl.searchParams.get('id') || '').trim();
  if (!idOrSlug) {
    return NextResponse.json({ error: 'Book id is required' }, { status: 400 });
  }

  try {
    const { account, databases } = createSessionClient(secret);
    const currentUser = await account.get().catch(() => null);
    if (!currentUser) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }
    if (!isMasterAdminUser(currentUser)) {
      return NextResponse.json({ error: 'Only Master Admin can delete books.' }, { status: 403 });
    }

    // Locate document by $id or bookId field
    let targetDoc: any = null;
    try {
      targetDoc = await databases.getDocument(DATABASE_ID, BOOKS_COLLECTION_ID, idOrSlug);
    } catch {
      const listRes = await databases.listDocuments(DATABASE_ID, BOOKS_COLLECTION_ID, [Query.limit(100)]);
      targetDoc = (listRes.documents || []).find(
        (d: any) => d.$id === idOrSlug || d.bookId === idOrSlug
      );
    }

    if (!targetDoc) {
      return NextResponse.json({ success: true, deleted: false });
    }

    // Delete database row
    await databases.deleteDocument(DATABASE_ID, BOOKS_COLLECTION_ID, targetDoc.$id);

    // Also delete associated PDF and cover files from Appwrite Storage bucket if present
    const { storage } = createAdminClient();
    for (const ref of [
      extractBucketFileId(targetDoc.pdfFileUrl),
      extractBucketFileId(targetDoc.coverImageUrl),
    ]) {
      if (ref && ref.bucketId === BUCKET_ID) {
        await storage.deleteFile(BUCKET_ID, ref.fileId).catch(() => {});
      }
    }

    return NextResponse.json({ success: true, deleted: true });
  } catch (err: any) {
    const status = err?.code && Number.isInteger(err.code) ? err.code : 500;
    return NextResponse.json(
      { error: err?.message || 'Failed to delete book' },
      { status }
    );
  }
}
