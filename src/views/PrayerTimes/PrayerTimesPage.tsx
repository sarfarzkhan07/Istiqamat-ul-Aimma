import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { useAuthStore } from '../../stores/useAuthStore.js';
import {
  fetchUserTrackerFromAppwrite,
  fetchUserTasbeehFromAppwrite,
} from '../../services/appwriteSyncService.js';
import { PrayerCalendarView } from '../../components/prayer/PrayerCalendarView';
import { NamazTrackerSection } from '../../components/prayer/NamazTrackerSection';
import { PrayerHistorySection } from '../../components/prayer/PrayerHistorySection';
import { QazaTrackerSection } from '../../components/prayer/QazaTrackerSection';
import { LocationPermissionBanner } from '../../components/common/LocationPermissionBanner.js';
import { LocationPickerModal } from '../../components/common/LocationPickerModal.js';
import { usePrayerTimes } from '../../hooks/usePrayerTimes.js';
import { useSettingsStore } from '../../stores/useSettingsStore.js';
import { useLocationStore } from '../../stores/useLocationStore.js';
import { useTrackerStore } from '../../stores/useTrackerStore.js';
import { SunniMadhhab } from '../../core/prayerEngine/types.js';
import { gregorianToHijri } from '../../utils/hijriCalendar.js';
import { getLocalDateKey } from '../../utils/dateUtils.js';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  CloudSun,
  Eclipse,
  Flame,
  Haze,
  MapPin,
  MoonStar,
  RefreshCw,
  ShieldAlert,
  Sparkle,
  Sparkles,
  Stars,
  Sun,
  SunDim,
  SunMedium,
  Timer,
} from 'lucide-react';

/* ------------------------------------------------------------------ *
 *  Types & config
 * ------------------------------------------------------------------ */

export type PrayerTab = 'times' | 'tracker' | 'history' | 'qaza';

interface PrayerTimesPageProps {
  defaultTab?: PrayerTab;
}

const TAB_OPTIONS: ReadonlyArray<{ id: PrayerTab; label: string }> = [
  { id: 'times', label: 'Prayer Times' },
  { id: 'tracker', label: 'Namaz Tracker' },
  { id: 'history', label: 'Prayer History' },
  { id: 'qaza', label: 'Qaza Namaz' },
];

/** Single anchor map — one id per view, no collisions. */
const SECTION_ID: Record<PrayerTab, string> = {
  times: 'timetable-hero-section',
  tracker: 'namaz-tracker-section',
  history: 'prayer-history-section',
  qaza: 'qaza-tracker-section',
};

const FARD_KEYS = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'] as const;

const MADHHAB_OPTIONS: Array<{ id: SunniMadhhab; name: string; arabic: string }> = [
  { id: 'hanafi', name: 'Hanafi', arabic: 'حنفي' },
  { id: 'shafii', name: "Shafi'i", arabic: 'شافعي' },
];

/** Extra (non-fard) slots, in display order. */
const EXTRA_SLOTS: ReadonlyArray<{ key: string; name: string; makrooh?: boolean }> = [
  { key: 'sunrise', name: 'Sunrise / Tulu', makrooh: true },
  { key: 'ishraq', name: 'Ishraq' },
  { key: 'chasht', name: 'Chasht' },
  { key: 'zawal', name: 'Zawal', makrooh: true },
  { key: 'sunset', name: 'Sunset / Ghurub', makrooh: true },
  { key: 'tahajjud', name: 'Tahajjud' },
  { key: 'jumuah', name: "Jumu'ah" },
];

/* ------------------------------------------------------------------ *
 *  Helpers
 * ------------------------------------------------------------------ */

const isPrayerTab = (v: string | null | undefined): v is PrayerTab =>
  !!v && TAB_OPTIONS.some((t) => t.id === v);

