import React, { useState, useMemo, useEffect, useRef } from 'react';
import { StatCard } from '../common/StatCard.js';
import { Button } from '../common/Button.js';
import { useTrackerStore, TrackerStatus } from '../../stores/useTrackerStore.js';
import { useLocationStore } from '../../stores/useLocationStore.js';
import { useSettingsStore } from '../../stores/useSettingsStore.js';
import { calculatePrayerTimes } from '../../core/prayerEngine/prayerEngine.js';
import { gregorianToHijri } from '../../utils/hijriCalendar.js';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Calendar,
  CheckCircle2,
  Plane,
  RotateCcw,
  Check,
  X,
  RefreshCw,
  Clock,
  Sparkles,
  BarChart3,
  Award,
  ShieldCheck,
  Flame,
} from 'lucide-react';
import clsx from 'clsx';
import { requireAuth } from '../../utils/requireAuth';
import { calculateNamazStreak } from '../../utils/prayerStreak';

const MONTH_SHORT_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Standard comprehensive calendar year range from 1950 to 2100
const YEAR_OPTIONS = Array.from({ length: 151 }, (_, i) => 1950 + i);

const OBLIGATORY_PRAYERS_DEF = [
  { id: 'fajr', name: 'Fajr', arabic: 'الفجر' },
  { id: 'zuhr', name: 'Zuhr', arabic: 'الظهر' },
  { id: 'asr', name: 'Asr', arabic: 'العصر' },
  { id: 'maghrib', name: 'Maghrib', arabic: 'المغرب' },
  { id: 'isha', name: 'Isha', arabic: 'العشاء' },
];

const CALENDAR_STORAGE_KEY = 'islamic_prayer_history_calendar_state';

interface SavedCalendarState {
  selectedDate?: string;
  viewYear?: number;
  viewMonth?: number;
  isCalendarOpen?: boolean;
}

const getSavedCalendarState = (): SavedCalendarState => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { }
  return {};
};

interface PrayerHistorySectionProps {
  embedded?: boolean;
  viewYear?: number;
  viewMonth?: number;
  onViewMonthChange?: (year: number, month: number) => void;
}

