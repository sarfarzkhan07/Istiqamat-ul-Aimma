import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import {
  SunniMadhhab,
  CalculationMethod,
  HighLatitudeRule,
  DailyPrayerTimesResult,
} from '../../core/prayerEngine/types';
import { calculatePrayerTimes } from '../../core/prayerEngine/prayerEngine';
import { gregorianToHijri } from '../../utils/hijriCalendar';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  Calendar as CalendarIcon,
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
  Info,
  X,
} from 'lucide-react';

export interface PrayerCalendarViewProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  locationName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  madhhab: SunniMadhhab;
  calculationMethod: CalculationMethod;
  highLatitudeRule?: HighLatitudeRule;
  timeFormat?: '12h' | '24h';
  onClose?: () => void;
  isCompact?: boolean;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_SHORT_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const PrayerCalendarView: React.FC<PrayerCalendarViewProps> = ({
  selectedDate,
  onSelectDate,
  locationName,
  latitude,
  longitude,
  timezone,
  madhhab,
  calculationMethod,
  highLatitudeRule = 'TwilightAngle',
  timeFormat = '12h',
  onClose,
  isCompact = false,
}) => {
  // Calendar viewing month/year state (allows browsing any month or year)
  const [viewYear, setViewYear] = useState<number>(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(selectedDate.getMonth() + 1); // 1-12

  // Calendar toggle state: closed by default, opens only on explicit user action
  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false);

  // Custom month menu dropdown state & click-outside ref
  const [isMonthMenuOpen, setIsMonthMenuOpen] = useState<boolean>(false);
  const monthMenuRef = useRef<HTMLDivElement>(null);

  // Sync viewing month/year when selectedDate prop changes
  useEffect(() => {
    setViewYear(selectedDate.getFullYear());
    setViewMonth(selectedDate.getMonth() + 1);
  }, [selectedDate]);

  // Click outside to close month dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (monthMenuRef.current && !monthMenuRef.current.contains(e.target as Node)) {
        setIsMonthMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isMonthMenuOpen) {
          setIsMonthMenuOpen(false);
        } else if (isCalendarOpen) {
          setIsCalendarOpen(false);
        } else if (onClose) {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMonthMenuOpen, isCalendarOpen, onClose]);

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
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth() + 1);
    onSelectDate(today);
  };

  const handleSelectDay = (year: number, month: number, day: number) => {
    const newDate = new Date(year, month - 1, day, 12, 0, 0);
    onSelectDate(newDate);
    // If clicking a date from adjacent month filler, update view to that month
    if (year !== viewYear || month !== viewMonth) {
      setViewYear(year);
      setViewMonth(month);
    }
  };



  // Build the calendar days matrix
  const calendarCells = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const firstDayOfWeek = new Date(viewYear, viewMonth - 1, 1).getDay(); // 0 (Sun) to 6 (Sat)
    const prevMonthDays = new Date(viewYear, viewMonth - 1, 0).getDate();

    const cells: Array<{
      day: number;
      month: number;
      year: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSelected: boolean;
      hijriDay?: number;
    }> = [];

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    const selectedStr = `${selectedDate.getFullYear()}-${selectedDate.getMonth() + 1}-${selectedDate.getDate()}`;

    // Prev month padding cells
    const prevYear = viewMonth === 1 ? viewYear - 1 : viewYear;
    const prevMonthNum = viewMonth === 1 ? 12 : viewMonth - 1;
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const cellDateStr = `${prevYear}-${prevMonthNum}-${dayNum}`;
      cells.push({
        day: dayNum,
        month: prevMonthNum,
        year: prevYear,
        isCurrentMonth: false,
        isToday: cellDateStr === todayStr,
        isSelected: cellDateStr === selectedStr,
      });
    }

    // Current month cells
    for (let d = 1; d <= daysInMonth; d++) {
      const cellDateStr = `${viewYear}-${viewMonth}-${d}`;
      let hijriDay: number | undefined;
      try {
        const h = gregorianToHijri(new Date(viewYear, viewMonth - 1, d, 12, 0, 0));
        hijriDay = h.day;
      } catch {
        hijriDay = undefined;
      }

      cells.push({
        day: d,
        month: viewMonth,
        year: viewYear,
        isCurrentMonth: true,
        isToday: cellDateStr === todayStr,
        isSelected: cellDateStr === selectedStr,
        hijriDay,
      });
    }

    // Next month padding cells to complete full grid (multiples of 7)
    const totalCells = Math.ceil(cells.length / 7) * 7;
    const remaining = totalCells - cells.length;
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear;
    const nextMonthNum = viewMonth === 12 ? 1 : viewMonth + 1;
    for (let d = 1; d <= remaining; d++) {
      const cellDateStr = `${nextYear}-${nextMonthNum}-${d}`;
      cells.push({
        day: d,
        month: nextMonthNum,
        year: nextYear,
        isCurrentMonth: false,
        isToday: cellDateStr === todayStr,
        isSelected: cellDateStr === selectedStr,
      });
    }

    return cells;
  }, [viewYear, viewMonth, selectedDate]);

  // Mid-month Hijri info for header label
  const midMonthHijriLabel = useMemo(() => {
    try {
      const midDate = new Date(viewYear, viewMonth - 1, 15, 12, 0, 0);
      const h = gregorianToHijri(midDate);
      return `${h.monthName} ${h.year} AH`;
    } catch {
      return '';
    }
  }, [viewYear, viewMonth]);

  // Selected Date's Prayer Calculation Timetable (using existing calculation engine)
  const selectedTimetable = useMemo<DailyPrayerTimesResult>(() => {
    return calculatePrayerTimes({
      date: selectedDate,
      latitude,
      longitude,
      timezone,
      options: {
        madhhab,
        calculationMethod,
        highLatitudeRule,
        timeFormat,
      },
    });
  }, [selectedDate, latitude, longitude, timezone, madhhab, calculationMethod, highLatitudeRule, timeFormat]);



  // Helper icon for prayer slot - Identical to Daily Timetable View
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
        return <Clock size={19} />;
    }
  };

  if (isCompact) {
    return (
      <div className="prayer-calendar-compact">
        <Card className="calendar-selector-card pt-timetable-card">
          {/* Month Header & Controls */}
          <div className="pt-timetable-header calendar-compact-header">
            <div className="pt-timetable-header-left calendar-header-selects-container">
              <div className="pt-timetable-header-icon calendar-header-icon-mini">
                <CalendarIcon size={16} />
              </div>
              <div className="calendar-custom-month-picker" ref={monthMenuRef}>
                <button
                  type="button"
                  className={`calendar-month-trigger-btn ${isMonthMenuOpen ? 'active' : ''}`}
                  onClick={() => setIsMonthMenuOpen((prev) => !prev)}
                  aria-expanded={isMonthMenuOpen}
                  title="Select Month"
                >
                  <span>{MONTH_NAMES[viewMonth - 1]}</span>
                  <ChevronDown
                    size={14}
                    className={`calendar-month-trigger-icon ${isMonthMenuOpen ? 'open' : ''}`}
                  />
                </button>

                {isMonthMenuOpen && (
                  <div className="calendar-month-dropdown-menu">
                    {MONTH_SHORT_NAMES.map((shortName, idx) => {
                      const isSelected = viewMonth === idx + 1;
                      return (
                        <button
                          key={shortName}
                          type="button"
                          className={`calendar-month-card-btn ${isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            setViewMonth(idx + 1);
                            setIsMonthMenuOpen(false);
                          }}
                          title={MONTH_NAMES[idx]}
                          aria-label={MONTH_NAMES[idx]}
                        >
                          <span className="calendar-month-card-name">{shortName}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-timetable-header-right">
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  className="btn-icon btn-icon-sm"
                  onClick={handlePrevMonth}
                  title="Previous Month"
                  aria-label="Previous Month"
                  style={{ width: '28px', height: '28px' }}
                >
                  <ChevronLeft size={14} />
                </button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGoToToday}
                  style={{ padding: '0 8px', height: '28px', fontSize: '0.74rem' }}
                >
                  Today
                </Button>
                <button
                  type="button"
                  className="btn-icon btn-icon-sm"
                  onClick={handleNextMonth}
                  title="Next Month"
                  aria-label="Next Month"
                  style={{ width: '28px', height: '28px' }}
                >
                  <ChevronRight size={14} />
                </button>
                {onClose && (
                  <button
                    type="button"
                    className="btn-icon btn-icon-sm"
                    onClick={onClose}
                    title="Close Calendar (Esc)"
                    aria-label="Close Calendar"
                    style={{ width: '28px', height: '28px' }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Weekday Row */}
          <div className="calendar-weekdays-grid">
            {WEEKDAY_NAMES.map((d) => (
              <div key={d} className="calendar-weekday-cell">
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="calendar-days-grid">
            {calendarCells.map((cell, idx) => {
              const cellClasses = [
                'calendar-day-btn',
                !cell.isCurrentMonth ? 'other-month' : '',
                cell.isToday ? 'is-today' : '',
                cell.isSelected ? 'is-selected' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={`${cell.year}-${cell.month}-${cell.day}-${idx}`}
                  type="button"
                  className={cellClasses}
                  onClick={() => handleSelectDay(cell.year, cell.month, cell.day)}
                  aria-label={`${cell.day} ${MONTH_NAMES[cell.month - 1]} ${cell.year}`}
                  aria-pressed={cell.isSelected}
                >
                  <span className="calendar-day-num">{cell.day}</span>
                  {cell.isToday && <span className="calendar-today-dot" />}
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="prayer-calendar-experience">
      {/* 2-Column Responsive Layout: Calendar Date Selector & Selected Date Timetable */}
      <div className={`prayer-calendar-layout ${!isCalendarOpen ? 'calendar-collapsed' : ''}`}>
        {/* ========================================================================= */}
        {/* COLUMN 1: INTERACTIVE DATE CALENDAR (Only displayed when opened)          */}
        {/* ========================================================================= */}
        {isCalendarOpen && (
          <Card className="calendar-selector-card pt-timetable-card">
            {/* Month Header & Controls */}
            <div className="pt-timetable-header calendar-compact-header">
              <div className="pt-timetable-header-left calendar-header-selects-container">
                <div className="pt-timetable-header-icon calendar-header-icon-mini">
                  <CalendarIcon size={16} />
                </div>
                <div className="calendar-custom-month-picker" ref={monthMenuRef}>
                  <button
                    type="button"
                    className={`calendar-month-trigger-btn ${isMonthMenuOpen ? 'active' : ''}`}
                    onClick={() => setIsMonthMenuOpen((prev) => !prev)}
                    aria-expanded={isMonthMenuOpen}
                    title="Select Month"
                  >
                    <span>{MONTH_NAMES[viewMonth - 1]}</span>
                    <ChevronDown
                      size={14}
                      className={`calendar-month-trigger-icon ${isMonthMenuOpen ? 'open' : ''}`}
                    />
                  </button>

                  {isMonthMenuOpen && (
                    <div className="calendar-month-dropdown-menu">
                      {MONTH_SHORT_NAMES.map((shortName, idx) => {
                        const isSelected = viewMonth === idx + 1;
                        return (
                          <button
                            key={shortName}
                            type="button"
                            className={`calendar-month-card-btn ${isSelected ? 'selected' : ''}`}
                            onClick={() => {
                              setViewMonth(idx + 1);
                              setIsMonthMenuOpen(false);
                            }}
                            title={MONTH_NAMES[idx]}
                            aria-label={MONTH_NAMES[idx]}
                          >
                            <span className="calendar-month-card-name">{shortName}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-timetable-header-right">
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <button
                    type="button"
                    className="btn-icon btn-icon-sm"
                    onClick={handlePrevMonth}
                    title="Previous Month"
                    aria-label="Previous Month"
                    style={{ width: '28px', height: '28px' }}
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGoToToday}
                    style={{ padding: '0 8px', height: '28px', fontSize: '0.74rem' }}
                  >
                    Today
                  </Button>
                  <button
                    type="button"
                    className="btn-icon btn-icon-sm"
                    onClick={handleNextMonth}
                    title="Next Month"
                    aria-label="Next Month"
                    style={{ width: '28px', height: '28px' }}
                  >
                    <ChevronRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon btn-icon-sm"
                    onClick={() => setIsCalendarOpen(false)}
                    title="Close Calendar"
                    aria-label="Close Calendar"
                    style={{ width: '28px', height: '28px' }}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Weekday Row */}
            <div className="calendar-weekdays-grid">
              {WEEKDAY_NAMES.map((d) => (
                <div key={d} className="calendar-weekday-cell">
                  {d}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="calendar-days-grid">
              {calendarCells.map((cell, idx) => {
                const cellClasses = [
                  'calendar-day-btn',
                  !cell.isCurrentMonth ? 'other-month' : '',
                  cell.isToday ? 'is-today' : '',
                  cell.isSelected ? 'is-selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={`${cell.year}-${cell.month}-${cell.day}-${idx}`}
                    type="button"
                    className={cellClasses}
                    onClick={() => handleSelectDay(cell.year, cell.month, cell.day)}
                    aria-label={`${cell.day} ${MONTH_NAMES[cell.month - 1]} ${cell.year}`}
                    aria-pressed={cell.isSelected}
                  >
                    <span className="calendar-day-num">{cell.day}</span>
                    {cell.isToday && <span className="calendar-today-dot" />}
                  </button>
                );
              })}
            </div>
          </Card>
        )}

        {/* ========================================================================= */}
        {/* COLUMN 2: SELECTED DATE PRAYER TIMETABLE                                 */}
        {/* ========================================================================= */}
        <Card className="selected-timetable-card pt-timetable-card">
          {/* Card Header */}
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

          {/* Timetable List */}
          <div className="pt-prayer-rows-container">
            {selectedTimetable.prayers.map((prayer) => {
              const isProhibited = prayer.isProhibited;

              return (
                <div
                  key={prayer.key}
                  className={`pt-prayer-row ${isProhibited ? 'is-prohibited' : ''}`}
                >
                  {/* Left Section: Icon + Prayer Name */}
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

                  {/* Right Section: Formatted Time + Window End */}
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
      </div>
    </div>
  );
};
