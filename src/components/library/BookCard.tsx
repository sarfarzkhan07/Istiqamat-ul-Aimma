import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { IslamicBook } from '../../types/library.types';
import { toAuthenticatedStorageUrl } from '../../services/appwriteBookService';

interface BookCardProps {
  book: IslamicBook;
}

export const BookCard: React.FC<BookCardProps> = ({ book }) => {
  const navigate = useNavigate();
  const [coverFailed, setCoverFailed] = useState(false);

  const handleOpenBook = () => {
    if (book.id === 'kanzul-iman') {
      navigate('/library/kanzul-iman/read?mode=read');
    } else {
      navigate(`/library/${book.id}`);
    }
  };

  const hasCoverImage = Boolean(book.coverImage && !coverFailed);

  return (
    <div
      className="book-card"
      onClick={handleOpenBook}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        textAlign: 'center',
        cursor: 'pointer',
        position: 'relative',
        height: '100%',
        width: '100%',
        minWidth: 0,
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Group: 3D Standing Book + Title & Author anchored cleanly to shelf baseline */}
      <div style={{ width: '100%', maxWidth: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* Top Stage: 3D Standing Book Resting on Shelf Ledge */}
        <div className="book-card-stage">
          {hasCoverImage ? (
            <div className="book-card-cover-wrap">
              <img
                src={toAuthenticatedStorageUrl(book.coverImage)}
                alt={book.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
                onError={() => {
                  setCoverFailed(true);
                }}
              />
            </div>
          ) : (
            <div
              className="book-card-cover-fallback"
              style={{
                background: book.coverColor
                  ? `linear-gradient(155deg, ${book.coverColor} 0%, #0E261C 100%)`
                  : undefined,
              }}
            >
              <div className="book-card-emblem-frame">
                <BookOpen size={22} style={{ opacity: 0.92, marginBottom: 4 }} />
                <span className="book-card-cover-spine-title">{book.title}</span>
              </div>
            </div>
          )}
        </div>

        {/* Shelf Caption Below Ledge: English Book Name then Author Name directly */}
        <div className="book-card-meta">
          <h3 className="book-card-title" title={book.title}>
            {book.title}
          </h3>

          <p className="book-card-author" title={book.author}>
            {book.author}
          </p>
        </div>
      </div>
    </div>
  );
};
