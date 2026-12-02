import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { useAuthStore } from '../stores/useAuthStore';
import { useLibraryStore } from '../stores/useLibraryStore';
import * as bookService from '../services/appwriteBookService';

const storageMap = new Map<string, string>();
const localStorageMock = {
  getItem: (key: string) => storageMap.get(key) ?? null,
  setItem: (key: string, value: string) => storageMap.set(key, String(value)),
  removeItem: (key: string) => storageMap.delete(key),
  clear: () => storageMap.clear(),
};

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
});

describe('Library Database Deletion Sync Verification', () => {
  beforeEach(() => {
    storageMap.clear();
    vi.clearAllMocks();
    useAuthStore.setState({
      user: { $id: 'user_lib_1', email: 'reader@example.com' } as any,
      isAuthenticated: true,
      isMasterAdmin: false,
      isLoading: false,
    });
    useLibraryStore.getState().resetLibrarySession();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('removes posted books, bookmarks, and progress when deleted from Appwrite (including 0 remaining rows)', async () => {
    const postedBook = {
      id: 'book_deleted_test',
      appwriteDocId: 'doc_deleted_test',
      title: 'Temporary Posted Book',
      arabicTitle: 'كتاب مؤقت',
      author: 'Scholar',
      category: 'fiqh' as const,
      tradition: 'Sunni',
      primaryLanguage: 'Urdu',
      languagesAvailable: ['Urdu'],
      volumeCount: 1,
      description: 'Test',
      significance: 'Test',
      era: 'Modern',
      isAvailable: true,
      isUserUploaded: true,
      source: 'Appwrite Cloud Community',
      tags: ['Test'],
    };

    // Simulate book present in DB on first sync + user added a bookmark & reading progress
    vi.spyOn(bookService, 'fetchPostedBooksSyncFromAppwrite').mockResolvedValueOnce({
      ok: true,
      books: [postedBook],
    });
    await useLibraryStore.getState().syncWithAppwrite();
    expect(useLibraryStore.getState().books.some((b) => b.id === 'book_deleted_test')).toBe(true);

    useLibraryStore.getState().addBookmark({
      bookId: 'book_deleted_test',
      bookTitle: 'Temporary Posted Book',
      author: 'Scholar',
      chapterId: 'ch-1',
      chapterTitle: 'Chapter 1',
    });
    useLibraryStore.getState().saveVolumeProgress('book_deleted_test', 1, 12, 100);
    expect(useLibraryStore.getState().bookmarks.some((bm) => bm.bookId === 'book_deleted_test')).toBe(true);

    // Now simulate the book being deleted directly from Appwrite DB (0 posted rows returned)
    vi.spyOn(bookService, 'fetchPostedBooksSyncFromAppwrite').mockResolvedValueOnce({
      ok: true,
      books: [],
    });
    await useLibraryStore.getState().syncWithAppwrite();

    const stateAfter = useLibraryStore.getState();
    expect(stateAfter.books.some((b) => b.id === 'book_deleted_test')).toBe(false);
    expect(stateAfter.books.some((b) => b.isUserUploaded)).toBe(false);
    expect(stateAfter.bookmarks.some((bm) => bm.bookId === 'book_deleted_test')).toBe(false);
    expect(stateAfter.getVolumeProgress('book_deleted_test', 1)).toBeUndefined();
  });

  it('pins Kanzul Iman first silently even when backend posted books are synced or added', async () => {
    const postedBook = {
      id: 'book_lateef_test',
      appwriteDocId: 'doc_lateef_test',
      title: 'lateef',
      arabicTitle: 'كتاب',
      author: 'lateef shaikh',
      category: 'fiqh' as const,
      tradition: 'Sunni',
      primaryLanguage: 'Urdu',
      languagesAvailable: ['Urdu'],
      volumeCount: 1,
      description: 'Test',
      significance: 'Test',
      era: 'Modern',
      isAvailable: true,
      isUserUploaded: true,
      source: 'Appwrite Cloud Community',
      tags: ['Test'],
    };

    vi.spyOn(bookService, 'fetchPostedBooksSyncFromAppwrite').mockResolvedValueOnce({
      ok: true,
      books: [postedBook],
      pinnedBookIds: ['kanzul-iman'],
    });

    await useLibraryStore.getState().syncWithAppwrite();

    const filtered = useLibraryStore.getState().getFilteredBooks();
    expect(filtered[0]?.id).toBe('kanzul-iman');
    expect(filtered.some((b) => b.id === 'book_lateef_test')).toBe(true);

    // Adding another book still keeps Kanzul Iman pinned first
    useLibraryStore.getState().addBook({
      ...postedBook,
      id: 'book_another_test',
      title: 'Another Book',
    });
    expect(useLibraryStore.getState().getFilteredBooks()[0]?.id).toBe('kanzul-iman');
  });
});
