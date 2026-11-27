import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ProgressBar } from '../../components/common/ProgressBar';
import { PrayerCalendarView } from '../../components/prayer/PrayerCalendarView';
import { NamazTrackerSection } from '../../components/prayer/NamazTrackerSection';
import { PrayerHistorySection } from '../../components/prayer/PrayerHistorySection';
import { QazaTrackerSection } from '../../components/prayer/QazaTrackerSection';
import { PrayerAnalyticsGraphs } from '../../components/prayer/PrayerAnalyticsGraphs';
import { PrayerSolarCurveGraph } from '../../components/prayer/PrayerSolarCurveGraph';
import { LocationPermissionBanner } from '../../components/common/LocationPermissionBanner.js';
import { LocationPickerModal } from '../../components/common/LocationPickerModal.js';
import { usePrayerTimes } from '../../hooks/usePrayerTimes.js';
import { useSettingsStore } from '../../stores/useSettingsStore.js';
import { useLocationStore } from '../../stores/useLocationStore.js';
import { useTrackerStore } from '../../stores/useTrackerStore.js';
import { SunniMadhhab } from '../../core/prayerEngine/types.js';
import { gregorianToHijri } from '../../utils/hijriCalendar.js';
import {
  MapPin,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Check,
  RefreshCw,
  Clock,
  CloudSun,
  Haze,
  Sparkle,
  SunMedium,
  ShieldAlert,
  Sun,
  SunDim,
  Eclipse,
  Flame,
  MoonStar,
  Stars,
  Timer,
  Sparkles,
  Layers,
} from 'lucide-react';

interface PrayerTimesPageProps {
  defaultTab?: 'times' | 'tracker' | 'analytics' | 'history' | 'qaza' | 'all';
}

const OBLIGATORY_KEYS = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'] as const;

const MADHHAB_OPTIONS: Array<{ id: SunniMadhhab; name: string; arabic: string }> = [
  { id: 'hanafi', name: 'Hanafi', arabic: 'حنفي' },
  { id: 'shafii', name: "Shafi'i", arabic: 'شافعي' },
];

