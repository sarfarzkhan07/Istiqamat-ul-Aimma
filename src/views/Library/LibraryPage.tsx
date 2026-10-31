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
    <div className="library-page">
      {/* Kanzul Iman Spotlight Hero (VERY TOP / PRIORITY #1) */}
      <div
        className="card card-hover"
        style={{
          background:
            'linear-gradient(145deg, #0E261C 0%, #16382B 60%, #1E3A2F 100%)',
          border: 'none',
          padding: '24px 28px',
          marginBottom: 'var(--space-6)',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 24,
          boxShadow: 'var(--neu-shadow-raised-lg)',
          color: '#FFFFFF',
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
              gap: 'var(--space-2)',
              flexWrap: 'wrap',
              marginBottom: 'var(--space-3)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(197, 160, 89, 0.2)',
                color: 'var(--brand-gold)',
                fontSize: '0.8rem',
                fontWeight: 'var(--weight-bold)',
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
              alignItems: 'flex-start',
              gap: 'var(--space-4)',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: 1, minWidth: 280, maxWidth: 720 }}>
              <h2
                style={{
                  fontSize: 'clamp(1.5rem, 3vw, 2.2rem)',
                  fontWeight: 'var(--weight-bold)',
                  color: '#FFFFFF',
                  lineHeight: 1.2,
                  marginBottom: 6,
                }}
              >
                📖 Kanzul Iman (کنز الایمان فی ترجمۃ القرآن)
              </h2>

              <div
                style={{
                  fontSize: '0.95rem',
                  color: 'var(--brand-gold)',
                  fontWeight: 'var(--weight-semibold)',
                  marginBottom: 'var(--space-2)',
                }}
              >
                By Alahazrat Imam Ahmad Raza Khan Barelvi (1330 AH / 1911 CE)
              </div>

              <p
                style={{
                  fontSize: '0.92rem',
                  color: 'rgba(255, 255, 255, 0.85)',
                  lineHeight: 1.6,
                  marginBottom: 'var(--space-4)',
                }}
              >
                The gold-standard Urdu translation of the Holy Quran, celebrated worldwide for its
                unmatched linguistic mastery, preservation of prophetic veneration, and strict
                theological precision. Read all 114 Surahs with crisp Arabic text and authentic Urdu
                translation.
              </p>

              {/* Quick Action Buttons */}
              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-3)',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate('/library/kanzul-iman/read?mode=read')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 22px',
                    fontSize: '0.96rem',
                    fontWeight: 'var(--weight-bold)',
                    backgroundColor: 'var(--brand-gold)',
                    color: '#0E261C',
                    border: 'none',
                    boxShadow: '0 4px 14px rgba(197, 160, 89, 0.35)',
                  }}
                >
                  <BookOpen size={18} />
                  <span>📖 Kanzul Iman Reading</span>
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
                    fontSize: '0.96rem',
                    fontWeight: 'var(--weight-bold)',
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    borderColor: 'rgba(255, 255, 255, 0.25)',
                    color: '#FFFFFF',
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
                    fontSize: '0.96rem',
                    fontWeight: 'var(--weight-bold)',
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    borderColor: 'rgba(255, 255, 255, 0.25)',
                    color: '#FFFFFF',
                  }}
                >
                  <BookOpen size={18} />
                  <span>📖 Kanzul Iman English Reading</span>
                </button>
              </div>
            </div>

            {/* Emblem Right Badge */}
            <div
              style={{
                width: 130,
                height: 165,
                borderRadius: 'var(--radius-lg, 16px)',
                background: 'linear-gradient(145deg, #16382B 0%, #0E261C 100%)',
                border: '1px solid rgba(197, 160, 89, 0.3)',
                boxShadow: 'var(--neu-shadow-raised-sm)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                padding: 'var(--space-3)',
                textAlign: 'center',
                alignSelf: 'center',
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

      {/* Main Search Bar */}
      <LibrarySearchBar />

      {/* Navigation Sub-Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border-default)',
          marginBottom: 'var(--space-4)',
          gap: 'var(--space-2)',
          flexWrap: 'wrap',
          paddingBottom: 'var(--space-2)',
        }}
      >
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'catalog' ? 'active' : ''}`}
            onClick={() => setActiveTab('catalog')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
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
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
          >
            <Sparkles size={16} />
            <span>Posted Books ({userPostedBooks.length})</span>
          </button>

          <button
            type="button"
            className={`tab-btn ${activeTab === 'bookmarks' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookmarks')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
          >
            <Bookmark size={16} />
            <span>Saved Bookmarks ({bookmarks.length})</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isMasterAdmin && (
            <button
              type="button"
              onClick={() => navigate('/library/post')}
              className="btn btn-sm btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 'bold' }}
              title="Master Admin Only: Upload and post books"
            >
              <PlusCircle size={14} />
              <span>Post Book</span>
            </button>
          )}
          <div className="text-xs text-muted">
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
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: 'var(--space-3)',
              }}
            >
              {bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="card card-hover"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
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
            <div
              className="library-book-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 'var(--space-4)',
              }}
            >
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
