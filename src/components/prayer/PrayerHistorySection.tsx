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
  XCircle,
  Plane,
  RotateCcw,
  Check,
  X,
  RefreshCw,
  Clock,
  Sparkles,
} from 'lucide-react';
import clsx from 'clsx';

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
  } catch {}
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
    return false;
  });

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

  // Auto-scroll Year menu to current selected year when opened
  useEffect(() => {
    if (isYearMenuOpen && selectedYearRef.current) {
      selectedYearRef.current.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
  }, [isYearMenuOpen]);

  const viewYear = propViewYear ?? internalViewYear;
  const viewMonth = propViewMonth ?? internalViewMonth;

  // Persist calendar state so user always returns to the exact date, month, year & open state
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
    } catch {}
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

  const getCalculatedTime = (key: string) => {
    if (!selectedTimetable) return '--:--';
    const p = selectedTimetable.prayers.find((x) => x.key === key);
    return p ? p.timeFormatted : '--:--';
  };

  // Build Calendar Matrix
  const calendarCells = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const firstDayOfWeek = new Date(viewYear, viewMonth - 1, 1).getDay(); // 0 (Sun) to 6 (Sat)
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      {/* Separate Big Card containing the 4 small cards */}
      <div className="history-summary-parent-card">
        <div className="history-compact-stats-grid">
          <div className="history-small-stat-card">
            <div className="history-small-stat-icon-wrap">
              <CheckCircle2 size={14} style={{ color: 'var(--brand-primary)' }} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--brand-primary)' }}>
              {monthSummary.ada}
            </div>
            <span className="history-small-stat-title">Ada</span>
          </div>

          <div className="history-small-stat-card">
            <div className="history-small-stat-icon-wrap">
              <RotateCcw size={14} style={{ color: 'var(--brand-primary)' }} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--brand-primary)' }}>
              {monthSummary.missed}
            </div>
            <span className="history-small-stat-title">Qaza</span>
          </div>

          <div className="history-small-stat-card">
            <div className="history-small-stat-icon-wrap">
              <Plane size={14} style={{ color: 'var(--brand-primary)' }} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--brand-primary)' }}>
              {monthSummary.safarQaza}
            </div>
            <span className="history-small-stat-title">Safar</span>
          </div>

          <div className="history-small-stat-card">
            <div className="history-small-stat-icon-wrap">
              <RotateCcw size={14} style={{ color: 'var(--brand-primary)' }} />
            </div>
            <div className="history-small-stat-value" style={{ color: 'var(--brand-primary)' }}>
              {monthSummary.qazaRemaining}
            </div>
            <span className="history-small-stat-title">Qaza Balance</span>
          </div>
        </div>
      </div>

      {/* Unified Daily Prayer Chart Card with Integrated Calendar Option */}
      <div className="history-calendar-layout">
        <div className="history-daily-chart-card">
          <div className="history-daily-header">
            <h3 className="history-daily-title">
              Daily Prayer Chart
            </h3>

            <div className="history-daily-header-actions">
              <button
                type="button"
                className={clsx('history-calendar-toggle-btn', isCalendarOpen && 'active')}
                onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                title={isCalendarOpen ? 'Hide Calendar' : 'Show Calendar'}
                aria-expanded={isCalendarOpen}
              >
                <Calendar size={15} style={{ color: isCalendarOpen ? 'var(--brand-primary)' : 'inherit' }} />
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
              >
                <span style={{ color: 'var(--brand-primary)' }}>{dateSummary.ada}</span>
                <span>/ 5 Ada Completed</span>
              </div>
            </div>
          </div>

          {/* Integrated Calendar inside Daily Prayer Chart Card */}
          {isCalendarOpen && (
            <div className="history-inline-calendar-section">
              {/* Calendar Header with Month & Year Selectors */}
              <div className="history-calendar-header-strip">
                <div className="history-calendar-selects-group">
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

                <div className="history-calendar-nav-group">
                  <button
                    type="button"
                    className="btn-icon btn-icon-sm"
                    onClick={handlePrevMonth}
                    title="Previous Month"
                    aria-label="Previous Month"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={handleGoToToday}
                    className={clsx(
                      'history-calendar-today-btn',
                      isToday ? 'is-current-today' : 'is-jump-to-today'
                    )}
                    title={isToday ? "Today (You are on today's date)" : "Click to jump to Today's date (Aaj ki date par jayein)"}
                    aria-label="Jump to Today's date"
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
                  >
                    <ChevronRight size={16} />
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
              <div className="history-calendar-legend">
                <div className="legend-item">
                  <span className="history-dot dot-ada" />
                  <span>Ada</span>
                </div>
                <div className="legend-item">
                  <span className="history-dot dot-qaza" />
                  <span>Qaza</span>
                </div>
                <div className="legend-item">
                  <span className="history-dot dot-safar" />
                  <span>Safar</span>
                </div>
              </div>
            </div>
          )}

          <div className="history-daily-summary-strip">
            <div className="history-summary-pill">
              <span className="label" style={{ color: 'var(--brand-primary)', fontSize: '0.72rem' }}>Ada</span>
              <span className="val" style={{ color: 'var(--brand-primary)', fontSize: '1.05rem' }}>{dateSummary.ada}</span>
            </div>
            <div className="history-summary-pill">
              <span className="label" style={{ color: 'var(--status-missed, #ef4444)', fontSize: '0.72rem' }}>Qaza</span>
              <span className="val" style={{ color: 'var(--status-missed, #ef4444)', fontSize: '1.05rem' }}>{dateSummary.qaza + dateSummary.missed}</span>
            </div>
            <div className="history-summary-pill">
              <span className="label" style={{ color: 'var(--status-safar)', fontSize: '0.72rem' }}>Safar</span>
              <span className="val" style={{ color: 'var(--status-safar)', fontSize: '1.05rem' }}>{dateSummary.safar + dateSummary.safarQaza}</span>
            </div>
          </div>

          <div className="history-prayer-rows-container">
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
                <div key={prayer.id} className={cardClasses}>
                  <div className="history-prayer-card-main-row">
                    <div className="history-prayer-info-left">
                      <div className="history-prayer-avatar">
                        <Clock size={14} />
                      </div>

                      <span className="history-prayer-name">
                        {prayer.name}
                      </span>
                    </div>

                    <div className="history-prayer-actions-group">
                      <button
                        className={clsx('btn btn-sm', isAda ? 'btn-primary' : 'btn-outline')}
                        style={{ padding: '3px 9px', height: '26px', fontSize: '0.8rem', borderRadius: '6px' }}
                        onClick={() => setPrayerStatus(selectedDateStr, prayer.id, isAda ? 'NONE' : 'ADA')}
                        title="Mark as Ada"
                      >
                        <Check size={12} /> Ada
                      </button>

                      <button
                        className={clsx('btn btn-sm', (isQaza || isMissed) ? 'btn-qaza' : 'btn-outline')}
                        style={{ padding: '3px 9px', height: '26px', fontSize: '0.8rem', borderRadius: '6px' }}
                        onClick={() => setPrayerStatus(selectedDateStr, prayer.id, (isQaza || isMissed) ? 'NONE' : 'QAZA')}
                        title="Mark as Qaza"
                      >
                        <RefreshCw size={11} /> Qaza
                      </button>

                      <button
                        className={clsx('btn btn-sm', isSafar ? 'btn-safar' : 'btn-outline')}
                        style={{ padding: '3px 9px', height: '26px', fontSize: '0.8rem', borderRadius: '6px' }}
                        onClick={() => setPrayerStatus(selectedDateStr, prayer.id, isSafar ? 'NONE' : 'SAFAR')}
                        title="Mark as Safar (Travel prayer)"
                      >
                        <Plane size={12} /> Safar
                      </button>

                      {isMarked && (
                        <button
                          className="btn btn-sm btn-ghost"
                          style={{ padding: '3px 6px', height: '26px', color: 'var(--text-muted)' }}
                          onClick={() => setPrayerStatus(selectedDateStr, prayer.id, 'NONE')}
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
