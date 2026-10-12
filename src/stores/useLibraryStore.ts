import { create } from 'zustand';
import {
  ISLAMIC_BOOKS,
  LIBRARY_CATEGORIES,
  searchBooks,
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
import { fetchPostedBooksFromAppwrite } from '../services/appwriteBookService';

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
}

const STORAGE_BOOKMARKS_KEY = 'islamic_prayer_library_bookmarks_v1';
const STORAGE_PROGRESS_KEY = 'islamic_prayer_library_progress_v1';
const STORAGE_FONT_SIZE_KEY = 'islamic_prayer_library_font_size';
const STORAGE_POSTED_BOOKS_KEY = 'islamic_prayer_posted_books_v1';

function getStoredPostedBooks(): IslamicBook[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = localStorage.getItem(STORAGE_POSTED_BOOKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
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
    const userBooks = getStoredPostedBooks();
    const existingIds = new Set(userBooks.map((b) => b.id));
    const nonDuplicatedDefaults = ISLAMIC_BOOKS.filter((b) => !existingIds.has(b.id));
    return [...userBooks, ...nonDuplicatedDefaults];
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
    return books.filter((book) => {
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
  },

  addBook: (newBook: IslamicBook) => {
    const currentBooks = get().books;
    const exists = currentBooks.some((b) => b.id === newBook.id);
    const updatedBooks = exists
      ? currentBooks.map((b) => (b.id === newBook.id ? newBook : b))
      : [newBook, ...currentBooks];

    try {
      const userBooks = updatedBooks.filter((b) => b.isUserUploaded);
      localStorage.setItem(STORAGE_POSTED_BOOKS_KEY, JSON.stringify(userBooks));
    } catch (e) {
      console.error('Failed to store posted book in localStorage:', e);
    }

    set({ books: updatedBooks });
  },

  deleteBook: (bookId: string) => {
    const updatedBooks = get().books.filter((b) => b.id !== bookId);
    try {
      const userBooks = updatedBooks.filter((b) => b.isUserUploaded);
      localStorage.setItem(STORAGE_POSTED_BOOKS_KEY, JSON.stringify(userBooks));
    } catch (e) {
      console.error('Failed to update stored books after delete:', e);
    }
    set({ books: updatedBooks });
  },

  syncWithAppwrite: async () => {
    try {
      const appwriteBooks = await fetchPostedBooksFromAppwrite();
      if (appwriteBooks && appwriteBooks.length > 0) {
        const current = get().books;
        const appwriteIds = new Set(appwriteBooks.map((b) => b.id));
        const merged = [...appwriteBooks, ...current.filter((b) => !appwriteIds.has(b.id))];
        set({ books: merged });
      }
    } catch (err) {
      console.warn('Appwrite sync note:', err);
    }
  },
}));
