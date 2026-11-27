import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  Bookmark,
  Search,
  Trash2,
  ExternalLink,
  Star,
  Headphones,
  PlusCircle,
} from 'lucide-react';
import { useLibraryStore } from '../../stores/useLibraryStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { BookCard } from '../../components/library/BookCard';
import { LibrarySearchBar } from '../../components/library/LibrarySearchBar';
import { LibraryAiAssistantFab, LibraryAiChatModal } from '../../components/library/ai';

export const LibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const { isMasterAdmin } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'catalog' | 'posted' | 'bookmarks'>('catalog');
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);

  const {
    getFilteredBooks,
    searchQuery,
    bookmarks,
    removeBookmark,
    clearSearch,
    deleteBook,
    syncWithAppwrite,
  } = useLibraryStore();

  useEffect(() => {
    syncWithAppwrite();
  }, [syncWithAppwrite]);

  const allFiltered = getFilteredBooks();
  const userPostedBooks = allFiltered.filter((b) => b.isUserUploaded);
  const filteredBooks =
    activeTab === 'posted'
      ? userPostedBooks
      : allFiltered;

  return (
    <div className="library-page" style={{ width: '100%', maxWidth: 1440, margin: '0 auto', boxSizing: 'border-box' }}>
      {/* Kanzul Iman Spotlight Hero (VERY TOP / PRIORITY #1) */}
      <div
        className="card card-hover"
        style={{
          background: 'linear-gradient(145deg, #0E261C 0%, #16382B 60%, #1E3A2F 100%)',
          border: 'none',
          padding: '24px',
          marginBottom: 24,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 24,
          boxShadow: 'var(--neu-shadow-raised-lg)',
          color: '#FFFFFF',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -30,
            top: -30,
            width: 240,
            height: 240,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(197, 160, 89, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 14px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(197, 160, 89, 0.2)',
                color: 'var(--brand-gold)',
                fontSize: '0.80rem',
                fontWeight: 'var(--weight-bold, 700)',
                letterSpacing: 0.5,
              }}
            >
              <Star size={14} fill="currentColor" />
              <span>FEATURED RESOURCE • HOLY QURAN TRANSLATION</span>
            </div>

            <div
              className="text-xs font-urdu"
              style={{
                color: 'var(--brand-gold)',
                fontSize: '0.95rem',
                direction: 'rtl',
              }}
            >
              ترجمہ قرآن مجید • امام احمد رضا خان بریلوی قدس سرہ
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 24,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: '1 1 320px', minWidth: 280, maxWidth: 760 }}>
              <h2
                style={{
                  fontSize: 'clamp(1.4rem, 2.5vw, 2rem)',
                  fontWeight: 'var(--weight-bold, 700)',
                  color: '#FFFFFF',
                  lineHeight: 1.25,
                  margin: '0 0 8px 0',
                }}
              >
                📖 Kanzul Iman (کنز الایمان فی ترجمۃ القرآن)
              </h2>

              <div
                style={{
                  fontSize: '0.92rem',
                  color: 'var(--brand-gold)',
                  fontWeight: 600,
                  marginBottom: 12,
                }}
              >
                By Alahazrat Imam Ahmad Raza Khan Barelvi (1330 AH / 1911 CE)
              </div>

              <p
                style={{
                  fontSize: '0.90rem',
                  color: 'rgba(255, 255, 255, 0.88)',
                  lineHeight: 1.6,
                  marginBottom: 20,
                  maxWidth: 680,
                }}
              >
                The gold-standard Urdu translation of the Holy Quran, celebrated worldwide for its
                unmatched linguistic mastery, preservation of prophetic veneration, and strict
                theological precision. Read all 114 Surahs with crisp Arabic text and authentic Urdu
                translation.
              </p>

              {/* Quick Action Buttons (Uniform height & white text) */}
              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate('/library/kanzul-iman/read?mode=read')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    height: 42,
                    padding: '0 20px',
                    fontSize: '0.90rem',
                    fontWeight: 700,
                    backgroundColor: 'rgba(255, 255, 255, 0.18)',
                    border: '1px solid rgba(255, 255, 255, 0.35)',
                    color: '#FFFFFF',
                    borderRadius: 12,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.20)',
                  }}
                >
                  <BookOpen size={17} color="#FFFFFF" />
                  <span style={{ color: '#FFFFFF' }}>📖 Kanzul Iman Reading</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/library/kanzul-iman/read?mode=listen')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    height: 42,
                    padding: '0 18px',
                    fontSize: '0.90rem',
                    fontWeight: 700,
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    borderColor: 'rgba(255, 255, 255, 0.25)',
                    color: '#FFFFFF',
                    borderRadius: 12,
                  }}
                >
                  <Headphones size={17} color="#FFFFFF" />
                  <span style={{ color: '#FFFFFF' }}>🎧 Kanzul Iman Audio</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/library/kanzul-iman/read?mode=english')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    height: 42,
                    padding: '0 18px',
                    fontSize: '0.90rem',
                    fontWeight: 700,
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    borderColor: 'rgba(255, 255, 255, 0.25)',
                    color: '#FFFFFF',
                    borderRadius: 12,
                  }}
                >
                  <BookOpen size={17} color="#FFFFFF" />
                  <span style={{ color: '#FFFFFF' }}>📖 Kanzul Iman English Reading</span>
                </button>
              </div>
            </div>

            {/* Emblem Right Badge */}
            <div
              style={{
                width: 130,
                height: 160,
                borderRadius: 'var(--radius-lg, 16px)',
                background: 'linear-gradient(145deg, #16382B 0%, #0E261C 100%)',
                border: '1px solid rgba(197, 160, 89, 0.35)',
                boxShadow: 'var(--neu-shadow-raised-sm)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                padding: '16px 12px',
                textAlign: 'center',
                flexShrink: 0,
              }}
            >
              <BookOpen size={36} style={{ color: 'var(--brand-gold)', opacity: 0.95 }} />
              <div
                className="font-arabic"
                style={{
                  fontSize: '1rem',
                  color: 'var(--brand-gold)',
                  marginTop: 6,
                  fontWeight: 600,
                  lineHeight: 1.3,
                }}
              >
                كنز الإيمان
              </div>
              <div
                style={{
                  fontSize: '0.62rem',
                  letterSpacing: 0.5,
                  marginTop: 4,
                  opacity: 0.8,
                  textTransform: 'uppercase',
                }}
              >
                114 Surahs • 30 Paras
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Search Bar & Filters */}
      <LibrarySearchBar />

      {/* Navigation Sub-Tabs Bar (Symmetric, aligned baseline) */}
      <div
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
            <Sparkles size={16} />
            <span>Posted Books ({userPostedBooks.length})</span>
          </button>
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

      {/* Bookmarks View */}
      {activeTab === 'bookmarks' && (
        <div>
          {bookmarks.length === 0 ? (
            <div
              className="card"
              style={{
                padding: 'var(--space-8)',
                textAlign: 'center',
                color: 'var(--text-muted)',
              }}
            >
              <Bookmark size={36} style={{ margin: '0 auto var(--space-3)', opacity: 0.4 }} />
              <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                No Saved Library Bookmarks Yet
              </h3>
              <p style={{ maxWidth: 420, margin: '0 auto var(--space-4)', fontSize: '0.9rem' }}>
                While reading Kanzul Iman or any Hadith/Fiqh book, click the bookmark icon on any
                Ayah or chapter to save your place here for quick access.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setActiveTab('catalog')}
              >
                Browse Islamic Library
              </button>
            </div>
          ) : (
            <div className="library-book-grid">
              {bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="card card-hover"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 20,
                    borderRadius: 18,
                    height: '100%',
                    boxSizing: 'border-box',
                    gap: 12,
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 'var(--space-2)',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '0.75rem',
                          padding: '2px 8px',
                          borderRadius: 4,
                          backgroundColor: 'rgba(16, 185, 129, 0.12)',
                          color: 'var(--brand-primary)',
                          fontWeight: 'var(--weight-semibold)',
                        }}
                      >
                        {bm.bookTitle}
                      </span>
                      <button
                        type="button"
                        className="btn-icon btn-icon-sm"
                        onClick={() => removeBookmark(bm.id)}
                        title="Remove bookmark"
                        aria-label="Remove bookmark"
                      >
                        <Trash2 size={14} style={{ color: 'var(--text-muted)' }} />
                      </button>
                    </div>

                    <h4
                      style={{
                        fontSize: '0.98rem',
                        fontWeight: 'var(--weight-semibold)',
                        color: 'var(--text-primary)',
                        marginBottom: 4,
                      }}
                    >
                      {bm.chapterTitle}
                    </h4>

                    <div className="text-xs text-muted" style={{ marginBottom: 6 }}>
                      By {bm.author} {bm.volumeNumber && `• Vol ${bm.volumeNumber}`}
                    </div>

                    {bm.snippet && (
                      <p
                        style={{
                          fontSize: '0.82rem',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.4,
                          fontStyle: 'italic',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        "{bm.snippet}"
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      if (bm.bookId === 'kanzul-iman') {
                        const surahMatch = bm.chapterId.match(/surah-(\d+)/);
                        const surahNum = surahMatch ? surahMatch[1] : '1';
                        navigate(`/library/kanzul-iman/read?surah=${surahNum}`);
                      } else {
                        navigate(
                          `/library/${bm.bookId}/read?vol=${bm.volumeNumber || 1}&ch=${bm.chapterId}`
                        );
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    <span>Continue Reading</span>
                    <ExternalLink size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Catalog View */}
      {activeTab !== 'bookmarks' && (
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
            <div className="library-book-grid">
              {filteredBooks.map((book) => (
                <BookCard key={book.id} book={book} onDelete={deleteBook} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Floating Library AI Assistant */}
      <LibraryAiAssistantFab
        isOpen={isAiAssistantOpen}
        onToggle={() => setIsAiAssistantOpen((prev) => !prev)}
      />

      {/* Library AI Assistant Chat Modal / Panel */}
      <LibraryAiChatModal
        isOpen={isAiAssistantOpen}
        onClose={() => setIsAiAssistantOpen(false)}
      />
    </div>
  );
};
