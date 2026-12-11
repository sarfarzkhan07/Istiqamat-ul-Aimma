import { NextRequest, NextResponse } from 'next/server';
import {
  createAdminClient,
  createSessionClient,
  SESSION_COOKIE_NAME,
  isMasterAdminUser,
} from '@/lib/appwrite-server';
import {
  PROTECTED_FIELD_KEYS_BY_COLLECTION,
  buildEncryptedStorageDocument,
  hydrateDecryptedStorageDocument,
  isProtectedRecordCollection,
} from '@/lib/recordCrypto';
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

    const isBookMutation =
      collectionId === BOOKS_COLLECTION_ID &&
      (op === 'create' || op === 'update' || op === 'delete');

    let verifiedBookAdminId: string | null = null;
    // Books collection is strictly read-only for regular users; only Master Admin may mutate it.
    if (isBookMutation) {
      const currentUser = await account.get().catch(() => null);
      if (!isMasterAdminUser(currentUser) || !currentUser?.$id) {
        return NextResponse.json(
          { error: 'Only Master Admin can add, update, or delete books.' },
          { status: 403 }
        );
      }
      verifiedBookAdminId = currentUser.$id;
    }

    const dbClient = isBookMutation ? createAdminClient().databases : databases;

    const isProtected = isProtectedRecordCollection(collectionId);

    const resolveSessionUserId = async (): Promise<string> => {
      const currentUser = await account.get();
      if (!currentUser?.$id) {
        throw Object.assign(new Error('Not authenticated'), { code: 401 });
      }
      return currentUser.$id;
    };

    const hydrateSafe = (doc: any, ownerId?: string) => {
      if (!isProtected || !doc) return doc;
      try {
        return hydrateDecryptedStorageDocument(collectionId, doc, ownerId);
      } catch (decErr: any) {
        console.warn('[appwrite-data] decrypt failed:', decErr?.message);
        const { encryptedPayload: _hidden, ...rest } = doc;
        return rest;
      }
    };

    if (op === 'create') {
      let payloadToWrite = data;
      let ownerIdForResponse = userId;
      let permissionUserId = userId;
      if (isProtected) {
        const sessionUserId = await resolveSessionUserId();
        ownerIdForResponse = sessionUserId;
        permissionUserId = sessionUserId;
        payloadToWrite = buildEncryptedStorageDocument(collectionId, sessionUserId, data || {});
      }

      const permissions = isBookMutation && verifiedBookAdminId
        ? [
            Permission.read(Role.users()),
            Permission.update(Role.user(verifiedBookAdminId)),
            Permission.delete(Role.user(verifiedBookAdminId)),
          ]
        : permissionUserId
        ? [
            Permission.read(Role.user(permissionUserId)),
            Permission.update(Role.user(permissionUserId)),
            Permission.delete(Role.user(permissionUserId)),
          ]
        : [];

      const result = await dbClient.createDocument(
        databaseId,
        collectionId,
        documentId || 'unique()',
        payloadToWrite,
        permissions
      );
      return NextResponse.json({ success: true, result: hydrateSafe(result, ownerIdForResponse) });
    }

    if (op === 'update') {
      let payloadToWrite = data;
      let ownerIdForResponse = userId;
      if (isProtected) {
        const sessionUserId = await resolveSessionUserId();
        ownerIdForResponse = sessionUserId;
        const expectedKeys = PROTECTED_FIELD_KEYS_BY_COLLECTION[collectionId] || [];
        const hasMissingField = expectedKeys.some((k) => !(k in (data || {})));
        let sourceData = data || {};
        if (hasMissingField) {
          const existing = await databases.getDocument(databaseId, collectionId, documentId).catch(() => null);
          if (existing) {
            sourceData = { ...hydrateSafe(existing, sessionUserId), ...sourceData };
          }
        }
        payloadToWrite = buildEncryptedStorageDocument(collectionId, sessionUserId, sourceData);
      }

      const result = await dbClient.updateDocument(
        databaseId,
        collectionId,
        documentId,
        payloadToWrite
      );
      return NextResponse.json({ success: true, result: hydrateSafe(result, ownerIdForResponse) });
    }

    if (op === 'get') {
      if (isProtected) {
        const [sessionUserId, rawResult] = await Promise.all([
          resolveSessionUserId(),
          databases.getDocument(databaseId, collectionId, documentId),
        ]);
        return NextResponse.json({ success: true, result: hydrateSafe(rawResult, sessionUserId) });
      }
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

      if (isProtected) {
        const [sessionUserId, rawResult] = await Promise.all([
          resolveSessionUserId(),
          databases.listDocuments(databaseId, collectionId, q),
        ]);
        return NextResponse.json({
          success: true,
          result: {
            ...rawResult,
            documents: rawResult.documents.map((doc: any) => hydrateSafe(doc, sessionUserId)),
          },
        });
      }

      const result = await databases.listDocuments(databaseId, collectionId, q);
      return NextResponse.json({ success: true, result });
    }

    if (op === 'delete') {
      await dbClient.deleteDocument(databaseId, collectionId, documentId);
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