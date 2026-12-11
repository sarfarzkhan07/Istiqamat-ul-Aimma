import { Client, Account, Databases, Storage, Users, Permission, Role } from 'node-appwrite';

const ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1';
const PROJECT = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755';
const API_KEY = process.env.APPWRITE_API_KEY || '';

export const SESSION_COOKIE_NAME = `a_session_${PROJECT}`;

export function buildUserDocumentPermissions(userId: string): string[] {
  return [
    Permission.read(Role.user(userId)),
    Permission.update(Role.user(userId)),
    Permission.delete(Role.user(userId)),
  ];
}

export async function upsertServerUserDocument(
  databases: Databases,
  databaseId: string,
  collectionId: string,
  documentId: string,
  data: Record<string, any>,
  userId: string
): Promise<void> {
  try {
    await databases.updateDocument(databaseId, collectionId, documentId, data);
  } catch (err: any) {
    const isNotFound =
      err?.code === 404 ||
      err?.type === 'document_not_found' ||
      String(err?.message || '').toLowerCase().includes('not be found');
    if (isNotFound) {
      await databases.createDocument(
        databaseId,
        collectionId,
        documentId,
        data,
        buildUserDocumentPermissions(userId)
      );
      return;
    }
    throw err;
  }
}

export function isMasterAdminUser(user: { email?: string; labels?: string[] } | null | undefined): boolean {
  if (!user) return false;
  const masterEmail = (process.env.NEXT_PUBLIC_MASTER_ADMIN_EMAIL || 'admin@islamicprayer.app')
    .toLowerCase()
    .trim();
  const userEmail = (user.email || '').toLowerCase().trim();
  const hasAdminLabel = Array.isArray(user.labels) && user.labels.includes('admin');
  return (!!userEmail && userEmail === masterEmail) || hasAdminLabel;
}

console.log('[appwrite-server] API key present:', !!API_KEY, 'length:', API_KEY.length);

export function createAdminClient() {
  const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT)
    .setKey(API_KEY);
  return {
    get account() {
      return new Account(client);
    },
    get databases() {
      return new Databases(client);
    },
    get storage() {
      return new Storage(client);
    },
    get users() {
      return new Users(client);
    },
  };
}

export function createSessionClient(sessionSecret: string) {
  const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT)
    .setSession(sessionSecret);
  return {
    get account() {
      return new Account(client);
    },
    get databases() {
      return new Databases(client);
    },
    get storage() {
      return new Storage(client);
    },
    get users() {
      return new Users(client);
    },
  };
}