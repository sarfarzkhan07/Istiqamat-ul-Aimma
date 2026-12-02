import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  useTrackerStore,
  TrackerStatus,
  getQazaRepaymentsForDate,
} from '../../stores/useTrackerStore.js';
import { useLocationStore } from '../../stores/useLocationStore.js';
import { useSettingsStore } from '../../stores/useSettingsStore.js';
import { calculatePrayerTimes } from '../../core/prayerEngine/prayerEngine.js';
import { gregorianToHijri } from '../../utils/hijriCalendar.js';
import { getLocalDateKey } from '../../utils/dateUtils.js';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Calendar,
  CheckCircle2,
  Plane,
  RotateCcw,
  Check,
  RefreshCw,
  Clock,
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

interface GraphPoint {
  day: number;
  dateStr: string;
  label: string;
  fullDate: string;
  ada: number;
  safar: number;
  safarQaza: number;
  qaza: number;
  missed: number;
  total: number;
  completionRate: number;
  isSelected: boolean;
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
  selectedDate?: Date;
  onSelectDate?: (date: Date) => void;
  viewYear?: number;
  viewMonth?: number;
  onViewMonthChange?: (year: number, month: number) => void;
}

export const PrayerHistorySection: React.FC<PrayerHistorySectionProps> = ({
  embedded = false,
  selectedDate: propSelectedDate,
  onSelectDate,
  viewYear: propViewYear,
  viewMonth: propViewMonth,
  onViewMonthChange,
}) => {
  const savedCalendarState = useMemo(() => getSavedCalendarState(), []);

  // Default to propSelectedDate or Today so Daily Prayer Chart always shows live Today/Tracker data
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    if (propSelectedDate) {
      return new Date(
        propSelectedDate.getFullYear(),
        propSelectedDate.getMonth(),
        propSelectedDate.getDate(),
        12,
        0,
        0,
      );
    }
    return new Date();
  });

  const [internalViewYear, setInternalViewYear] = useState<number>(() => {
    if (propSelectedDate) return propSelectedDate.getFullYear();
    return new Date().getFullYear();
  });

  const [internalViewMonth, setInternalViewMonth] = useState<number>(() => {
    if (propSelectedDate) return propSelectedDate.getMonth() + 1;
    return new Date().getMonth() + 1; // 1-12
  });

  // Sync whenever PrayerTimesPage changes selectedDate (e.g. top date navigator or Namaz Tracker)
  const propSelectedDateStr = propSelectedDate ? getLocalDateKey(propSelectedDate) : undefined;
  useEffect(() => {
    if (!propSelectedDate || !propSelectedDateStr) return;
    if (propSelectedDateStr === getLocalDateKey(selectedDate)) return;
    const synced = new Date(
      propSelectedDate.getFullYear(),
      propSelectedDate.getMonth(),
      propSelectedDate.getDate(),
      12,
      0,
      0,
    );
    setSelectedDate(synced);
    setInternalViewYear(synced.getFullYear());
    setInternalViewMonth(synced.getMonth() + 1);
  }, [propSelectedDateStr]);

  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(() => {
    if (typeof savedCalendarState.isCalendarOpen === 'boolean') return savedCalendarState.isCalendarOpen;
    return true;
  });

  const [showGraphSection, setShowGraphSection] = useState<boolean>(true);
  const [hoveredGraphDay, setHoveredGraphDay] = useState<GraphPoint | null>(null);

  const [isMonthMenuOpen, setIsMonthMenuOpen] = useState<boolean>(false);
  const [isYearMenuOpen, setIsYearMenuOpen] = useState<boolean>(false);
  const monthMenuRef = useRef<HTMLDivElement>(null);
  const yearMenuRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    try {
      const stateObj: SavedCalendarState = {
        selectedDate: getLocalDateKey(selectedDate),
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
    qazaLogs,
    qazaCompletionsByDate,
    setPrayerStatus,
    getPrayerStatus,
    isPrayerSafarQaza,
    markQazaAsAda,
    getQazaCompletionInfo,
    getDateSummary,
    getMonthSummary,
  } = useTrackerStore();

  const { latitude, longitude, timezone } = useLocationStore();
  const { madhhab, calculationMethod, highLatitudeRule, timeFormat } = useSettingsStore();

  const selectedDateStr = getLocalDateKey(selectedDate);
  const todayDateStr = getLocalDateKey();
  const nowRef = new Date();
  const isToday =
    selectedDateStr === todayDateStr &&
    viewYear === nowRef.getFullYear() &&
    viewMonth === nowRef.getMonth() + 1;

  const qazaPaidOnDate = useMemo(
    () => getQazaRepaymentsForDate(qazaLogs, qazaCompletionsByDate, selectedDateStr),
    [qazaLogs, qazaCompletionsByDate, selectedDateStr, recordsByDate],
  );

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
    const curr = new Date();
    const currYear = curr.getFullYear();
    const currMonth = curr.getMonth() + 1;
    const currDay = curr.getDate();
    const todayNoon = new Date(currYear, currMonth - 1, currDay, 12, 0, 0);

    setInternalViewYear(currYear);
    setInternalViewMonth(currMonth);
    onViewMonthChange?.(currYear, currMonth);
    setSelectedDate(todayNoon);
    onSelectDate?.(todayNoon);
  };

  const handleSelectDay = (year: number, month: number, day: number) => {
    const newD = new Date(year, month - 1, day, 12, 0, 0);
    setSelectedDate(newD);
    onSelectDate?.(newD);
    if (year !== viewYear || month !== viewMonth) {
      setViewYear(year);
      setViewMonth(month);
    }
  };

  const monthSummary = useMemo(() => {
    return getMonthSummary(viewYear, viewMonth);
  }, [viewYear, viewMonth, recordsByDate, safarQazaByDate, getMonthSummary]);

  const dateSummary = useMemo(() => {
    return getDateSummary(selectedDateStr);
  }, [selectedDateStr, recordsByDate, safarQazaByDate, getDateSummary]);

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

    const prevYear = viewMonth === 1 ? viewYear - 1 : viewYear;
    const prevMonthNum = viewMonth === 1 ? 12 : viewMonth - 1;
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      cells.push(buildCell(prevYear, prevMonthNum, dayNum, false));
    }

    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(buildCell(viewYear, viewMonth, d, true));
    }

    const totalCells = Math.ceil(cells.length / 7) * 7;
    const remaining = totalCells - cells.length;
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear;
    const nextMonthNum = viewMonth === 12 ? 1 : viewMonth + 1;
    for (let d = 1; d <= remaining; d++) {
      cells.push(buildCell(nextYear, nextMonthNum, d, false));
    }

    return cells;
  }, [viewYear, viewMonth, selectedDateStr, todayDateStr, recordsByDate, safarQazaByDate]);

  /**
   * Day-by-day graph data.
   * Bucket precedence mirrors getDateSummary() exactly - safarQaza is its own
   * bucket, never folded into Qaza - so the graph and the stat cards agree.
   */
  const monthlyGraphPoints = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const points: GraphPoint[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const recs = recordsByDate[dStr] || {};
      const safarFlags = safarQazaByDate[dStr] || {};

      let ada = 0;
      let safar = 0;
      let safarQaza = 0;
      let qaza = 0;
      let missed = 0;
      let total = 0;

      OBLIGATORY_PRAYERS_DEF.forEach((p) => {
        const s = recs[p.id] || 'NONE';
        const isSq = Boolean(safarFlags[p.id]);
        if (s !== 'NONE') total++;

        if (s === 'ADA') ada++;
        else if (s === 'SAFAR' || s === 'EXCUSED') safar++;
        else if (isSq) safarQaza++;
        else if (s === 'MISSED') missed++;
        else if (s === 'QAZA') qaza++;
      });

      const completed = ada + safar;
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

      points.push({
        day: d,
        dateStr: dStr,
        label: `${d}`,
        fullDate: `${d} ${MONTH_NAMES[viewMonth - 1]} ${viewYear}`,
        ada,
        safar,
        safarQaza,
        qaza,
        missed,
        total,
        completionRate: rate,
        isSelected: dStr === selectedDateStr,
      });
    }

    return points;
  }, [viewYear, viewMonth, recordsByDate, safarQazaByDate, selectedDateStr]);

  /**
   * Monthly adherence - denominator is ELAPSED days of the month, so a perfect
   * month on the 5th reads 100% rather than 16%. Past months use the full month.
   */
  const monthlyCompletionRate = useMemo(() => {
    const isFutureMonth =
      viewYear > nowRef.getFullYear() ||
      (viewYear === nowRef.getFullYear() && viewMonth > nowRef.getMonth() + 1);

    const isCurrentMonth =
      viewYear === nowRef.getFullYear() && viewMonth === nowRef.getMonth() + 1;

    const relevant = isCurrentMonth
      ? monthlyGraphPoints.filter((p) => p.dateStr <= todayDateStr)
      : monthlyGraphPoints;

    if (isFutureMonth || relevant.length === 0) return 0;

    const denominator = relevant.length * 5;
    const completed = relevant.reduce((sum, p) => sum + p.ada + p.safar, 0);
    return denominator > 0 ? Math.min(100, Math.round((completed / denominator) * 100)) : 0;
  }, [monthlyGraphPoints, viewYear, viewMonth, todayDateStr, nowRef]);

  const streakInfo = useMemo(() => calculateNamazStreak(recordsByDate), [recordsByDate]);

  return (
    <div
      className="history-root-container"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflow: 'visible',
      }}
    >
      {/* 1. Top Summary Stat Cards */}
      <div
        className="history-summary-parent-card"
        style={{
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflow: 'visible',
          backgroundColor: 'var(--bg-card, #131E19)',
          borderRadius: 'var(--radius-xl, 16px)',
          border: 'none',
          padding: '14px 16px',
          boxShadow: 'var(--neu-shadow-raised)',
        }}
      >
        <div
          className="history-compact-stats-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* Card 1: Ada */}
          <div className="history-small-stat-card card-ada" style={{ padding: '12px 8px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--status-ada, #10B981)', fontSize: '1.35rem', fontWeight: 800 }}>
              {monthSummary.ada}
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.70rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              Ada On-Time
            </span>
          </div>

          {/* Card 2: Qaza Incurred */}
          <div className="history-small-stat-card card-qaza-incurred" style={{ padding: '12px 8px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.12)', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <RotateCcw size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--status-missed, #EF4444)', fontSize: '1.35rem', fontWeight: 800 }}>
              {monthSummary.missed + monthSummary.qaza}
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.70rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              Qaza Incurred
            </span>
          </div>

          {/* Card 3: Safar Qaza */}
          <div className="history-small-stat-card card-safar" style={{ padding: '12px 8px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(2, 132, 199, 0.12)', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Plane size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: '#0284C7', fontSize: '1.35rem', fontWeight: 800 }}>
              {monthSummary.safar + monthSummary.safarQaza}
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.70rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              Safar Qaza
            </span>
          </div>

          {/* Card 4: 40-Day Namaz Streak (1 card size on Row 2) */}
          <div className="history-small-stat-card card-active-streak" style={{ padding: '12px 8px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.14)', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Flame size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: '#F59E0B', fontSize: '1.35rem', fontWeight: 800 }}>
              {streakInfo.currentStreak} <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>/ 40 d</span>
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.70rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              Active Streak
            </span>
          </div>

          {/* Card 5: Qaza Balance (2 cards size on Row 2) */}
          <div className="history-small-stat-card card-qaza-balance" style={{ padding: '12px 14px', minWidth: 0, overflow: 'hidden' }}>
            <div className="history-small-stat-icon-wrap" style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(212, 175, 55, 0.14)', color: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={15} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--brand-gold, #D4AF37)', fontSize: '1.35rem', fontWeight: 800 }}>
              {monthSummary.qazaRemaining}
            </div>
            <span className="history-small-stat-title" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              Qaza Balance
            </span>
          </div>
        </div>
      </div>

      {/* 2. 40-Day Namaz Streak Challenge Banner - Signature Emerald Green Theme */}
      <div className="history-streak-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: 'rgba(212, 175, 55, 0.22)',
                color: 'var(--brand-gold, #F3C64F)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: 'var(--neu-shadow-raised-sm)',
              }}
            >
              <Flame size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h4 className="history-streak-title">
                  40-Day Namaz Streak Challenge
                </h4>
                <span className="font-arabic" style={{ fontSize: '0.92rem', color: 'var(--brand-gold, #D4AF37)', fontWeight: 700 }}>
                  (چلہ استقامت نماز — Chilla Istiqamat)
                </span>
              </div>
              <div className="history-streak-subtitle">
                Takbeer-e-Oola Milestone • Target: 40 Consecutive Days of Prayer Fulfillment
              </div>
            </div>
          </div>

          <div className="history-streak-badge">
            <span>
              {streakInfo.currentStreak >= 40
                ? '🎉 40-Day Milestone Completed!'
                : `${streakInfo.currentStreak} Days Running • ${streakInfo.remainingDays} Days to Goal`}
            </span>
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Current Streak Progress: <strong style={{ color: 'var(--brand-gold, #D4AF37)' }}>{streakInfo.currentStreak}</strong> / 40 Days
            </span>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--status-ada, #10B981)' }}>
              {streakInfo.progressPercent}% Completed
            </span>
          </div>

          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 10,
              backgroundColor: 'var(--bg-surface-elevated)',
              boxShadow: 'inset 1px 1px 4px rgba(0, 0, 0, 0.2)',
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 12 }}>
            {[
              { day: 10, label: '10 Days', subtitle: 'First Decile' },
              { day: 20, label: '20 Days', subtitle: 'Halfway Mark' },
              { day: 30, label: '30 Days', subtitle: 'Third Decile' },
              { day: 40, label: '40 Days', subtitle: 'Complete' },
            ].map((m) => {
              const reached = streakInfo.currentStreak >= m.day;
              return (
                <div
                  key={m.day}
                  className={`history-streak-decile ${reached ? 'is-reached' : ''}`}
                >
                  <div style={{ fontSize: '0.76rem', fontWeight: 700 }}>
                    {reached ? '✓ ' : ''}{m.label}
                  </div>
                  <div style={{ fontSize: '0.62rem', opacity: 0.85, marginTop: 2 }}>
                    {m.subtitle}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="history-streak-hadith">
            <span style={{ fontWeight: 700, color: 'var(--brand-gold, #D4AF37)' }}>Hadith Sharif: </span>
            RasoolAllah ﷺ farmate hain: <em>"Jo shakhs 40 din tak ba-jamaat takbeer-e-oola ke sath namaz ada kare, uske liye do parwane likh diye jate hain: aag se najaat aur nifaq se bari hona."</em> (Jami' at-Tirmidhi 241)
          </div>
        </div>
      </div>

      {/* 3. Monthly Prayer Performance & Trend Graph */}
      <div
        className="history-graph-card"
        style={{
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-card, #131E19)',
          borderRadius: 'var(--radius-xl, 16px)',
          border: 'none',
          padding: '18px 20px',
          boxShadow: 'var(--neu-shadow-raised)',
        }}
      >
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
               {MONTH_NAMES[viewMonth - 1]} {viewYear}
              </div>
            </div>
          </div>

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
            <div style={{ width: '100%', height: 160, position: 'relative' }}>
              <svg
                viewBox={`0 0 ${Math.max(480, monthlyGraphPoints.length * 24 + 40)} 150`}
                style={{ width: '100%', height: '100%', overflow: 'visible' }}
                preserveAspectRatio="none"
              >
                <defs>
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

                <path
                  d={`M 24 125 Q 180 85, 340 105 T 720 95 L 720 125 L 24 125 Z`}
                  fill="url(#historyWaveGradient)"
                />

                {monthlyGraphPoints.map((pt, idx) => {
                  const barWidth = Math.max(8, Math.min(14, 400 / monthlyGraphPoints.length));
                  const spacing = (Math.max(480, monthlyGraphPoints.length * 24 + 40) - 50) / monthlyGraphPoints.length;
                  const x = 30 + idx * spacing;
                  const totalSlots = 5;
                  const maxH = 105;

                  const hAda = (pt.ada / totalSlots) * maxH;
                  const hSafar = (pt.safar / totalSlots) * maxH;
                  const hSafarQaza = (pt.safarQaza / totalSlots) * maxH;
                  const hQaza = (pt.qaza / totalSlots) * maxH;
                  const hMissed = (pt.missed / totalSlots) * maxH;

                  const yAda = 125 - hAda;
                  const ySafar = yAda - hSafar;
                  const ySafarQaza = ySafar - hSafarQaza;
                  const yQaza = ySafarQaza - hQaza;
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
                      <rect
                        x={x}
                        y={20}
                        width={barWidth}
                        height={maxH}
                        rx={4}
                        fill="rgba(255, 255, 255, 0.03)"
                      />

                      {hMissed > 0 && (
                        <rect x={x} y={yMissed} width={barWidth} height={hMissed} fill="#EF4444" opacity={0.85} />
                      )}

                      {hQaza > 0 && (
                        <rect x={x} y={yQaza} width={barWidth} height={hQaza} fill="#D4AF37" opacity={0.9} />
                      )}

                      {hSafarQaza > 0 && (
                        <rect x={x} y={ySafarQaza} width={barWidth} height={hSafarQaza} fill="#F59E0B" opacity={0.9} />
                      )}

                      {hSafar > 0 && (
                        <rect x={x} y={ySafar} width={barWidth} height={hSafar} fill="#0284C7" opacity={0.9} />
                      )}

                      {hAda > 0 && (
                        <rect x={x} y={yAda} width={barWidth} height={hAda} rx={3} fill="#10B981" />
                      )}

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
                  <div style={{ display: 'flex', gap: 8, color: 'var(--text-secondary)', marginTop: 2, flexWrap: 'wrap' }}>
                    <span style={{ color: '#10B981' }}>✓ Ada: {hoveredGraphDay.ada}</span>
                    {hoveredGraphDay.safar > 0 && <span style={{ color: '#0284C7' }}>✈ Safar: {hoveredGraphDay.safar}</span>}
                    {hoveredGraphDay.safarQaza > 0 && <span style={{ color: '#F59E0B' }}>✈⟳ Safar Qaza: {hoveredGraphDay.safarQaza}</span>}
                    {hoveredGraphDay.qaza > 0 && <span style={{ color: '#D4AF37' }}>⟳ Qaza: {hoveredGraphDay.qaza}</span>}
                    {hoveredGraphDay.missed > 0 && <span style={{ color: '#EF4444' }}>✕ Missed: {hoveredGraphDay.missed}</span>}
                  </div>
                </div>
              )}
            </div>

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
                  <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#F59E0B' }} />
                  <span>Safar Qaza</span>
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

      {/* 4. Daily Prayer Chart Card with Integrated Calendar */}
      <div
        className="history-calendar-layout"
        style={{
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflow: 'visible',
        }}
      >
        <div
          className="history-daily-chart-card"
          style={{
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
            overflow: 'visible',
          }}
        >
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
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span>
                  Selected Date: <strong style={{ color: 'var(--text-primary)' }}>{selectedDateStr}</strong>
                </span>
                {selectedDateStr === todayDateStr && (
                  <span className="badge badge-emerald" style={{ fontSize: '0.66rem', padding: '1px 6px' }}>
                    Today
                  </span>
                )}
                {/* <span>• Synced with Namaz Tracker</span> */}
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
                title={`${dateSummary.ada} of 5 prayers completed as Ada (${dateSummary.safar} Safar)`}
                style={{ padding: '6px 12px', fontSize: '0.80rem', borderRadius: 8 }}
              >
                <span style={{ color: 'var(--brand-primary)' }}>{dateSummary.ada}</span>
                <span>/ 5 Ada Completed</span>
              </div>
            </div>
          </div>

          {qazaPaidOnDate.length > 0 && (
            <div
              className="history-qaza-repaid-strip"
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                backgroundColor: 'rgba(16, 185, 129, 0.10)',
                border: '1px solid rgba(16, 185, 129, 0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 8,
                fontSize: '0.76rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--brand-primary)', fontWeight: 700 }}>
                <CheckCircle2 size={14} />
                <span>
                  Qaza Namaz Prayed on {selectedDateStr === todayDateStr ? 'Today' : selectedDateStr}:{' '}
                  {qazaPaidOnDate
                    .map((q) => `${q.prayer.charAt(0).toUpperCase() + q.prayer.slice(1)} ×${q.count}`)
                    .join(' • ')}
                </span>
              </div>
              <span style={{ fontSize: '0.70rem', color: 'var(--text-muted)' }}>
                Connected across Tracker &amp; Qaza Manager - already prayed
              </span>
            </div>
          )}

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
              <div className="history-calendar-header-strip" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div className="history-calendar-selects-group" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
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

              <div className="history-weekdays-grid">
                {WEEKDAY_NAMES.map((d) => (
                  <div key={d} className="history-weekday-cell">
                    {d}
                  </div>
                ))}
              </div>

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

          <div
            className="history-daily-summary-strip"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 8,
              width: '100%',
              maxWidth: '100%',
              boxSizing: 'border-box',
              overflow: 'visible',
            }}
          >
            <div className="history-summary-pill" style={{ padding: '6px 8px', overflow: 'hidden' }}>
              <span className="label" style={{ color: 'var(--status-ada, #10B981)', fontSize: '0.72rem' }}>Ada</span>
              <span className="val" style={{ color: 'var(--status-ada, #10B981)', fontSize: '1.1rem', fontWeight: 800 }}>{dateSummary.ada}</span>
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

          <div
            className="history-prayer-rows-container"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              width: '100%',
              maxWidth: '100%',
              boxSizing: 'border-box',
              overflow: 'visible',
            }}
          >
            {OBLIGATORY_PRAYERS_DEF.map((prayer) => {
              const status = getPrayerStatus(selectedDateStr, prayer.id);
              const isSq = isPrayerSafarQaza(selectedDateStr, prayer.id);
              const qazaInfo = getQazaCompletionInfo(selectedDateStr, prayer.id);
              const isAda = status === 'ADA';
              const isMissed = status === 'MISSED';
              const isSafar = status === 'SAFAR' || status === 'EXCUSED';
              const isQaza = status === 'QAZA';
              const isMarked = status !== 'NONE';
              const isQazaPaid = isAda && Boolean(qazaInfo);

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

                      <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                        <span className="history-prayer-name" style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--text-primary)', wordBreak: 'break-word' }}>
                          {prayer.name}
                        </span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-arabic)' }}>
                          {prayer.arabic}
                        </span>
                        {isQazaPaid && qazaInfo && (
                          <span
                            className="badge badge-emerald"
                            style={{ fontSize: '0.66rem', padding: '1px 6px' }}
                            title={`Qaza completed on ${qazaInfo.completedAtDate} - already prayed, do not repeat`}
                          >
                            ✓ Qaza Prayed{qazaInfo.completedAtDate === todayDateStr ? ' Today' : ` (${qazaInfo.completedAtDate})`}
                          </span>
                        )}
                        {isAda && !isQazaPaid && (
                          <span
                            className="badge badge-emerald"
                            style={{ fontSize: '0.66rem', padding: '1px 6px' }}
                            title="Logged as Ada - do not repeat"
                          >
                            ✓ Ada Logged
                          </span>
                        )}
                        {isSq && (
                          <span className="badge badge-gold" style={{ fontSize: '0.66rem', padding: '1px 6px' }}>
                            Safar Mein Qaza
                          </span>
                        )}
                        {isMissed && !isSq && (
                          <span className="badge badge-red" style={{ fontSize: '0.66rem', padding: '1px 6px' }}>
                            Missed • Qaza Due
                          </span>
                        )}
                        {isQaza && !isSq && (
                          <span
                            className="badge"
                            style={{
                              fontSize: '0.66rem',
                              padding: '1px 6px',
                              backgroundColor: 'var(--status-qaza, #F59E0B)',
                              color: '#ffffff',
                            }}
                          >
                            Qaza Due
                          </span>
                        )}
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
                        className={clsx('btn btn-sm', isAda ? 'btn-ada' : 'btn-outline')}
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