export const PrayerHistorySection: React.FC<PrayerHistorySectionProps> = ({
  embedded = false,
  viewYear: propViewYear,
  viewMonth: propViewMonth,
  onViewMonthChange,
}) => {
  const savedCalendarState = useMemo(() => getSavedCalendarState(), []);

  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    if (savedCalendarState.selectedDate) {
      const parts = savedCalendarState.selectedDate.split('-').map(Number);
      if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
        return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
      }
    }
    return new Date();
  });

  const [internalViewYear, setInternalViewYear] = useState<number>(() => {
    if (typeof savedCalendarState.viewYear === 'number') return savedCalendarState.viewYear;
    return new Date().getFullYear();
  });

  const [internalViewMonth, setInternalViewMonth] = useState<number>(() => {
    if (typeof savedCalendarState.viewMonth === 'number') return savedCalendarState.viewMonth;
    return new Date().getMonth() + 1; // 1-12
  });

  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(() => {
    if (typeof savedCalendarState.isCalendarOpen === 'boolean') return savedCalendarState.isCalendarOpen;
    return true; // Default calendar open for immediate access
  });

  const [showGraphSection, setShowGraphSection] = useState<boolean>(true);
  const [hoveredGraphDay, setHoveredGraphDay] = useState<any | null>(null);

  // Custom Dropdown Menus for Month and Year
  const [isMonthMenuOpen, setIsMonthMenuOpen] = useState<boolean>(false);
  const [isYearMenuOpen, setIsYearMenuOpen] = useState<boolean>(false);
  const monthMenuRef = useRef<HTMLDivElement>(null);
  const yearMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (monthMenuRef.current && !monthMenuRef.current.contains(target)) {
        setIsMonthMenuOpen(false);
      }
      if (yearMenuRef.current && !yearMenuRef.current.contains(target)) {
        setIsYearMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdowns on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMonthMenuOpen(false);
        setIsYearMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const selectedYearRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isYearMenuOpen && selectedYearRef.current) {
      selectedYearRef.current.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
  }, [isYearMenuOpen]);

  const viewYear = propViewYear ?? internalViewYear;
  const viewMonth = propViewMonth ?? internalViewMonth;

  // Persist calendar state
  useEffect(() => {
    try {
      const y = selectedDate.getFullYear();
      const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const d = String(selectedDate.getDate()).padStart(2, '0');
      const stateObj: SavedCalendarState = {
        selectedDate: `${y}-${m}-${d}`,
        viewYear,
        viewMonth,
        isCalendarOpen,
      };
      localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(stateObj));
    } catch { }
  }, [selectedDate, viewYear, viewMonth, isCalendarOpen]);

  const setViewYear = (yOrFn: number | ((prev: number) => number)) => {
    const nextY = typeof yOrFn === 'function' ? yOrFn(viewYear) : yOrFn;
    setInternalViewYear(nextY);
    onViewMonthChange?.(nextY, viewMonth);
  };

  const setViewMonth = (mOrFn: number | ((prev: number) => number)) => {
    const nextM = typeof mOrFn === 'function' ? mOrFn(viewMonth) : mOrFn;
    setInternalViewMonth(nextM);
    onViewMonthChange?.(viewYear, nextM);
  };

  const {
    recordsByDate,
    safarQazaByDate,
    setPrayerStatus,
    getPrayerStatus,
    isPrayerSafarQaza,
    setSafarQaza,
    markQazaAsAda,
    getQazaCompletionInfo,
    getDateSummary,
    getMonthSummary,
  } = useTrackerStore();

  const { latitude, longitude, timezone } = useLocationStore();
  const { madhhab, calculationMethod, highLatitudeRule, timeFormat } = useSettingsStore();

  const formatLocalDate = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const selectedDateStr = formatLocalDate(selectedDate);
  const todayDateStr = formatLocalDate(new Date());
  const isToday =
    selectedDateStr === todayDateStr &&
    viewYear === new Date().getFullYear() &&
    viewMonth === (new Date().getMonth() + 1);

  // Month navigation handlers
  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToToday = () => {
    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth() + 1;
    const currDay = now.getDate();
    const todayNoon = new Date(currYear, currMonth - 1, currDay, 12, 0, 0);

    setInternalViewYear(currYear);
    setInternalViewMonth(currMonth);
    onViewMonthChange?.(currYear, currMonth);
    setSelectedDate(todayNoon);
  };

  const handleSelectDay = (year: number, month: number, day: number) => {
    const newD = new Date(year, month - 1, day, 12, 0, 0);
    setSelectedDate(newD);
    if (year !== viewYear || month !== viewMonth) {
      setViewYear(year);
      setViewMonth(month);
    }
  };

  // Month Statistics Summary
  const monthSummary = useMemo(() => {
    return getMonthSummary(viewYear, viewMonth);
  }, [viewYear, viewMonth, recordsByDate, safarQazaByDate, getMonthSummary]);

  // Selected Date Summary
  const dateSummary = useMemo(() => {
    return getDateSummary(selectedDateStr);
  }, [selectedDateStr, recordsByDate, safarQazaByDate, getDateSummary]);

  // Timetable for the selected date
  const selectedTimetable = useMemo(() => {
    try {
      return calculatePrayerTimes({
        date: selectedDate,
        latitude: latitude || 21.4225,
        longitude: longitude || 39.8262,
        timezone: timezone || 'UTC',
        options: {
          madhhab,
          calculationMethod,
          highLatitudeRule,
          timeFormat,
        },
      });
    } catch {
      return null;
    }
  }, [selectedDate, latitude, longitude, timezone, madhhab, calculationMethod, highLatitudeRule, timeFormat]);

  // Build Calendar Matrix
  const calendarCells = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const firstDayOfWeek = new Date(viewYear, viewMonth - 1, 1).getDay();
    const prevMonthDays = new Date(viewYear, viewMonth - 1, 0).getDate();

    const cells: Array<{
      day: number;
      month: number;
      year: number;
      dateStr: string;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSelected: boolean;
      hijriDay?: number;
      statuses: Array<{
        prayer: string;
        status: TrackerStatus;
        isSafarQaza: boolean;
      }>;
      allAda: boolean;
    }> = [];

    const buildCell = (y: number, m: number, d: number, isCurr: boolean) => {
      const dStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      let hijriDay: number | undefined;
      try {
        const h = gregorianToHijri(new Date(y, m - 1, d, 12, 0, 0));
        hijriDay = h.day;
      } catch {
        hijriDay = undefined;
      }

      const dayRecords = recordsByDate[dStr] || {};
      const daySafarFlags = safarQazaByDate[dStr] || {};

      const statuses = OBLIGATORY_PRAYERS_DEF.map((p) => ({
        prayer: p.id,
        status: dayRecords[p.id] || ('NONE' as TrackerStatus),
        isSafarQaza: Boolean(daySafarFlags[p.id]),
      }));

      const adaCount = statuses.filter((s) => s.status === 'ADA').length;
      const allAda = adaCount === 5;

      return {
        day: d,
        month: m,
        year: y,
        dateStr: dStr,
        isCurrentMonth: isCurr,
        isToday: dStr === todayDateStr,
        isSelected: dStr === selectedDateStr,
        hijriDay,
        statuses,
        allAda,
      };
    };

    // Prev month padding cells
    const prevYear = viewMonth === 1 ? viewYear - 1 : viewYear;
    const prevMonthNum = viewMonth === 1 ? 12 : viewMonth - 1;
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      cells.push(buildCell(prevYear, prevMonthNum, dayNum, false));
    }

    // Current month cells
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(buildCell(viewYear, viewMonth, d, true));
    }

    // Next month padding cells (multiples of 7)
    const totalCells = Math.ceil(cells.length / 7) * 7;
    const remaining = totalCells - cells.length;
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear;
    const nextMonthNum = viewMonth === 12 ? 1 : viewMonth + 1;
    for (let d = 1; d <= remaining; d++) {
      cells.push(buildCell(nextYear, nextMonthNum, d, false));
    }

    return cells;
  }, [viewYear, viewMonth, selectedDateStr, todayDateStr, recordsByDate, safarQazaByDate]);

  // Real-time Monthly Performance Graph Data (Day-by-Day points for the full viewMonth)
  const monthlyGraphPoints = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const points: Array<{
      day: number;
      dateStr: string;
      label: string;
      fullDate: string;
      ada: number;
      safar: number;
      qaza: number;
      missed: number;
      total: number;
      completionRate: number;
      isSelected: boolean;
    }> = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const recs = recordsByDate[dStr] || {};
      const safarFlags = safarQazaByDate[dStr] || {};

      let ada = 0;
      let safar = 0;
      let qaza = 0;
      let missed = 0;
      let total = 0;

      OBLIGATORY_PRAYERS_DEF.forEach((p) => {
        const s = recs[p.id] || 'NONE';
        const isSq = Boolean(safarFlags[p.id]);
        if (s !== 'NONE') total++;
        if (s === 'ADA') ada++;
        else if (s === 'SAFAR' || s === 'EXCUSED') safar++;
        else if (s === 'QAZA' || isSq) qaza++;
        else if (s === 'MISSED') missed++;
      });

      const completed = ada + safar;
      const rate = total > 0 ? Math.round((completed / total) * 100) : completed > 0 ? 100 : 0;
      const isSelected = dStr === selectedDateStr;

      points.push({
        day: d,
        dateStr: dStr,
        label: `${d}`,
        fullDate: `${d} ${MONTH_NAMES[viewMonth - 1]} ${viewYear}`,
        ada,
        safar,
        qaza,
        missed,
        total,
        completionRate: rate,
        isSelected,
      });
    }

    return points;
  }, [viewYear, viewMonth, recordsByDate, safarQazaByDate, selectedDateStr]);

  // Overall monthly completion rate calculation
  const monthlyCompletionRate = useMemo(() => {
    const totalPossible = monthlyGraphPoints.length * 5;
    const completed = monthSummary.ada + monthSummary.safar;
    return totalPossible > 0 ? Math.round((completed / totalPossible) * 100) : 0;
  }, [monthlyGraphPoints, monthSummary]);

  // Dynamic Namaz Streak calculation (Target: 40 Days)
  const streakInfo = useMemo(() => calculateNamazStreak(recordsByDate), [recordsByDate]);

  return (
    <div
      className="history-root-container"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}
    >
      {/* 1. Top Summary Stat Cards (Clean 4-Card Responsive Grid, Zero Text Overflow) */}
      <div
        className="history-summary-parent-card"
        style={{
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-card, #131E19)',
          borderRadius: 'var(--radius-xl, 16px)',
          border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
          padding: '14px 16px',
          boxShadow: '0 4px 18px rgba(0,0,0,0.08)',
        }}
      >
        <div
          className="history-compact-stats-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 10,
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* Card 1: Ada */}
          <div className="history-small-stat-card" style={{ padding: '12px 10px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--brand-primary, #10B981)', fontSize: '1.35rem', fontWeight: 800 }}>
              {monthSummary.ada}
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Ada On-Time
            </span>
          </div>

          {/* Card 2: Qaza */}
          <div className="history-small-stat-card" style={{ padding: '12px 10px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.12)', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <RotateCcw size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--status-missed, #EF4444)', fontSize: '1.35rem', fontWeight: 800 }}>
              {monthSummary.missed}
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Qaza Incurred
            </span>
          </div>

          {/* Card 3: Safar */}
          <div className="history-small-stat-card" style={{ padding: '12px 10px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(2, 132, 199, 0.12)', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Plane size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: '#0284C7', fontSize: '1.35rem', fontWeight: 800 }}>
              {monthSummary.safarQaza}
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Safar Qaza
            </span>
          </div>

          {/* Card 4: Qaza Balance */}
          <div className="history-small-stat-card" style={{ padding: '12px 10px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(212, 175, 55, 0.14)', color: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--brand-gold, #D4AF37)', fontSize: '1.35rem', fontWeight: 800 }}>
              {monthSummary.qazaRemaining}
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Qaza Balance
            </span>
          </div>

          {/* Card 5: 40-Day Namaz Streak */}
          <div className="history-small-stat-card" style={{ padding: '12px 10px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.14)', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Flame size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: '#F59E0B', fontSize: '1.35rem', fontWeight: 800 }}>
              {streakInfo.currentStreak} <span style={{ fontSize: '0.80rem', fontWeight: 600, color: 'var(--text-muted)' }}>/ 40 d</span>
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Active Streak
            </span>
          </div>
        </div>
      </div>

      {/* 2. 40-Day Namaz Streak Challenge (Chilla Istiqamat-e-Namaz) Banner */}
      <div
        className="history-streak-card"
        style={{
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-card, #131E19)',
          borderRadius: 'var(--radius-xl, 16px)',
          border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
          padding: '16px 20px',
          boxShadow: '0 4px 18px rgba(0,0,0,0.08)',
          background: 'linear-gradient(135deg, rgba(30, 58, 47, 0.42) 0%, rgba(19, 30, 25, 0.95) 100%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                backgroundColor: 'rgba(245, 158, 11, 0.16)',
                color: '#F59E0B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Flame size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h4 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  40-Day Namaz Streak Challenge
                </h4>
                <span className="font-arabic" style={{ fontSize: '0.88rem', color: 'var(--brand-gold, #D4AF37)', fontWeight: 600 }}>
                  (چلہ استقامت نماز)
                </span>
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Takbeer-e-Oola Milestone • Target: 40 Consecutive Days of Prayer Fulfillment
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 9999,
              backgroundColor: streakInfo.currentStreak >= 40 ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.14)',
              border: `1px solid ${streakInfo.currentStreak >= 40 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.28)'}`,
              color: streakInfo.currentStreak >= 40 ? '#10B981' : '#F59E0B',
              fontSize: '0.82rem',
              fontWeight: 700,
            }}
          >
            <Sparkles size={13} />
            <span>
              {streakInfo.currentStreak >= 40
                ? '🎉 40-Day Milestone Completed!'
                : `${streakInfo.currentStreak} Days Running • ${streakInfo.remainingDays} Days to Goal`}
            </span>
          </div>
        </div>

        {/* Progress Bar Container with Milestones */}
        <div style={{ marginTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Current Streak Progress: <strong style={{ color: 'var(--brand-gold, #D4AF37)' }}>{streakInfo.currentStreak}</strong> / 40 Days
            </span>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#10B981' }}>
              {streakInfo.progressPercent}% Completed
            </span>
          </div>

          {/* Track Bar */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 10,
              backgroundColor: 'rgba(255,255,255,0.07)',
              borderRadius: 6,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${streakInfo.progressPercent}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #10B981 0%, #D4AF37 70%, #F59E0B 100%)',
                borderRadius: 6,
                transition: 'width 0.4s ease',
              }}
            />
          </div>

          {/* 4 Milestones Badges (10d, 20d, 30d, 40d) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 12 }}>
            {[
              { day: 10, label: '10 Days', subtitle: 'First Decile' },
              { day: 20, label: '20 Days', subtitle: 'Halfway Mark' },
              { day: 30, label: '30 Days', subtitle: 'Third Decile' },
              { day: 40, label: '40 Days', subtitle: 'Chilla Complete' },
            ].map((m) => {
              const reached = streakInfo.currentStreak >= m.day;
              return (
                <div
                  key={m.day}
                  style={{
                    padding: '6px 8px',
                    borderRadius: 8,
                    textAlign: 'center',
                    backgroundColor: reached ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${reached ? 'rgba(16, 185, 129, 0.3)' : 'rgba(255,255,255,0.05)'}`,
                    color: reached ? '#10B981' : 'var(--text-muted)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                    {reached ? '✓ ' : ''}{m.label}
                  </div>
                  <div style={{ fontSize: '0.62rem', opacity: 0.8 }}>
                    {m.subtitle}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Hadith / Spiritual Quote */}
          <div
            style={{
              marginTop: 12,
              padding: '8px 12px',
              borderRadius: 8,
              backgroundColor: 'rgba(212, 175, 55, 0.08)',
              borderLeft: '3px solid var(--brand-gold, #D4AF37)',
              fontSize: '0.73rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
            }}
          >
            <span style={{ fontWeight: 700, color: 'var(--brand-gold, #D4AF37)' }}>Hadith Sharif: </span>
            RasoolAllah ﷺ farmate hain: <em>"Jo shakhs 40 din tak ba-jamaat takbeer-e-oola ke sath namaz ada kare, uske liye do parwane likh diye jate hain: aag se najaat aur nifaq se bari hona."</em> (Jami' at-Tirmidhi 241)
          </div>
        </div>
      </div>

      {/* 2. NEW: Monthly Prayer Performance & Trend Graph ("history me graph use karo") */}
      <div
        className="history-graph-card"
        style={{
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-card, #131E19)',
          borderRadius: 'var(--radius-xl, 16px)',
          border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
          padding: '18px 20px',
          boxShadow: '0 4px 18px rgba(0,0,0,0.08)',
        }}
      >
        {/* Graph Header with Month Indicator & Adherence Ring */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 14,
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: 'rgba(212, 175, 55, 0.14)',
                color: 'var(--brand-gold, #D4AF37)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <BarChart3 size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', wordBreak: 'break-word' }}>
                Monthly Prayer Performance & Trend Graph
              </h4>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Day-by-day fulfillment trajectory for {MONTH_NAMES[viewMonth - 1]} {viewYear}
              </div>
            </div>
          </div>

          {/* Adherence Rate Badge & Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 12px',
                borderRadius: 9999,
                backgroundColor: 'rgba(16, 185, 129, 0.14)',
                border: '1px solid rgba(16, 185, 129, 0.28)',
                color: '#10B981',
                fontSize: '0.80rem',
                fontWeight: 700,
              }}
            >
              <ShieldCheck size={14} />
              <span>{monthlyCompletionRate}% Monthly Adherence</span>
            </div>

            <button
              type="button"
              onClick={() => setShowGraphSection((prev) => !prev)}
              className="btn btn-ghost btn-sm"
              style={{ padding: '4px 8px', color: 'var(--text-muted)' }}
              title={showGraphSection ? 'Hide Graph' : 'Show Graph'}
              aria-label="Toggle Monthly Graph"
            >
              <ChevronDown
                size={16}
                style={{
                  transform: showGraphSection ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              />
            </button>
          </div>
        </div>

        {showGraphSection && (
          <div style={{ width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
            {/* SVG Interactive Bar & Wave Chart */}
            <div style={{ width: '100%', height: 160, position: 'relative' }}>
              <svg
                viewBox={`0 0 ${Math.max(480, monthlyGraphPoints.length * 24 + 40)} 150`}
                style={{ width: '100%', height: '100%', overflow: 'visible' }}
                preserveAspectRatio="none"
              >
                <defs>
                  {/* Soft Organic Wave Fill Gradients */}
                  <linearGradient id="historyWaveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#A68868" stopOpacity="0.30" />
                    <stop offset="100%" stopColor="#E3C39D" stopOpacity="0.04" />
                  </linearGradient>
                </defs>

                {/* Horizontal Dashed Y-Axis Guidelines (0, 3, 5 prayers) */}
                {[0, 20, 40, 60, 80, 100].map((val) => {
                  const y = 125 - (val / 100) * 105;
                  return (
                    <g key={val}>
                      <line
                        x1="24"
                        y1={y}
                        x2="100%"
                        y2={y}
                        stroke="rgba(255, 255, 255, 0.06)"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <text x="2" y={y + 3} fill="var(--text-muted)" fontSize="8.5" opacity="0.6">
                        {val === 100 ? '5' : val === 60 ? '3' : val === 0 ? '0' : ''}
                      </text>
                    </g>
                  );
                })}

                {/* Soft Organic Background Wave */}
                <path
                  d={`M 24 125 Q 180 85, 340 105 T 720 95 L 720 125 L 24 125 Z`}
                  fill="url(#historyWaveGradient)"
                />

                {/* Day-by-Day Bars */}
                {monthlyGraphPoints.map((pt, idx) => {
                  const barWidth = Math.max(8, Math.min(14, 400 / monthlyGraphPoints.length));
                  const spacing = (Math.max(480, monthlyGraphPoints.length * 24 + 40) - 50) / monthlyGraphPoints.length;
                  const x = 30 + idx * spacing;
                  const totalSlots = 5;
                  const maxH = 105;

                  const hAda = (pt.ada / totalSlots) * maxH;
                  const hSafar = (pt.safar / totalSlots) * maxH;
                  const hQaza = (pt.qaza / totalSlots) * maxH;
                  const hMissed = (pt.missed / totalSlots) * maxH;

                  const yAda = 125 - hAda;
                  const ySafar = yAda - hSafar;
                  const yQaza = ySafar - hQaza;
                  const yMissed = yQaza - hMissed;

                  const isSelected = pt.isSelected;
                  const isHovered = hoveredGraphDay?.dateStr === pt.dateStr;

                  return (
                    <g
                      key={pt.dateStr}
                      onMouseEnter={() => setHoveredGraphDay(pt)}
                      onMouseLeave={() => setHoveredGraphDay(null)}
                      onClick={() => handleSelectDay(viewYear, viewMonth, pt.day)}
                      style={{ cursor: 'pointer' }}
                    >
                      {/* Background Bar Slot */}
                      <rect
                        x={x}
                        y={20}
                        width={barWidth}
                        height={maxH}
                        rx={4}
                        fill="rgba(255, 255, 255, 0.03)"
                      />

                      {/* Missed Segment */}
                      {hMissed > 0 && (
                        <rect x={x} y={yMissed} width={barWidth} height={hMissed} fill="#EF4444" opacity={0.85} />
                      )}

                      {/* Qaza Segment */}
                      {hQaza > 0 && (
                        <rect x={x} y={yQaza} width={barWidth} height={hQaza} fill="#D4AF37" opacity={0.9} />
                      )}

                      {/* Safar Segment */}
                      {hSafar > 0 && (
                        <rect x={x} y={ySafar} width={barWidth} height={hSafar} fill="#0284C7" opacity={0.9} />
                      )}

                      {/* Ada Segment (Bottom) */}
                      {hAda > 0 && (
                        <rect x={x} y={yAda} width={barWidth} height={hAda} rx={3} fill="#10B981" />
                      )}

                      {/* Active Day Highlight Ring */}
                      {isSelected && (
                        <rect
                          x={x - 2}
                          y={16}
                          width={barWidth + 4}
                          height={maxH + 6}
                          rx={5}
                          fill="none"
                          stroke="var(--brand-gold, #D4AF37)"
                          strokeWidth="2"
                        />
                      )}

                      {/* Day Label (X-Axis) */}
                      <text
                        x={x + barWidth / 2}
                        y={140}
                        textAnchor="middle"
                        fill={isSelected ? '#D4AF37' : isHovered ? '#FFFFFF' : 'var(--text-muted)'}
                        fontSize="8.5"
                        fontWeight={isSelected || isHovered ? 800 : 500}
                      >
                        {pt.day}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Hover Tooltip Box */}
              {hoveredGraphDay && (
                <div
                  style={{
                    position: 'absolute',
                    top: 2,
                    right: 6,
                    backgroundColor: 'var(--bg-surface-elevated, #1B2B24)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                    borderRadius: 8,
                    padding: '6px 12px',
                    fontSize: '0.74rem',
                    zIndex: 20,
                    pointerEvents: 'none',
                    backdropFilter: 'blur(6px)',
                  }}
                >
                  <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{hoveredGraphDay.fullDate}</div>
                  <div style={{ display: 'flex', gap: 8, color: 'var(--text-secondary)', marginTop: 2 }}>
                    <span style={{ color: '#10B981' }}>✓ Ada: {hoveredGraphDay.ada}</span>
                    {hoveredGraphDay.safar > 0 && <span style={{ color: '#0284C7' }}>✈ Safar: {hoveredGraphDay.safar}</span>}
                    {hoveredGraphDay.qaza > 0 && <span style={{ color: '#D4AF37' }}>⟳ Qaza: {hoveredGraphDay.qaza}</span>}
                    {hoveredGraphDay.missed > 0 && <span style={{ color: '#EF4444' }}>✕ Missed: {hoveredGraphDay.missed}</span>}
                  </div>
                </div>
              )}
            </div>

            {/* Graph Legend & Quick Selection Info */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                marginTop: 8,
                paddingTop: 8,
                borderTop: '1px solid var(--border-subtle, rgba(255,255,255,0.06))',
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#10B981' }} />
                  <span>Ada</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#0284C7' }} />
                  <span>Safar</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#D4AF37' }} />
                  <span>Qaza</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#EF4444' }} />
                  <span>Missed</span>
                </div>
              </div>

              <div>
                Click any bar to jump to that day's prayer chart
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Daily Prayer Chart Card with Integrated Calendar Option (Overflow-Free) */}
      <div
        className="history-calendar-layout"
        style={{
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <div
          className="history-daily-chart-card"
          style={{
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          {/* Header Row (Wrapping Gracefully) */}
          <div
            className="history-daily-header"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              width: '100%',
              maxWidth: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ minWidth: 0, textAlign: 'left' }}>
              <h3 className="history-daily-title" style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, textAlign: 'left', wordBreak: 'break-word' }}>
                Daily Prayer Chart
              </h3>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Selected Date: <strong style={{ color: 'var(--text-primary)' }}>{selectedDateStr}</strong>
              </div>
            </div>

            <div
              className="history-daily-header-actions"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
              }}
            >
              <button
                type="button"
                className={clsx('history-calendar-toggle-btn', isCalendarOpen && 'active')}
                onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                title={isCalendarOpen ? 'Hide Calendar' : 'Show Calendar'}
                aria-expanded={isCalendarOpen}
                style={{ padding: '6px 12px', fontSize: '0.80rem', borderRadius: 8 }}
              >
                <Calendar size={14} style={{ color: isCalendarOpen ? 'var(--brand-primary)' : 'inherit' }} />
                <span>Calendar</span>
                <ChevronDown
                  size={14}
                  style={{
                    transform: isCalendarOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                  }}
                />
              </button>

              <div
                className="history-daily-completed-card"
                title={`${dateSummary.ada} of 5 prayers completed as Ada`}
                style={{ padding: '6px 12px', fontSize: '0.80rem', borderRadius: 8 }}
              >
                <span style={{ color: 'var(--brand-primary)' }}>{dateSummary.ada}</span>
                <span>/ 5 Ada Completed</span>
              </div>
            </div>
          </div>

          {/* Integrated Calendar Matrix (Inside Daily Prayer Chart Card) */}
          {isCalendarOpen && (
            <div
              className="history-inline-calendar-section"
              style={{
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                overflow: 'hidden',
              }}
            >
              {/* Calendar Header with Month & Year Selectors */}
              <div className="history-calendar-header-strip" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div className="history-calendar-selects-group" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {/* Custom Month Dropdown */}
                  <div ref={monthMenuRef} className="history-dropdown-wrapper">
                    <button
                      type="button"
                      className={clsx('history-dropdown-trigger-btn', isMonthMenuOpen && 'active')}
                      onClick={() => {
                        setIsMonthMenuOpen(!isMonthMenuOpen);
                        setIsYearMenuOpen(false);
                      }}
                      aria-haspopup="listbox"
                      aria-expanded={isMonthMenuOpen}
                      title="Select Month"
                      style={{ padding: '5px 10px', fontSize: '0.80rem' }}
                    >
                      <span>{MONTH_SHORT_NAMES[viewMonth - 1]}</span>
                      <ChevronDown
                        size={13}
                        style={{
                          transform: isMonthMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                        }}
                      />
                    </button>

                    {isMonthMenuOpen && (
                      <div className="history-month-dropdown-menu" role="listbox">
                        {MONTH_SHORT_NAMES.map((shortName, idx) => {
                          const isSelected = viewMonth === idx + 1;
                          return (
                            <button
                              key={shortName}
                              type="button"
                              className={clsx('history-dropdown-item-btn', isSelected && 'selected')}
                              onClick={() => {
                                setViewMonth(idx + 1);
                                setIsMonthMenuOpen(false);
                              }}
                              role="option"
                              aria-selected={isSelected}
                              title={MONTH_NAMES[idx]}
                            >
                              {shortName}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Custom Year Dropdown */}
                  <div ref={yearMenuRef} className="history-dropdown-wrapper">
                    <button
                      type="button"
                      className={clsx('history-dropdown-trigger-btn', isYearMenuOpen && 'active')}
                      onClick={() => {
                        setIsYearMenuOpen(!isYearMenuOpen);
                        setIsMonthMenuOpen(false);
                      }}
                      aria-haspopup="listbox"
                      aria-expanded={isYearMenuOpen}
                      title="Select Year"
                      style={{ padding: '5px 10px', fontSize: '0.80rem' }}
                    >
                      <span>{viewYear}</span>
                      <ChevronDown
                        size={13}
                        style={{
                          transform: isYearMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                        }}
                      />
                    </button>

                    {isYearMenuOpen && (
                      <div className="history-year-dropdown-menu" role="listbox">
                        {YEAR_OPTIONS.map((yr) => {
                          const isSelected = viewYear === yr;
                          return (
                            <button
                              key={yr}
                              ref={isSelected ? selectedYearRef : undefined}
                              type="button"
                              className={clsx('history-dropdown-item-btn', isSelected && 'selected')}
                              onClick={() => {
                                setViewYear(yr);
                                setIsYearMenuOpen(false);
                              }}
                              role="option"
                              aria-selected={isSelected}
                            >
                              {yr}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="history-calendar-nav-group" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <button
                    type="button"
                    className="btn-icon btn-icon-sm"
                    onClick={handlePrevMonth}
                    title="Previous Month"
                    aria-label="Previous Month"
                    style={{ width: 28, height: 28 }}
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={handleGoToToday}
                    className={clsx(
                      'history-calendar-today-btn',
                      isToday ? 'is-current-today' : 'is-jump-to-today'
                    )}
                    title={isToday ? "Today (You are on today's date)" : "Click to jump to Today's date"}
                    aria-label="Jump to Today's date"
                    style={{ padding: '3px 8px', fontSize: '0.74rem', height: 28 }}
                  >
                    {!isToday && <span className="history-today-dot" />}
                    <span>Today</span>
                  </button>
                  <button
                    type="button"
                    className="btn-icon btn-icon-sm"
                    onClick={handleNextMonth}
                    title="Next Month"
                    aria-label="Next Month"
                    style={{ width: 28, height: 28 }}
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>

              {/* Weekday Header Row */}
              <div className="history-weekdays-grid">
                {WEEKDAY_NAMES.map((d) => (
                  <div key={d} className="history-weekday-cell">
                    {d}
                  </div>
                ))}
              </div>

              {/* Days Grid */}
              <div className="history-days-grid">
                {calendarCells.map((cell) => {
                  const cellClasses = [
                    'history-day-btn',
                    !cell.isCurrentMonth ? 'other-month' : '',
                    cell.isToday ? 'is-today' : '',
                    cell.isSelected ? 'is-selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      className={cellClasses}
                      onClick={() => handleSelectDay(cell.year, cell.month, cell.day)}
                      aria-label={`${cell.day} ${MONTH_NAMES[cell.month - 1]} ${cell.year}`}
                      aria-pressed={cell.isSelected}
                    >
                      <div className="history-day-header">
                        <span className="history-day-num">{cell.day}</span>
                        {cell.isToday && !cell.isSelected && (
                          <span className="history-cell-today-pill" title="Today">●</span>
                        )}
                      </div>

                      <div className="history-status-dots-strip">
                        {cell.statuses.map((st, i) => {
                          let dotClass = 'dot-none';
                          let titleStr = `${st.prayer}: Not logged`;

                          if (st.status === 'ADA') {
                            dotClass = 'dot-ada';
                            titleStr = `${st.prayer}: Ada`;
                          } else if (st.isSafarQaza) {
                            dotClass = 'dot-safar-qaza';
                            titleStr = `${st.prayer}: Safar Mein Qaza`;
                          } else if (st.status === 'MISSED') {
                            dotClass = 'dot-qaza';
                            titleStr = `${st.prayer}: Qaza`;
                          } else if (st.status === 'SAFAR' || st.status === 'EXCUSED') {
                            dotClass = 'dot-safar';
                            titleStr = `${st.prayer}: Safar`;
                          } else if (st.status === 'QAZA') {
                            dotClass = 'dot-qaza';
                            titleStr = `${st.prayer}: Qaza`;
                          }

                          return (
                            <span
                              key={`${st.prayer}-${i}`}
                              className={`history-dot ${dotClass}`}
                              title={titleStr}
                            />
                          );
                        })}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Calendar Indicators Legend */}
              <div className="history-calendar-legend" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
                <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="history-dot dot-ada" />
                  <span>Ada</span>
                </div>
                <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="history-dot dot-qaza" />
                  <span>Qaza</span>
                </div>
                <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="history-dot dot-safar" />
                  <span>Safar</span>
                </div>
              </div>
            </div>
          )}

          {/* Daily Status Summary Strip */}
          <div
            className="history-daily-summary-strip"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 8,
              width: '100%',
              maxWidth: '100%',
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            <div className="history-summary-pill" style={{ padding: '6px 8px', overflow: 'hidden' }}>
              <span className="label" style={{ color: 'var(--brand-primary, #10B981)', fontSize: '0.72rem' }}>Ada</span>
              <span className="val" style={{ color: 'var(--brand-primary, #10B981)', fontSize: '1.1rem', fontWeight: 800 }}>{dateSummary.ada}</span>
            </div>
            <div className="history-summary-pill" style={{ padding: '6px 8px', overflow: 'hidden' }}>
              <span className="label" style={{ color: 'var(--status-missed, #ef4444)', fontSize: '0.72rem' }}>Qaza</span>
              <span className="val" style={{ color: 'var(--status-missed, #ef4444)', fontSize: '1.1rem', fontWeight: 800 }}>{dateSummary.qaza + dateSummary.missed}</span>
            </div>
            <div className="history-summary-pill" style={{ padding: '6px 8px', overflow: 'hidden' }}>
              <span className="label" style={{ color: 'var(--status-safar, #0284C7)', fontSize: '0.72rem' }}>Safar</span>
              <span className="val" style={{ color: 'var(--status-safar, #0284C7)', fontSize: '1.1rem', fontWeight: 800 }}>{dateSummary.safar + dateSummary.safarQaza}</span>
            </div>
          </div>

          {/* Prayer Cards Container (Flex-Wrap & Zero Overflow on All Screens) */}
          <div
            className="history-prayer-rows-container"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              width: '100%',
              maxWidth: '100%',
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            {OBLIGATORY_PRAYERS_DEF.map((prayer) => {
              const status = getPrayerStatus(selectedDateStr, prayer.id);
              const isSq = isPrayerSafarQaza(selectedDateStr, prayer.id);
              const isAda = status === 'ADA';
              const isMissed = status === 'MISSED';
              const isSafar = status === 'SAFAR' || status === 'EXCUSED';
              const isQaza = status === 'QAZA';
              const isMarked = status !== 'NONE';

              const cardClasses = clsx(
                'history-prayer-card',
                isAda && 'is-ada',
                (isMissed || isQaza) && !isSq && 'is-qaza',
                isSq && 'is-safar-qaza',
                isSafar && 'is-safar'
              );

              return (
                <div
                  key={prayer.id}
                  className={cardClasses}
                  style={{
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    padding: '10px 14px',
                    borderRadius: 12,
                  }}
                >
                  <div
                    className="history-prayer-card-main-row"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 8,
                      width: '100%',
                      maxWidth: '100%',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div className="history-prayer-info-left" style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flexShrink: 1 }}>
                      <div className="history-prayer-avatar" style={{ width: 26, height: 26, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Clock size={14} />
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <span className="history-prayer-name" style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--text-primary)', wordBreak: 'break-word' }}>
                          {prayer.name}
                        </span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginLeft: 6, fontFamily: 'var(--font-arabic)' }}>
                          {prayer.arabic}
                        </span>
                      </div>
                    </div>

                    <div
                      className="history-prayer-actions-group"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        flexWrap: 'wrap',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <button
                        className={clsx('btn btn-sm', isAda ? 'btn-primary' : 'btn-outline')}
                        style={{ padding: '4px 10px', height: '28px', fontSize: '0.78rem', borderRadius: '7px' }}
                        onClick={() => requireAuth(() => setPrayerStatus(selectedDateStr, prayer.id, isAda ? 'NONE' : 'ADA'))}
                        title="Mark as Ada"
                      >
                        <Check size={12} /> Ada
                      </button>

                      <button
                        className={clsx('btn btn-sm', (isQaza || isMissed) ? 'btn-qaza' : 'btn-outline')}
                        style={{ padding: '4px 10px', height: '28px', fontSize: '0.78rem', borderRadius: '7px' }}
                        onClick={() => requireAuth(() => setPrayerStatus(selectedDateStr, prayer.id, (isQaza || isMissed) ? 'NONE' : 'QAZA'))}
                        title="Mark as Qaza"
                      >
                        <RefreshCw size={11} /> Qaza
                      </button>

                      <button
                        className={clsx('btn btn-sm', isSafar ? 'btn-safar' : 'btn-outline')}
                        style={{ padding: '4px 10px', height: '28px', fontSize: '0.78rem', borderRadius: '7px' }}
                        onClick={() => requireAuth(() => setPrayerStatus(selectedDateStr, prayer.id, isSafar ? 'NONE' : 'SAFAR'))}
                        title="Mark as Safar"
                      >
                        <Plane size={12} /> Safar
                      </button>

                      {isMarked && (
                        <button
                          className="btn btn-sm btn-ghost"
                          style={{ padding: '4px 8px', height: '28px', color: 'var(--text-muted)', borderRadius: '7px' }}
                          onClick={() => requireAuth(() => setPrayerStatus(selectedDateStr, prayer.id, 'NONE'))}
                          title="Reset / Undo"
                        >
                          <RotateCcw size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrayerHistorySection;
