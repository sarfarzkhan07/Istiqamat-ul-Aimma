import { create } from 'zustand';
import {
  ISLAMIC_BOOKS,
  LIBRARY_CATEGORIES,
  PINNED_LIBRARY_BOOK_IDS,
  sortLibraryBooksWithPinned,
} from '../data/libraryData';
import {
  IslamicBook,
  CategoryMeta,
  LibraryCategory,
  LibraryBookmark,
} from '../types/library.types';

import {
  ReadingProgressService,
  BookReadingProgress,
  loadAllReadingProgress,
  getReadingProgressKey,
} from '../services/readingProgressService';
import {
  fetchPostedBooksSyncFromAppwrite,
  deleteBookFromAppwrite,
} from '../services/appwriteBookService';

export type ReaderFontSize = 'sm' | 'base' | 'lg' | 'xl';

interface ReadingProgressItem {
  volumeNumber?: number;
  chapterId?: string;
  lastReadAt: number;
}

interface LibraryState {
  books: IslamicBook[];
  categories: CategoryMeta[];
  selectedCategory: LibraryCategory;
  searchQuery: string;
  selectedLanguage: string;
  activeBookId: string | null;
  activeVolumeNumber: number | null;
  activeChapterId: string | null;
  readerFontSize: ReaderFontSize;
  showArabic: boolean;
  showUrdu: boolean;
  showEnglish: boolean;
  bookmarks: LibraryBookmark[];
  readingProgress: Record<string, ReadingProgressItem>;
  volumeReadingProgress: Record<string, BookReadingProgress>;

  // Actions
  setSelectedCategory: (category: LibraryCategory) => void;
  setSearchQuery: (query: string) => void;
  setSelectedLanguage: (language: string) => void;
  setActiveBook: (bookId: string | null, volumeNumber?: number, chapterId?: string) => void;
  setReaderFontSize: (size: ReaderFontSize) => void;
  toggleArabic: () => void;
  toggleUrdu: () => void;
  toggleEnglish: () => void;
  addBookmark: (bookmark: Omit<LibraryBookmark, 'id' | 'createdAt'>) => void;
  removeBookmark: (bookmarkId: string) => void;
  isBookmarked: (bookId: string, chapterId: string, sectionId?: string) => boolean;
  saveReadingProgress: (bookId: string, volumeNumber?: number, chapterId?: string) => void;
  saveVolumeProgress: (bookId: string, volumeKey: string | number, pageNumber: number, totalPages?: number, extra?: { chapterId?: string; sectionId?: string }) => void;
  getVolumeProgress: (bookId: string, volumeKey?: string | number) => BookReadingProgress | undefined;
  clearSearch: () => void;
  getFilteredBooks: () => IslamicBook[];
  addBook: (book: IslamicBook) => void;
  deleteBook: (bookId: string) => void;
  syncWithAppwrite: () => Promise<void>;
  resetLibrarySession: () => void;
}

const STORAGE_BOOKMARKS_KEY = 'islamic_prayer_library_bookmarks_v1';
const STORAGE_PROGRESS_KEY = 'islamic_prayer_library_progress_v1';
const STORAGE_FONT_SIZE_KEY = 'islamic_prayer_library_font_size';
const STORAGE_POSTED_BOOKS_KEY = 'islamic_prayer_posted_books_v1';

// Built-in virtual reader IDs that may appear in bookmarks/progress without being in `books`
const BUILTIN_VIRTUAL_BOOK_IDS = new Set([
  'holy-quran',
  'kanzul-iman',
  'sahih-al-bukhari',
  'bukhari',
]);

function purgeStalePostedBooksStorage(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_POSTED_BOOKS_KEY);
    }
  } catch {}
}

function removeDeletedBookArtifacts(
  deletedIds: Set<string>,
  validBookIds: Set<string>,
  state: LibraryState
) {
  let bookmarksChanged = false;
  const cleanedBookmarks = state.bookmarks.filter((bm) => {
    const keep =
      !deletedIds.has(bm.bookId) &&
      (validBookIds.has(bm.bookId) || BUILTIN_VIRTUAL_BOOK_IDS.has(bm.bookId));
    if (!keep) bookmarksChanged = true;
    return keep;
  });

  if (bookmarksChanged) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(cleanedBookmarks));
      }
    } catch {}
  }

  const nextReadingProgress = { ...state.readingProgress };
  let progressChanged = false;
  for (const id of deletedIds) {
    if (id in nextReadingProgress) {
      delete nextReadingProgress[id];
      progressChanged = true;
    }
    ReadingProgressService.clearProgress(id);
  }
  if (progressChanged) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(nextReadingProgress));
      }
    } catch {}
  }

  const nextVolProgress = { ...state.volumeReadingProgress };
  for (const key of Object.keys(nextVolProgress)) {
    const entry = nextVolProgress[key];
    if (entry && deletedIds.has(entry.bookId)) {
      delete nextVolProgress[key];
    }
  }

  return {
    bookmarks: cleanedBookmarks,
    readingProgress: nextReadingProgress,
    volumeReadingProgress: nextVolProgress,
  };
}

