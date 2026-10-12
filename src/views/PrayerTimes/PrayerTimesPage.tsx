import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PrayerCalendarView } from '../../components/prayer/PrayerCalendarView';
import { NamazTrackerSection } from '../../components/prayer/NamazTrackerSection';
import { PrayerHistorySection } from '../../components/prayer/PrayerHistorySection';
import { QazaTrackerSection } from '../../components/prayer/QazaTrackerSection';
import { LocationPermissionBanner } from '../../components/common/LocationPermissionBanner.js';
import { LocationPickerModal } from '../../components/common/LocationPickerModal.js';
import { usePrayerTimes } from '../../hooks/usePrayerTimes.js';
import { useSettingsStore } from '../../stores/useSettingsStore.js';
import { useLocationStore } from '../../stores/useLocationStore.js';
import { SunniMadhhab } from '../../core/prayerEngine/types.js';
import {
  MapPin,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  Check,
  Compass,
  Search,
  RefreshCw,
  Clock,
  CheckSquare,
  BarChart3,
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
  CheckCircle2,
  RotateCcw,
  Plane,
} from 'lucide-react';
import { useTrackerStore } from '../../stores/useTrackerStore';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface PrayerTimesPageProps {
  defaultTab?: 'times' | 'tracker' | 'history' | 'qaza';
}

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

  const {
    latitude,
    longitude,
    timezone,
  } = useLocationStore();

  const {
    madhhab,
    setMadhhab,
    calculationMethod,
    highLatitudeRule,
    timeFormat,
  } = useSettingsStore();

  // Tab synchronization from URL / props
  const tabParam = searchParams.get('tab');
  const path = location.pathname;

  const resolvedTab: 'times' | 'tracker' | 'history' | 'qaza' =
    tabParam === 'qaza' || path === '/qaza'
      ? 'qaza'
      : tabParam === 'tracker' || path === '/tracker'
      ? 'tracker'
      : tabParam === 'history' || path === '/history'
      ? 'history'
      : defaultTab || 'times';

  const [activeTab, setActiveTab] = useState<'times' | 'tracker' | 'history' | 'qaza'>(resolvedTab);

  useEffect(() => {
    if (tabParam === 'qaza' || path === '/qaza') {
      setActiveTab('qaza');
    } else if (tabParam === 'tracker' || path === '/tracker') {
      setActiveTab('tracker');
    } else if (tabParam === 'history' || path === '/history') {
      setActiveTab('history');
    } else if (tabParam === 'times' || path === '/prayer-times') {
      setActiveTab('times');
    }
  }, [tabParam, path]);

  const handleTabChange = (tab: 'times' | 'tracker' | 'history' | 'qaza') => {
    setActiveTab(tab);
    if (tab === 'times') {
      navigate('/prayer-times');
    } else if (tab === 'tracker') {
      navigate('/tracker');
    } else if (tab === 'history') {
      navigate('/history');
    } else if (tab === 'qaza') {
      navigate('/qaza');
    }
  };

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [gpsNotification, setGpsNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleAutoGps = async () => {
    // Reset selected date to today so the user immediately sees today's prayer timetable
    setSelectedDate(new Date());
    setGpsNotification(null);

    const success = await detectLocation();
    if (success) {
      const loc = useLocationStore.getState();
      const place = loc.displayName || `${loc.city}, ${loc.country}`;
      setGpsNotification({
        type: 'success',
        message: `Location updated: ${place} • Full prayer timetable refreshed!`,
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

  // Prayer History Sync State (with localStorage persistence)
  const [historyYear, setHistoryYear] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('islamic_prayer_history_calendar_state');
      if (raw) {
        const p = JSON.parse(raw);
        if (typeof p.viewYear === 'number') return p.viewYear;
      }
    } catch {}
    return new Date().getFullYear();
  });
  const [historyMonth, setHistoryMonth] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('islamic_prayer_history_calendar_state');
      if (raw) {
        const p = JSON.parse(raw);
        if (typeof p.viewMonth === 'number') return p.viewMonth;
      }
    } catch {}
    return new Date().getMonth() + 1;
  });

  const { getMonthSummary, recordsByDate, safarQazaByDate } = useTrackerStore();
  const historyMonthSummary = useMemo(() => {
    return getMonthSummary(historyYear, historyMonth);
  }, [historyYear, historyMonth, recordsByDate, safarQazaByDate, getMonthSummary]);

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

  // Formatted date with short weekday ("Sun, October 11, 2026")
  const formattedShortDate = useMemo(() => {
    return selectedDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDate]);

  // Helper icon for prayer slot - Brand new unique icons
  const getSlotIcon = (key: string, isProhibited?: boolean) => {
    switch (key) {
      case 'fajr':
        return <CloudSun size={19} />;
      case 'sunrise':
        return <Haze size={19} />;
      case 'ishraq':
        return <Sparkle size={19} />;
      case 'chasht':
        return <SunMedium size={19} />;
      case 'zawal':
        return <ShieldAlert size={19} />;
      case 'zuhr':
        return <Sun size={19} />;
      case 'asr':
        return <SunDim size={19} />;
      case 'sunset':
        return <Eclipse size={19} />;
      case 'maghrib':
        return <Flame size={19} />;
      case 'isha':
        return <MoonStar size={19} />;
      case 'tahajjud':
        return <Stars size={19} />;
      default:
        return <Timer size={19} />;
    }
  };

  return (
    <div className="prayer-times-clean-page" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      {/* 1. Premium Centered Hero Header Card */}
      <Card className="pt-header-hero-card">
        {activeTab === 'times' ? (
          <>
            <div className="pt-hero-badge">
              <Sparkle size={13} style={{ color: 'var(--brand-gold, #D4AF37)' }} />
              <span>Daily Salah Schedule</span>
              <span className="pt-hero-badge-arabic font-arabic">أوقات الصلاة</span>
            </div>
            <h1 className="pt-hero-title">Prayer Times</h1>
            <p className="pt-hero-subtitle">
              Accurate daily timings calculated with astronomical precision & Madhhab rules
            </p>
            {/* Elegant Unified Location & Islamic Hijri Bar */}
            <div className="pt-hero-location-bar">
              <div
                className="pt-hero-location-chip"
                onClick={() => setShowCityModal(true)}
                title="Click to search or change city"
                role="button"
                tabIndex={0}
              >
                <MapPin size={14} className="pt-chip-pin-icon" />
                <span className="pt-chip-city-name">
                  {timetable.location.city || 'Mumbai'}
                  {timetable.location.country ? `, ${timetable.location.country}` : ''}
                </span>
                <span className="pt-chip-change-tag">Change</span>
              </div>

              <button
                type="button"
                className="pt-hero-gps-pill-btn"
                onClick={handleAutoGps}
                title="Auto Detect GPS Location"
                aria-label="Detect GPS"
                disabled={isDetectingLocation}
              >
                {isDetectingLocation ? (
                  <RefreshCw size={13} className="animate-spin pt-gps-icon" />
                ) : (
                  <Compass size={13} className="pt-gps-icon" />
                )}
                <span>{isDetectingLocation ? 'Detecting...' : 'Auto GPS'}</span>
              </button>
            </div>

            {gpsNotification && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  marginTop: 6,
                  backgroundColor: gpsNotification.type === 'success' ? 'rgba(126, 156, 142, 0.16)' : 'rgba(239, 68, 68, 0.12)',
                  color: gpsNotification.type === 'success' ? '#7E9C8E' : 'var(--status-missed, #EF4444)',
                  border: `1px solid ${gpsNotification.type === 'success' ? 'rgba(126, 156, 142, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                  animation: 'fadeIn 0.2s ease',
                }}
              >
                {gpsNotification.type === 'success' ? <Check size={13} /> : <AlertCircle size={13} />}
                <span>{gpsNotification.message}</span>
              </div>
            )}
          </>
        ) : activeTab === 'tracker' ? (
          <>
            <div className="pt-hero-badge">
              <CheckSquare size={13} style={{ color: '#7E9C8E' }} />
              <span>Daily Prayer Journal</span>
              <span className="pt-hero-badge-arabic font-arabic">متابعة الصلوات</span>
            </div>
            <h1 className="pt-hero-title">Namaz Daily Tracker</h1>
            <p className="pt-hero-subtitle" style={{ maxWidth: 580, margin: '6px auto 0' }}>
              Accurately track your daily 5 Fard prayers on time — Monitor Ada, Qaza, and Safar
            </p>
            <div className="pt-tracker-pills-wrap">
              <span className="pt-feature-chip">5 Daily Fard</span>
              <span className="pt-feature-chip">Ada (On-Time)</span>
              <span className="pt-feature-chip">Safar / Qasr</span>
              <span className="pt-feature-chip">Qaza Tracker</span>
            </div>
          </>
        ) : activeTab === 'history' ? (
          <>
            <div className="pt-hero-badge">
              <BarChart3 size={13} style={{ color: '#7E9C8E' }} />
              <span>Prayer History & Analytics</span>
            </div>
            <h1 className="pt-hero-title">Prayer History & Analytics</h1>
            <p className="pt-hero-subtitle" style={{ maxWidth: 620, margin: '6px auto 0', overflowWrap: 'break-word' }}>
              Complete monthly prayer log and interactive Qaza management calendar — seamlessly connected with Namaz Tracker.
            </p>
          </>
        ) : (
          <>
            <div className="pt-hero-badge">
              <RotateCcw size={13} style={{ color: '#7E9C8E' }} />
              <span>Qaza Namaz</span>
              <span className="pt-hero-badge-arabic font-arabic">قضاء الصلوات</span>
            </div>
            <h1 className="pt-hero-title">Qaza Namaz</h1>
            <p className="pt-hero-subtitle" style={{ maxWidth: 580, margin: '6px auto 0' }}>
              Track and fulfill lifetime missed obligatory prayers with 1-click repayments
            </p>
          </>
        )}
      </Card>

      {/* 2. Navigation Switcher Tabs */}
      <div className="pt-hub-tabs-container">
        <button
          type="button"
          onClick={() => handleTabChange('times')}
          className={`pt-hub-tab-btn ${activeTab === 'times' ? 'active' : ''}`}
          aria-label="Prayer Times Schedule"
          title="Switch to Prayer Times Daily Timetable & Calendar"
        >
          <Clock size={17} className="pt-tab-icon" />
          <span className="pt-tab-label">Prayer Times</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('tracker')}
          className={`pt-hub-tab-btn ${activeTab === 'tracker' ? 'active' : ''}`}
          aria-label="Namaz Daily Tracker"
          title="Switch to Namaz Daily Tracker"
        >
          <CheckSquare size={17} className="pt-tab-icon" />
          <span className="pt-tab-label">Namaz Tracker</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('history')}
          className={`pt-hub-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          aria-label="Prayer History"
          title="Switch to Monthly Prayer History & Calendar"
        >
          <BarChart3 size={17} className="pt-tab-icon" />
          <span className="pt-tab-label">Prayer History</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('qaza')}
          className={`pt-hub-tab-btn ${activeTab === 'qaza' ? 'active' : ''}`}
          aria-label="Qaza Namaz Tracker"
          title="Switch to Qaza Namaz Manager"
        >
          <RotateCcw size={17} className="pt-tab-icon" />
          <span className="pt-tab-label">Qaza Namaz</span>
        </button>
      </div>

      {/* 4. Active Section Content Rendering */}
      {activeTab === 'tracker' ? (
        <NamazTrackerSection embedded={true} />
      ) : activeTab === 'history' ? (
        <PrayerHistorySection
          embedded={true}
          viewYear={historyYear}
          viewMonth={historyMonth}
          onViewMonthChange={(y, m) => {
            setHistoryYear(y);
            setHistoryMonth(m);
          }}
        />
      ) : activeTab === 'qaza' ? (
        <QazaTrackerSection embedded={true} />
      ) : (
        /* Default: Prayer Times Timetable & Calendar */
        <>
          {/* Permission Banner for auto location */}
          <LocationPermissionBanner onOpenManualPicker={() => setShowCityModal(true)} />

          {/* 4 Sunni Madhhab Pill Cards (Same style as Prayer Time tabs) */}
          <div className="pt-madhhab-pills-container">
            {[
              { id: 'hanafi', name: 'Hanafi' },
              { id: 'shafii', name: "Shafi'i" },
              { id: 'maliki', name: 'Maliki' },
              { id: 'hanbali', name: 'Hanbali' },
            ].map((item) => {
              const isSelected = madhhab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`pt-hub-tab-btn pt-madhhab-pill ${isSelected ? 'active' : ''}`}
                  onClick={() => setMadhhab(item.id as SunniMadhhab)}
                  aria-pressed={isSelected}
                  aria-label={`${item.name} Madhhab`}
                >
                  <span className="pt-tab-label">{item.name}</span>
                </button>
              );
            })}
          </div>

          {locationError && (
            <div
              style={{
                marginTop: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-3)',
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

          {/* Clean Date Navigation Strip */}
          <div className="pt-date-strip-card">
            <div className="pt-date-strip-content">
              <div className="pt-date-strip-info">
                <span className="pt-date-gregorian-text">
                  {formattedShortDate}
                </span>
                {isSelectedToday && (
                  <button
                    type="button"
                    className="pt-date-strip-today-btn"
                    onClick={handleToday}
                    title="Today"
                    aria-label="Today"
                  >
                    <span>Today</span>
                  </button>
                )}
                <Button
                  variant={isCalendarOpen ? 'primary' : 'outline'}
                  size="sm"
                  className={`pt-date-strip-calendar-btn ${isCalendarOpen ? 'is-active' : ''}`}
                  onClick={() => setIsCalendarOpen((prev) => !prev)}
                  title={isCalendarOpen ? 'Close Calendar' : 'Open Calendar'}
                  aria-label={isCalendarOpen ? 'Close Calendar' : 'Open Calendar'}
                >
                  <CalendarIcon size={14} />
                  <span>Calendar</span>
                </Button>
              </div>

              <div className="pt-date-nav-buttons">
                <button
                  className="btn-icon btn-icon-sm pt-date-nav-btn"
                  onClick={handlePrevDay}
                  aria-label="Previous day"
                  title="Previous day"
                >
                  <ChevronLeft size={16} />
                </button>
                {!isSelectedToday && (
                  <button
                    type="button"
                    className="pt-date-nav-today-btn"
                    onClick={handleToday}
                    title="Jump to today"
                  >
                    <span>Today</span>
                  </button>
                )}
                <button
                  className="btn-icon btn-icon-sm pt-date-nav-btn"
                  onClick={handleNextDay}
                  aria-label="Next day"
                  title="Next day"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Calendar Picker Card (shown when user opens calendar from the date strip) */}
          {isCalendarOpen && (
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <PrayerCalendarView
                selectedDate={selectedDate}
                onSelectDate={(newDate) => {
                  setSelectedDate(newDate);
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
            </div>
          )}

          {/* Clean Prayer Timetable (Unified for selected date, no duplicate cards) */}
          <Card className="pt-timetable-card">
            <div className="pt-timetable-header">
              <div className="pt-timetable-header-left">
                <div className="pt-timetable-header-icon">
                  <Timer size={20} />
                </div>
                <div>
                  <h3 className="pt-timetable-title">
                    Prayer Timetable
                  </h3>
                </div>
              </div>
            </div>

            <div className="pt-prayer-rows-container">
              {timetable.prayers.map((prayer) => {
                const isProhibited = prayer.isProhibited;

                return (
                  <div
                    key={prayer.key}
                    className={`pt-prayer-row ${isProhibited ? 'is-prohibited' : ''}`}
                  >
                    {/* Left: Icon, Names & Badges */}
                    <div className="pt-prayer-left">
                      <div className={`pt-prayer-avatar slot-${prayer.key}`}>
                        {getSlotIcon(prayer.key, isProhibited)}
                      </div>
                      <div>
                        <div className="pt-prayer-names">
                          <span className="pt-prayer-name">{prayer.name}</span>
                          {isProhibited && (
                            <span className="pt-status-pill is-prohibited">
                              Makrooh
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Formatted Time & Window Limit */}
                    <div className="pt-prayer-right">
                      <div className="pt-prayer-time">{prayer.timeFormatted}</div>
                      {prayer.windowEnd && (
                        <span className="pt-prayer-window-end">
                          <span className="pt-window-label">Until:</span> {prayer.windowEnd.timeFormatted}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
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
