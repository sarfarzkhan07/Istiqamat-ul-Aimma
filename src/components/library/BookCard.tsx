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
        justifyContent: 'space-between',
        alignItems: 'center',
        textAlign: 'center',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        minHeight: 280,
        boxSizing: 'border-box',
        padding: '24px 16px 20px',
        borderRadius: 'var(--radius-2xl, 22px)',
        border: 'none',
        backgroundColor: 'var(--bg-card)',
        boxShadow: 'var(--neu-shadow-raised)',
        transition: 'transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
      }}
    >
      {/* Top Subtle Accent Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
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

      {/* Top Details Block */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* Book Cover / Emblem Box (Fixed 96x132 proportion to prevent layout shift) */}
        {book.coverImage ? (
          <div
            style={{
              width: 96,
              height: 132,
              borderRadius: 10,
              overflow: 'hidden',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              border: '1px solid var(--border-default)',
              marginBottom: 16,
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
              width: 96,
              height: 132,
              borderRadius: 10,
              background: 'linear-gradient(145deg, #0E261C 0%, #1E3A2F 100%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              border: '1px solid var(--border-default)',
              color: 'var(--brand-gold)',
              marginBottom: 16,
              flexShrink: 0,
            }}
          >
            <BookOpen size={36} style={{ opacity: 0.95 }} />
          </div>
        )}

        {/* Book Name (Aligned 2-line baseline) */}
        <h3
          style={{
            fontSize: '1.04rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            lineHeight: 1.35,
            margin: '0 0 4px 0',
            minHeight: '2.7em',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            width: '100%',
          }}
        >
          {book.title}
        </h3>

        {/* Urdu Title (Uniform reserved height to guarantee writer baseline alignment) */}
        <div
          className="font-urdu"
          style={{
            fontSize: '0.86rem',
            color: 'var(--brand-gold)',
            fontWeight: 700,
            lineHeight: 1.4,
            minHeight: '1.6em',
            marginBottom: 6,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            width: '100%',
          }}
        >
          {book.urduTitle || '\u00A0'}
        </div>

        {/* Writer Name (Single-line truncated with ellipsis) */}
        <p
          style={{
            fontSize: '0.84rem',
            color: 'var(--text-secondary)',
            margin: 0,
            lineHeight: 1.4,
            width: '100%',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
          }}
        >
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
