import { Client, Storage, Databases, Users } from 'node-appwrite';
import dotenv from 'dotenv';
import path from 'path';

// Ensure .env.local is loaded
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config();

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '';
const apiKey = process.env.APPWRITE_API_KEY || '';

export const BUCKET_ID = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || '6ac4dcc1000cf2754514';
export const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '6ac4dcae002c33dcce06';
export const BOOKS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_BOOKS_COLLECTION_ID || '6ac4dd1f000e9fbcbe1b';

export function createAdminAppwriteClient() {
  if (!projectId || !apiKey) {
    throw new Error('Missing NEXT_PUBLIC_APPWRITE_PROJECT_ID or APPWRITE_API_KEY in environment variables.');
  }

  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId)
    .setKey(apiKey);

  return {
    client,
    storage: new Storage(client),
    databases: new Databases(client),
    users: new Users(client),
  };
}
