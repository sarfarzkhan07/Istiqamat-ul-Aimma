import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { IslamicBook } from '../../types/library.types';
import { useAuthStore } from '../../stores/useAuthStore';

interface BookCardProps {
  book: IslamicBook;
  onDelete?: (bookId: string) => void;
}

export const BookCard: React.FC<BookCardProps> = ({ book, onDelete }) => {
  const navigate = useNavigate();
  const { isMasterAdmin } = useAuthStore();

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
        alignItems: 'center',
        textAlign: 'center',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        padding: 'var(--space-6) var(--space-4) var(--space-5)',
        borderRadius: 'var(--radius-2xl, 22px)',
        border: 'none',
        backgroundColor: 'var(--bg-card)',
        boxShadow: 'var(--neu-shadow-raised)',
        transition:
          'transform var(--transition-fast), box-shadow var(--transition-fast)',
      }}
    >
      {/* Top Subtle Accent Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          backgroundColor: book.accentColor || 'var(--brand-gold)',
          borderTopLeftRadius: 'var(--radius-2xl, 22px)',
          borderTopRightRadius: 'var(--radius-2xl, 22px)',
        }}
      />

      {/* User Posted Badge */}
      {book.isUserUploaded && (
        <div
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            color: '#10b981',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            fontSize: '0.65rem',
            fontWeight: 'bold',
            padding: '2px 8px',
            borderRadius: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          POSTED
        </div>
      )}

      {/* Book Cover / Emblem Box */}
      {book.coverImage ? (
        <div
          style={{
            width: 86,
            height: 118,
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            boxShadow: 'var(--neu-shadow-raised-sm)',
            border: '1px solid var(--border-default)',
            marginBottom: 'var(--space-4)',
            flexShrink: 0,
            backgroundColor: 'var(--bg-surface-elevated)',
          }}
        >
          <img
            src={book.coverImage}
            alt={book.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
            onError={(e) => {
              // Fallback to placeholder if broken image
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      ) : (
        <div
          style={{
            width: 86,
            height: 118,
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(145deg, #0E261C 0%, #1E3A2F 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--neu-shadow-raised-sm)',
            border: '1px solid var(--border-default)',
            color: 'var(--brand-gold)',
            marginBottom: 'var(--space-4)',
            flexShrink: 0,
          }}
        >
          <BookOpen size={36} style={{ opacity: 0.95 }} />
        </div>
      )}

      {/* Book Name */}
      <h3
        style={{
          fontSize: '1.08rem',
          fontWeight: 'var(--weight-bold)',
          color: 'var(--text-primary)',
          lineHeight: 1.35,
          margin: '0 0 var(--space-1) 0',
        }}
      >
        {book.title}
      </h3>

      {book.urduTitle && (
        <div
          className="font-urdu text-xs"
          style={{ color: 'var(--brand-gold)', marginBottom: 6, fontWeight: 'bold' }}
        >
          {book.urduTitle}
        </div>
      )}

      {/* Writer Name */}
      <p
        style={{
          fontSize: '0.86rem',
          color: 'var(--text-secondary)',
          margin: 0,
          lineHeight: 1.4,
          fontWeight: 'var(--weight-normal)',
        }}
      >
        <span style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--text-primary)' }}>
          Writer Name:
        </span>{' '}
        {book.author}
      </p>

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
            marginTop: 'var(--space-2)',
            color: 'var(--accent-red, #ef4444)',
            fontSize: '0.75rem',
            padding: '2px 8px',
          }}
        >
          Delete Book
        </button>
      )}
    </div>
  );
};
