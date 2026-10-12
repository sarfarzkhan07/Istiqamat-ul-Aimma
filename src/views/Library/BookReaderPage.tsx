import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { KanzulImanReader } from '../../components/library/KanzulImanReader';
import { BukhariHadithReader } from '../../components/library/BukhariHadithReader';
import { UniversalBookPdfViewer } from '../../components/library/UniversalBookPdfViewer';
import { useLibraryStore } from '../../stores/useLibraryStore';

/**
 * Universal BookReaderPage
 * Serves Kanzul Iman (Urdu translation, English reader, Audio recitation),
 * Sahih al-Bukhari authentic Hadith reader,
 * as well as any posted / community books in the Islamic Library catalog.
 */
export const BookReaderPage: React.FC = () => {
  const { bookId } = useParams<{ bookId: string }>();
  const { books } = useLibraryStore();

  if (
    bookId === 'kanzul-iman' ||
    bookId === 'kanzul-iman-english' ||
    bookId === 'kanzuliman-english'
  ) {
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
