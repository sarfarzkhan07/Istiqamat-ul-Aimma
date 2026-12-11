import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  Search,
  PlusCircle,
} from 'lucide-react';
import { useLibraryStore } from '../../stores/useLibraryStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { BookCard } from '../../components/library/BookCard';
import { LibrarySearchBar } from '../../components/library/LibrarySearchBar';
import { LibraryAiChatModal } from '../../components/library/ai';
import { LibraryAuthGate } from '../../components/library/LibraryAuthGate';

function getShelfColumnCount(width: number): number {
  if (width >= 1440) return 5;
  if (width > 1024) return 4;
  if (width > 640) return 3;
  return 2;
}

export const LibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isMasterAdmin } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'catalog' | 'posted'>('catalog');
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [shelfCols, setShelfCols] = useState<number>(() =>
    typeof window !== 'undefined' ? getShelfColumnCount(window.innerWidth) : 4
  );

  useEffect(() => {
    const updateCols = () => setShelfCols(getShelfColumnCount(window.innerWidth));
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  const {
    books,
    getFilteredBooks,
    searchQuery,
    clearSearch,
    syncWithAppwrite,
  } = useLibraryStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    syncWithAppwrite();

    const handleRefresh = () => {
      if (document.visibilityState === 'visible') {
        syncWithAppwrite();
      }
    };
    window.addEventListener('focus', syncWithAppwrite);
    document.addEventListener('visibilitychange', handleRefresh);
    return () => {
      window.removeEventListener('focus', syncWithAppwrite);
      document.removeEventListener('visibilitychange', handleRefresh);
    };
  }, [isAuthenticated, syncWithAppwrite]);

  const allFiltered = getFilteredBooks();
  const totalPostedBooksCount = books.filter((b) => b.isUserUploaded).length;
  const userPostedBooks = allFiltered.filter((b) => b.isUserUploaded);

  useEffect(() => {
    if (activeTab === 'posted' && totalPostedBooksCount === 0) {
      setActiveTab('catalog');
    }
  }, [activeTab, totalPostedBooksCount]);

  const filteredBooks =
    activeTab === 'posted'
      ? userPostedBooks
      : allFiltered;

  const bookShelves = useMemo(() => {
    const rows: typeof filteredBooks[] = [];
    for (let i = 0; i < filteredBooks.length; i += shelfCols) {
      rows.push(filteredBooks.slice(i, i + shelfCols));
    }
    return rows;
  }, [filteredBooks, shelfCols]);

  return (
    <LibraryAuthGate>
    <div className="library-page" style={{ width: '100%', maxWidth: 1440, margin: '0 auto', boxSizing: 'border-box' }}>
      {/* Compact Library Action Bar (Single row, zero filler banner bloat) */}
      <div
        className="card library-hero-bar"
        style={{
          background: 'linear-gradient(145deg, #0E261C 0%, #16382B 60%, #1E3A2F 100%)',
          border: 'none',
          padding: '24px',
          marginBottom: 16,
          borderRadius: 18,
          boxShadow: 'var(--neu-shadow-raised-sm)',
          color: '#FFFFFF',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <h2
            style={{
              fontSize: 'clamp(1.1rem, 2vw, 1.35rem)',
              fontWeight: 'var(--weight-bold, 700)',
              color: '#FFFFFF',
              lineHeight: 1.2,
              margin: 0,
            }}
          >
            Islamic Digital Library
          </h2>
          {/* <span
            className="font-arabic"
            style={{
              color: 'var(--brand-gold)',
              fontSize: '1.05rem',
              lineHeight: 1.2,
            }}
          >
            المكتبة الإسلامية
          </span> */}
        </div>

        <div
          style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsAiAssistantOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              height: 42,
              padding: '0 18px',
              fontSize: '0.88rem',
              fontWeight: 700,
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              border: '1px solid rgba(255, 255, 255, 0.32)',
              color: '#FFFFFF',
              borderRadius: 10,
            }}
          >
            <Sparkles size={16} color="#FFFFFF" />
            <span style={{ color: '#FFFFFF' }}>Ask Library AI</span>
          </button>
        </div>
      </div>

      {/* Main Search Bar & Filters */}
      <LibrarySearchBar />

      {/* Navigation Sub-Tabs Bar (Symmetric, aligned baseline) */}
      <div
        className="library-subtabs-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border-default)',
          marginBottom: 24,
          gap: 12,
          flexWrap: 'wrap',
          paddingBottom: 12,
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'catalog' ? 'active' : ''}`}
            onClick={() => setActiveTab('catalog')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              height: 38,
              padding: '0 16px',
              fontSize: '0.85rem',
              borderRadius: 10,
              cursor: 'pointer',
            }}
          >
            <BookOpen size={16} />
            <span>All Books ({allFiltered.length})</span>
          </button>

          {totalPostedBooksCount > 0 && (
            <button
              type="button"
              className={`tab-btn ${activeTab === 'posted' ? 'active' : ''}`}
              onClick={() => setActiveTab('posted')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                height: 38,
                padding: '0 16px',
                fontSize: '0.85rem',
                borderRadius: 10,
                cursor: 'pointer',
              }}
            >
             
              <span>Posted Books ({userPostedBooks.length})</span>
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isMasterAdmin && (
            <button
              type="button"
              onClick={() => navigate('/library/post')}
              className="btn btn-sm btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 'bold', height: 36, borderRadius: 10 }}
              title="Master Admin Only: Upload and post books"
            >
              <PlusCircle size={15} />
              <span>Post Book</span>
            </button>
          )}
          <div className="text-xs text-muted" style={{ fontWeight: 500 }}>
            Showing {filteredBooks.length} {filteredBooks.length === 1 ? 'title' : 'titles'}
          </div>
        </div>
      </div>

      {/* Catalog View */}
      <div>
        {filteredBooks.length === 0 ? (
          <div
            className="card"
            style={{
              padding: 'var(--space-8)',
              textAlign: 'center',
              color: 'var(--text-muted)',
            }}
          >
            <Search size={36} style={{ margin: '0 auto var(--space-3)', opacity: 0.4 }} />
            <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
              No Results Found Matching "{searchQuery}"
            </h3>
            <p style={{ maxWidth: 420, margin: '0 auto var(--space-4)', fontSize: '0.9rem' }}>
              Try searching for "Kanzul Iman", "Quran", "Imam Ahmad Raza", or clear your search to view the book.
            </p>
            <button type="button" className="btn btn-primary" onClick={clearSearch}>
              Reset Search
            </button>
          </div>
        ) : (
          <div className="library-shelves-stack">
            {bookShelves.map((shelfBooks, shelfIdx) => (
              <div key={`shelf-${shelfIdx}`} className="library-shelf-row">
                <div className="library-book-grid">
                  {shelfBooks.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                    />
                  ))}
                </div>
                <div className="library-shelf-ledge" aria-hidden="true" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Library AI Assistant Chat Modal / Panel */}
      <LibraryAiChatModal
        isOpen={isAiAssistantOpen}
        onClose={() => setIsAiAssistantOpen(false)}
      />
    </div>
    </LibraryAuthGate>
  );
};