export const PrayerTimesPage: React.FC<PrayerTimesPageProps> = ({ defaultTab }) => {
  const navigate = useNavigate();
  const location = useLocation();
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

  const {
    madhhab,
    setMadhhab,
    calculationMethod,
    highLatitudeRule,
    timeFormat,
  } = useSettingsStore();

  const {
    recordsByDate,
    safarQazaByDate,
    setPrayerStatus,
    getPrayerStatus,
    isPrayerSafarQaza,
    undoPrayerStatus,
  } = useTrackerStore();

  // Tab synchronization from URL / props
  const tabParam = searchParams.get('tab');
  const path = location.pathname;

  const resolvedTab: 'times' | 'tracker' | 'analytics' | 'history' | 'qaza' | 'all' =
    tabParam === 'qaza' || path === '/qaza'
      ? 'qaza'
      : tabParam === 'tracker' || path === '/tracker'
        ? 'tracker'
        : tabParam === 'history' || path === '/history'
          ? 'history'
          : tabParam === 'times'
            ? 'times'
            : tabParam === 'all'
              ? 'all'
              : tabParam === 'analytics'
                ? 'analytics'
                : defaultTab || 'times';

  const [activeTab, setActiveTab] = useState<'times' | 'tracker' | 'analytics' | 'history' | 'qaza' | 'all'>(resolvedTab);
  const [showMoreTimings, setShowMoreTimings] = useState<boolean>(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [gpsNotification, setGpsNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (tabParam === 'qaza' || path === '/qaza') {
      setActiveTab('qaza');
    } else if (tabParam === 'tracker' || path === '/tracker') {
      setActiveTab('tracker');
    } else if (tabParam === 'history' || path === '/history') {
      setActiveTab('history');
    } else if (tabParam === 'times') {
      setActiveTab('times');
    } else if (tabParam === 'all') {
      setActiveTab('all');
    } else if (tabParam === 'analytics') {
      setActiveTab('analytics');
    } else if (defaultTab) {
      setActiveTab(defaultTab);
    } else {
      setActiveTab('times');
    }

    // Smooth scroll to targeted section if accessed via specific path or query param
    const targetMap: Record<string, string> = {
      tracker: 'namaz-tracker-section',
      history: 'prayer-history-section',
      qaza: 'qaza-tracker-section',
      analytics: 'prayer-analytics-section',
      times: 'timetable-hero-section',
    };
    const key = tabParam || (path.replace('/', '') as string);
    if (targetMap[key]) {
      setTimeout(() => {
        const el = document.getElementById(targetMap[key]);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
    }
  }, [tabParam, path, defaultTab]);

  const handleTabChange = (tab: 'times' | 'tracker' | 'analytics' | 'history' | 'qaza' | 'all') => {
    setActiveTab(tab);
    const targetMap: Record<string, string> = {
      times: 'timetable-hero-section',
      tracker: 'namaz-tracker-section',
      analytics: 'prayer-analytics-section',
      history: 'prayer-history-section',
      qaza: 'qaza-tracker-section',
    };
    if (tab === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (targetMap[tab]) {
      const el = document.getElementById(targetMap[tab]);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleAutoGps = async () => {
    setSelectedDate(new Date());
    setGpsNotification(null);

    const success = await detectLocation();
    if (success) {
      const loc = useLocationStore.getState();
      const place = loc.displayName || `${loc.city}, ${loc.country}`;
      setGpsNotification({
        type: 'success',
        message: `Location updated: ${place} • Timetable refreshed!`,
      });
      setTimeout(() => setGpsNotification(null), 4500);
    } else {
      const err = useLocationStore.getState().errorMessage;
      setGpsNotification({
        type: 'error',
        message: err || 'Could not acquire GPS location. Please select your city via Change.',
      });
      setTimeout(() => setGpsNotification(null), 5000);
    }
  };

  // Prayer History Sync State
  const [historyYear, setHistoryYear] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('islamic_prayer_history_calendar_state');
      if (raw) {
        const p = JSON.parse(raw);
        if (typeof p.viewYear === 'number') return p.viewYear;
      }
    } catch { }
    return new Date().getFullYear();
  });

  const [historyMonth, setHistoryMonth] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('islamic_prayer_history_calendar_state');
      if (raw) {
        const p = JSON.parse(raw);
        if (typeof p.viewMonth === 'number') return p.viewMonth;
      }
    } catch { }
    return new Date().getMonth() + 1;
  });

  // Date Navigation Helpers
  const handlePrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  };

  const handleToday = () => {
    setSelectedDate(new Date());
  };

  const isSelectedToday = selectedDate.toDateString() === new Date().toDateString();
  const effectiveLocationName = displayName || `${timetable.location.city}, ${timetable.location.country}`;

  // Formatted date string
  const formattedShortDate = useMemo(() => {
    return selectedDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDate]);

  const selectedDateStr = useMemo(() => {
    const y = selectedDate.getFullYear();
    const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const d = String(selectedDate.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [selectedDate]);

  // Central Hijri Date
  const hijriDate = useMemo(() => {
    return gregorianToHijri(selectedDate);
  }, [selectedDate]);

  // Prohibited prayer time detection
  const prohibitedPrayer = useMemo(() => {
    return timetable.prayers.find((p) => p.isProhibited && p.key === timetable.currentPrayer?.key);
  }, [timetable.prayers, timetable.currentPrayer]);

  // Clean, zero-bug countdown string calculation ("09 Hrs 53 Mins 10 Secs")
  const countdownFormatted = useMemo(() => {
    const totalSec = Math.max(0, timetable.timeToNextPrayerSeconds ?? 0);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = Math.floor(totalSec % 60);
    const pad = (n: number) => String(Math.max(0, n)).padStart(2, '0');
    return {
      verbose: `${pad(h)} Hrs ${pad(m)} Mins ${pad(s)} Secs`,
      digital: `${pad(h)}:${pad(m)}:${pad(s)}`,
    };
  }, [timetable.timeToNextPrayerSeconds]);

  // Slot Icon Helper
  const getSlotIcon = (key: string) => {
    switch (key) {
      case 'fajr':
        return <CloudSun size={20} />;
      case 'sunrise':
        return <Haze size={20} />;
      case 'ishraq':
        return <Sparkle size={20} />;
      case 'chasht':
        return <SunMedium size={20} />;
      case 'zawal':
        return <ShieldAlert size={20} />;
      case 'zuhr':
        return <Sun size={20} />;
      case 'asr':
        return <SunDim size={20} />;
      case 'sunset':
        return <Eclipse size={20} />;
      case 'maghrib':
        return <Flame size={20} />;
      case 'isha':
        return <MoonStar size={20} />;
      case 'tahajjud':
        return <Stars size={20} />;
      default:
        return <Timer size={20} />;
    }
  };

  // Voluntary prayers list
  const voluntaryPrayers = useMemo(() => {
    return timetable.prayers.filter((p) => !p.isFard && p.key !== 'jumuah');
  }, [timetable.prayers]);

  // Sunrise and Sunset slots
  const sunriseSlot = useMemo(() => timetable.prayers.find((p) => p.key === 'sunrise'), [timetable.prayers]);
  const sunsetSlot = useMemo(() => timetable.prayers.find((p) => p.key === 'sunset'), [timetable.prayers]);

  return (
    <div className="prayer-times-clean-page pt-dashboard-unified-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* 1. Master Executive Salah & Prayer Management Control Bar (Unified Title, View Selector & Controls) */}
      <Card
        className="pt-header-hero-card"
        style={{
          padding: '20px 24px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-xl, 16px)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: 16,
          textAlign: 'left',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Row: Arabic Badge, Title, and Integrated View Selector Dropdown */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
            width: '100%',
          }}
        >
          <div style={{ flex: '1 1 340px', minWidth: 260 }}>
          

            <h1
              className="pt-hero-title"
              style={{
                margin: 0,
                fontSize: 'clamp(1.4rem, 3.4vw, 1.95rem)',
                fontWeight: 800,
                color: 'var(--text-primary)',
                letterSpacing: '-0.025em',
                lineHeight: 1.2,
              }}
            >
              Islamic Prayer Management & Graphical Dashboard
            </h1>

            
          </div>

          {/* Integrated Dropdown View Selector */}
          <div
            className="pt-hub-tabs-container pt-view-selector-toolbar"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              minWidth: 270,
              maxWidth: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Layers size={13} style={{ color: 'var(--brand-gold, #D4AF37)' }} />
                <span>Prayer Management View:</span>
              </span>
            </div>

            <select
              id="prayer-view-select"
              value={activeTab}
              onChange={(e) => handleTabChange(e.target.value as any)}
              className="pt-view-select-dropdown"
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                backgroundColor: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                border: '1.5px solid var(--border-default)',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                outline: 'none',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                width: '100%',
                boxSizing: 'border-box',
                height: 38,
              }}
              aria-label="Select Prayer Management View"
            >
              <option value="times">⏱️ Prayer Timings (Default)</option>
              <option value="tracker">✅ Namaz Tracker</option>
              <option value="history">📅 Prayer History & Calendar</option>
              <option value="qaza">🔄 Qaza Namaz</option>
              <option value="analytics">📊 Analytics & Graphs</option>
            </select>
          </div>
        </div>

        {/* Bottom Integrated Filter Toolbar: Location, GPS, Madhhab & Date */}
        <div
          className="pt-clean-filter-toolbar"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 14,
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            flexWrap: 'wrap',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* 1. Location & GPS Group */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', minWidth: 0, maxWidth: '100%' }}>
            <div
              className="pt-hero-location-chip"
              onClick={() => setShowCityModal(true)}
              title="Click to search or change city"
              role="button"
              tabIndex={0}
              style={{
                padding: '6px 14px',
                fontSize: '0.80rem',
                borderRadius: 9999,
                border: '1px solid var(--border-default)',
                background: 'var(--bg-surface-elevated)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <MapPin size={13} className="pt-chip-pin-icon" style={{ color: 'var(--text-gold, #B8860B)' }} />
              <span className="pt-chip-city-name" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                {timetable.location.city || 'Mumbai'}
                {timetable.location.country ? `, ${timetable.location.country}` : ''}
              </span>
              <span className="pt-chip-change-tag" style={{ marginLeft: 4, opacity: 0.9, fontSize: '0.72rem', color: 'var(--text-gold, #B8860B)', fontWeight: 700 }}>Change</span>
            </div>

            <button
              type="button"
              className="pt-hero-gps-pill-btn"
              onClick={handleAutoGps}
              title="Auto Detect GPS Location"
              aria-label="Detect GPS"
              disabled={isDetectingLocation}
              style={{
                padding: '6px 12px',
                fontSize: '0.78rem',
                borderRadius: 9999,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: '#10B981',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {isDetectingLocation ? (
                <RefreshCw size={13} className="animate-spin pt-gps-icon" />
              ) : (
                <MapPin size={13} className="pt-gps-icon" />
              )}
              <span>{isDetectingLocation ? 'Locating...' : 'Auto GPS'}</span>
            </button>
          </div>

          {/* 2. Madhhab Selector Group */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Madhhab:
            </span>
            <select
              value={madhhab}
              onChange={(e) => setMadhhab(e.target.value as SunniMadhhab)}
              className="pt-clean-select-dropdown"
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                backgroundColor: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-default)',
                fontSize: '0.80rem',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer',
              }}
              aria-label="Select Sunni Madhhab"
            >
              {MADHHAB_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} ({opt.arabic})
                </option>
              ))}
            </select>
          </div>

          {/* 3. Date Navigation & Calendar Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              className="btn-icon btn-icon-sm pt-date-nav-btn"
              onClick={handlePrevDay}
              aria-label="Previous day"
              title="Previous day"
              style={{ width: 30, height: 30, borderRadius: 8 }}
            >
              <ChevronLeft size={15} />
            </button>

            <div
              style={{
                fontSize: '0.80rem',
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

            {!isSelectedToday && (
              <button
                type="button"
                onClick={handleToday}
                className="btn btn-outline btn-sm"
                style={{ padding: '2px 8px', height: 30, fontSize: '0.76rem', borderRadius: 8 }}
              >
                Today
              </button>
            )}

            <button
              className="btn-icon btn-icon-sm pt-date-nav-btn"
              onClick={handleNextDay}
              aria-label="Next day"
              title="Next day"
              style={{ width: 30, height: 30, borderRadius: 8 }}
            >
              <ChevronRight size={15} />
            </button>

            <button
              type="button"
              onClick={() => setIsCalendarOpen((prev) => !prev)}
              className={`btn btn-sm ${isCalendarOpen ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '4px 10px', height: 30, fontSize: '0.76rem', gap: 5, borderRadius: 8 }}
              title="Toggle Calendar Picker"
            >
              <CalendarIcon size={13} />
              <span>Calendar</span>
            </button>
          </div>
        </div>
      </Card>

      {/* GPS Notification & Embedded Calendar View (If toggled) */}
      {gpsNotification && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: '9999px',
            fontSize: '0.78rem',
            fontWeight: 600,
            backgroundColor: gpsNotification.type === 'success' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(239, 68, 68, 0.12)',
            color: gpsNotification.type === 'success' ? '#10B981' : 'var(--status-missed, #EF4444)',
            border: `1px solid ${gpsNotification.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          }}
        >
          {gpsNotification.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
          <span>{gpsNotification.message}</span>
        </div>
      )}

      {isCalendarOpen && (
        <PrayerCalendarView
          selectedDate={selectedDate}
          onSelectDate={(newDate) => {
            setSelectedDate(newDate);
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
          isCompact={true}
        />
      )}

      {/* 2. Location Permission & Alert Banner */}
      <LocationPermissionBanner onOpenManualPicker={() => setShowCityModal(true)} />
      {locationError && (
        <div
          style={{
            padding: '8px 12px',
            backgroundColor: 'var(--status-missed-bg)',
            color: 'var(--status-missed)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-xs)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
          }}
        >
          <AlertCircle size={14} />
          <span>{locationError}</span>
        </div>
      )}

      {/* =========================================================================
          UNIFIED SINGLE-PAGE MASTER DASHBOARD (ALL SECTIONS INTEGRATED)
         ========================================================================= */}
      {activeTab === 'times' || activeTab === 'all' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Prominent Center Next Prayer Countdown Hero Card (Clean format: e.g. "09 Hrs 53 Mins 10 Secs") */}
          <div className="pt-prominent-center-hero pt-next-prayer-hero-card" style={{ textAlign: 'center', padding: '26px 20px' }}>
            {/* Top Sub-Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="pt-center-countdown-label">
                <Sparkles size={13} />
                <span>Next Salah</span>
              </span>
              <span style={{ fontSize: '0.86rem', color: '#D4AF37', fontWeight: 600 }}>
                {hijriDate.formatted}
              </span>
            </div>

            {/* Next Prayer Title */}
            <div style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <span style={{ fontSize: 'clamp(1.6rem, 4.2vw, 2.3rem)', fontWeight: 800, color: '#FAF9F6' }}>
                  {timetable.nextPrayer?.name || 'Fajr'}
                </span>
                <span style={{ fontSize: '1.6rem', fontFamily: 'var(--font-arabic)', color: '#D4AF37' }}>
                  {timetable.nextPrayer?.arabicName || ''}
                </span>
                <span style={{ fontSize: '1.05rem', color: '#7E9C8E', fontWeight: 700 }}>
                  at {timetable.nextPrayer?.timeFormatted}
                </span>
              </div>
            </div>

            {/* Prominent, Centered, High-Contrast Countdown Timer */}
            <div className="pt-center-countdown-clock pt-hero-countdown-number" style={{ margin: '14px 0 6px 0', fontSize: 'clamp(2rem, 5vw, 2.9rem)', fontWeight: 800, letterSpacing: '-0.02em', color: '#FAF9F6' }}>
              {countdownFormatted.verbose}
            </div>

            {/* Clean Digital Time Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 16px',
                borderRadius: 9999,
                backgroundColor: 'rgba(212, 175, 55, 0.12)',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                color: '#D4AF37',
                fontSize: '0.90rem',
                fontWeight: 800,
                letterSpacing: '1.5px',
                marginBottom: 12,
              }}
            >
              <Clock size={13} />
              <span>{timetable.timeToNextPrayerFormatted || countdownFormatted.digital}</span>
            </div>

            {/* Current Active Window & Sun Info */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, flexWrap: 'wrap', fontSize: '0.84rem', color: '#A3B8AD', marginTop: 4 }}>
              <div>
                Current window: <strong style={{ color: '#FAF9F6' }}>{timetable.currentPrayer?.name}</strong>{' '}
                (until {timetable.currentPrayer?.windowEnd?.timeFormatted || 'next prayer'})
              </div>
              {sunriseSlot && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Sun size={14} style={{ color: '#D4AF37' }} />
                  <span>Sunrise: {sunriseSlot.timeFormatted}</span>
                </div>
              )}
              {sunsetSlot && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Eclipse size={14} style={{ color: '#E07A5F' }} />
                  <span>Sunset: {sunsetSlot.timeFormatted}</span>
                </div>
              )}
            </div>

            {/* Makrooh Window Warning (If Active) */}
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
                  <strong>Makrooh Window:</strong> Voluntary prayers are prohibited during {prohibitedPrayer.name}.
                </span>
              </div>
            )}
          </div>

          {/* C. Primary Section: Five Fard Prayers (Row Layout: Prayer Name — Start Time — Until Time) */}
          <div id="namaz-tracker-section" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="pt-section-icon-badge" style={{ width: 32, height: 32 }}>
                  <Clock size={16} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Today's Five Fard Prayers
                </h3>
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {timetable.location.city || 'Local'} Timetable
              </span>
            </div>

            {/* Rows of 5 Fard Prayers */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {OBLIGATORY_KEYS.map((pKey) => {
                const slot = timetable.prayers.find((p) => p.key === pKey);
                const isCurrent = timetable.currentPrayer?.key === pKey;
                const status = getPrayerStatus(selectedDateStr, pKey);
                const isAda = status === 'ADA';
                const isQaza = status === 'QAZA' || isPrayerSafarQaza(selectedDateStr, pKey);
                const isMissed = status === 'MISSED';
                const isSafar = status === 'SAFAR' || status === 'EXCUSED';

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
                      boxShadow: isCurrent ? '0 0 16px rgba(212, 175, 55, 0.20)' : 'var(--neu-shadow-raised-sm)',
                      transition: 'all 0.2s ease',
                      flexWrap: 'wrap',
                      gap: 12,
                    }}
                  >
                    {/* 1. Prayer Name & Arabic */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 160 }}>
                      <div
                        className="pt-prayer-card-icon-wrap"
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          backgroundColor: isCurrent ? 'rgba(212, 175, 55, 0.20)' : 'var(--bg-surface-elevated)',
                          color: isCurrent ? '#D4AF37' : 'var(--brand-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {getSlotIcon(pKey)}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                            {slot?.name || pKey.toUpperCase()}
                          </span>
                          <span className="font-arabic" style={{ fontSize: '0.95rem', color: isCurrent ? '#D4AF37' : 'var(--text-secondary)' }}>
                            {slot?.arabicName || ''}
                          </span>
                        </div>
                        {isCurrent && (
                          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#D4AF37', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            ● Active Now
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 2. Start Time — Until Time */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20, flex: 1, justifyContent: 'center', minWidth: 180 }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                          Start Time
                        </div>
                        <div style={{ fontSize: '1.15rem', fontWeight: 800, color: isCurrent ? '#D4AF37' : 'var(--text-primary)' }}>
                          {slot?.timeFormatted || '--:--'}
                        </div>
                      </div>

                      <div style={{ color: 'var(--border-default)', fontSize: '1.2rem', fontWeight: 300 }}>
                        —
                      </div>

                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                          Until
                        </div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                          {slot?.windowEnd ? slot.windowEnd.timeFormatted : 'Next prayer'}
                        </div>
                      </div>
                    </div>

                    {/* 3. 1-Click Ada Status Action */}
                    <div style={{ minWidth: 120, display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => setPrayerStatus(selectedDateStr, pKey, isAda ? 'NONE' : 'ADA')}
                        className={`pt-action-pill-btn ${isAda ? 'is-active-ada' : isQaza ? 'is-active-qaza' : isMissed ? 'is-active-missed' : isSafar ? 'is-active-safar' : ''}`}
                        style={{ padding: '6px 14px', fontSize: '0.78rem', height: 32, minWidth: 110, justifyContent: 'center', borderRadius: 10 }}
                        title="Mark as Ada (Prayed on time)"
                      >
                        <Check size={13} />
                        <span>{isAda ? 'Ada (Prayed) ✓' : isQaza ? 'Qaza' : isMissed ? 'Missed' : isSafar ? 'Safar' : 'Mark Ada'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* D. Collapsible "More Timings" Dropdown (Default = Closed) */}
          <div id="more-timings-section" style={{ marginTop: 8 }}>
            <button
              type="button"
              onClick={() => setShowMoreTimings((prev) => !prev)}
              className="btn btn-outline btn-sm"
              style={{
                width: '100%',
                justifyContent: 'center',
                gap: 8,
                fontSize: '0.84rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-lg, 12px)',
                padding: '11px 18px',
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-default)',
                color: 'var(--text-primary)',
                boxShadow: 'var(--neu-shadow-raised-sm)',
              }}
            >
              <span>More Timings (Sunrise, Ishraq, Chasht, Zawal, Sunset, Tahajjud, Jumu'ah)</span>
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
                {[
                  { key: 'sunrise', name: 'Sunrise / Tulu (Makrooh)', isMakrooh: true },
                  { key: 'ishraq', name: 'Ishraq', isMakrooh: false },
                  { key: 'chasht', name: 'Chasht', isMakrooh: false },
                  { key: 'zawal', name: 'Zawal (Makrooh)', isMakrooh: true },
                  { key: 'sunset', name: 'Sunset / Ghurub (Makrooh)', isMakrooh: true },
                  { key: 'tahajjud', name: 'Tahajjud', isMakrooh: false },
                  { key: 'jumuah', name: "Jumu'ah", isMakrooh: false },
                ].map((item) => {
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
                        backgroundColor: item.isMakrooh ? 'rgba(239, 68, 68, 0.05)' : 'var(--bg-card)',
                        border: item.isMakrooh ? '1px solid rgba(239, 68, 68, 0.25)' : '1px solid var(--border-subtle)',
                        flexWrap: 'wrap',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ color: item.isMakrooh ? '#EF4444' : 'var(--brand-gold, #D4AF37)' }}>
                          {getSlotIcon(item.key)}
                        </div>
                        <div>
                          <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {item.name}
                          </div>
                          {item.isMakrooh && (
                            <span style={{ fontSize: '0.66rem', color: '#EF4444', fontWeight: 600 }}>
                              Makrooh Window • Prohibited for Salah
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.70rem', color: 'var(--text-muted)', marginRight: 6 }}>Start:</span>
                          <span style={{ fontSize: '0.90rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                            {slot?.timeFormatted || '--:--'}
                          </span>
                        </div>
                        {slot?.windowEnd && (
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '0.70rem', color: 'var(--text-muted)', marginRight: 6 }}>Until:</span>
                            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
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

          {/* E. Redesigned 24-Hour Solar & Prayer Timeline Curve Graph */}
          <div id="solar-curve-section" style={{ marginTop: 14 }}>
            <PrayerSolarCurveGraph timetable={timetable} selectedDate={selectedDate} />
          </div>
        </div>
      ) : activeTab === 'tracker' ? (
        /* VIEW 2: DEDICATED NAMAZ TRACKER VIEW */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <NamazTrackerSection embedded={true} />
        </div>
      ) : activeTab === 'analytics' ? (
        /* VIEW 3: DEDICATED PRAYER PERFORMANCE ANALYTICS & GRAPHS */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <PrayerAnalyticsGraphs />
        </div>
      ) : activeTab === 'history' ? (
        /* VIEW 4: DEDICATED PRAYER HISTORY & CALENDAR */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <PrayerHistorySection
            embedded={true}
            viewYear={historyYear}
            viewMonth={historyMonth}
            onViewMonthChange={(y, m) => {
              setHistoryYear(y);
              setHistoryMonth(m);
            }}
          />
        </div>
      ) : activeTab === 'qaza' ? (
        /* VIEW 5: DEDICATED QAZA NAMAZ MANAGER */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <QazaTrackerSection embedded={true} />
        </div>
      ) : (
        /* ALL OVERVIEW (IF ACCESSED VIA ?tab=all) */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="pt-prominent-center-hero pt-next-prayer-hero-card">
            <div className="pt-center-countdown-label">Next Salah: {timetable.nextPrayer?.name}</div>
            <div className="pt-center-countdown-clock pt-hero-countdown-number">{countdownFormatted.verbose || timetable.timeToNextPrayerFormatted}</div>
          </div>
          <NamazTrackerSection embedded={true} />
          <PrayerAnalyticsGraphs />
          <PrayerHistorySection embedded={true} />
          <QazaTrackerSection embedded={true} />
        </div>
      )}

      {/* Global Location Picker Modal */}
      <LocationPickerModal
        isOpen={showCityModal}
        onClose={() => setShowCityModal(false)}
      />
    </div>
  );
};

export default PrayerTimesPage;
