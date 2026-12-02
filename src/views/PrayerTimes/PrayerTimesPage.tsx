import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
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
import { requireAuth } from '../../utils/requireAuth.js';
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

/** Dedicated route per Namaz sub-page bound in the Sidebar Namaz dropdown. */
const TAB_ROUTE: Record<PrayerTab, string> = {
  times: '/prayer-times',
  tracker: '/tracker',
  history: '/history',
  qaza: '/qaza',
};

/** Single anchor map - one id per view, no collisions. */
const SECTION_ID: Record<PrayerTab, string> = {
  times: 'timetable-hero-section',
  tracker: 'namaz-tracker-section',
  history: 'prayer-history-section',
  qaza: 'qaza-tracker-section',
};

const FARD_KEYS = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'] as const;

const MADHHAB_OPTIONS: Array<{ id: SunniMadhhab; name: string }> = [
  { id: 'hanafi', name: 'Hanafi' },
  { id: 'shafii', name: "Shafi'i" },
];

/** Extra (non-fard) slots, in display order. */
const EXTRA_SLOTS: ReadonlyArray<{ key: string; name: string; makrooh?: boolean }> = [
  { key: 'sunrise', name: 'Sunrise / Tulu (Makrooh)', makrooh: true },
  { key: 'ishraq', name: 'Ishraq' },
  { key: 'chasht', name: 'Chasht' },
  { key: 'zawal', name: 'Zawal (Makrooh)', makrooh: true },
  { key: 'sunset', name: 'Sunset / Ghurub (Makrooh)', makrooh: true },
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
    case 'ishraq': return <Sun size={20} />;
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

/* ------------------------------------------------------------------ *
 *  Page
 * ------------------------------------------------------------------ */

export const PrayerTimesPage: React.FC<PrayerTimesPageProps> = ({ defaultTab }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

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
  const {
    getPrayerStatus,
    setPrayerStatus,
    isPrayerSafarQaza,
    getQazaCompletionInfo,
    markQazaAsAda,
  } = useTrackerStore();

  /* ---------- single source of truth for the active view ---------- */
  const activeTab = resolveTab(searchParams.get('tab'), pathname, defaultTab);

  const handleTabChange = useCallback(
    (tab: PrayerTab) => {
      if (tab === activeTab) return;
      navigate(TAB_ROUTE[tab]);
    },
    [activeTab, navigate],
  );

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
          'GPS unavailable - pick your city with Change.',
      });
    }
  };

  const shiftDay = (delta: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(d);
  };

  /* ---------- derived ---------- */

  /** Local calendar date key - must be defined before `isToday` uses it. */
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
      verbose: `${pad(Math.floor(total / 3600))}:${pad(
        Math.floor((total % 3600) / 60),
      )}:${pad(total % 60)}`,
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
      style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
    >
      {/* ============ 1. COMPACT MINIMAL PRAYER TOOLBAR ============ */}
      <Card
        className="pt-header-hero-card pt-hub-tabs-container"
        style={{
          padding: '8px 10px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-xl, 14px)',
          boxShadow: 'var(--neu-shadow-raised-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          width: '100%',
          boxSizing: 'border-box',
          textAlign: 'left',
        }}
      >
        {/* Compact Bar: 2 clean tight rows on mobile, 1 sleek row on desktop */}
        <div
          className="pt-toolbar-grid"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            width: '100%',
          }}
        >
          {/* Row 1: Madhhab selector + City Location (Page switcher moved to Sidebar Namaz dropdown) */}
          <div
            className="pt-toolbar-row-1"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              width: '100%',
            }}
          >
            <select
              value={madhhab}
              onChange={(e) => setMadhhab(e.target.value as SunniMadhhab)}
              aria-label="Madhhab"
              className="pt-clean-select-dropdown"
              style={{
                flex: '1 1 auto',
                minWidth: 110,
                maxWidth: 165,
                height: 32,
                padding: '0 8px',
                borderRadius: 10,
                backgroundColor: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-default)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {MADHHAB_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="pt-hero-location-chip"
              onClick={() => setShowCityModal(true)}
              aria-label="Change city"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                height: 32,
                padding: '0 10px',
                fontSize: '0.78rem',
                fontWeight: 600,
                borderRadius: 10,
                border: '1px solid var(--border-default)',
                background: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                boxShadow: 'var(--neu-shadow-raised-sm)',
                transition: 'all 0.18s cubic-bezier(0.2, 0.8, 0.2, 1)',
              }}
            >
              <MapPin size={13} style={{ color: 'var(--text-gold, #B8860B)', flexShrink: 0 }} />
              <span style={{ maxWidth: 95, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {timetable.location.city || 'Mumbai'}
              </span>
              <ChevronDown size={11} style={{ opacity: 0.65, flexShrink: 0 }} />
            </button>
          </div>

          {/* Row 2: Date Stepper + Calendar + Auto GPS */}
          <div
            className="pt-toolbar-row-2"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
              width: '100%',
            }}
          >
            {/* Date navigation */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flex: '1 1 auto', minWidth: 0 }}>
              <button
                type="button"
                className="btn-icon btn-icon-sm pt-date-nav-btn"
                onClick={() => shiftDay(-1)}
                aria-label="Previous day"
                style={{ width: 32, height: 32, borderRadius: 10, padding: 0, flexShrink: 0 }}
              >
                <ChevronLeft size={16} />
              </button>

              <div
                style={{
                  fontSize: '0.80rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  height: 32,
                  padding: '0 12px',
                  borderRadius: 10,
                  backgroundColor: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-default)',
                  boxShadow: 'var(--neu-shadow-inset-sm)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  flex: '1 1 auto',
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                {formattedShortDate}
              </div>

              {!isToday && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(new Date())}
                  className="btn btn-outline btn-sm pt-date-nav-today-btn"
                  style={{ height: 32, padding: '0 10px', fontSize: '0.74rem', borderRadius: 10, flexShrink: 0 }}
                >
                  Today
                </button>
              )}

              <button
                type="button"
                className="btn-icon btn-icon-sm pt-date-nav-btn"
                onClick={() => shiftDay(1)}
                aria-label="Next day"
                style={{ width: 32, height: 32, borderRadius: 10, padding: 0, flexShrink: 0 }}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Calendar toggle button */}
            <button
              type="button"
              onClick={() => setIsCalendarOpen((p) => !p)}
              className={`btn btn-sm ${isCalendarOpen ? 'btn-primary' : 'btn-outline'}`}
              style={{ height: 32, padding: '0 12px', fontSize: '0.76rem', gap: 6, borderRadius: 10, flexShrink: 0, display: 'inline-flex', alignItems: 'center' }}
              aria-expanded={isCalendarOpen}
              aria-label="Toggle calendar"
            >
              <CalendarIcon size={14} />
              <span>Calendar</span>
            </button>

            {/* Auto GPS pill */}
            <button
              type="button"
              className="pt-hero-gps-pill-btn"
              onClick={handleAutoGps}
              disabled={isDetectingLocation}
              aria-label="Detect my location"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                height: 32,
                padding: '0 12px',
                fontSize: '0.76rem',
                fontWeight: 600,
                borderRadius: 10,
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: '#10B981',
                cursor: isDetectingLocation ? 'progress' : 'pointer',
                opacity: isDetectingLocation ? 0.7 : 1,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                boxShadow: 'var(--neu-shadow-raised-sm)',
                transition: 'all 0.18s cubic-bezier(0.2, 0.8, 0.2, 1)',
              }}
            >
              {isDetectingLocation ? (
                <RefreshCw size={12} className="animate-spin" />
              ) : (
                <MapPin size={12} />
              )}
              <span>{isDetectingLocation ? '...' : 'Auto GPS'}</span>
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

      {/* ============ 4. VIEWS - exactly one renders ============ */}

      {activeTab === 'times' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* ---- Next prayer hero (Countdown aligned to the right side, unwanted clutter removed) ---- */}
          <div
            id="timetable-hero-section"
            className="pt-prominent-center-hero pt-next-prayer-hero-card"
            style={{
              padding: '16px 20px',
              borderRadius: 'var(--radius-xl, 18px)',
              background: 'linear-gradient(145deg, #0E261C 0%, #16382B 60%, #1E3A2F 100%)',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {/* Top row: Next Salah tag + Hijri Date */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <span className="pt-center-countdown-label" style={{ margin: 0 }}>
                <Clock size={12} />
                <span>Next Salah</span>
              </span>
              <span style={{ fontSize: '0.82rem', color: '#D4AF37', fontWeight: 600 }}>
                {hijriDate.formatted}
              </span>
            </div>

            {/* Middle Row: Left (Prayer Name & Window) • Right (Time Remaining Countdown) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 16,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: 'clamp(1.6rem, 3.8vw, 2.2rem)',
                      fontWeight: 800,
                      color: '#FAF9F6',
                      lineHeight: 1.1,
                    }}
                  >
                    {timetable.nextPrayer?.name || 'Fajr'}
                  </span>
                  <span style={{ fontSize: 'clamp(1.3rem, 3vw, 1.6rem)', fontFamily: 'var(--font-arabic)', color: '#D4AF37', fontWeight: 700 }}>
                    {timetable.nextPrayer?.arabicName || ''}
                  </span>
                  <span style={{ fontSize: 'clamp(1.15rem, 2.5vw, 1.45rem)', color: '#F3C64F', fontWeight: 800, whiteSpace: 'nowrap' }}>
                    at {timetable.nextPrayer?.timeFormatted}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                    fontSize: '0.8rem',
                    color: '#A3B8AD',
                    marginTop: 6,
                  }}
                >
                  <span>
                    Current window: <strong style={{ color: '#FAF9F6' }}>{timetable.currentPrayer?.name}</strong>
                    {timetable.currentPrayer?.windowEnd?.timeFormatted
                      ? ` (until ${timetable.currentPrayer.windowEnd.timeFormatted})`
                      : ''}
                  </span>
                  {sunriseSlot && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Sun size={12} style={{ color: '#D4AF37' }} />
                      <span>Sunrise {sunriseSlot.timeFormatted}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Main Countdown Time remaining positioned cleanly to the right side */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  padding: '12px 22px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(0, 0, 0, 0.40)',
                  boxShadow: 'inset 2px 2px 8px rgba(0,0,0,0.45)',
                  whiteSpace: 'nowrap',
                }}
              >
                <div
                  className="pt-center-countdown-clock pt-hero-countdown-number"
                  style={{
                    margin: 0,
                    fontSize: 'clamp(2.0rem, 4.8vw, 3.2rem)',
                    fontWeight: 900,
                    letterSpacing: '0.04em',
                    color: '#E5B842',
                    fontFamily: 'monospace, var(--font-sans)',
                    lineHeight: 1.05,
                  }}
                >
                  {countdown.verbose}
                </div>
                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.85)', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>
                  Time Remaining
                </span>
              </div>
            </div>

            {prohibitedPrayer && (
              <div
                style={{
                  marginTop: 6,
                  padding: '6px 12px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(239, 68, 68, 0.22)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.78rem',
                  color: '#FCA5A5',
                }}
              >
                <ShieldAlert size={14} style={{ color: '#EF4444', flexShrink: 0 }} />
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
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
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

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {FARD_KEYS.map((pKey) => {
                const slot = timetable.prayers.find((p) => p.key === pKey);
                const isCurrent = timetable.currentPrayer?.key === pKey;
                const status = getPrayerStatus(selectedDateStr, pKey);
                const qazaInfo = getQazaCompletionInfo(selectedDateStr, pKey);
                const isAda = status === 'ADA';
                const isQaza = status === 'QAZA' || isPrayerSafarQaza(selectedDateStr, pKey);
                const isMissed = status === 'MISSED';
                const isSafar = status === 'SAFAR' || status === 'EXCUSED';
                const isUnmarked = !isAda && !isQaza && !isMissed && !isSafar;

                const statusLabel = isAda
                  ? qazaInfo
                    ? 'Qaza Paid ✓'
                    : 'Ada ✓'
                  : isQaza
                    ? 'Qaza Due'
                    : isMissed
                      ? 'Missed'
                      : isSafar
                        ? 'Safar ✓'
                        : 'Mark in Prayer ✓';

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
                        ? '0 4px 14px -2px rgba(212, 175, 55, 0.22), var(--neu-shadow-raised-sm)'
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
                          color: isCurrent ? 'var(--brand-gold, #D4AF37)' : 'var(--status-ada, #10B981)',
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
                          Start Time
                        </div>
                        <div
                          style={{
                            fontSize: '1.32rem',
                            fontWeight: 800,
                            letterSpacing: '-0.02em',
                            color: isCurrent ? '#D4AF37' : 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {slot?.timeFormatted || '--:--'}
                        </div>
                      </div>

                      <div style={{ color: 'var(--border-default)', fontSize: '1.2rem', fontWeight: 300 }}>
                        -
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
                            fontSize: '1.05rem',
                            fontWeight: 700,
                            color: 'var(--text-secondary)',
                            whiteSpace: 'nowrap',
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
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          requireAuth(() => {
                            const current = getPrayerStatus(selectedDateStr, pKey);
                            const nextStatus = current === 'ADA' || current === 'SAFAR' ? 'NONE' : 'ADA';
                            setPrayerStatus(selectedDateStr, pKey as any, nextStatus);
                          })
                        }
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
                          padding: '6px 16px',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          borderRadius: 9999,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          cursor: 'pointer',
                          userSelect: 'none',
                          border: 'none',
                          opacity: isUnmarked ? 0.85 : 1,
                          transition: 'all 0.18s ease',
                        }}
                        aria-label={`${slot?.name || pKey}: ${statusLabel}`}
                      >
                        <Check size={13} />
                        <span>{statusLabel}</span>
                      </button>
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
              <span>More Timings (Ishraq, Chasht, Zawal, Tahajjud, Jumu'ah)</span>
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
                              Makrooh - prohibited for salah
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
          <NamazTrackerSection
            embedded
            selectedDate={selectedDate}
            onOpenHistory={() => handleTabChange('history')}
          />
        </div>
      )}

      {activeTab === 'history' && (
        <div id={SECTION_ID.history} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <PrayerHistorySection
            embedded
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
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