import { NextRequest, NextResponse } from 'next/server';
import { createSessionClient, SESSION_COOKIE_NAME, isMasterAdminUser } from '@/lib/appwrite-server';
import { Permission, Role, Query } from 'node-appwrite';

const BOOKS_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_BOOKS_COLLECTION_ID || '6ac4dd1f000e9fbcbe1b';

export async function POST(req: NextRequest) {
  const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!secret) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const body = await req.json();
  const { op, databaseId, collectionId, documentId, data, queries, userId } = body;

  try {
    const { account, databases } = createSessionClient(secret);

    // Books collection is strictly read-only for regular users; only Master Admin may mutate it.
    if (
      collectionId === BOOKS_COLLECTION_ID &&
      (op === 'create' || op === 'update' || op === 'delete')
    ) {
      const currentUser = await account.get().catch(() => null);
      if (!isMasterAdminUser(currentUser)) {
        return NextResponse.json(
          { error: 'Only Master Admin can add, update, or delete books.' },
          { status: 403 }
        );
      }
    }

    if (op === 'create') {
      const permissions = userId
        ? [
            Permission.read(Role.user(userId)),
            Permission.update(Role.user(userId)),
            Permission.delete(Role.user(userId)),
          ]
        : [];
      const result = await databases.createDocument(
        databaseId,
        collectionId,
        documentId || 'unique()',
        data,
        permissions
      );
      return NextResponse.json({ success: true, result });
    }

    if (op === 'update') {
      const result = await databases.updateDocument(databaseId, collectionId, documentId, data);
      return NextResponse.json({ success: true, result });
    }

    if (op === 'get') {
      const result = await databases.getDocument(databaseId, collectionId, documentId);
      return NextResponse.json({ success: true, result });
    }

    if (op === 'list') {
      const q = (queries || [])
        .map((query: any[]) => {
          if (query[0] === 'equal') return Query.equal(query[1], query[2]);
          if (query[0] === 'limit') return Query.limit(query[1]);
          if (query[0] === 'orderDesc') return Query.orderDesc(query[1]);
          if (query[0] === 'orderAsc') return Query.orderAsc(query[1]);
          return null;
        })
        .filter(Boolean);
      const result = await databases.listDocuments(databaseId, collectionId, q);
      return NextResponse.json({ success: true, result });
    }

    if (op === 'delete') {
      await databases.deleteDocument(databaseId, collectionId, documentId);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown op' }, { status: 400 });
  } catch (err: any) {
    const isNotFound =
      err?.code === 404 ||
      err?.type === 'document_not_found' ||
      String(err?.message || '').toLowerCase().includes('not be found');
    return NextResponse.json(
      { error: err?.message || 'Operation failed', type: err?.type, code: err?.code, isNotFound },
      { status: err?.code || 500 }
    );
  }
}