function getStoredBookmarks(): LibraryBookmark[] {
  try {
    const raw = localStorage.getItem(STORAGE_BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function getStoredProgress(): Record<string, ReadingProgressItem> {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getStoredFontSize(): ReaderFontSize {
  try {
    const raw = localStorage.getItem(STORAGE_FONT_SIZE_KEY);
    if (raw === 'sm' || raw === 'base' || raw === 'lg' || raw === 'xl') {
      return raw;
    }
    return 'base';
  } catch {
    return 'base';
  }
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  books: (() => {
    purgeStalePostedBooksStorage();
    return sortLibraryBooksWithPinned([...ISLAMIC_BOOKS], PINNED_LIBRARY_BOOK_IDS);
  })(),
  categories: LIBRARY_CATEGORIES,
  selectedCategory: 'all',
  searchQuery: '',
  selectedLanguage: 'all',
  activeBookId: null,
  activeVolumeNumber: null,
  activeChapterId: null,
  readerFontSize: getStoredFontSize(),
  showArabic: true,
  showUrdu: true,
  showEnglish: true,
  bookmarks: getStoredBookmarks(),
  readingProgress: getStoredProgress(),
  volumeReadingProgress: loadAllReadingProgress(),

  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSelectedLanguage: (language) => {
    set({ selectedLanguage: language });
  },

  setActiveBook: (bookId, volumeNumber, chapterId) => {
    set({
      activeBookId: bookId,
      activeVolumeNumber: volumeNumber ?? null,
      activeChapterId: chapterId ?? null,
    });
  },

  setReaderFontSize: (size) => {
    try {
      localStorage.setItem(STORAGE_FONT_SIZE_KEY, size);
    } catch {
      // ignore storage error
    }
    set({ readerFontSize: size });
  },

  toggleArabic: () => set((state) => ({ showArabic: !state.showArabic })),
  toggleUrdu: () => set((state) => ({ showUrdu: !state.showUrdu })),
  toggleEnglish: () => set((state) => ({ showEnglish: !state.showEnglish })),

  addBookmark: (bookmarkData) => {
    const id = `bm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newBookmark: LibraryBookmark = {
      ...bookmarkData,
      id,
      createdAt: Date.now(),
    };
    const updated = [newBookmark, ...get().bookmarks];
    try {
      localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    set({ bookmarks: updated });
  },

  removeBookmark: (bookmarkId) => {
    const updated = get().bookmarks.filter((b) => b.id !== bookmarkId);
    try {
      localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    set({ bookmarks: updated });
  },

  isBookmarked: (bookId, chapterId, sectionId) => {
    return get().bookmarks.some(
      (b) =>
        b.bookId === bookId &&
        b.chapterId === chapterId &&
        (sectionId ? b.sectionId === sectionId : true)
    );
  },

  saveReadingProgress: (bookId, volumeNumber, chapterId) => {
    const current = get().readingProgress;
    const updated = {
      ...current,
      [bookId]: {
        volumeNumber,
        chapterId,
        lastReadAt: Date.now(),
      },
    };
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    set({ readingProgress: updated });
  },

  saveVolumeProgress: (bookId, volumeKey, pageNumber, totalPages, extra) => {
    ReadingProgressService.saveProgressImmediate(bookId, volumeKey, pageNumber, totalPages, extra);
    const key = getReadingProgressKey(bookId, volumeKey);
    set((state) => ({
      volumeReadingProgress: {
        ...state.volumeReadingProgress,
        [key]: {
          bookId,
          volumeKey: String(volumeKey ?? '1'),
          pageNumber,
          totalPages,
          chapterId: extra?.chapterId,
          sectionId: extra?.sectionId,
          updatedAt: Date.now(),
        },
      },
    }));
  },

  getVolumeProgress: (bookId, volumeKey) => {
    const key = getReadingProgressKey(bookId, volumeKey);
    return get().volumeReadingProgress[key] || ReadingProgressService.getProgress(bookId, volumeKey);
  },

  clearSearch: () => {
    set({ searchQuery: '', selectedCategory: 'all', selectedLanguage: 'all' });
  },

  getFilteredBooks: () => {
    const { books, searchQuery, selectedCategory, selectedLanguage } = get();
    const q = searchQuery.trim().toLowerCase();
    const filtered = books.filter((book) => {
      if (selectedCategory !== 'all' && book.category !== selectedCategory) {
        return false;
      }
      if (
        selectedLanguage !== 'all' &&
        book.languagesAvailable &&
        !book.languagesAvailable.includes(selectedLanguage) &&
        book.primaryLanguage.toLowerCase() !== selectedLanguage.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;

      const matchTitle = (book.title || '').toLowerCase().includes(q);
      const matchArabic = (book.arabicTitle || '').includes(q);
      const matchUrdu = book.urduTitle ? book.urduTitle.includes(q) : false;
      const matchTranslit = book.transliteration ? book.transliteration.toLowerCase().includes(q) : false;
      const matchAuthor =
        (book.author || '').toLowerCase().includes(q) ||
        (book.authorArabic ? book.authorArabic.includes(q) : false);
      const matchDesc = (book.description || '').toLowerCase().includes(q);
      const matchTradition = (book.tradition || '').toLowerCase().includes(q);
      const matchTags = (book.tags || []).some((t) => t.toLowerCase().includes(q));

      return (
        matchTitle ||
        matchArabic ||
        matchUrdu ||
        matchTranslit ||
        matchAuthor ||
        matchDesc ||
        matchTradition ||
        matchTags
      );
    });
    return sortLibraryBooksWithPinned(filtered, PINNED_LIBRARY_BOOK_IDS);
  },

  addBook: (newBook: IslamicBook) => {
    const currentBooks = get().books;
    const exists = currentBooks.some((b) => b.id === newBook.id);
    const updatedBooks = exists
      ? currentBooks.map((b) => (b.id === newBook.id ? newBook : b))
      : [newBook, ...currentBooks];

    set({ books: sortLibraryBooksWithPinned(updatedBooks, PINNED_LIBRARY_BOOK_IDS) });
  },

  deleteBook: (bookId: string) => {
    const state = get();
    const target = state.books.find((b) => b.id === bookId);
    const updatedBooks = state.books.filter((b) => b.id !== bookId);
    purgeStalePostedBooksStorage();

    const validIds = new Set(updatedBooks.map((b) => b.id));
    const cleaned = removeDeletedBookArtifacts(new Set([bookId]), validIds, state);

    set({
      books: updatedBooks,
      activeBookId: state.activeBookId === bookId ? null : state.activeBookId,
      ...cleaned,
    });

    if (target?.isUserUploaded) {
      deleteBookFromAppwrite(target.appwriteDocId || target.id).catch(() => {});
    }
  },

  syncWithAppwrite: async () => {
    try {
      const { ok, books: appwriteBooks, pinnedBookIds } = await fetchPostedBooksSyncFromAppwrite();
      if (!ok) return;

      purgeStalePostedBooksStorage();
      const state = get();
      const appwriteIds = new Set(appwriteBooks.map((b) => b.id));
      const effectivePinned = pinnedBookIds && pinnedBookIds.length > 0 ? pinnedBookIds : PINNED_LIBRARY_BOOK_IDS;

      // Authoritative merge: backend-pinned books (Kanzul Iman) remain first silently
      const merged = sortLibraryBooksWithPinned(
        [
          ...appwriteBooks,
          ...ISLAMIC_BOOKS.filter((b) => !appwriteIds.has(b.id)),
        ],
        effectivePinned
      );
      const validIds = new Set(merged.map((b) => b.id));

      const deletedIds = new Set<string>();
      for (const existing of state.books) {
        if (existing.isUserUploaded && !appwriteIds.has(existing.id)) {
          deletedIds.add(existing.id);
        }
      }

      const cleaned = removeDeletedBookArtifacts(deletedIds, validIds, state);

      set({
        books: merged,
        activeBookId:
          state.activeBookId && !validIds.has(state.activeBookId) && !BUILTIN_VIRTUAL_BOOK_IDS.has(state.activeBookId)
            ? null
            : state.activeBookId,
        ...cleaned,
      });
    } catch (err) {
      console.warn('Appwrite sync note:', err);
    }
  },

  resetLibrarySession: () => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_POSTED_BOOKS_KEY);
      }
    } catch {}
    set({ books: sortLibraryBooksWithPinned([...ISLAMIC_BOOKS], PINNED_LIBRARY_BOOK_IDS), activeBookId: null });
  },
}));
