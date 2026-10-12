import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { Client, Storage, Databases, ID } from 'node-appwrite';
import { InputFile } from 'node-appwrite/file';
import { BUCKET_ID, DATABASE_ID, BOOKS_COLLECTION_ID } from '../config/appwrite.js';

export const bookUploadRouter = Router();

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755';
const apiKey = process.env.APPWRITE_API_KEY || '';

// Persistent local cache file for offline/resilience
const cacheFilePath = path.resolve(process.cwd(), 'src/data/postedBooks.json');

function getCachedBooks(): any[] {
  try {
    if (fs.existsSync(cacheFilePath)) {
      const data = fs.readFileSync(cacheFilePath, 'utf-8');
      return JSON.parse(data) || [];
    }
  } catch (e) {
    console.error('Error reading postedBooks.json:', e);
  }
  return [];
}

function saveCachedBooks(books: any[]): void {
  try {
    const dir = path.dirname(cacheFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(cacheFilePath, JSON.stringify(books, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving postedBooks.json:', e);
  }
}

function getAppwriteAdmin() {
  if (!projectId || !apiKey) {
    return null;
  }
  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId)
    .setKey(apiKey);

  return {
    storage: new Storage(client),
    databases: new Databases(client),
  };
}

/**
 * POST /api/books/upload-file
 * Uploads a file (PDF or Cover Photo) directly to Appwrite Storage bucket: 6ac4dcc1000cf2754514
 */
bookUploadRouter.post('/upload-file', async (req, res) => {
  try {
    const { fileName, fileData, mimeType } = req.body;

    if (!fileName || !fileData) {
      res.status(400).json({ error: 'Missing fileName or fileData' });
      return;
    }

    // Strip data URL header if present (e.g. data:application/pdf;base64,...)
    const base64Clean = fileData.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(base64Clean, 'base64');

    const admin = getAppwriteAdmin();
    if (!admin) {
      // Local fallback if API key is not configured
      const localDir = path.resolve(process.cwd(), 'public/uploads');
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }
      const safeName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filePath = path.join(localDir, safeName);
      fs.writeFileSync(filePath, buffer);

      const localUrl = `/uploads/${safeName}`;
      res.json({
        success: true,
        fileId: safeName,
        fileUrl: localUrl,
        downloadUrl: localUrl,
        source: 'local',
      });
      return;
    }

    // Sanitize file ID for Appwrite
    const safeFileId = ID.unique();
    const inputFile = InputFile.fromBuffer(buffer, fileName);

    const uploaded = await admin.storage.createFile(BUCKET_ID, safeFileId, inputFile);

    const fileUrl = `${endpoint}/storage/buckets/${BUCKET_ID}/files/${uploaded.$id}/view?project=${projectId}`;
    const downloadUrl = `${endpoint}/storage/buckets/${BUCKET_ID}/files/${uploaded.$id}/download?project=${projectId}`;

    res.json({
      success: true,
      fileId: uploaded.$id,
      fileUrl,
      downloadUrl,
      bucketId: BUCKET_ID,
      sizeBytes: buffer.length,
      source: 'appwrite',
    });
  } catch (err: any) {
    console.error('Appwrite file upload error:', err);
    res.status(500).json({ error: err.message || 'File upload failed' });
  }
});

/**
 * POST /api/books
 * Saves a book metadata document into Appwrite Database Collection: 6ac4dd1f000e9fbcbe1b
 */
bookUploadRouter.post('/', async (req, res) => {
  try {
    const book = req.body;
    if (!book || !book.title) {
      res.status(400).json({ error: 'Book title is required' });
      return;
    }

    const admin = getAppwriteAdmin();
    let appwriteDocId: string | null = null;

    if (admin) {
      try {
        const docPayload: Record<string, any> = {
          bookId: book.id || `book_${Date.now()}`,
          title: book.title,
          author: book.author || '',
          volume: String(book.volumeCount || 1),
          category: book.category || 'other',
          pdfFileUrl: book.localPdfUrl || '',
          coverImageUrl: book.coverImage || '',
        };

        let lastAppwriteError: string | null = null;
        try {
          const doc = await admin.databases.createDocument(
            DATABASE_ID,
            BOOKS_COLLECTION_ID,
            ID.unique(),
            docPayload
          );
          appwriteDocId = doc.$id;
        } catch (firstErr: any) {
          lastAppwriteError = firstErr.message;
          console.warn('Appwrite createDocument note:', firstErr.message);
        }
      } catch (appwriteErr: any) {
        console.warn('Appwrite database createDocument note:', appwriteErr.message);
      }
    }

    // Always update persistent local cache
    const existing = getCachedBooks();
    const updated = [book, ...existing.filter((b) => b.id !== book.id)];
    saveCachedBooks(updated);

    res.json({
      success: true,
      documentId: appwriteDocId,
      appwriteSaved: !!appwriteDocId,
      appwriteError: appwriteDocId ? null : 'Appwrite documents.write scope or collection permissions required',
      book,
      databaseId: DATABASE_ID,
      collectionId: BOOKS_COLLECTION_ID,
      bucketId: BUCKET_ID,
    });
  } catch (err: any) {
    console.error('Error saving book:', err);
    res.status(500).json({ error: err.message || 'Failed to save book' });
  }
});

/**
 * GET /api/books
 * Lists all posted books from Appwrite / local storage
 */
bookUploadRouter.get('/', async (_req, res) => {
  try {
    const cached = getCachedBooks();
    const admin = getAppwriteAdmin();

    if (admin) {
      try {
        const response = await admin.databases.listDocuments(DATABASE_ID, BOOKS_COLLECTION_ID);
        if (response.documents.length > 0) {
          // Merge Appwrite docs
          const appwriteBooks = response.documents.map((doc: any) => ({
            id: doc.bookId || doc.$id,
            title: doc.title,
            author: doc.author || 'Islamic Scholar',
            category: doc.category || 'other',
            primaryLanguage: doc.language || 'Urdu',
            languagesAvailable: [doc.language || 'Urdu'],
            volumeCount: parseInt(doc.volume, 10) || 1,
            localPdfUrl: doc.pdfFileUrl,
            coverImage: doc.coverImageUrl,
            isUserUploaded: true,
            uploadedAt: new Date(doc.$createdAt).getTime(),
            tradition: 'Sunni / Ahl-e-Sunnat',
            description: doc.description || doc.title,
            tags: ['Islamic', doc.category || 'Books'],
          }));

          const allIds = new Set(appwriteBooks.map((b) => b.id));
          const merged = [...appwriteBooks, ...cached.filter((b) => !allIds.has(b.id))];
          res.json({ success: true, books: merged });
          return;
        }
      } catch (e: any) {
        console.warn('Appwrite listDocuments note:', e.message);
      }
    }

    res.json({ success: true, books: cached });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/books/:id
 */
bookUploadRouter.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = getCachedBooks();
    const updated = existing.filter((b) => b.id !== id);
    saveCachedBooks(updated);

    res.json({ success: true, message: 'Book deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
