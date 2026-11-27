import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BookOpen, Headphones, ArrowLeft, Download, Trash2 } from 'lucide-react';
import { DownloadBookButton } from '../../components/library/DownloadBookButton';
import { useLibraryStore } from '../../stores/useLibraryStore';
import { useAuthStore } from '../../stores/useAuthStore';

/**
 * Universal BookDetailPage
 * Serves Kanzul Iman dedicated hub as well as all custom/posted books in Islamic Library.
 */
export const BookDetailPage: React.FC = () => {
  const { bookId } = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const { books, deleteBook } = useLibraryStore();
  const { isMasterAdmin } = useAuthStore();

  // 1. Kanzul Iman Special Showcase
  if (
    bookId === 'kanzul-iman' ||
    bookId === 'kanzul-iman-english' ||
    bookId === 'kanzuliman-english'
  ) {
    return (
      <div className="book-detail-page" style={{ padding: 'var(--space-6) var(--space-4)', maxWidth: 860, margin: '0 auto' }}>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => navigate('/library')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 'var(--space-4)' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Islamic Library</span>
        </button>

        <div
          className="card"
          style={{
            background: 'linear-gradient(145deg, #0E261C 0%, #16382B 60%, #1E3A2F 100%)',
            border: 'none',
            boxShadow: 'var(--neu-shadow-raised-lg)',
            padding: 'var(--space-8)',
            borderRadius: 'var(--radius-2xl, 22px)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              backgroundColor: 'rgba(245, 158, 11, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto var(--space-4)',
              color: 'var(--brand-gold)',
            }}
          >
            <BookOpen size={40} />
          </div>

          <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#fff', marginBottom: 6 }}>
            📖 Kanzul Iman (كنز الایمان فی ترجمۃ القرآن)
          </h1>

          <div style={{ color: 'var(--brand-gold)', fontSize: '1rem', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            By Alahazrat Imam Ahmad Raza Khan Barelvi (1330 AH / 1911 CE)
          </div>

          <p style={{ color: 'var(--text-secondary)', maxWidth: 640, margin: '0 auto var(--space-6)', lineHeight: 1.6 }}>
            The benchmark and gold-standard Urdu translation of the Holy Quran for hundreds of millions
            of Ahl-e-Sunnat wa Jama’at Muslims across the globe.
          </p>

          {/* Action Entry Points */}
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/library/kanzul-iman/read?mode=read')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 22px',
                fontWeight: 'bold',
                color: '#FFFFFF',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
              }}
            >
              <BookOpen size={18} color="#FFFFFF" />
              <span style={{ color: '#FFFFFF' }}>📖 Kanzul Iman Reading</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/library/kanzul-iman/read?mode=listen')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 20px',
                fontWeight: 'bold',
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                borderColor: 'rgba(16, 185, 129, 0.5)',
                color: '#10b981',
              }}
            >
              <Headphones size={18} />
              <span>🎧 Kanzul Iman Audio</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/library/kanzul-iman/read?mode=english')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 20px',
                fontWeight: 'bold',
                backgroundColor: 'rgba(56, 189, 248, 0.18)',
                borderColor: 'rgba(56, 189, 248, 0.5)',
                color: '#38bdf8',
              }}
            >
              <BookOpen size={18} />
              <span>📖 Kanzul Iman English Reading</span>
            </button>

            {isMasterAdmin && (
              <DownloadBookButton
                pdfPath="/pdf/kanzul_iman_english.pdf"
                bookTitle="Kanzul Iman English Translation"
                variant="subtle"
                style={{
                  padding: '12px 20px',
                  fontWeight: 'bold',
                  backgroundColor: 'rgba(245, 158, 11, 0.15)',
                  borderColor: 'rgba(245, 158, 11, 0.4)',
                  color: 'var(--brand-gold)',
                }}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. Custom / Posted Book Detail View
  const currentBook = books.find((b) => b.id === bookId);

  if (!currentBook) {
    navigate('/library', { replace: true });
    return null;
  }

  const pdfUrl = currentBook.pdfData || currentBook.localPdfUrl;

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to remove "${currentBook.title}" from your library?`)) {
      deleteBook(currentBook.id);
      navigate('/library', { replace: true });
    }
  };

  return (
    <div className="book-detail-page" style={{ padding: 'var(--space-6) var(--space-4)', maxWidth: 880, margin: '0 auto' }}>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => navigate('/library')}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 'var(--space-4)' }}
      >
        <ArrowLeft size={16} />
        <span>Back to Islamic Library</span>
      </button>

      <div
        className="card"
        style={{
          background: 'linear-gradient(145deg, #0E261C 0%, #16382B 60%, #1E3A2F 100%)',
          border: 'none',
          boxShadow: 'var(--neu-shadow-raised-lg)',
          padding: 'var(--space-8)',
          borderRadius: 'var(--radius-2xl, 22px)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          {/* Cover Photo or Islamic Emblem */}
          {currentBook.coverImage ? (
            <div
              style={{
                width: 140,
                height: 190,
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                boxShadow: '0 12px 28px rgba(0, 0, 0, 0.5)',
                border: '2px solid rgba(245, 158, 11, 0.5)',
                marginBottom: 'var(--space-4)',
                backgroundColor: '#0a0f18',
              }}
            >
              <img
                src={currentBook.coverImage}
                alt={currentBook.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          ) : (
            <div
              style={{
                width: 120,
                height: 160,
                borderRadius: 'var(--radius-md)',
                background: `linear-gradient(145deg, ${currentBook.coverColor || '#064e3b'} 0%, #0f172a 100%)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 12px 28px rgba(0, 0, 0, 0.4)',
                border: '2px solid rgba(245, 158, 11, 0.5)',
                color: currentBook.accentColor || 'var(--brand-gold)',
                marginBottom: 'var(--space-4)',
              }}
            >
              <BookOpen size={48} />
              <span style={{ fontSize: '0.75rem', marginTop: 8, fontWeight: 'bold' }}>
                {currentBook.primaryLanguage.toUpperCase()}
              </span>
            </div>
          )}

          {/* Book Title */}
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 800, color: '#fff', marginBottom: 4 }}>
            {currentBook.title}
          </h1>

          {currentBook.urduTitle && (
            <div
              className="font-urdu"
              style={{ color: 'var(--brand-gold)', fontSize: '1.25rem', marginBottom: 6, fontWeight: 'bold' }}
            >
              {currentBook.urduTitle}
            </div>
          )}

          {currentBook.arabicTitle && currentBook.arabicTitle !== currentBook.title && (
            <div
              className="font-arabic"
              style={{ color: 'rgba(255, 255, 255, 0.75)', fontSize: '1.1rem', marginBottom: 8 }}
            >
              {currentBook.arabicTitle}
            </div>
          )}

          {/* Writer Name */}
          <div style={{ color: 'var(--brand-gold)', fontSize: '1.05rem', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            Writer: {currentBook.author}
            {currentBook.compiler && ` • Compiler: ${currentBook.compiler}`}
          </div>

          {/* Metadata badges */}
          <div
            style={{
              display: 'flex',
              gap: 8,
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginBottom: 'var(--space-6)',
            }}
          >
            <span
              style={{
                fontSize: '0.78rem',
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(245, 158, 11, 0.2)',
                color: 'var(--brand-gold)',
                fontWeight: 'bold',
              }}
            >
              Category: {currentBook.category.toUpperCase()}
            </span>

            <span
              style={{
                fontSize: '0.78rem',
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                color: '#10b981',
                fontWeight: 'bold',
              }}
            >
              Language: {currentBook.primaryLanguage}
            </span>

            {currentBook.volumeCount > 1 && (
              <span
                style={{
                  fontSize: '0.78rem',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(56, 189, 248, 0.2)',
                  color: '#38bdf8',
                  fontWeight: 'bold',
                }}
              >
                {currentBook.volumeCount} Volumes
              </span>
            )}

            {currentBook.isUserUploaded && (
              <span
                style={{
                  fontSize: '0.78rem',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(168, 85, 247, 0.2)',
                  color: '#c084fc',
                  fontWeight: 'bold',
                }}
              >
                Community Posted
              </span>
            )}
          </div>

          {/* Description */}
          {currentBook.description && (
            <p
              style={{
                color: 'var(--text-secondary)',
                maxWidth: 680,
                margin: '0 auto var(--space-6)',
                lineHeight: 1.65,
                fontSize: '0.96rem',
              }}
            >
              {currentBook.description}
            </p>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/library/${currentBook.id}/read`)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                fontWeight: 'bold',
                fontSize: '1rem',
              }}
            >
              <BookOpen size={18} />
              <span>📖 Read Book in Reader</span>
            </button>

            {isMasterAdmin && pdfUrl && (
              <a
                href={pdfUrl}
                download={`${currentBook.title.replace(/\s+/g, '_')}.pdf`}
                className="btn btn-secondary"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 20px',
                  fontWeight: 'bold',
                }}
              >
                <Download size={18} />
                <span>Download PDF</span>
              </a>
            )}

            {isMasterAdmin && currentBook.isUserUploaded && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleDelete}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  color: '#ef4444',
                }}
              >
                <Trash2 size={16} />
                <span>Delete Book</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
