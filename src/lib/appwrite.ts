import { Client, Storage, Databases, Account } from 'appwrite';

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755';
export const BUCKET_ID = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || '6ac4dcc1000cf2754514';
export const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '6ac4dcae002c33dcce06';
export const BOOKS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_BOOKS_COLLECTION_ID || '6ac4dd1f000e9fbcbe1b';
export const PRAYER_LOGS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_PRAYER_LOGS_COLLECTION_ID || '6ad8f4490003905f4f24';
export const QAZA_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_QAZA_COLLECTION_ID || '6ad8f3a7001a987de815';
export const USER_PROFILES_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_USER_PROFILES_COLLECTION_ID || '6ad8f3400025628037d3';
export const USERS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID || '6ace27570014be452006';
export const TASBEEH_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_TASBEEH_COLLECTION_ID || 'tasbeeh';

export const appwriteClient = new Client();

if (projectId) {
  appwriteClient.setEndpoint(endpoint).setProject(projectId);
}

export const appwriteStorage = new Storage(appwriteClient);
export const appwriteDatabases = new Databases(appwriteClient);
export const appwriteAccount = new Account(appwriteClient);

/**
 * Generates direct Appwrite Storage URL to stream/view a PDF file
 */
export function getAppwriteFileViewUrl(fileId: string, bucketId: string = BUCKET_ID): string {
  if (!projectId || !fileId) return '';
  return `${endpoint}/storage/buckets/${bucketId}/files/${fileId}/view?project=${projectId}`;
}

/**
 * Generates direct Appwrite Storage URL to download a file
 */
export function getAppwriteFileDownloadUrl(fileId: string, bucketId: string = BUCKET_ID): string {
  if (!projectId || !fileId) return '';
  return `${endpoint}/storage/buckets/${bucketId}/files/${fileId}/download?project=${projectId}`;
}
