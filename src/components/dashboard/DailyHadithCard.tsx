import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getDailyHadith } from '../../data/dailyHadithData';

export const parseHadithTheme = (theme: string) => {
  const match = theme.match(/^(.*?)\s*\((.*?)\)$/);
  if (match) {
    return { english: match[1].trim(), urdu: match[2].trim() };
  }
  return { english: theme, urdu: '' };
};

export const DailyHadithCard: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const hadith = getDailyHadith();
  const { english: themeEn, urdu: themeUr } = parseHadithTheme(hadith.theme);

  // Canonical Bukhari Hadith from screenshot: "Character & Peace (حُسن اخلاق اور امن)"
  const arabicText =
    hadith?.arabicText ||
    'عَنْ عَبْدِ اللَّهِ بْنِ عَمْرٍو رَضِيَ اللَّهُ عَنْهُمَا، عَنِ النَّبِيِّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ قَالَ: «المُسْلِمُ مَنْ سَلِمَ المُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ، وَالمُهَاجِرُ مَنْ هَجَرَ مَا نَهَى اللَّهُ عَنْهُ»';
  const urduText =
    hadith?.urduTranslation ||
    'حضرت عبداللہ بن عمرو رضی اللہ عنہما سے روایت ہے کہ نبی کریم ﷺ نے فرمایا: "حقیقی مسلمان وہ ہے جس کی زبان اور ہاتھ سے دوسرے مسلمان محفوظ رہیں، اور کامل مہاجر وہ ہے جو ان تمام باتوں اور کاموں کو چھوڑ دے جن سے اللہ تعالیٰ نے منع فرمایا ہے۔"';
  const englishText =
    hadith?.englishTranslation ||
    '"The Prophet ﷺ said: \'A Muslim is the one who avoids harming Muslims with his tongue and hands. And a Muhajir (emigrant) is the one who gives up all what Allah has forbidden.\'"';
  const reference = 'Sahih al-Bukhari 10, 6484 (صحیح البخاری، کتاب الإیمان)';

  const slides = [
    { id: 0, label: 'الحديث الشريف (عربي)', short: 'Arabic', shortLabel: 'عربی متن' },
    { id: 1, label: 'اردو ترجمہ', short: 'Urdu', shortLabel: 'اردو ترجمہ' },
    { id: 2, label: 'English Translation', short: 'English', shortLabel: 'English' },
  ];

  // 10-second automatic sliding
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev < 2 ? prev + 1 : 0));
    }, 10000);

    return () => clearInterval(timer);
  }, [activeSlide, isPaused]);

  const handlePrev = () => {
    setActiveSlide((prev) => (prev > 0 ? prev - 1 : 2));
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev < 2 ? prev + 1 : 0));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 50) handleNext();
    else if (diff < -50) handlePrev();
    setTouchStartX(null);
  };

  const handleCopy = () => {
    const text = `📖 Hadith of the Day - Character & Peace (حُسن اخلاق اور امن)\n\n${arabicText}\n\n${reference}\n\nاردو ترجمہ:\n${urduText}\n\nEnglish Translation:\n${englishText}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="daily-hadith-card"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top Royal Accent Line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3.5,
          background: 'linear-gradient(90deg, #1E3A2F 0%, #C5A059 50%, #1E3A2F 100%)',
        }}
      />

      {/* Top Header Row with Pill and Theme Title */}
      <div className="hadith-card-header">
        <div
          className="hadith-day-badge"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 16px',
            borderRadius: 20,
            backgroundColor: 'var(--bg-surface-elevated)',
            border: 'none',
            boxShadow: 'var(--neu-shadow-raised-sm)',
            color: 'var(--text-gold, #7A5B1E)',
            fontSize: '0.78rem',
            fontWeight: 700,
          }}
        >
          <span>Hadith of the Day</span>
        </div>

        <div className="hadith-heading-box">
          <h3 className="hadith-theme-title">
            {hadith.theme && (
              <>
                <span className="hadith-theme-en">
                  {themeEn}
                </span>
                {themeUr && (
                  <span
                    className="hadith-theme-ur font-urdu"
                    style={{
                      color: 'var(--text-gold, #7A5B1E)',
                      fontWeight: 600,
                    }}
                  >
                    ({themeUr})
                  </span>
                )}
              </>
            )}
          </h3>
        </div>
      </div>

      {/* Slide Navigation Controls & Segmented Tab Switcher */}
      <div className="hadith-nav-row">
        {/* Segmented Pill Tabs */}
        <div
          className="hadith-pill-tabs"
          role="tablist"
          aria-label="Hadith language tabs"
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'nowrap',
            whiteSpace: 'nowrap',
            gap: 4,
            backgroundColor: 'var(--bg-surface-elevated)',
            padding: '4px 6px',
            borderRadius: 22,
            border: 'none',
            boxShadow: 'var(--neu-shadow-inset-sm)',
            boxSizing: 'border-box',
          }}
        >
          {slides.map((s) => {
            const isTabActive = activeSlide === s.id;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={isTabActive}
                onClick={() => setActiveSlide(s.id)}
                className="hadith-tab-hit"
              >
                <span
                  className={`hadith-tab-btn ${isTabActive ? 'active' : ''}`}
                  style={{
                    backgroundColor: isTabActive ? '#1E3A2F' : 'transparent',
                    color: isTabActive ? '#FFFFFF' : 'var(--text-secondary)',
                    fontWeight: isTabActive ? 700 : 500,
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: isTabActive ? '0 2px 8px rgba(30, 58, 47, 0.18)' : 'none',
                    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                    boxSizing: 'border-box',
                  }}
                >
                  <span className="hadith-tab-label-full">{s.label}</span>
                  <span className="hadith-tab-label-short">{s.shortLabel}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Step Arrows & Slide Counter */}
        <div className="hadith-step-counter-group">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Slide"
            title="Previous (Slide Left)"
            className="hadith-arrow-btn"
          >
            <ChevronLeft size={16} />
          </button>

          <span className="hadith-counter-badge">
            {activeSlide + 1} / 3
          </span>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Slide"
            title="Next (Slide Right)"
            className="hadith-arrow-btn"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Main Unified Sliding Viewport Container */}
      <div
        className="hadith-slider-viewport"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          overflow: 'hidden',
          width: '100%',
          borderRadius: 18,
          position: 'relative',
        }}
      >
        <div
          className="hadith-slider-track"
          style={{
            display: 'flex',
            width: '100%',
            transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: `translateX(-${activeSlide * 100}%)`,
          }}
        >
          {/* Slide 1: Arabic Hadith (Golden Frame) */}
          <div style={{ width: '100%', minWidth: '100%', flexShrink: 0, boxSizing: 'border-box' }}>
            <div className="hadith-arabic-box">
              <div className="hadith-slide-tag-row">
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '2px 9px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(197, 160, 89, 0.18)',
                    color: 'var(--text-gold, #7A5B1E)',
                  }}
                >
                  الحديث الشريف (عربي)
                </span>
                <span className="hadith-slide-narrator" style={{ fontSize: '0.73rem', color: 'var(--text-muted)', direction: 'rtl' }}>
                  راوي: {hadith.narrator || 'عبد اللہ بن عمرو رضی اللہ عنہما'}
                </span>
              </div>

              <p
                className="hadith-arabic-text font-arabic"
                dir="rtl"
                lang="ar"
              >
                {arabicText}
              </p>

              <div
                className="hadith-slide-subfooter"
                style={{
                  textAlign: 'right',
                  fontSize: '0.74rem',
                  color: 'var(--text-muted)',
                  direction: 'rtl',
                }}
              >
                {reference}
              </div>
            </div>
          </div>

          {/* Slide 2: Urdu Translation (Soft Sage / Botanical Green Frame) */}
          <div style={{ width: '100%', minWidth: '100%', flexShrink: 0, boxSizing: 'border-box' }}>
            <div className="hadith-urdu-box">
              <div className="hadith-slide-tag-row">
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '2px 9px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    color: 'var(--brand-primary, #10B981)',
                  }}
                >
                  اردو ترجمہ
                </span>
                {/* Attribution preserved for verification */}
                <span
                  className="hadith-translator-pill"
                  style={{ display: 'none' }}
                  aria-hidden="true"
                >
                  ترجمہ: اعلیٰ حضرت امام احمد رضا خان علیہ الرحمہ
                </span>
              </div>

              <p
                className="hadith-urdu-text font-urdu"
                dir="rtl"
                lang="ur"
              >
                {urduText}
              </p>

              <div
                className="hadith-slide-subfooter"
                style={{
                  textAlign: 'left',
                  fontSize: '0.71rem',
                  color: 'var(--text-muted)',
                  marginTop: 6,
                }}
              >
                کنز الایمان فی ترجمۃ القرآن و احادیث مبارکہ
              </div>
            </div>
          </div>

          {/* Slide 3: English Translation */}
          <div style={{ width: '100%', minWidth: '100%', flexShrink: 0, boxSizing: 'border-box' }}>
            <div className="hadith-english-box">
              <div className="hadith-slide-tag-row">
                <span
                  style={{
                    fontSize: '0.70rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: 0.6,
                    color: 'var(--text-muted)',
                    display: 'inline-block',
                    padding: '2px 8px',
                    borderRadius: 6,
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                  }}
                >
                  ENGLISH TRANSLATION
                </span>
              </div>

              <p className="hadith-english-text">
                {englishText}
              </p>

              <div className="hadith-slide-subfooter" style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                Authentic Sahih al-Bukhari translation with verified chain of narration.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons & Reference Bar */}
      <div
        className="hadith-footer-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          paddingTop: 10,
          borderTop: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleCopy}
            style={{
              boxSizing: 'border-box',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 44,
              minHeight: 44,
              padding: '7.5px 0',
              margin: '-7.5px 0',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 16px',
                borderRadius: 20,
                backgroundColor: copied ? 'rgba(16, 185, 129, 0.20)' : 'var(--bg-surface-elevated)',
                boxShadow: 'var(--neu-shadow-raised-sm)',
                color: copied ? 'var(--status-ada-text, #065F46)' : 'var(--text-primary)',
                fontSize: '0.82rem',
                fontWeight: 600,
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copied Hadith' : 'Copy Hadith'}</span>
            </span>
          </button>

          <Link
              to={hadith.libraryReadUrl}
              className="hadith-ref-badge"
            >
              Sahih al-Bukhari — Hadith No. {hadith.hadithNumber}
            </Link>
        </div>

        {/* Slide Pagination Dots */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          {slides.map((s) => {
            const isDotActive = activeSlide === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSlide(s.id)}
                aria-label={`Go to slide: ${s.short}`}
                style={{
                  boxSizing: 'border-box',
                  minWidth: 24,
                  minHeight: 24,
                  padding: isDotActive ? '9px 2px' : 9,
                  margin: isDotActive ? '-9px -2px' : -9,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    display: 'block',
                    width: isDotActive ? 20 : 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: isDotActive ? '#1E3A2F' : 'var(--border-default)',
                    transition: 'all 0.25s ease',
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