/** URL param wins → then the route segment → then the prop → then 'times'. */
const resolveTab = (
  tabParam: string | null,
  pathname: string,
  fallback?: PrayerTab,
): PrayerTab => {
  if (isPrayerTab(tabParam)) return tabParam;
  const segment = pathname.replace(/^\//, '').split('/')[0];
  if (isPrayerTab(segment)) return segment;
  return fallback ?? 'times';
};

const getSlotIcon = (key: string) => {
  switch (key) {
    case 'fajr': return <CloudSun size={20} />;
    case 'sunrise': return <Haze size={20} />;
    case 'ishraq': return <Sparkle size={20} />;
    case 'chasht': return <SunMedium size={20} />;
    case 'zawal': return <ShieldAlert size={20} />;
    case 'zuhr': return <Sun size={20} />;
    case 'asr': return <SunDim size={20} />;
    case 'sunset': return <Eclipse size={20} />;
    case 'maghrib': return <Flame size={20} />;
    case 'isha': return <MoonStar size={20} />;
    case 'tahajjud': return <Stars size={20} />;
    default: return <Timer size={20} />;
  }
};

const scrollToSection = (tab: PrayerTab) => {
  const el = document.getElementById(SECTION_ID[tab]);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/* ------------------------------------------------------------------ *
 *  Page
 * ------------------------------------------------------------------ */

export const PrayerTimesPage: React.FC<PrayerTimesPageProps> = ({ defaultTab }) => {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    selectedDate,
    setSelectedDate,
    timetable,
    displayName,
    isDetectingLocation,
    locationError,
    detectLocation,
  } = usePrayerTimes();

  const { latitude, longitude, timezone } = useLocationStore();
  const { isAuthenticated } = useAuthStore();
  const { madhhab, setMadhhab, calculationMethod, highLatitudeRule, timeFormat } =
    useSettingsStore();
  const { getPrayerStatus, isPrayerSafarQaza } = useTrackerStore();

  /* ---------- single source of truth for the active view ---------- */
  const activeTab = resolveTab(searchParams.get('tab'), pathname, defaultTab);

  const handleTabChange = useCallback(
    (tab: PrayerTab) => {
      if (tab === activeTab) {
        scrollToSection(tab);
        return;
      }
      const next = new URLSearchParams(searchParams);
      next.set('tab', tab);
      setSearchParams(next, { replace: true });
    },
    [activeTab, searchParams, setSearchParams],
  );

  /* ---------- scroll to the target section once per view change ---------- */
  useEffect(() => {
    const t = window.setTimeout(() => scrollToSection(activeTab), 150);
    return () => window.clearTimeout(t);
  }, [activeTab]);

  /* ---------- hydrate synced data once ---------- */
  useEffect(() => {
    if (!isAuthenticated) return;
    fetchUserTrackerFromAppwrite().catch(() => {});
    fetchUserTasbeehFromAppwrite().catch(() => {});
  }, [isAuthenticated]);

  /* ---------- local UI state ---------- */
  const [showMoreTimings, setShowMoreTimings] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const noticeTimer = useRef<number | null>(null);

  const pushNotice = useCallback((n: { type: 'success' | 'error'; message: string }) => {
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    setNotice(n);
    noticeTimer.current = window.setTimeout(
      () => setNotice(null),
      n.type === 'success' ? 4500 : 5500,
    );
  }, []);

  useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  /* ---------- actions ---------- */
  const handleAutoGps = async () => {
    setSelectedDate(new Date());
    setNotice(null);

    const ok = await detectLocation();
    if (ok) {
      const loc = useLocationStore.getState();
      const place = loc.displayName || `${loc.city}, ${loc.country}`;
      pushNotice({ type: 'success', message: `Location updated: ${place} • Timetable refreshed` });
    } else {
      pushNotice({
        type: 'error',
        message:
          useLocationStore.getState().errorMessage ||
          'GPS unavailable — pick your city with Change.',
      });
    }
  };

  const shiftDay = (delta: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(d);
  };

  /* ---------- derived ---------- */

  /** Local calendar date key — must be defined before `isToday` uses it. */
  const selectedDateStr = useMemo(() => getLocalDateKey(selectedDate), [selectedDate]);

  const isToday = selectedDateStr === getLocalDateKey();

  const formattedShortDate = useMemo(
    () =>
      selectedDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    [selectedDate],
  );

  const hijriDate = useMemo(() => gregorianToHijri(selectedDate), [selectedDate]);

  const prohibitedPrayer = useMemo(
    () =>
      timetable.prayers.find(
        (p) => p.isProhibited && p.key === timetable.currentPrayer?.key,
      ),
    [timetable.prayers, timetable.currentPrayer],
  );

  const countdown = useMemo(() => {
    const total = Math.max(0, timetable.timeToNextPrayerSeconds ?? 0);
    const pad = (n: number) => String(Math.max(0, n)).padStart(2, '0');
    return {
      verbose: `${pad(Math.floor(total / 3600))} Hrs ${pad(
        Math.floor((total % 3600) / 60),
      )} Mins ${pad(total % 60)} Secs`,
    };
  }, [timetable.timeToNextPrayerSeconds]);

  const sunriseSlot = useMemo(
    () => timetable.prayers.find((p) => p.key === 'sunrise'),
    [timetable.prayers],
  );
  const sunsetSlot = useMemo(
    () => timetable.prayers.find((p) => p.key === 'sunset'),
    [timetable.prayers],
  );

  const effectiveLocationName =
    displayName || `${timetable.location.city}, ${timetable.location.country}`;

  /* ================================================================ */

  return (
    <div
      className="prayer-times-clean-page pt-dashboard-unified-wrapper"
      style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
    >
      {/* ============ 1. HEADER + TOOLBAR (one card, no duplicate labels) ============ */}
      <Card
        className="pt-header-hero-card"
        style={{
          padding: '18px 22px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-xl, 16px)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          width: '100%',
          boxSizing: 'border-box',
          textAlign: 'left',
        }}
      >
        {/* Title + view selector */}
        <div
          className="pt-hub-tabs-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          <div style={{ flex: '1 1 260px', minWidth: 220 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(1.25rem, 3vw, 1.6rem)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
                color: 'var(--text-primary)',
              }}
            >
              Prayer
            </h1>
            <p
              style={{
                margin: '3px 0 0',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                fontWeight: 500,
              }}
            >
              Timings, tracker, history &amp; qaza in one place
            </p>
          </div>

          <select
            id="prayer-view-select"
            value={activeTab}
            onChange={(e) => handleTabChange(e.target.value as PrayerTab)}
            aria-label="Prayer view"
            className="pt-view-select-dropdown"
            style={{
              minWidth: 240,
              height: 38,
              padding: '8px 14px',
              borderRadius: 10,
              backgroundColor: 'var(--bg-surface-elevated)',
              color: 'var(--text-primary)',
              border: '1.5px solid var(--border-default)',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          >
            {TAB_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {/* Location • GPS • Madhhab • Date */}
        <div
          className="pt-clean-filter-toolbar"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 12,
            borderTop: '1px solid var(--border-subtle)',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="pt-hero-location-chip"
              onClick={() => setShowCityModal(true)}
              title="Change city"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                fontSize: '0.8rem',
                fontWeight: 700,
                borderRadius: 9999,
                border: '1px solid var(--border-default)',
                background: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              <MapPin size={13} style={{ color: 'var(--text-gold, #B8860B)' }} />
              <span>
                {timetable.location.city || 'Mumbai'}
                {timetable.location.country ? `, ${timetable.location.country}` : ''}
              </span>
              <ChevronDown size={13} style={{ opacity: 0.65 }} />
            </button>

            <button
              type="button"
              className="pt-hero-gps-pill-btn"
              onClick={handleAutoGps}
              disabled={isDetectingLocation}
              title="Detect my location"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                fontSize: '0.78rem',
                fontWeight: 600,
                borderRadius: 9999,
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: '#10B981',
                cursor: isDetectingLocation ? 'progress' : 'pointer',
                opacity: isDetectingLocation ? 0.7 : 1,
              }}
            >
              {isDetectingLocation ? (
                <RefreshCw size={13} className="animate-spin" />
              ) : (
                <MapPin size={13} />
              )}
              <span>{isDetectingLocation ? 'Locating…' : 'Auto GPS'}</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
              }}
            >
              Madhhab
            </span>
            <select
              value={madhhab}
              onChange={(e) => setMadhhab(e.target.value as SunniMadhhab)}
              aria-label="Madhhab"
              className="pt-clean-select-dropdown"
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                backgroundColor: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-default)',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {MADHHAB_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} ({opt.arabic})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              className="btn-icon btn-icon-sm pt-date-nav-btn"
              onClick={() => shiftDay(-1)}
              aria-label="Previous day"
              style={{ width: 30, height: 30, borderRadius: 8 }}
            >
              <ChevronLeft size={15} />
            </button>

            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 800,
                color: 'var(--text-primary)',
                padding: '5px 12px',
                borderRadius: 8,
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-default)',
                whiteSpace: 'nowrap',
              }}
            >
              {formattedShortDate}
            </div>

            {!isToday && (
              <button
                type="button"
                onClick={() => setSelectedDate(new Date())}
                className="btn btn-outline btn-sm"
                style={{ height: 30, padding: '2px 10px', fontSize: '0.76rem', borderRadius: 8 }}
              >
                Today
              </button>
            )}

            <button
              className="btn-icon btn-icon-sm pt-date-nav-btn"
              onClick={() => shiftDay(1)}
              aria-label="Next day"
              style={{ width: 30, height: 30, borderRadius: 8 }}
            >
              <ChevronRight size={15} />
            </button>

            <button
              type="button"
              onClick={() => setIsCalendarOpen((p) => !p)}
              className={`btn btn-sm ${isCalendarOpen ? 'btn-primary' : 'btn-outline'}`}
              style={{ height: 30, padding: '4px 10px', fontSize: '0.76rem', gap: 5, borderRadius: 8 }}
              aria-expanded={isCalendarOpen}
              title="Toggle calendar"
            >
              <CalendarIcon size={13} />
              <span>Calendar</span>
            </button>
          </div>
        </div>
      </Card>

      {/* ============ 2. ONE status strip: notice → locationError → permission ============ */}
      {notice ? (
        <div
          role="status"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 9999,
            fontSize: '0.78rem',
            fontWeight: 600,
            alignSelf: 'flex-start',
            backgroundColor:
              notice.type === 'success' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(239, 68, 68, 0.12)',
            color: notice.type === 'success' ? '#10B981' : 'var(--status-missed, #EF4444)',
            border: `1px solid ${
              notice.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'
            }`,
          }}
        >
          {notice.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
          <span>{notice.message}</span>
        </div>
      ) : locationError ? (
        <div
          style={{
            padding: '8px 12px',
            backgroundColor: 'var(--status-missed-bg)',
            color: 'var(--status-missed)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-xs)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <AlertCircle size={14} />
          <span>{locationError}</span>
        </div>
      ) : (
        <LocationPermissionBanner onOpenManualPicker={() => setShowCityModal(true)} />
      )}

      {/* ============ 3. CALENDAR (inline, only when toggled) ============ */}
      {isCalendarOpen && (
        <PrayerCalendarView
          selectedDate={selectedDate}
          onSelectDate={(d) => {
            setSelectedDate(d);
            setIsCalendarOpen(false);
          }}
          onClose={() => setIsCalendarOpen(false)}
          locationName={effectiveLocationName}
          latitude={latitude ?? timetable.location.latitude}
          longitude={longitude ?? timetable.location.longitude}
          timezone={timezone || timetable.location.timezone}
          madhhab={madhhab}
          calculationMethod={calculationMethod}
          highLatitudeRule={highLatitudeRule}
          timeFormat={timeFormat}
          isCompact
        />
      )}

      {/* ============ 4. VIEWS — exactly one renders ============ */}

      {activeTab === 'times' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* ---- Next prayer hero (countdown appears ONCE) ---- */}
          <div
            id="timetable-hero-section"
            className="pt-prominent-center-hero pt-next-prayer-hero-card"
            style={{ textAlign: 'center', padding: '26px 20px' }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span className="pt-center-countdown-label">
                <Sparkles size={13} />
                <span>Next Salah</span>
              </span>
              <span style={{ fontSize: '0.86rem', color: '#D4AF37', fontWeight: 600 }}>
                {hijriDate.formatted}
              </span>
            </div>

            <div
              style={{
                marginTop: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  fontSize: 'clamp(1.6rem, 4.2vw, 2.3rem)',
                  fontWeight: 800,
                  color: '#FAF9F6',
                }}
              >
                {timetable.nextPrayer?.name || 'Fajr'}
              </span>
              <span style={{ fontSize: '1.6rem', fontFamily: 'var(--font-arabic)', color: '#D4AF37' }}>
                {timetable.nextPrayer?.arabicName || ''}
              </span>
              <span style={{ fontSize: '1.05rem', color: '#7E9C8E', fontWeight: 700 }}>
                at {timetable.nextPrayer?.timeFormatted}
              </span>
            </div>

            <div
              className="pt-center-countdown-clock pt-hero-countdown-number"
              style={{
                margin: '14px 0 12px',
                fontSize: 'clamp(2rem, 5vw, 2.9rem)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: '#FAF9F6',
              }}
            >
              {countdown.verbose}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 18,
                flexWrap: 'wrap',
                fontSize: '0.84rem',
                color: '#A3B8AD',
              }}
            >
              <div>
                Current window:{' '}
                <strong style={{ color: '#FAF9F6' }}>{timetable.currentPrayer?.name}</strong>
                {timetable.currentPrayer?.windowEnd?.timeFormatted
                  ? ` (until ${timetable.currentPrayer.windowEnd.timeFormatted})`
                  : ''}
              </div>
              {sunriseSlot && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Sun size={14} style={{ color: '#D4AF37' }} />
                  <span>Sunrise {sunriseSlot.timeFormatted}</span>
                </div>
              )}
              {sunsetSlot && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Eclipse size={14} style={{ color: '#E07A5F' }} />
                  <span>Sunset {sunsetSlot.timeFormatted}</span>
                </div>
              )}
            </div>

            {prohibitedPrayer && (
              <div
                style={{
                  marginTop: 14,
                  padding: '8px 14px',
                  borderRadius: 10,
                  backgroundColor: 'rgba(239, 68, 68, 0.22)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.82rem',
                  color: '#FCA5A5',
                }}
              >
                <ShieldAlert size={15} style={{ color: '#EF4444', flexShrink: 0 }} />
                <span>
                  <strong>Makrooh window:</strong> voluntary prayers are prohibited during{' '}
                  {prohibitedPrayer.name}.
                </span>
              </div>
            )}
          </div>

          {/* ---- Five fard prayers (own id, no clash with tracker view) ---- */}
          <div
            id="fard-prayers-section"
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="pt-section-icon-badge" style={{ width: 32, height: 32 }}>
                  <Clock size={16} />
                </div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: '1.05rem',
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                  }}
                >
                  Today's Five Fard Prayers
                </h3>
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {timetable.location.city || 'Local'} timetable
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {FARD_KEYS.map((pKey) => {
                const slot = timetable.prayers.find((p) => p.key === pKey);
                const isCurrent = timetable.currentPrayer?.key === pKey;
                const status = getPrayerStatus(selectedDateStr, pKey);
                const isAda = status === 'ADA';
                const isQaza = status === 'QAZA' || isPrayerSafarQaza(selectedDateStr, pKey);
                const isMissed = status === 'MISSED';
                const isSafar = status === 'SAFAR' || status === 'EXCUSED';
                const isUnmarked = !isAda && !isQaza && !isMissed && !isSafar;

                const statusLabel = isAda
                  ? 'Ada ✓'
                  : isQaza
                    ? 'Qaza'
                    : isMissed
                      ? 'Missed'
                      : isSafar
                        ? 'Safar'
                        : 'Not marked';

                return (
                  <div
                    key={pKey}
                    className={`pt-prayer-row ${isCurrent ? 'is-current-active' : ''}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 18px',
                      borderRadius: 'var(--radius-xl, 16px)',
                      backgroundColor: isCurrent ? 'rgba(212, 175, 55, 0.08)' : 'var(--bg-card)',
                      border: isCurrent ? '1.5px solid #D4AF37' : '1px solid var(--border-default)',
                      boxShadow: isCurrent
                        ? '0 0 16px rgba(212, 175, 55, 0.20)'
                        : 'var(--neu-shadow-raised-sm)',
                      flexWrap: 'wrap',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 160 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: isCurrent
                            ? 'rgba(212, 175, 55, 0.20)'
                            : 'var(--bg-surface-elevated)',
                          color: isCurrent ? '#D4AF37' : 'var(--brand-primary)',
                        }}
                      >
                        {getSlotIcon(pKey)}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span
                            style={{
                              fontSize: '0.98rem',
                              fontWeight: 800,
                              color: 'var(--text-primary)',
                            }}
                          >
                            {slot?.name || pKey.toUpperCase()}
                          </span>
                          <span
                            className="font-arabic"
                            style={{
                              fontSize: '0.95rem',
                              color: isCurrent ? '#D4AF37' : 'var(--text-secondary)',
                            }}
                          >
                            {slot?.arabicName || ''}
                          </span>
                        </div>
                        {isCurrent && (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              color: '#D4AF37',
                              textTransform: 'uppercase',
                              letterSpacing: 0.5,
                            }}
                          >
                            ● Active now
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 20,
                        flex: 1,
                        justifyContent: 'center',
                        minWidth: 180,
                      }}
                    >
                      <div style={{ textAlign: 'center' }}>
                        <div
                          style={{
                            fontSize: '0.68rem',
                            color: 'var(--text-muted)',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                          }}
                        >
                          Start
                        </div>
                        <div
                          style={{
                            fontSize: '1.15rem',
                            fontWeight: 800,
                            color: isCurrent ? '#D4AF37' : 'var(--text-primary)',
                          }}
                        >
                          {slot?.timeFormatted || '--:--'}
                        </div>
                      </div>

                      <div style={{ color: 'var(--border-default)', fontSize: '1.2rem', fontWeight: 300 }}>
                        —
                      </div>

                      <div style={{ textAlign: 'center' }}>
                        <div
                          style={{
                            fontSize: '0.68rem',
                            color: 'var(--text-muted)',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                          }}
                        >
                          Until
                        </div>
                        <div
                          style={{
                            fontSize: '0.92rem',
                            fontWeight: 700,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {slot?.windowEnd?.timeFormatted || 'Next prayer'}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        minWidth: 120,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: 4,
                      }}
                    >
                      {/* Read-only status. Marking lives in the Namaz Tracker tab. */}
                      <span
                        className={`pt-action-pill-btn ${
                          isAda
                            ? 'is-active-ada'
                            : isQaza
                              ? 'is-active-qaza'
                              : isMissed
                                ? 'is-active-missed'
                                : isSafar
                                  ? 'is-active-safar'
                                  : ''
                        }`}
                        style={{
                          height: 32,
                          minWidth: 110,
                          padding: '6px 14px',
                          fontSize: '0.78rem',
                          borderRadius: 10,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          cursor: 'default',
                          pointerEvents: 'none',
                          userSelect: 'none',
                          opacity: isUnmarked ? 0.6 : 1,
                        }}
                        title="Status is set in the Namaz Tracker tab"
                        aria-label={`${slot?.name || pKey}: ${statusLabel}`}
                      >
                        <Check size={13} />
                        <span>{statusLabel}</span>
                      </span>

                      {isUnmarked && (
                        <button
                          type="button"
                          onClick={() => handleTabChange('tracker')}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            color: 'var(--brand-primary)',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                          }}
                        >
                          Mark in Tracker →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ---- Collapsible extra timings ---- */}
          <div>
            <button
              type="button"
              onClick={() => setShowMoreTimings((p) => !p)}
              className="btn btn-outline btn-sm"
              aria-expanded={showMoreTimings}
              style={{
                width: '100%',
                justifyContent: 'center',
                gap: 8,
                padding: '11px 18px',
                fontSize: '0.84rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-lg, 12px)',
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              <span>More timings — Sunrise, Ishraq, Chasht, Zawal, Sunset, Tahajjud, Jumu'ah</span>
              {showMoreTimings ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showMoreTimings && (
              <div
                style={{
                  marginTop: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  padding: 12,
                  borderRadius: 'var(--radius-xl, 16px)',
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {EXTRA_SLOTS.map((item) => {
                  const slot = timetable.prayers.find((p) => p.key === item.key);
                  return (
                    <div
                      key={item.key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderRadius: 10,
                        flexWrap: 'wrap',
                        gap: 10,
                        backgroundColor: item.makrooh
                          ? 'rgba(239, 68, 68, 0.05)'
                          : 'var(--bg-card)',
                        border: item.makrooh
                          ? '1px solid rgba(239, 68, 68, 0.25)'
                          : '1px solid var(--border-subtle)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ color: item.makrooh ? '#EF4444' : 'var(--brand-gold, #D4AF37)' }}>
                          {getSlotIcon(item.key)}
                        </div>
                        <div>
                          <div
                            style={{
                              fontSize: '0.86rem',
                              fontWeight: 700,
                              color: 'var(--text-primary)',
                            }}
                          >
                            {item.name}
                          </div>
                          {item.makrooh && (
                            <span style={{ fontSize: '0.66rem', color: '#EF4444', fontWeight: 600 }}>
                              Makrooh — prohibited for salah
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginRight: 6 }}>
                            Start
                          </span>
                          <span
                            style={{
                              fontSize: '0.9rem',
                              fontWeight: 800,
                              color: 'var(--text-primary)',
                            }}
                          >
                            {slot?.timeFormatted || '--:--'}
                          </span>
                        </div>
                        {slot?.windowEnd?.timeFormatted && (
                          <div style={{ textAlign: 'right' }}>
                            <span
                              style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginRight: 6 }}
                            >
                              Until
                            </span>
                            <span
                              style={{
                                fontSize: '0.84rem',
                                fontWeight: 700,
                                color: 'var(--text-secondary)',
                              }}
                                                        >
                              {slot.windowEnd.timeFormatted}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'tracker' && (
        <div id={SECTION_ID.tracker} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <NamazTrackerSection embedded selectedDate={selectedDate} />
        </div>
      )}

      {activeTab === 'history' && (
        <div id={SECTION_ID.history} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <PrayerHistorySection embedded />
        </div>
      )}

      {activeTab === 'qaza' && (
        <div id={SECTION_ID.qaza} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <QazaTrackerSection embedded />
        </div>
      )}

      <LocationPickerModal isOpen={showCityModal} onClose={() => setShowCityModal(false)} />
    </div>
  );
};

export default PrayerTimesPage;