import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { IslamicBook } from '../../types/library.types';
import { useAuthStore } from '../../stores/useAuthStore';
import { toAuthenticatedStorageUrl } from '../../services/appwriteBookService';

interface BookCardProps {
  book: IslamicBook;
  onDelete?: (bookId: string) => void;
}

export const BookCard: React.FC<BookCardProps> = ({ book, onDelete }) => {
  const navigate = useNavigate();
  const { isMasterAdmin } = useAuthStore();
  const [coverFailed, setCoverFailed] = useState(false);

  const handleOpenBook = () => {
    if (book.id === 'kanzul-iman') {
      navigate('/library/kanzul-iman/read?mode=read');
    } else {
      navigate(`/library/${book.id}`);
    }
  };

  return (
    <div
      className="book-card card card-hover"
      onClick={handleOpenBook}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        textAlign: 'center',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Subtle Accent Bar */}
      <div
        className="book-card-accent-bar"
        style={{
          backgroundColor: book.accentColor || 'var(--brand-gold)',
        }}
      />

      {/* User Posted Badge */}
      {book.isUserUploaded && (
        <div className="book-card-posted-badge">
          POSTED
        </div>
      )}

      {/* Top Details Block */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
        {/* Book Cover / Emblem Box */}
        {book.coverImage && !coverFailed ? (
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
          <div className="book-card-cover-fallback">
            <BookOpen size={30} style={{ opacity: 0.95 }} />
          </div>
        )}

        {/* Book Name (Aligned 2-line baseline) */}
        <h3 className="book-card-title">
          {book.title}
        </h3>

        {/* Urdu Title */}
        <div className="font-urdu book-card-urdu">
          {book.urduTitle || '\u00A0'}
        </div>

        {/* Writer Name (Single-line truncated with ellipsis) */}
        <p className="book-card-author">
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            Writer:
          </span>{' '}
          {book.author}
        </p>
      </div>

      {/* Actions (Master Admin only for uploaded books) */}
      {isMasterAdmin && book.isUserUploaded && onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (window.confirm(`Are you sure you want to delete "${book.title}" from Islamic Library?`)) {
              onDelete(book.id);
            }
          }}
          className="btn btn-ghost btn-xs"
          style={{
            marginTop: 'var(--space-1)',
            color: 'var(--accent-red, #ef4444)',
            fontSize: '0.72rem',
            padding: '2px 8px',
          }}
        >
          Delete Book
        </button>
      )}
    </div>
  );
};
