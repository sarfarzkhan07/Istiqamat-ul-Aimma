import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  MAX_APPWRITE_BOOK_BYTES,
  saveBookToAppwrite,
  uploadBookFileToAppwrite,
} from '../services/appwriteBookService';
import { useAuthStore } from '../stores/useAuthStore';

describe('Library Large PDF Upload (< 50 MB) & DB Persistence', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      user: { $id: 'admin_1', email: 'admin@islamicprayer.app', labels: ['admin'] } as any,
      isAuthenticated: true,
      isMasterAdmin: true,
      isLoading: false,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects files exceeding Appwrite 50,000,000-byte bucket limit', async () => {
    expect(MAX_APPWRITE_BOOK_BYTES).toBe(50 * 1000 * 1000);
    const oversizedFile = {
      name: 'huge.pdf',
      size: 50 * 1000 * 1000 + 1,
      type: 'application/pdf',
    } as File;

    await expect(uploadBookFileToAppwrite(oversizedFile)).rejects.toThrow(/47\.6 MB/);
  });

  it('uploads small files <= 3 MiB through /api/books/upload-file', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      expect(String(input)).toBe('/api/books/upload-file');
      return new Response(
        JSON.stringify({
          success: true,
          fileId: 'file_small_1',
          fileUrl: 'https://fra.cloud.appwrite.io/v1/storage/buckets/b1/files/file_small_1/view?project=p1',
          downloadUrl: 'https://fra.cloud.appwrite.io/v1/storage/buckets/b1/files/file_small_1/download?project=p1',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const smallFile = new File([new Uint8Array(1024)], 'small.pdf', { type: 'application/pdf' });
    const res = await uploadBookFileToAppwrite(smallFile);

    expect(res.fileId).toBe('file_small_1');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('strips giant base64 data URIs from coverImageUrl before saving to Appwrite booksCollection', async () => {
    let sentBody: any = null;
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      sentBody = JSON.parse(String(init?.body || '{}'));
      return new Response(
        JSON.stringify({ success: true, result: { $id: 'doc_book_1' } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await saveBookToAppwrite({
      id: 'sahih-test-1',
      title: 'Sahih Bukhari',
      arabicTitle: 'صحيح البخاري',
      author: 'Imam Bukhari',
      category: 'hadith',
      tradition: 'Sunni',
      primaryLanguage: 'Urdu',
      languagesAvailable: ['Urdu'],
      volumeCount: 1,
      description: 'Test',
      significance: 'Test',
      era: 'Classical',
      isAvailable: true,
      tags: ['Hadith'],
      source: 'test',
      localPdfUrl: 'https://fra.cloud.appwrite.io/v1/storage/buckets/b/files/f/view?project=p',
      coverImage: 'data:image/jpeg;base64,' + 'A'.repeat(5000),
    });

    expect(res.success).toBe(true);
    expect(res.documentId).toBe('doc_book_1');
    expect(sentBody?.data?.coverImageUrl).toBe('');
    expect(sentBody?.data?.pdfFileUrl).toContain('/storage/buckets/');
  });

  it('wires /api/books/upload-session & Admin DB permissions in backend routes', () => {
    const uploadSessionCode = fs.readFileSync(
      path.resolve(__dirname, '../app/api/books/upload-session/route.ts'),
      'utf-8'
    );
    const appwriteDataCode = fs.readFileSync(
      path.resolve(__dirname, '../app/api/appwrite-data/route.ts'),
      'utf-8'
    );
    const bookServiceCode = fs.readFileSync(
      path.resolve(__dirname, '../services/appwriteBookService.ts'),
      'utf-8'
    );

    expect(uploadSessionCode).toContain('isMasterAdminUser');
    expect(uploadSessionCode).toContain('adminUsers.createJWT');
    expect(appwriteDataCode).toContain('isBookMutation ? createAdminClient().databases : databases');
    expect(bookServiceCode).toContain('/api/books/upload-session');
    expect(bookServiceCode).toContain('DIRECT_CHUNK_UPLOAD_THRESHOLD_BYTES');
  });
});
