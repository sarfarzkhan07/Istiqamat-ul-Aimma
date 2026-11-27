import { appwriteDatabases, DATABASE_ID, BOOKS_COLLECTION_ID } from '../lib/appwrite';
import { ID } from 'appwrite';
import { IslamicBook } from '../types/library.types';
import { requireAuth } from '../utils/requireAuth';

export const APPWRITE_CONFIG = {
  ENDPOINT: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1',
  PROJECT_ID: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755',
  BUCKET_ID: process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || '6ac4dcc1000cf2754514',
  DATABASE_ID: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '6ac4dcae002c33dcce06',
  COLLECTION_ID: process.env.NEXT_PUBLIC_APPWRITE_BOOKS_COLLECTION_ID || '6ac4dd1f000e9fbcbe1b',
};

/**
 * Uploads a book file (PDF document or Cover Photo) to Appwrite Cloud Storage
 * Bucket: 6ac4dcc1000cf2754514
 */
export async function uploadBookFileToAppwrite(
  file: File
): Promise<{ fileId: string; fileUrl: string; downloadUrl: string }> {
  if (!requireAuth()) {
    throw new Error('Authentication required. Please login to upload files.');
  }
  // Use native FormData to stream binary file directly to Appwrite without base64 memory overhead
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/books/upload-file', {
    method: 'POST',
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
 * Saves book metadata to Appwrite Database / Collection: 6ac4dd1f000e9fbcbe1b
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
  const docPayload: Record<string, any> = {
    bookId: book.id || `book_${Date.now()}`,
    title: book.title || '',
    author: book.author || '',
    volume: String(book.volumeCount || 1),
    category: book.category || 'other',
    pdfFileUrl: book.localPdfUrl || '',
    coverImageUrl: book.coverImage || '',
  };

  let clientSavedId: string | null = null;
  let clientErrDetail: string | null = null;

  // 1. Attempt direct save via Appwrite Client SDK
  try {
    const doc = await appwriteDatabases.createDocument(
      DATABASE_ID,
      BOOKS_COLLECTION_ID,
      ID.unique(),
      docPayload
    );
    clientSavedId = doc.$id;
    console.log('Saved document directly via Appwrite Client SDK:', doc.$id);
  } catch (clientErr: any) {
    clientErrDetail = clientErr.message;
    console.warn('Direct client Appwrite save note:', clientErr.message);
  }

  // 2. Also sync to backend API route
  let serverSavedId: string | null = null;
  let serverErrDetail: string | null = null;
  try {
    const response = await fetch('/api/books', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(book),
    });

    if (response.ok) {
      const data = await response.json();
      serverSavedId = data.documentId || null;
      if (!serverSavedId && data.appwriteError) {
        serverErrDetail = data.appwriteError;
      }
    } else {
      serverErrDetail = `Server response HTTP ${response.status}`;
    }
  } catch (serverErr: any) {
    serverErrDetail = serverErr.message;
    console.warn('Server save route note:', serverErr.message);
  }

  const finalDocId = clientSavedId || serverSavedId;
  const isSaved = !!finalDocId;

  return {
    success: true,
    documentId: finalDocId || undefined,
    appwriteSaved: isSaved,
    errorMessage: isSaved
      ? undefined
      : clientErrDetail || serverErrDetail || 'Appwrite permission required for booksCollection',
  };
}

/**
 * Fetches all books stored in Appwrite Collection: 6ac4dd1f000e9fbcbe1b
 */
export async function fetchPostedBooksFromAppwrite(): Promise<IslamicBook[]> {
  // 1. Try direct Appwrite Client SDK first
  try {
    const res = await appwriteDatabases.listDocuments(DATABASE_ID, BOOKS_COLLECTION_ID);
    if (res.documents && res.documents.length > 0) {
      return res.documents.map((doc: any) => ({
        id: doc.bookId || doc.$id,
        title: doc.title,
        arabicTitle: doc.arabicTitle || doc.title,
        urduTitle: doc.urduTitle,
        author: doc.author || 'Islamic Scholar',
        category: doc.category || 'other',
        primaryLanguage: 'Urdu',
        languagesAvailable: ['Urdu'],
        volumeCount: parseInt(doc.volume, 10) || 1,
        localPdfUrl: doc.pdfFileUrl,
        coverImage: doc.coverImageUrl,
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
            id: `${doc.bookId || doc.$id}-vol-1`,
            volumeNumber: 1,
            title: `${doc.title} (Complete Book)`,
            displayTitle: 'Complete Jild',
            author: doc.author || 'Islamic Scholar',
            isAvailable: true,
            coverImage: doc.coverImageUrl,
            localPdfUrl: doc.pdfFileUrl,
          },
        ],
      }));
    }
  } catch (err) {
    console.warn('Client SDK listDocuments note:', err);
  }

  // 2. Try Server API route fallback
  try {
    const response = await fetch('/api/books');
    if (!response.ok) return [];
    const data = await response.json();
    return data.books || [];
  } catch (err) {
    console.warn('Failed to load books from Appwrite:', err);
    return [];
  }
}

/**
 * Deletes a book from Appwrite
 */
export async function deleteBookFromAppwrite(id: string): Promise<boolean> {
  try {
    await appwriteDatabases.deleteDocument(DATABASE_ID, BOOKS_COLLECTION_ID, id);
  } catch {
    // ignore
  }

  try {
    const response = await fetch(`/api/books/${id}`, {
      method: 'DELETE',
    });
    return response.ok;
  } catch {
    return false;
  }
}
