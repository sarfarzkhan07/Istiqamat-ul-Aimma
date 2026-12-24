import React from 'react';
import { getDailyHadith } from '../../data/dailyHadithData';
import { gregorianToHijri } from '../../utils/hijriCalendar';

function parseTheme(theme: string) {
  const match = theme.match(/^(.*?)\s*\((.*?)\)$/);
  if (match) {
    return { english: match[1].trim(), urdu: match[2].trim() };
  }
  return { english: theme, urdu: '' };
}

const HELVETICA_FONT =
  "'Inter', 'Inter Fallback', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const RIBBON_DEFS = [
  { key: 'fajr', label: 'FAJR', arabic: 'الفجر', time: '04:58', ampm: 'AM', active: true },
  { key: 'zuhr', label: 'DHUHR', arabic: 'الظهر', time: '12:15', ampm: 'PM', active: false },
  { key: 'asr', label: 'ASR', arabic: 'العصر', time: '03:38', ampm: 'PM', active: false },
  { key: 'maghrib', label: 'MAGHRIB', arabic: 'المغرب', time: '06:01', ampm: 'PM', active: false },
  { key: 'isha', label: 'ISHA', arabic: 'العشاء', time: '07:22', ampm: 'PM', active: false },
] as const;

export function ServerHadithCard() {
  const now = new Date();
  const hijri = gregorianToHijri(now, 0, 'Asia/Kolkata');
  const hadith = getDailyHadith({ year: hijri.year, month: hijri.month, day: hijri.day });
  const { english: themeEn, urdu: themeUr } = parseTheme(hadith.theme);

  const arabicText =
    hadith?.arabicText ||
    'عَنْ عَبْدِ اللَّهِ بْنِ عَمْرٍو رَضِيَ اللَّهُ عَنْهُمَا، عَنِ النَّبِيِّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ قَالَ: «المُسْلِمُ مَنْ سَلِمَ المُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ، وَالمُهَاجِرُ مَنْ هَجَرَ مَا نَهَى اللَّهُ عَنْهُ»';
  const reference = 'Sahih al-Bukhari 10, 6484 (صحیح البخاری، کتاب الإیمان)';

  const gregorianDateStr = now.toLocaleDateString('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const compactGregorianDateStr = now.toLocaleDateString('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-hidden="true" />

      <div className="main-wrapper">
        <header
          className="top-header"
          style={{ fontFamily: HELVETICA_FONT, position: 'sticky', top: 0, zIndex: 50 }}
        >
          <div className="header-left flex items-center gap-2 sm:gap-3">
            <span
              className="header-hamburger-mobile w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-secondary)] border-none"
              aria-hidden="true"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            </span>
            <span className="header-brand-mobile-only" style={{ display: 'none' }} />
          </div>

          <div className="header-center-title">
            <a
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: 'var(--text-primary)',
                fontFamily: HELVETICA_FONT,
              }}
            >
              <span
                className="header-brand-title"
                style={{
                  fontSize: '1.20rem',
                  fontWeight: 700,
                  letterSpacing: -0.3,
                  fontFamily: HELVETICA_FONT,
                  whiteSpace: 'nowrap',
                }}
              >
                Istiqamat <span style={{ color: 'var(--text-gold)', fontWeight: 800 }}>ul Aimma</span>
              </span>
            </a>
          </div>

          <div className="header-right" style={{ fontFamily: HELVETICA_FONT, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="header-desktop-title-trail" style={{ fontFamily: HELVETICA_FONT, marginRight: 4 }}>
              <span
                style={{
                  color: 'var(--text-primary)',
                  fontWeight: 700,
                  fontSize: '0.90rem',
                  letterSpacing: -0.2,
                  padding: '5px 14px',
                  borderRadius: 20,
                  backgroundColor: 'var(--bg-surface)',
                  boxShadow: 'var(--neu-shadow-raised-sm)',
                  fontFamily: HELVETICA_FONT,
                  display: 'inline-block',
                  whiteSpace: 'nowrap',
                }}
              >
                Dashboard
              </span>
            </div>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 12px',
                borderRadius: 20,
                backgroundColor: 'var(--bg-surface)',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.80rem',
                fontWeight: 600,
                boxShadow: 'var(--neu-shadow-raised-sm)',
              }}
            >
              <span>Sign In</span>
            </span>
          </div>
        </header>

        <main className="content-container">
          <div className="dashboard-main-stack">
            {/* Reserved geometry for LocationPermissionBanner so hydration does not shift hero/hadith */}
            <div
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
                position: 'relative',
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
                    color: 'var(--brand-primary, #10B981)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div>
                  <h2 style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                    Use Your Location for Accurate Prayer Timings
                  </h2>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                    Allow location access to calculate exact astronomical prayer timings and Kaaba direction for your area.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 16px',
                    borderRadius: 20,
                    backgroundColor: '#1E3A2F',
                    color: '#FFFFFF',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    boxShadow: '0 2px 6px rgba(30, 58, 47, 0.2)',
                  }}
                >
                  Allow Location
                </span>
                <span
                  style={{
                    padding: '7px 16px',
                    borderRadius: 20,
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                    border: '1px solid var(--border-default)',
                  }}
                >
                  Set Manually
                </span>
              </div>
            </div>

            {/* Reserved Hero Prayer Section geometry matching NextPrayerHero */}
            <div
              className="next-prayer-hero-card"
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
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                <div className="hero-location-wrap" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 14px',
                      borderRadius: 20,
                      backgroundColor: 'rgba(255, 255, 255, 0.12)',
                      boxShadow: 'inset 2px 2px 4px rgba(0, 0, 0, 0.3), inset -1px -1px 3px rgba(255, 255, 255, 0.08)',
                      color: '#FFFFFF',
                      fontSize: '0.78rem',
                      fontWeight: 500,
                    }}
                  >
                    Delhi, India
                  </span>
                </div>

                <div className="hero-date-row" style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.8)', fontWeight: 400 }}>
                  <span style={{ color: '#C5A059', fontWeight: 600 }}>{hijri.formatted}</span>
                  <span style={{ margin: '0 6px', opacity: 0.5 }}>·</span>
                  <span className="hero-date-gregorian-full">{gregorianDateStr}</span>
                  <span className="hero-date-gregorian-short">{compactGregorianDateStr}</span>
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
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                <div style={{ flex: '1 1 auto', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                    <h2
                      className="hero-prayer-title"
                      style={{
                        fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
                        fontWeight: 800,
                        color: '#FFFFFF',
                        margin: 0,
                        lineHeight: 1.1,
                        letterSpacing: -0.5,
                      }}
                    >
                      Fajr
                    </h2>
                    <span
                      className="font-arabic hero-prayer-arabic"
                      style={{
                        fontSize: 'clamp(1.5rem, 2.8vw, 2.2rem)',
                        color: '#F3C64F',
                        fontWeight: 700,
                        textShadow: '0 2px 10px rgba(0, 0, 0, 0.5)',
                      }}
                    >
                      الفجر
                    </span>
                  </div>
                  <p className="hero-prayer-meta" style={{ margin: '6px 0 0 0', fontSize: 'clamp(0.76rem, 1.8vw, 0.88rem)', color: 'rgba(255, 255, 255, 0.75)' }}>
                    Starts at <strong style={{ color: '#FFFFFF' }}>04:58 AM</strong> · Sunrise at{' '}
                    <strong style={{ color: '#FFFFFF' }}>06:17 AM</strong>
                  </p>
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
                    border: 'none',
                    boxShadow: 'inset 4px 4px 10px rgba(0, 0, 0, 0.45), inset -2px -2px 6px rgba(255, 255, 255, 0.05)',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <div
                    className="hero-countdown-icon"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(197, 160, 89, 0.20)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#C5A059',
                      flexShrink: 0,
                    }}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <div>
                    <div
                      className="hero-countdown-digits"
                      style={{
                        fontSize: 'clamp(2.0rem, 4.8vw, 3.2rem)',
                        fontWeight: 900,
                        fontFamily: 'monospace, var(--font-sans)',
                        color: '#E5B842',
                        letterSpacing: 2,
                        lineHeight: 1.05,
                      }}
                    >
                      --:--:--
                    </div>
                    <div className="hero-countdown-label" style={{ fontSize: '0.74rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.85)', marginTop: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
                      Time Remaining
                    </div>
                  </div>
                </div>
              </div>

              <div className="prayer-ribbon-grid" style={{ position: 'relative', zIndex: 1 }}>
                {RIBBON_DEFS.map((p) => (
                  <div
                    key={p.key}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '9px 4px',
                      borderRadius: 14,
                      backgroundColor: p.active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.07)',
                      color: p.active ? '#1E3A2F' : '#FFFFFF',
                      boxShadow: p.active
                        ? '0 8px 20px rgba(0, 0, 0, 0.35), 0 2px 6px rgba(255, 255, 255, 0.2)'
                        : 'inset 2px 2px 5px rgba(0, 0, 0, 0.35), inset -1px -1px 3px rgba(255, 255, 255, 0.05)',
                      textAlign: 'center',
                      position: 'relative',
                      boxSizing: 'border-box',
                      minWidth: 0,
                    }}
                  >
                    {p.active && (
                      <span
                        style={{
                          position: 'absolute',
                          top: -8,
                          fontSize: '0.58rem',
                          fontWeight: 800,
                          backgroundColor: '#1E3A2F',
                          color: '#FFFFFF',
                          padding: '1px 5px',
                          borderRadius: 6,
                          letterSpacing: 0.5,
                        }}
                      >
                        NEXT
                      </span>
                    )}
                    <span
                      style={{
                        fontSize: 'clamp(0.64rem, 1.4vw, 0.72rem)',
                        fontWeight: p.active ? 700 : 600,
                        opacity: p.active ? 1 : 0.8,
                        letterSpacing: 0.5,
                        marginBottom: 2,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {p.label}
                    </span>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'center',
                        gap: 2,
                        whiteSpace: 'nowrap',
                        lineHeight: 1.2,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 'clamp(0.95rem, 2.5vw, 1.25rem)',
                          fontWeight: 800,
                          color: p.active ? '#1E3A2F' : '#FFFFFF',
                          letterSpacing: '-0.02em',
                        }}
                      >
                        {p.time}
                      </span>
                      <span
                        style={{
                          fontSize: 'clamp(0.55rem, 1.4vw, 0.65rem)',
                          fontWeight: 700,
                          color: p.active ? '#1E3A2F' : 'rgba(255, 255, 255, 0.85)',
                          textTransform: 'uppercase',
                        }}
                      >
                        {p.ampm}
                      </span>
                    </div>
                    <span
                      className="font-arabic"
                      style={{
                        fontSize: 'clamp(0.82rem, 1.4vw, 0.95rem)',
                        fontWeight: 700,
                        color: p.active ? '#102F23' : '#F3C64F',
                        marginTop: 3,
                        lineHeight: 1.2,
                        direction: 'rtl',
                      }}
                    >
                      {p.arabic}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* SSR Daily Hadith Card (Slide 1 only so non-critical Urdu font does not compete on LCP) */}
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
                        <span className="hadith-theme-en">{themeEn}</span>
                        {themeUr && (
                          <span
                            className="hadith-theme-ur-ssr"
                            style={{ color: 'var(--text-gold, #7A5B1E)', fontWeight: 600 }}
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
                  {[
                    { id: 0, full: 'الحديث الشريف (عربي)', short: 'عربی متن', active: true },
                    { id: 1, full: 'اردو ترجمہ', short: 'اردو ترجمہ', active: false },
                    { id: 2, full: 'English Translation', short: 'English', active: false },
                  ].map((s) => (
                    <span
                      key={s.id}
                      role="tab"
                      aria-selected={s.active}
                      className={`hadith-tab-btn ${s.active ? 'active' : ''}`}
                      style={{
                        backgroundColor: s.active ? '#1E3A2F' : 'transparent',
                        color: s.active ? '#FFFFFF' : 'var(--text-secondary)',
                        fontWeight: s.active ? 700 : 500,
                        borderRadius: 16,
                        border: 'none',
                        boxShadow: s.active ? '0 2px 8px rgba(30, 58, 47, 0.18)' : 'none',
                        boxSizing: 'border-box',
                      }}
                    >
                      <span className="hadith-tab-label-full">{s.full}</span>
                      <span className="hadith-tab-label-short">{s.short}</span>
                    </span>
                  ))}
                </div>

                <div className="hadith-step-counter-group">
                  <span className="hadith-arrow-btn" aria-hidden="true">‹</span>
                  <span className="hadith-counter-badge">1 / 3</span>
                  <span className="hadith-arrow-btn" aria-hidden="true">›</span>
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
                    <span
                      className="hadith-slide-narrator"
                      style={{ fontSize: '0.73rem', color: 'var(--text-muted)', direction: 'rtl' }}
                    >
                      راوي: {hadith.narrator || 'عبد اللہ بن عمرو رضی اللہ عنہما'}
                    </span>
                  </div>

                  <p className="hadith-arabic-text font-arabic" dir="rtl" lang="ar">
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
                  <span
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
                    }}
                  >
                    Copy Hadith
                  </span>

                  <a href={hadith.libraryReadUrl} className="hadith-ref-badge">
                    Sahih al-Bukhari — Hadith No. {hadith.hadithNumber}
                  </a>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <span style={{ width: 20, height: 6, borderRadius: 3, backgroundColor: '#1E3A2F', display: 'inline-block' }} />
                  <span style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: 'var(--border-default)', display: 'inline-block' }} />
                  <span style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: 'var(--border-default)', display: 'inline-block' }} />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
