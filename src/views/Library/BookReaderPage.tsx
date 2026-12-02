import React, { useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { KanzulImanReader } from '../../components/library/KanzulImanReader';
import { BukhariHadithReader } from '../../components/library/BukhariHadithReader';
import { UniversalBookPdfViewer } from '../../components/library/UniversalBookPdfViewer';
import { useLibraryStore } from '../../stores/useLibraryStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { LibraryAuthGate } from '../../components/library/LibraryAuthGate';

/**
 * Universal BookReaderPage
 * Serves Kanzul Iman (Urdu translation and Audio recitation),
 * Sahih al-Bukhari authentic Hadith reader,
 * as well as any posted / community books in the Islamic Library catalog.
 */
const BookReaderContent: React.FC = () => {
  const { bookId } = useParams<{ bookId: string }>();
  const { books, syncWithAppwrite } = useLibraryStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      syncWithAppwrite();
    }
  }, [isAuthenticated, syncWithAppwrite]);

  if (bookId === 'kanzul-iman') {
    return <KanzulImanReader />;
  }

  if (bookId === 'sahih-al-bukhari' || bookId === 'bukhari') {
    return <BukhariHadithReader />;
  }

  const currentBook = books.find((b) => b.id === bookId);
  if (currentBook) {
    return <UniversalBookPdfViewer book={currentBook} />;
  }

  return <Navigate to="/library" replace />;
};

export const BookReaderPage: React.FC = () => (
  <LibraryAuthGate>
    <BookReaderContent />
  </LibraryAuthGate>
);
