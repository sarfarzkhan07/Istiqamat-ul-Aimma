import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  BookOpen,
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
    const text = `📖 Hadith of the Day — Character & Peace (حُسن اخلاق اور امن)\n\n${arabicText}\n\n${reference}\n\nاردو ترجمہ:\n${urduText}\n\nEnglish Translation:\n${englishText}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="daily-hadith-card"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: 24,
        padding: '24px 28px',
        border: 'none',
        boxShadow: 'var(--neu-shadow-raised)',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        width: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
        position: 'relative',
        transition: 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)',
      }}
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
      <div className="hadith-card-header" style={{ textAlign: 'center', position: 'relative' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 16px',
            borderRadius: 20,
            backgroundColor: 'var(--bg-surface-elevated)',
            border: 'none',
            boxShadow: 'var(--neu-shadow-raised-sm)',
            color: '#B8860B',
            fontSize: '0.78rem',
            fontWeight: 700,
            marginBottom: 6,
          }}
        >
          <Sparkles size={12} fill="currentColor" />
          <span>Hadith of the Day • آج کی حدیث</span>
        </div>

        <div className="hadith-heading-box">
          <h3
            className="hadith-theme-title"
            style={{
              fontWeight: 700,
              color: 'var(--text-primary)',
              margin: 0,
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'nowrap',
              gap: 6,
              whiteSpace: 'nowrap',
              width: '100%',
              maxWidth: '100%',
            }}
          >
            {hadith.theme && (
              <>
                <span
                  className="hadith-theme-en"
                  style={{
                    display: 'inline-block',
                    whiteSpace: 'nowrap',
                    fontSize: 'clamp(0.84rem, 2.2vw, 1.15rem)',
                    lineHeight: 1.35,
                  }}
                >
                  {themeEn}
                </span>
                {themeUr && (
                  <span
                    className="hadith-theme-ur font-urdu"
                    style={{
                      color: '#C5A059',
                      fontWeight: 600,
                      display: 'inline-block',
                      whiteSpace: 'nowrap',
                      fontSize: 'clamp(0.70rem, 1.8vw, 0.92rem)',
                      lineHeight: 1.35,
                      verticalAlign: 'middle',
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
      <div
        className="hadith-nav-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          paddingBottom: 2,
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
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
                className={`hadith-tab-btn ${isTabActive ? 'active' : ''}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '6px 14px',
                  borderRadius: 16,
                  backgroundColor: isTabActive ? '#1E3A2F' : 'transparent',
                  color: isTabActive ? '#FFFFFF' : 'var(--text-secondary)',
                  fontSize: '0.78rem',
                  fontWeight: isTabActive ? 700 : 500,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: isTabActive ? 'var(--neu-shadow-raised-sm), 0 2px 8px rgba(30, 58, 47, 0.22)' : 'none',
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  boxSizing: 'border-box',
                }}
              >
                <span className="hadith-tab-label-full">{s.label}</span>
                <span className="hadith-tab-label-short">{s.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Step Arrows & Slide Counter */}
        <div
          className="hadith-step-counter-group"
          style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Slide"
            title="Previous (Slide Left)"
            className="hadith-arrow-btn"
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: 'none',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <ChevronLeft size={16} />
          </button>

          <span
            className="hadith-counter-badge"
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#B8860B',
              backgroundColor: 'rgba(197, 160, 89, 0.12)',
              padding: '2px 8px',
              borderRadius: 10,
              minWidth: 38,
              textAlign: 'center',
            }}
          >
            {activeSlide + 1} / 3
          </span>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Slide"
            title="Next (Slide Right)"
            className="hadith-arrow-btn"
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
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
            <div
              className="hadith-arabic-box"
              style={{
                border: 'none',
                boxShadow: 'var(--neu-shadow-inset-sm)',
                borderRadius: 18,
                padding: '22px 26px',
                backgroundColor: 'var(--bg-surface-elevated)',
                position: 'relative',
                minHeight: 200,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(197, 160, 89, 0.18)',
                    color: '#B8860B',
                  }}
                >
                  الحديث الشريف (عربي)
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', direction: 'rtl' }}>
                  راوي: {hadith.narrator || 'عبد اللہ بن عمرو رضی اللہ عنہما'}
                </span>
              </div>

              <p
                className="hadith-arabic-text font-arabic"
                dir="rtl"
                lang="ar"
                style={{
                  fontSize: '1.42rem',
                  lineHeight: 2.3,
                  color: 'var(--text-primary)',
                  margin: '0 0 12px 0',
                  textAlign: 'center',
                  fontWeight: 500,
                }}
              >
                {arabicText}
              </p>

              <div
                style={{
                  textAlign: 'right',
                  fontSize: '0.76rem',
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
            <div
              className="hadith-urdu-box"
              style={{
                border: 'none',
                boxShadow: 'var(--neu-shadow-inset-sm)',
                borderRadius: 18,
                padding: '22px 26px',
                backgroundColor: 'var(--bg-surface-elevated)',
                minHeight: 200,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(30, 58, 47, 0.12)',
                    color: '#1E3A2F',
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
                style={{
                  fontSize: '1.20rem',
                  lineHeight: 2.15,
                  color: 'var(--text-primary)',
                  margin: 0,
                  textAlign: 'right',
                }}
              >
                {urduText}
              </p>

              <div
                style={{
                  textAlign: 'left',
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                  marginTop: 8,
                }}
              >
                کنز الایمان فی ترجمۃ القرآن و احادیث مبارکہ
              </div>
            </div>
          </div>

          {/* Slide 3: English Translation */}
          <div style={{ width: '100%', minWidth: '100%', flexShrink: 0, boxSizing: 'border-box' }}>
            <div
              className="hadith-english-box"
              style={{
                border: 'none',
                boxShadow: 'var(--neu-shadow-inset-sm)',
                borderRadius: 18,
                padding: '22px 26px',
                backgroundColor: 'var(--bg-surface-elevated)',
                minHeight: 200,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ marginBottom: 8 }}>
                <span
                  style={{
                    fontSize: '0.72rem',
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

              <p
                className="hadith-english-text"
                style={{
                  fontSize: '0.96rem',
                  lineHeight: 1.7,
                  color: 'var(--text-secondary)',
                  fontStyle: 'italic',
                  margin: '0 0 10px 0',
                }}
              >
                {englishText}
              </p>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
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
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 16px',
              borderRadius: 20,
              backgroundColor: copied ? 'rgba(30, 58, 47, 0.12)' : 'var(--bg-surface-elevated)',
              border: 'none',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              color: copied ? '#1E3A2F' : 'var(--text-primary)',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied Hadith' : 'Copy Hadith'}</span>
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
                  width: isDotActive ? 20 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: isDotActive ? '#1E3A2F' : 'var(--border-default)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  padding: 0,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
