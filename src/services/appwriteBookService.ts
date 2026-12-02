import { appwriteDatabases, DATABASE_ID, BOOKS_COLLECTION_ID } from '../lib/appwrite';
import { IslamicBook } from '../types/library.types';
import { useAuthStore } from '../stores/useAuthStore';
import { requireAuth } from '../utils/requireAuth';
import {
  PINNED_LIBRARY_BOOK_IDS,
  sortLibraryBooksWithPinned,
} from '../data/libraryData';

export const APPWRITE_CONFIG = {
  ENDPOINT: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1',
  PROJECT_ID: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755',
  BUCKET_ID: process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || '6ac4dcc1000cf2754514',
  DATABASE_ID: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '6ac4dcae002c33dcce06',
  COLLECTION_ID: process.env.NEXT_PUBLIC_APPWRITE_BOOKS_COLLECTION_ID || '6ac4dd1f000e9fbcbe1b',
};

/**
 * Rewrites direct Appwrite Storage URLs into the authenticated Next.js file proxy
 * so books and covers require an active logged-in session even when bucket
 * permissions are restricted strictly to `Users -> Read`.
 */
export function toAuthenticatedStorageUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') {
    return rawUrl;
  }

  const match = rawUrl.match(
    /\/storage\/buckets\/([a-zA-Z0-9._-]+)\/files\/([a-zA-Z0-9._-]+)\/(view|download)/
  );
  if (match) {
    const bucketId = encodeURIComponent(match[1]);
    const fileId = encodeURIComponent(match[2]);
    const dl = match[3] === 'download' ? '&download=1' : '';
    return `/api/books/file?bucketId=${bucketId}&fileId=${fileId}${dl}`;
  }
  return rawUrl;
}

/**
 * Uploads a book file (PDF document or Cover Photo) to Appwrite Cloud Storage (Master Admin only)
 */
export async function uploadBookFileToAppwrite(
  file: File
): Promise<{ fileId: string; fileUrl: string; downloadUrl: string }> {
  if (!requireAuth()) {
    throw new Error('Authentication required. Please login to upload files.');
  }
  const { isMasterAdmin } = useAuthStore.getState();
  if (!isMasterAdmin) {
    throw new Error('Only Master Admin can upload book files.');
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/books/upload-file', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Failed to upload file to Appwrite storage (HTTP ${response.status})`);
  }

  const result = await response.json();
  return {
    fileId: result.fileId,
    fileUrl: result.fileUrl,
    downloadUrl: result.downloadUrl || result.fileUrl,
  };
}

export interface SaveBookResult {
  success: boolean;
  documentId?: string;
  appwriteSaved: boolean;
  errorMessage?: string;
}

/**
 * Saves book metadata to Appwrite booksCollection (Master Admin only, via authenticated session proxy)
 */
export async function saveBookToAppwrite(
  book: IslamicBook
): Promise<SaveBookResult> {
  if (!requireAuth()) {
    return {
      success: false,
      appwriteSaved: false,
      errorMessage: 'Authentication required. Please login to save books to database.',
    };
  }
  const { isMasterAdmin } = useAuthStore.getState();
  if (!isMasterAdmin) {
    return {
      success: false,
      appwriteSaved: false,
      errorMessage: 'Only Master Admin can add or update books.',
    };
  }

  const docPayload: Record<string, any> = {
    bookId: book.id || `book_${Date.now()}`,
    title: book.title || '',
    author: book.author || '',
    volume: String(book.volumeCount || 1),
    category: book.category || 'other',
    pdfFileUrl: book.localPdfUrl || '',
    coverImageUrl: book.coverImage || '',
  };

  try {
    const response = await fetch('/api/appwrite-data', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        op: 'create',
        databaseId: DATABASE_ID,
        collectionId: BOOKS_COLLECTION_ID,
        data: docPayload,
      }),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok || !json?.success) {
      return {
        success: false,
        appwriteSaved: false,
        errorMessage: json?.error || `Failed to save book (HTTP ${response.status})`,
      };
    }

    return {
      success: true,
      documentId: json.result?.$id,
      appwriteSaved: true,
    };
  } catch (err: any) {
    return {
      success: false,
      appwriteSaved: false,
      errorMessage: err?.message || 'Failed to save book to Appwrite',
    };
  }
}

