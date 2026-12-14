import React from 'react';
import { getDailyHadith } from '../../data/dailyHadithData';
import { gregorianToHijri } from '../../utils/hijriCalendar';

function parseServerHadithTheme(theme: string) {
  const match = theme.match(/^(.*?)\s*\((.*?)\)$/);
  if (match) {
    return { english: match[1].trim(), urdu: match[2].trim() };
  }
  return { english: theme, urdu: '' };
}

export function ServerHadithCard() {
  const serverHijri = gregorianToHijri(new Date(), 0, 'Asia/Kolkata', {
    latitude: 28.6139,
    longitude: 77.209,
    maghribOffsetMinutes: 0,
  });
  const hadith = getDailyHadith(serverHijri);
  const { english: themeEn, urdu: themeUr } = parseServerHadithTheme(hadith.theme);

  const arabicText =
    hadith?.arabicText ||
    'عَنْ عَبْدِ اللَّهِ بْنِ عَمْرٍو رَضِيَ اللَّهُ عَنْهُمَا، عَنِ النَّبِيِّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ قَالَ: «المُسْلِمُ مَنْ سَلِمَ المُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ، وَالمُهَاجِرُ مَنْ هَجَرَ مَا نَهَى اللَّهُ عَنْهُ»';
  const reference = 'Sahih al-Bukhari 10, 6484 (صحیح البخاری، کتاب الإیمان)';

  const slides = [
    { id: 0, label: 'الحديث الشريف (عربي)', shortLabel: 'عربی متن' },
    { id: 1, label: 'اردو ترجمہ', shortLabel: 'اردو ترجمہ' },
    { id: 2, label: 'English Translation', shortLabel: 'English' },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-hidden="true" />

      <div className="main-wrapper">
        <header
          className="top-header"
          aria-hidden="true"
          style={{
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
            position: 'sticky',
            top: 0,
            zIndex: 'var(--z-header, 50)',
          }}
        >
          <div className="header-left flex items-center gap-2 sm:gap-3">
            <span style={{ width: 36, height: 36, display: 'inline-block' }} />
          </div>
          <div className="header-center-title">
            <span
              className="header-brand-title"
              style={{
                fontSize: '1.20rem',
                fontWeight: 700,
                letterSpacing: -0.3,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
              }}
            >
              Istiqamat <span style={{ color: 'var(--brand-gold)', fontWeight: 800 }}>ul Aimma</span>
            </span>
          </div>
          <div className="header-right" />
        </header>

        <main className="content-container">
          <div className="dashboard-main-stack">
            {/* Space reservation matching LocationPermissionBanner across desktop & mobile */}
            <div
              aria-hidden="true"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 'var(--space-3)',
                padding: '12px 20px',
                backgroundColor: 'var(--bg-card)',
                borderRadius: 16,
                border: '1px solid var(--border-default)',
                boxShadow: 'var(--neu-shadow-raised-sm)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '1 1 320px' }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: '0.88rem',
                      lineHeight: 1.5,
                      height: '1.32rem',
                      width: '62%',
                      borderRadius: 6,
                      backgroundColor: 'var(--bg-surface-elevated)',
                    }}
                  />
                  <div
                    style={{
                      fontSize: '0.78rem',
                      lineHeight: 1.5,
                      margin: '2px 0 0 0',
                      height: '1.17rem',
                      width: '88%',
                      borderRadius: 6,
                      backgroundColor: 'var(--bg-surface-elevated)',
                    }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '7px 16px',
                    borderRadius: 20,
                    backgroundColor: 'rgba(30, 58, 47, 0.15)',
                    fontSize: '0.82rem',
                    lineHeight: 1.5,
                    width: 122,
                  }}
                >
                  {'\u00A0'}
                </span>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '7px 16px',
                    borderRadius: 20,
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-default)',
                    fontSize: '0.82rem',
                    lineHeight: 1.5,
                    width: 110,
                  }}
                >
                  {'\u00A0'}
                </span>
              </div>
            </div>

            {/* Space reservation matching NextPrayerHero across desktop & mobile */}
            <div
              className="next-prayer-hero-card"
              aria-hidden="true"
              style={{
                background: 'linear-gradient(145deg, #0E261C 0%, #16382B 60%, #1E3A2F 100%)',
                borderRadius: 24,
                padding: '24px 28px',
                color: '#FFFFFF',
                boxShadow: 'var(--neu-shadow-raised-lg)',
                border: 'none',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                className="hero-meta-row"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginBottom: 20,
                }}
              >
                <div className="hero-location-wrap">
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '5px 14px',
                      borderRadius: 20,
                      backgroundColor: 'rgba(255, 255, 255, 0.12)',
                      fontSize: '0.78rem',
                      lineHeight: 1.5,
                      width: 112,
                    }}
                  >
                    {'\u00A0'}
                  </span>
                </div>
                <div className="hero-date-row" style={{ fontSize: '0.8rem', lineHeight: 1.5 }}>
                  <span>{'\u00A0'}</span>
                </div>
              </div>

              <div
                className="hero-main-row"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  marginBottom: 24,
                }}
              >
                <div style={{ flex: '1 1 auto', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                    <div
                      className="hero-prayer-title"
                      style={{
                        fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
                        lineHeight: 1.1,
                      }}
                    >
                      {'\u00A0'}
                    </div>
                  </div>
                  <div
                    className="hero-prayer-meta"
                    style={{
                      margin: '6px 0 0 0',
                      fontSize: 'clamp(0.76rem, 1.8vw, 0.88rem)',
                      lineHeight: 1.5,
                    }}
                  >
                    {'\u00A0'}
                  </div>
                </div>

                <div
                  className="hero-countdown-box"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '12px 24px',
                    borderRadius: 16,
                    backgroundColor: 'rgba(0, 0, 0, 0.40)',
                    flexShrink: 0,
                  }}
                >
                  <div className="hero-countdown-icon" style={{ width: 40, height: 40, flexShrink: 0 }} />
                  <div>
                    <div
                      className="hero-countdown-digits"
                      style={{
                        fontSize: 'clamp(2.0rem, 4.8vw, 3.2rem)',
                        letterSpacing: 2,
                        lineHeight: 1.05,
                        minWidth: 110,
                      }}
                    >
                      {'\u00A0'}
                    </div>
                    <div
                      className="hero-countdown-label"
                      style={{
                        fontSize: '0.74rem',
                        lineHeight: 1.5,
                        marginTop: 4,
                      }}
                    >
                      {'\u00A0'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="prayer-ribbon-grid">
                {[0, 1, 2, 3, 4].map((slot) => (
                  <div
                    key={slot}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '9px 4px',
                      borderRadius: 14,
                      backgroundColor: 'rgba(255, 255, 255, 0.07)',
                      boxSizing: 'border-box',
                      minWidth: 0,
                    }}
                  >
                    <span style={{ fontSize: 'clamp(0.64rem, 1.4vw, 0.72rem)', lineHeight: 1.5, marginBottom: 2 }}>
                      {'\u00A0'}
                    </span>
                    <div style={{ lineHeight: 1.2, fontSize: 'clamp(0.95rem, 2.5vw, 1.25rem)' }}>
                      {'\u00A0'}
                    </div>
                    <span style={{ fontSize: 'clamp(0.82rem, 1.4vw, 0.95rem)', marginTop: 3, lineHeight: 1.2 }}>
                      {'\u00A0'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Authentic Hadith of the Day Card (Server-rendered Arabic slide) */}
            <div className="daily-hadith-card">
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
                    color: 'var(--brand-gold, #C5A059)',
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
                        <span className="hadith-theme-en">{themeEn}</span>
                        {themeUr && (
                          <span
                            className="hadith-theme-ur font-urdu"
                            style={{
                              color: '#C5A059',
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

              <div className="hadith-nav-row">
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
                    const isTabActive = s.id === 0;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={isTabActive}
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
                      </button>
                    );
                  })}
                </div>

                <div className="hadith-step-counter-group">
                  <button
                    type="button"
                    aria-label="Previous Slide"
                    title="Previous (Slide Left)"
                    className="hadith-arrow-btn"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>

                  <span className="hadith-counter-badge">1 / 3</span>

                  <button
                    type="button"
                    aria-label="Next Slide"
                    title="Next (Slide Right)"
                    className="hadith-arrow-btn"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              </div>

              <div
                className="hadith-slider-viewport"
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
                  }}
                >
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
                            color: 'var(--brand-gold, #C5A059)',
                          }}
                        >
                          الحديث الشريف (عربي)
                        </span>
                        <span
                          className="hadith-slide-narrator"
                          style={{ fontSize: '0.73rem', color: 'var(--text-muted)', direction: 'rtl' }}
                        >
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
                </div>
              </div>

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
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '7px 16px',
                      borderRadius: 20,
                      backgroundColor: 'var(--bg-surface-elevated)',
                      border: 'none',
                      boxShadow: 'var(--neu-shadow-raised-sm)',
                      color: 'var(--text-primary)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                    </svg>
                    <span>Copy Hadith</span>
                  </button>

                  <a
                    href={hadith.libraryReadUrl}
                    className="hadith-ref-badge"
                  >
                    Sahih al-Bukhari — Hadith No. {hadith.hadithNumber}
                  </a>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  {slides.map((s) => {
                    const isDotActive = s.id === 0;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`Slide ${s.id + 1}`}
                        style={{
                          width: isDotActive ? 20 : 6,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: isDotActive ? '#1E3A2F' : 'var(--border-default)',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
