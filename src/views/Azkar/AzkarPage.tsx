import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import {
  DUROOD_E_TAJ_ITEM,
  NAMAZ_KE_BAAD_DUA,
  QURANI_DUAS,
  DUA_SECTIONS,
  DuaItem,
} from '../../data/duaData.js';
import { DuroodAudioPlayer } from '../../components/audio/DuroodAudioPlayer';
import { requireAuth } from '../../utils/requireAuth';
import {
  Search,
  BookOpen,
  Copy,
  Check,
  Crown,
  Bookmark,
  Sun,
  Layers,
  ZoomIn,
} from 'lucide-react';

export const AzkarPage: React.FC = () => {
  const [selectedSection, setSelectedSection] = useState<'all' | 'durood-e-taj' | 'namaz-ke-baad' | 'qurani-duain'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [fontSizeLevel, setFontSizeLevel] = useState<'standard' | 'large' | 'xlarge'>('large');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Favorites state persisted in localStorage
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('islamic_prayer_dua_favorites');
      return raw ? JSON.parse(raw) : ['durood-e-taj', 'dua-namaz-baad-1', 'qurani-dua-1'];
    } catch {
      return ['durood-e-taj', 'dua-namaz-baad-1'];
    }
  });

  const toggleFavorite = (id: string) => {
    requireAuth(() => {
      const isFav = favorites.includes(id);
      const updated = isFav ? favorites.filter((f) => f !== id) : [...favorites, id];
      setFavorites(updated);
      try {
        localStorage.setItem('islamic_prayer_dua_favorites', JSON.stringify(updated));
      } catch {
        // safe fallback
      }
    });
  };

  const handleCopyDua = (item: DuaItem) => {
    let textToCopy = `${item.title}\n\n${item.arabic}\n\n[${item.reference}]`;
    if (item.transliteration) {
      textToCopy += `\n\nRoman Urdu / Transliteration:\n${item.transliteration}`;
    }
    if (item.urduTranslation) {
      textToCopy += `\n\nاردو ترجمہ:\n${item.urduTranslation}`;
    }
    if (item.englishTranslation) {
      textToCopy += `\n\nEnglish Translation:\n${item.englishTranslation}`;
    }

    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        setCopiedId(item.id);
        setTimeout(() => setCopiedId(null), 2000);
      });
    }
  };

  // Helper to render authentic Naskh text with compact floral separators (❁)
  const renderArabicWithFloralMarkers = (text: string) => {
    if (!text.includes('❁')) return text;
    const parts = text.split('❁');
    return parts.map((rawPart, pIndex) => {
      // Strip redundant spacing around ❁ so wordSpacing doesn't stretch gaps asymmetrically
      const withoutLeading = pIndex > 0 ? rawPart.replace(/^[ \t]+/, '') : rawPart;
      const cleanPart = pIndex < parts.length - 1 ? withoutLeading.replace(/[ \t]+$/, '') : withoutLeading;
      return (
        <React.Fragment key={pIndex}>
          {pIndex > 0 && ' '}
          {cleanPart}
          {pIndex < parts.length - 1 && (
            <>
              {'\u2060'}
              <span
                className="floral-separator"
                style={{
                  color: 'var(--brand-gold, #d97706)',
                  display: 'inline-block',
                  marginInlineStart: '0.18em',
                  marginInlineEnd: '0.02em',
                  fontSize: '0.68em',
                  lineHeight: 1,
                  verticalAlign: 'middle',
                  opacity: 0.88,
                  textShadow: '0 0 2px rgba(245, 158, 11, 0.25)',
                }}
              >
                ❁
              </span>
            </>
          )}
        </React.Fragment>
      );
    });
  };

  // Shared responsive Arabic reading styles with balanced word spacing and compact line height
  const getArabicStyle = (): React.CSSProperties => {
    const scale =
      fontSizeLevel === 'standard'
        ? { fontSize: 'clamp(1.22rem, 2.2vw, 1.38rem)', lineHeight: 1.82 }
        : fontSizeLevel === 'xlarge'
        ? { fontSize: 'clamp(1.6rem, 3.1vw, 1.92rem)', lineHeight: 1.92 }
        : { fontSize: 'clamp(1.4rem, 2.65vw, 1.62rem)', lineHeight: 1.88 };

    return {
      ...scale,
      color: 'var(--text-primary)',
      textAlign: 'right',
      direction: 'rtl',
      margin: 0,
      wordSpacing: '0.06em',
      letterSpacing: 'normal',
      fontFamily:
        "var(--font-arabic, 'Amiri Quran', 'Amiri', 'KFGQPC Uthmanic Script HAFS', 'Scheherazade New', 'Traditional Arabic', serif)",
      fontFeatureSettings: "'cv01' on, 'ss01' on, 'dlig' on",
      overflowWrap: 'break-word',
      wordBreak: 'normal',
    };
  };

  // Filter items based on search and favorites
  const matchesSearch = (item: DuaItem) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.reference.toLowerCase().includes(q) ||
      (item.surahName && item.surahName.toLowerCase().includes(q)) ||
      (item.ayahReference && item.ayahReference.includes(q)) ||
      item.arabic.includes(searchTerm) ||
      (item.urduTranslation && item.urduTranslation.includes(searchTerm)) ||
      (item.englishTranslation && item.englishTranslation.toLowerCase().includes(q))
    );
  };

  const showDuroodTaj =
    (selectedSection === 'all' || selectedSection === 'durood-e-taj') &&
    matchesSearch(DUROOD_E_TAJ_ITEM) &&
    (!showOnlyFavorites || favorites.includes(DUROOD_E_TAJ_ITEM.id));

  const showSection1 =
    (selectedSection === 'all' || selectedSection === 'namaz-ke-baad') &&
    matchesSearch(NAMAZ_KE_BAAD_DUA) &&
    (!showOnlyFavorites || favorites.includes(NAMAZ_KE_BAAD_DUA.id));

  const filteredQuraniDuas = QURANI_DUAS.filter((dua) => {
    const sectionMatch = selectedSection === 'all' || selectedSection === 'qurani-duain';
    const favMatch = showOnlyFavorites ? favorites.includes(dua.id) : true;
    return sectionMatch && favMatch && matchesSearch(dua);
  });

  const totalVisibleCount = (showDuroodTaj ? 1 : 0) + (showSection1 ? 1 : 0) + filteredQuraniDuas.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Compact Control Bar: Categories, Search, Font Size */}
      <Card
        style={{
          padding: '12px',
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="azkar-controls-stack">
          {/* Uniform Section Selector Buttons */}
          <div className="azkar-section-tabs">
            {DUA_SECTIONS.map((sec) => {
              const isActive = selectedSection === sec.id && !showOnlyFavorites;
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`azkar-tab-btn${isActive ? ' is-active' : ''}`}
                  onClick={() => {
                    setShowOnlyFavorites(false);
                    setSelectedSection(sec.id);
                  }}
                >
                  {sec.id === 'all' && <Layers size={14} style={{ flexShrink: 0 }} />}
                  {sec.id === 'durood-e-taj' && <Crown size={14} style={{ flexShrink: 0 }} />}
                  {sec.id === 'namaz-ke-baad' && <Sun size={14} style={{ flexShrink: 0 }} />}
                  {sec.id === 'qurani-duain' && <BookOpen size={14} style={{ flexShrink: 0 }} />}
                  <span className="azkar-tab-label">{sec.title}</span>
                  <span className="azkar-tab-count">{sec.count}</span>
                </button>
              );
            })}
          </div>

          {/* Search and Font Size Adjustment */}
          <div className="azkar-tools-row">
            {/* Search Box */}
            <div className="azkar-search-wrap">
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="text"
                className="input input-sm"
                style={{ paddingLeft: 36, width: '100%' }}
                placeholder="Search Dua, Durood, Surah..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Font Size Toggle */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                backgroundColor: 'var(--bg-surface)',
                padding: '3px 4px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                flexShrink: 0,
              }}
              title="Adjust Arabic Reading Size"
            >
              <ZoomIn size={13} style={{ color: 'var(--text-muted)', margin: '0 4px' }} />
              {(['standard', 'large', 'xlarge'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={`btn btn-xs ${fontSizeLevel === lvl ? 'btn-emerald' : 'btn-ghost'}`}
                  style={{ fontSize: '0.72rem', padding: '2px 6px' }}
                  onClick={() => setFontSizeLevel(lvl)}
                >
                  {lvl === 'standard' ? 'A' : lvl === 'large' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Empty State */}
      {totalVisibleCount === 0 && (
        <Card style={{ textAlign: 'center', padding: 'var(--space-10)' }}>
          <Search size={36} style={{ color: 'var(--brand-gold)', margin: '0 auto 12px' }} />
          <h3 className="heading-3">No Items Found</h3>
          <p className="text-secondary text-sm" style={{ marginTop: 4 }}>
            {showOnlyFavorites
              ? 'You have not favorited any items yet. Tap the heart icon on any card to add it to your favorites.'
              : 'No supplications match your search keyword. Try searching for "Durood", "Baqarah", or clear your filter.'}
          </p>
          {(showOnlyFavorites || searchTerm) && (
            <Button
              variant="outline"
              size="sm"
              style={{ marginTop: 'var(--space-4)' }}
              onClick={() => {
                setShowOnlyFavorites(false);
                setSearchTerm('');
                setSelectedSection('all');
              }}
            >
              Reset Filters
            </Button>
          )}
        </Card>
      )}

      {/* ========================================================================= */}
      {/* SECTION: DUROOD-E-TAJ (درود تاج شریف)                                      */}
      {/* ========================================================================= */}
      {showDuroodTaj && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <Card
            highlighted
            style={{
              padding: 'clamp(12px, 2.5vw, 20px)',
              background: 'linear-gradient(135deg, var(--bg-card), rgba(20, 184, 166, 0.05))',
              borderLeft: '4px solid var(--brand-primary, #10b981)',
              borderTop: '1px solid rgba(20, 184, 166, 0.35)',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)',
            }}
          >
            {/* 1. TOP BAR: Title */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    fontSize: '0.74rem',
                    color: 'var(--brand-gold, #f59e0b)',
                    fontWeight: 'var(--weight-bold)',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  Salawat & Blessings
                </span>
              </div>
              <h3 className="heading-2" style={{ margin: '3px 0 0', color: 'var(--text-primary)' }}>
                {DUROOD_E_TAJ_ITEM.title}
              </h3>
            </div>

            {/* 2. ARABIC TEXT (Divided into 4 readable sections with comfortable line-height & compact spacing) */}
            <div
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                padding: 'clamp(12px, 2.5vw, 18px)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-3)',
              }}
            >
              {(DUROOD_E_TAJ_ITEM.arabicParagraphs || [DUROOD_E_TAJ_ITEM.arabic]).map((para, idx) => (
                <div
                  key={idx}
                  style={{
                    paddingBottom:
                      idx < (DUROOD_E_TAJ_ITEM.arabicParagraphs?.length || 1) - 1
                        ? 'var(--space-3)'
                        : 0,
                    borderBottom:
                      idx < (DUROOD_E_TAJ_ITEM.arabicParagraphs?.length || 1) - 1
                        ? '1px dashed rgba(20, 184, 166, 0.25)'
                        : 'none',
                  }}
                >
                  <p
                    className="quran-text font-arabic"
                    style={getArabicStyle()}
                    dir="rtl"
                  >
                    {renderArabicWithFloralMarkers(para)}
                  </p>
                </div>
              ))}
            </div>

            {/* 3. ROMAN URDU / TRANSLITERATION */}
            {(DUROOD_E_TAJ_ITEM.transliterationParagraphs || (DUROOD_E_TAJ_ITEM.transliteration ? [DUROOD_E_TAJ_ITEM.transliteration] : null)) && (
              <div
                style={{
                  backgroundColor: 'var(--bg-surface, rgba(59, 130, 246, 0.05))',
                  borderRadius: 'var(--radius-md)',
                  padding: 'clamp(12px, 2.5vw, 18px)',
                  borderLeft: '4px solid #3b82f6',
                  border: '1px solid var(--border-subtle, rgba(59, 130, 246, 0.2))',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--brand-primary, #2563eb)' }}>
                    Roman Urdu / Transliteration (رومن اردو تلفظ)
                  </span>
                </div>
                {(DUROOD_E_TAJ_ITEM.transliterationParagraphs || [DUROOD_E_TAJ_ITEM.transliteration!]).map(
                  (tPara, tIdx) => (
                    <p
                      key={tIdx}
                      style={{
                        fontSize: '0.94rem',
                        lineHeight: '1.7rem',
                        color: 'var(--text-primary)',
                        margin: 0,
                        fontStyle: 'normal',
                      }}
                    >
                      {tPara}
                    </p>
                  )
                )}
              </div>
            )}

            {/* 4. URDU TRANSLATION (Pure Urdu translation in Urdu script without Arabic repetition) */}
            {DUROOD_E_TAJ_ITEM.urduTranslation && (
              <div
                style={{
                  backgroundColor: 'var(--bg-surface, rgba(20, 184, 166, 0.05))',
                  borderRadius: 'var(--radius-md)',
                  padding: 'clamp(12px, 2.5vw, 18px)',
                  borderRight: '4px solid #0d9488',
                  border: '1px solid var(--border-subtle, rgba(20, 184, 166, 0.2))',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                  <span
                    className="font-urdu"
                    style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--brand-primary, #0d9488)', direction: 'rtl' }}
                  >
                    اردو ترجمہ (Urdu Translation)
                  </span>
                </div>
                {(DUROOD_E_TAJ_ITEM.urduParagraphs || [DUROOD_E_TAJ_ITEM.urduTranslation]).map(
                  (uPara, uIdx) => (
                    <p
                      key={uIdx}
                      className="font-urdu"
                      style={{
                        fontSize: '1.08rem',
                        lineHeight: '2rem',
                        color: 'var(--text-primary)',
                        textAlign: 'right',
                        direction: 'rtl',
                        margin: 0,
                        fontFamily: "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', 'Urdu Typesetting', 'Amiri', serif",
                      }}
                      dir="rtl"
                    >
                      {uPara}
                    </p>
                  )
                )}
              </div>
            )}

            {/* 5. ENGLISH TRANSLATION (Pure English translation) */}
            {DUROOD_E_TAJ_ITEM.englishTranslation && (
              <div
                style={{
                  backgroundColor: 'var(--bg-surface, rgba(245, 158, 11, 0.05))',
                  borderRadius: 'var(--radius-md)',
                  padding: 'clamp(12px, 2.5vw, 18px)',
                  borderLeft: '4px solid var(--brand-gold, #f59e0b)',
                  border: '1px solid var(--border-subtle, rgba(245, 158, 11, 0.2))',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--brand-gold, #d97706)' }}>
                    English Translation
                  </span>
                </div>
                {(DUROOD_E_TAJ_ITEM.englishParagraphs || [DUROOD_E_TAJ_ITEM.englishTranslation]).map(
                  (ePara, eIdx) => (
                    <p
                      key={eIdx}
                      style={{
                        fontSize: '0.94rem',
                        lineHeight: '1.7rem',
                        color: 'var(--text-primary)',
                        margin: 0,
                      }}
                    >
                      {ePara}
                    </p>
                  )
                )}
              </div>
            )}

            {/* 6. AUDIO PLAYER (Direct MP3 Recitation) */}
            <DuroodAudioPlayer
              audioUrl={DUROOD_E_TAJ_ITEM.audioUrl || '/audio/durood/durood_e_taj.mp3'}
              title="Durood-e-Taj Audio Recitation (درود تاج شریف - صوتی تلاوت)"
            />

            {/* 6. BOTTOM REFERENCE STRIP */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: 'var(--space-3)',
                borderTop: '1px solid var(--border-subtle)',
                flexWrap: 'wrap',
                gap: 'var(--space-2)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Bookmark size={14} style={{ color: 'var(--brand-gold)' }} />
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--brand-gold)',
                    fontWeight: 'var(--weight-semibold)',
                    letterSpacing: '0.04em',
                  }}
                >
                  Reference: {DUROOD_E_TAJ_ITEM.reference}
                </span>
              </div>
              <span className="text-xs text-muted">Blessings and Peace upon the Best of Creation ﷺ</span>
            </div>
          </Card>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 1 - NAMAZ KE BAAD KI DUA                                          */}
      {/* ========================================================================= */}
      {showSection1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <Card
            highlighted
            style={{
              padding: 'clamp(12px, 2.5vw, 20px)',
              background: 'linear-gradient(135deg, var(--bg-card), rgba(245, 158, 11, 0.05))',
              borderLeft: '4px solid var(--brand-gold)',
              borderTop: '1px solid rgba(245, 158, 11, 0.3)',
              position: 'relative',
            }}
          >
            {/* Top Bar: Title & Actions */}
            <div className="flex-between" style={{ alignItems: 'flex-start', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              <div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    color: 'var(--brand-gold)',
                    fontWeight: 'var(--weight-bold)',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  Section 1 • Masnoon Supplication
                </span>
                <h3 className="heading-2" style={{ margin: '2px 0 0', color: 'var(--text-primary)' }}>
                  {NAMAZ_KE_BAAD_DUA.title}
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <button
                  className="btn btn-sm btn-outline"
                  onClick={() => handleCopyDua(NAMAZ_KE_BAAD_DUA)}
                  title="Copy Arabic Dua"
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  {copiedId === NAMAZ_KE_BAAD_DUA.id ? (
                    <>
                      <Check size={14} style={{ color: 'var(--brand-primary)' }} />
                      <span style={{ color: 'var(--brand-primary)' }}>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Arabic Text (Preserved with harakaat, compact & readable) */}
            <div
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                padding: 'clamp(12px, 2.5vw, 18px)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.05)',
                margin: 'var(--space-2) 0 var(--space-3)',
              }}
            >
              <p
                className="quran-text font-arabic"
                style={getArabicStyle()}
                dir="rtl"
              >
                {renderArabicWithFloralMarkers(NAMAZ_KE_BAAD_DUA.arabic)}
              </p>
            </div>

            {/* Bottom Reference Strip */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: 'var(--space-3)',
                borderTop: '1px solid var(--border-subtle)',
                flexWrap: 'wrap',
                gap: 'var(--space-2)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Bookmark size={14} style={{ color: 'var(--brand-gold)' }} />
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--brand-gold)',
                    fontWeight: 'var(--weight-semibold)',
                    letterSpacing: '0.04em',
                  }}
                >
                  Reference: {NAMAZ_KE_BAAD_DUA.reference}
                </span>
              </div>
              <span className="text-xs text-muted">Sunnah of the Beloved Messenger ﷺ</span>
            </div>
          </Card>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2 - 20 QURANI DUAIN                                               */}
      {/* ========================================================================= */}
      {filteredQuraniDuas.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {/* Section Header */}
          <div className="flex-between" style={{ alignItems: 'center', marginTop: showDuroodTaj || showSection1 ? 'var(--space-2)' : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'var(--brand-primary)',
                  display: 'inline-block',
                }}
              />
              <h2 className="heading-3" style={{ margin: 0 }}>
                20 Qurani Duain
              </h2>
            </div>
            <Badge variant="emerald">{filteredQuraniDuas.length} Qurani Duas</Badge>
          </div>

          {/* 20 Separate Dua Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {filteredQuraniDuas.map((dua) => {
              const isFav = favorites.includes(dua.id);
              const isCopied = copiedId === dua.id;

              return (
                <Card
                  key={dua.id}
                  style={{
                    padding: 'clamp(12px, 2.5vw, 20px)',
                    borderLeft: '4px solid var(--brand-primary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-2)',
                    transition: 'var(--transition-normal)',
                  }}
                >
                  {/* Top Bar: Dua Number, Title & Reference */}
                  <div
                    className="flex-between"
                    style={{
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: 'var(--space-2)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      {/* Number Badge */}
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          backgroundColor: 'rgba(16, 185, 129, 0.12)',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                          color: 'var(--brand-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'var(--weight-bold)',
                          fontSize: 'var(--text-sm)',
                          flexShrink: 0,
                        }}
                      >
                        {dua.number}
                      </div>

                      <div>
                        <h3 className="heading-3" style={{ margin: '0 0 2px', fontSize: 'var(--text-lg)' }}>
                          {dua.title}
                        </h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <BookOpen size={13} style={{ color: 'var(--brand-primary)' }} />
                          <span className="reference-text" style={{ fontSize: '0.78rem' }}>
                            {dua.reference}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons: Copy & Favorite */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => handleCopyDua(dua)}
                        title="Copy Arabic Dua"
                        style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                      >
                        {isCopied ? (
                          <>
                            <Check size={14} style={{ color: 'var(--brand-primary)' }} />
                            <span style={{ color: 'var(--brand-primary)' }}>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Arabic Text (Preserved with harakaat, compact & readable) */}
                  <div
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-lg)',
                      padding: 'clamp(12px, 2.5vw, 18px)',
                      border: '1px solid var(--border-subtle)',
                      margin: 'var(--space-1) 0 0',
                    }}
                  >
                    <p
                      className="quran-text font-arabic"
                      style={getArabicStyle()}
                      dir="rtl"
                    >
                      {renderArabicWithFloralMarkers(dua.arabic)}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