export interface FetchBooksSyncResult {
  ok: boolean;
  books: IslamicBook[];
  pinnedBookIds?: string[];
}

function mapAppwriteDocToBook(doc: any): IslamicBook {
  const pdfUrl = toAuthenticatedStorageUrl(doc.pdfFileUrl);
  const coverUrl = toAuthenticatedStorageUrl(doc.coverImageUrl);
  const resolvedId = doc.bookId || doc.$id;
  return {
    id: resolvedId,
    appwriteDocId: doc.$id,
    title: doc.title,
    arabicTitle: doc.arabicTitle || doc.title,
    urduTitle: doc.urduTitle,
    author: doc.author || 'Islamic Scholar',
    category: doc.category || 'other',
    primaryLanguage: 'Urdu',
    languagesAvailable: ['Urdu'],
    volumeCount: parseInt(doc.volume, 10) || 1,
    localPdfUrl: pdfUrl,
    coverImage: coverUrl,
    isUserUploaded: true,
    uploadedAt: new Date(doc.$createdAt).getTime(),
    tradition: 'Sunni / Ahl-e-Sunnat',
    description: doc.description || doc.title,
    significance: 'Authentic resource cataloged in Islamic Library.',
    era: 'Classical / Contemporary Archive',
    isAvailable: true,
    source: 'Appwrite Cloud Community',
    tags: ['Islamic', doc.category || 'Books'],
    volumes: [
      {
        id: `${resolvedId}-vol-1`,
        volumeNumber: 1,
        title: `${doc.title} (Complete Book)`,
        displayTitle: 'Complete Jild',
        author: doc.author || 'Islamic Scholar',
        isAvailable: true,
        coverImage: coverUrl,
        localPdfUrl: pdfUrl,
      },
    ],
  };
}

/**
 * Fetches all books stored in Appwrite booksCollection with authoritative `ok` status
 * so deletions (including 0 remaining rows) reconcile cleanly with UI state.
 */
export async function fetchPostedBooksSyncFromAppwrite(): Promise<FetchBooksSyncResult> {
  const { isAuthenticated, user } = useAuthStore.getState();
  if (!isAuthenticated || !user) {
    return { ok: false, books: [] };
  }

  try {
    let documents: any[] = [];
    let pinnedBookIds: string[] = [...PINNED_LIBRARY_BOOK_IDS];

    if (typeof window === 'undefined' || process?.env?.NODE_ENV === 'test') {
      const res = await appwriteDatabases.listDocuments(DATABASE_ID, BOOKS_COLLECTION_ID);
      documents = res.documents || [];
    } else {
      const response = await fetch('/api/books/list', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });
      if (!response.ok) return { ok: false, books: [] };
      const json = await response.json();
      if (!json?.success) return { ok: false, books: [] };
      documents = json?.documents || [];
      if (Array.isArray(json?.pinnedBookIds) && json.pinnedBookIds.length > 0) {
        pinnedBookIds = json.pinnedBookIds;
      }
    }

    const mapped = sortLibraryBooksWithPinned(
      documents.map(mapAppwriteDocToBook),
      pinnedBookIds
    );

    return { ok: true, books: mapped, pinnedBookIds };
  } catch (err) {
    console.warn('Failed to load books from Appwrite:', err);
    return { ok: false, books: [] };
  }
}

/**
 * Fetches all books stored in Appwrite booksCollection (Authenticated users only)
 */
export async function fetchPostedBooksFromAppwrite(): Promise<IslamicBook[]> {
  const res = await fetchPostedBooksSyncFromAppwrite();
  return res.books;
}

/**
 * Deletes a book from Appwrite booksCollection (Master Admin only).
 * Accepts either the Appwrite `$id` or the `bookId` slug.
 */
export async function deleteBookFromAppwrite(idOrDocId: string): Promise<boolean> {
  const { isAuthenticated, isMasterAdmin, user } = useAuthStore.getState();
  if (!isAuthenticated || !user || !isMasterAdmin || !idOrDocId) {
    return false;
  }

  try {
    const res = await fetch(`/api/books/list?id=${encodeURIComponent(idOrDocId)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return res.ok;
  } catch {
    return false;
  }
}
