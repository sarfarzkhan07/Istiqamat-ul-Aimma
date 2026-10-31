import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Maximize2,
  Minimize2,
  BookOpen,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { IslamicBook } from '../../types/library.types';
import { useAuthStore } from '../../stores/useAuthStore';

interface UniversalBookPdfViewerProps {
  book: IslamicBook;
}

export const UniversalBookPdfViewer: React.FC<UniversalBookPdfViewerProps> = ({ book }) => {
  const navigate = useNavigate();
  const { isMasterAdmin } = useAuthStore();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const pdfUrl = book.pdfData || book.localPdfUrl;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      className="universal-book-reader"
      style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: 'var(--space-4) var(--space-4) var(--space-12)',
        display: 'flex',
        flexDirection: 'column',
        height: isFullscreen ? '100vh' : 'calc(100vh - 120px)',
        minHeight: 700,
      }}
    >
      {/* Top Controls Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'var(--space-3)',
          padding: '12px 16px',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          gap: 'var(--space-2)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 240 }}>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => navigate(`/library/${book.id}`)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <ArrowLeft size={16} />
            <span>Back to Details</span>
          </button>

          <div>
            <h2
              style={{
                fontSize: '1.05rem',
                fontWeight: 'bold',
                color: 'var(--text-primary)',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <BookOpen size={16} color="var(--brand-gold)" />
              <span>{book.title}</span>
            </h2>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Writer: {book.author}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {isMasterAdmin && pdfUrl && (
            <a
              href={pdfUrl}
              download={`${book.title.replace(/\s+/g, '_')}.pdf`}
              className="btn btn-sm btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              title="Admin Download PDF"
            >
              <Download size={15} />
              <span>Download PDF</span>
            </a>
          )}

          {pdfUrl && (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-ghost"
              title="Open in new window"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <ExternalLink size={15} />
              <span className="hidden sm:inline">New Tab</span>
            </a>
          )}

          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      {/* PDF View Container */}
      <div
        style={{
          flex: 1,
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          backgroundColor: '#0a0f18',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)',
          position: 'relative',
        }}
      >
        {pdfUrl ? (
          <iframe
            src={`${pdfUrl}#toolbar=1&navpanes=1`}
            title={book.title}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              backgroundColor: '#1f2937',
            }}
          />
        ) : (
          <div
            style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              padding: 'var(--space-6)',
              textAlign: 'center',
            }}
          >
            <AlertCircle size={48} color="var(--brand-gold)" style={{ marginBottom: 16 }} />
            <h3 style={{ color: 'var(--text-primary)', marginBottom: 8 }}>PDF Not Attached</h3>
            <p style={{ maxWidth: 440, fontSize: '0.9rem', marginBottom: 20 }}>
              This book was posted without an attached PDF document or the PDF source is currently unavailable.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/library/post')}
            >
              Post a Book with PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
