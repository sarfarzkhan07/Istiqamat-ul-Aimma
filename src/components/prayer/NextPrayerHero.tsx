import React from 'react';
import { MapPin, Clock } from 'lucide-react';
import { DailyTimetable } from '../../types/prayer.types';
import { DailyPrayerTimesResult } from '../../core/prayerEngine/types';
import { useCentralHijriDate } from '../../hooks/useCentralHijriDate.js';

export interface NextPrayerHeroProps {
  timetable?: DailyTimetable | DailyPrayerTimesResult;
  nextPrayerName?: string;
  nextPrayerTime?: string;
  nextPrayerArabicName?: string;
  countdown?: string;
  activePrayerName?: string;
  locationName?: string;
  hijriDate?: string;
  onOpenLocationPicker?: () => void;
  showLocationMeta?: boolean;
}

export const NextPrayerHero: React.FC<NextPrayerHeroProps> = ({
  timetable,
  nextPrayerName,
  nextPrayerTime,
  nextPrayerArabicName,
  countdown,
  activePrayerName,
  locationName,
  hijriDate,
  onOpenLocationPicker,
}) => {
  const centralHijri = useCentralHijriDate();

  const name =
    nextPrayerName ||
    (timetable && 'nextPrayer' in timetable && timetable.nextPrayer
      ? 'name' in timetable.nextPrayer
        ? timetable.nextPrayer.name
        : ''
      : 'Fajr') || 'Fajr';

  const arabicName =
    nextPrayerArabicName ||
    (timetable && 'nextPrayer' in timetable && timetable.nextPrayer
      ? 'arabicName' in timetable.nextPrayer
        ? timetable.nextPrayer.arabicName
        : ''
      : '') || 'الفجر';

  const time =
    nextPrayerTime ||
    (timetable && 'nextPrayer' in timetable && timetable.nextPrayer
      ? 'timeFormatted' in timetable.nextPrayer
        ? timetable.nextPrayer.timeFormatted
        : 'time' in timetable.nextPrayer
        ? timetable.nextPrayer.time
        : '04:58 AM'
      : '04:58 AM');

  const timer =
    countdown ||
    (timetable && 'timeToNextPrayerFormatted' in timetable
      ? timetable.timeToNextPrayerFormatted
      : timetable && 'nextPrayerCountdown' in timetable
      ? timetable.nextPrayerCountdown
      : '08:00:30');

  const loc = locationName || (timetable?.location ? `${timetable.location.city}, ${timetable.location.country}` : 'Delhi, India');
  const madhhab = timetable && 'madhhab' in timetable ? timetable.madhhab : 'Hanafi';

  const today = new Date();
  const gregorianDateStr = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const compactGregorianDateStr = today.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const hijri = hijriDate || centralHijri.formatted || '25 Rabi-us-Sani 1446 AH';

  // Ribbon items: Exactly the 5 daily obligatory prayers (Fajr, Dhuhr, Asr, Maghrib, Isha)
  const ribbonDefs = [
    { key: 'fajr', label: 'FAJR', arabic: 'الفجر', fallback: '04:58' },
    { key: 'zuhr', label: 'DHUHR', arabic: 'الظهر', fallback: '12:15' },
    { key: 'asr', label: 'ASR', arabic: 'العصر', fallback: '03:38' },
    { key: 'maghrib', label: 'MAGHRIB', arabic: 'المغرب', fallback: '06:01' },
    { key: 'isha', label: 'ISHA', arabic: 'العشاء', fallback: '07:22' },
  ];

  // Resolve prayer time from timetable
  const getPrayerTime = (key: string, fallback: string) => {
    if (!timetable || !('prayers' in timetable)) return fallback;
    const item = (timetable.prayers as any[]).find(
      (p) =>
        (p.key && p.key.toLowerCase() === key.toLowerCase()) ||
        (p.id && p.id.toLowerCase() === key.toLowerCase()) ||
        (p.name && p.name.toLowerCase() === key.toLowerCase())
    );
    return item?.timeFormatted || item?.time || fallback;
  };

  const isNext = (label: string) => {
    return name.toUpperCase() === label.toUpperCase();
  };

  return (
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
        transition: 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)',
      }}
    >
      {/* Decorative leaf/geometry background watermark */}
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

      {/* Top Meta Header Row */}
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
          <button
            type="button"
            onClick={onOpenLocationPicker}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 14px',
              borderRadius: 20,
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
              border: 'none',
              boxShadow: 'inset 2px 2px 4px rgba(0, 0, 0, 0.3), inset -1px -1px 3px rgba(255, 255, 255, 0.08)',
              color: '#FFFFFF',
              fontSize: '0.78rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'transform 0.15s ease, background 0.15s ease',
            }}
          >
            <MapPin size={12} style={{ color: '#C5A059' }} />
            <span>{loc}</span>
          </button>
        </div>

        <div className="hero-date-row" style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.8)', fontWeight: 400 }}>
          <span style={{ color: '#C5A059', fontWeight: 600 }}>{hijri}</span>
          <span style={{ margin: '0 6px', opacity: 0.5 }}>·</span>
          <span className="hero-date-gregorian-full">{gregorianDateStr}</span>
          <span className="hero-date-gregorian-short">{compactGregorianDateStr}</span>
        </div>
      </div>

      {/* Middle Row: Big Prayer Name, Calligraphy & Countdown Box (Right Side) */}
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
              {name}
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
              {arabicName}
            </span>
          </div>
          <p className="hero-prayer-meta" style={{ margin: '6px 0 0 0', fontSize: 'clamp(0.76rem, 1.8vw, 0.88rem)', color: 'rgba(255, 255, 255, 0.75)' }}>
            Starts at <strong style={{ color: '#FFFFFF' }}>{time}</strong> · Sunrise at{' '}
            <strong style={{ color: '#FFFFFF' }}>{getPrayerTime('sunrise', '06:17 AM')}</strong>
          </p>
        </div>

        {/* Digital Countdown Box - Positioned to the right side of current namaz */}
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
            <Clock size={22} />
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
              {timer}
            </div>
            <div className="hero-countdown-label" style={{ fontSize: '0.74rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.85)', marginTop: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
              Time Remaining
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Horizontal Prayer Ribbon (Responsive 5 Cards with Unified Timing Format) */}
      <div
        className="prayer-ribbon-grid"
        style={{
          position: 'relative',
          zIndex: 1,
        }}
      >
        {ribbonDefs.map((p) => {
          const active = isNext(p.label);
          const prayerTime = getPrayerTime(p.key, p.fallback);
          // Split time into digits and AM/PM to guarantee consistent side-by-side display without wrapping
          const timeParts = prayerTime.trim().split(/\s+/);
          const timeDigits = timeParts[0] || prayerTime;
          const ampm = timeParts[1] || '';

          return (
            <div
              key={p.key}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '9px 4px',
                borderRadius: 14,
                backgroundColor: active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.07)',
                color: active ? '#1E3A2F' : '#FFFFFF',
                boxShadow: active
                  ? '0 8px 20px rgba(0, 0, 0, 0.35), 0 2px 6px rgba(255, 255, 255, 0.2)'
                  : 'inset 2px 2px 5px rgba(0, 0, 0, 0.35), inset -1px -1px 3px rgba(255, 255, 255, 0.05)',
                border: 'none',
                textAlign: 'center',
                transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                position: 'relative',
                boxSizing: 'border-box',
                minWidth: 0,
              }}
            >
              {active && (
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
                  fontWeight: active ? 700 : 600,
                  opacity: active ? 1 : 0.8,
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
                    color: active ? '#1E3A2F' : '#FFFFFF',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {timeDigits}
                </span>
                {ampm && (
                  <span
                    style={{
                      fontSize: 'clamp(0.55rem, 1.4vw, 0.65rem)',
                      fontWeight: 700,
                      color: active ? '#1E3A2F' : 'rgba(255, 255, 255, 0.85)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {ampm}
                  </span>
                )}
              </div>
              <span
                className="font-arabic"
                style={{
                  fontSize: 'clamp(0.82rem, 1.4vw, 0.95rem)',
                  fontWeight: 700,
                  opacity: 1,
                  color: active ? '#102F23' : '#F3C64F',
                  marginTop: 3,
                  lineHeight: 1.2,
                  direction: 'rtl',
                  textShadow: active ? 'none' : '0 1px 3px rgba(0, 0, 0, 0.55)',
                }}
              >
                {p.arabic}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
