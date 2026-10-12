import React, { useState, useEffect } from 'react';
import { Card } from '../../components/common/Card';
import { useCalendarStore } from '../../stores/useCalendarStore.js';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Calendar,
  Check,
  X,
} from 'lucide-react';

// Authentic Urdu month names corresponding to Hijri lunar months
const URDU_HIJRI_MONTHS: Record<number, string> = {
  1: 'محرم',
  2: 'صفر',
  3: 'ربیع الاول',
  4: 'ربیع الثانی',
  5: 'جمادی الاولیٰ',
  6: 'جمادی الثانی',
  7: 'رجب',
  8: 'شعبان',
  9: 'رمضان',
  10: 'شوال',
  11: 'ذی القعدہ',
  12: 'ذی الحجہ',
};

export const CalendarPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentYear,
    currentMonth,
    calendarGrid,
    setMonth,
    nextMonth,
    prevMonth,
    resetToToday,
  } = useCalendarStore();

  const todayDateObj = new Date();
  const todayStr = todayDateObj.toISOString().slice(0, 10);
  const todayYear = todayDateObj.getFullYear();
  const todayMonth = todayDateObj.getMonth() + 1;
  const todayDay = todayDateObj.getDate();
  const todayDayOfWeek = todayDateObj.getDay();

  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);
  const [openDropdown, setOpenDropdown] = useState<'day' | 'month' | 'year' | null>(null);

  useEffect(() => {
    const handleOutside = (e: Event) => {
      if (!(e.target as HTMLElement).closest('.calendar-quick-selector')) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, []);

  // Auto-scroll to selected item when dropdown opens (centered in view)
  useEffect(() => {
    if (openDropdown) {
      const timer = setTimeout(() => {
        const activeItem = document.querySelector('.calendar-dropdown-item.is-selected');
        if (activeItem) {
          activeItem.scrollIntoView({ block: 'center' });
        }
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [openDropdown]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const SHORT_MONTH_NAMES = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Comprehensive calendar year options (1930 - 2075+)
  const START_YEAR = Math.min(1930, currentYear - 10);
  const END_YEAR = Math.max(2075, currentYear + 10);
  const yearOptions = Array.from({ length: END_YEAR - START_YEAR + 1 }, (_, i) => START_YEAR + i);

  // Dynamic days in currently selected month and year
  const daysInCurrentMonth = new Date(currentYear, currentMonth, 0).getDate();
  const selectedDayNum = selectedDateStr ? Number(selectedDateStr.split('-')[2]) : 1;
  const selectedDateObj = new Date(currentYear, currentMonth - 1, selectedDayNum);
  const selectedDayShortName = WEEKDAY_SHORT[selectedDateObj.getDay()];

  const handleDayChange = (newDay: number) => {
    const formattedDate = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(newDay).padStart(2, '0')}`;
    setSelectedDateStr(formattedDate);
  };

  const handleMonthChange = (newMonth: number) => {
    setMonth(currentYear, newMonth);
    const maxDays = new Date(currentYear, newMonth, 0).getDate();
    const safeDay = Math.min(selectedDayNum, maxDays);
    const formattedDate = `${currentYear}-${String(newMonth).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
    setSelectedDateStr(formattedDate);
  };

  const handleYearChange = (newYear: number) => {
    setMonth(newYear, currentMonth);
    const maxDays = new Date(newYear, currentMonth, 0).getDate();
    const safeDay = Math.min(selectedDayNum, maxDays);
    const formattedDate = `${newYear}-${String(currentMonth).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
    setSelectedDateStr(formattedDate);
  };

  // Active Hijri month for currently running / selected date (single month only, no future/upcoming month)
  const activeDayData =
    calendarGrid.days.find((d) => d.gregorianDate === selectedDateStr) ||
    calendarGrid.days.find((d) => d.gregorianDate === todayStr) ||
    calendarGrid.days[0];
  const activeHijriMonth = activeDayData?.monthName || calendarGrid.days[0]?.monthName || 'Rabi-us-Sani';
  const activeHijriYear = activeDayData?.year || 1448;
  const hijriMonthLabel = `${activeHijriMonth} ${activeHijriYear} AH`;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-6)',
        maxWidth: 1200,
        margin: '0 auto',
        width: '100%',
        boxSizing: 'border-box',
        padding: '0 2px',
      }}
    >
      {/* 1. Centered Islamic Calendar Title Card with Quick Close Action */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          position: 'relative',
        }}
      >
        <div className="calendar-title-badge-card">
          <Calendar size={22} style={{ color: 'var(--brand-gold)' }} />
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(1.35rem, 3.2vw, 1.8rem)',
              fontWeight: 800,
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
            }}
          >
            Islamic Calendar
          </h1>
        </div>

        {/* Quick Close Button — Restores Previous Page or Sanctuary Dashboard */}
        <button
          type="button"
          onClick={() => {
            const returnPath = sessionStorage.getItem('lastNonCalendarPath');
            if (returnPath && returnPath !== '/calendar') {
              navigate(returnPath);
            } else if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate('/');
            }
          }}
          aria-label="Close Calendar"
          title="Close Calendar"
          style={{
            position: 'absolute',
            right: 0,
            width: 38,
            height: 38,
            borderRadius: '50%',
            backgroundColor: 'var(--bg-surface)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary)',
            boxShadow: 'var(--neu-shadow-raised-sm)',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <X size={18} strokeWidth={2.4} />
        </button>
      </div>

      {/* Monthly Calendar Card — Fitted completely within card boundaries without edge clipping */}
      <Card style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', overflow: 'hidden', padding: 'clamp(14px, 2vw, 24px)' }}>
        {/* Month Header, Selectors & Navigation Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 'var(--space-5)',
            paddingBottom: 'var(--space-4)',
            borderBottom: '1px solid var(--border-subtle)',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* Left: Hijri Month Badge & Gregorian Month Title in Neumorphic Card */}
          <div className="calendar-header-title-card">
            <span
              style={{
                color: 'var(--brand-gold)',
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                display: 'block',
              }}
            >
              {hijriMonthLabel}
            </span>
            <h2
              style={{
                fontSize: '1.38rem',
                fontWeight: 800,
                margin: 0,
                color: 'var(--text-primary)',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              {monthNames[currentMonth - 1]} {currentYear}
            </h2>
          </div>

          {/* Right: Quick Month Navigation (Prev, Today, Next) */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous Month"
              title="Previous Month"
              style={{
                padding: '7px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface)',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.84rem',
                fontWeight: 600,
                boxShadow: 'var(--neu-shadow-raised-sm)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                transition: 'all 0.15s ease',
              }}
            >
              <ChevronLeft size={16} />
              <span className="hidden sm:inline">Prev</span>
            </button>

            <button
              type="button"
              onClick={() => {
                resetToToday();
                setSelectedDateStr(todayStr);
              }}
              aria-label="Reset to Today"
              title="Reset to Today"
              style={{
                padding: '7px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface)',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.84rem',
                fontWeight: 600,
                boxShadow: 'var(--neu-shadow-raised-sm)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                transition: 'all 0.15s ease',
              }}
            >
              <RotateCcw size={13} />
              <span>Today</span>
            </button>

            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next Month"
              title="Next Month"
              style={{
                padding: '7px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface)',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.84rem',
                fontWeight: 600,
                boxShadow: 'var(--neu-shadow-raised-sm)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                transition: 'all 0.15s ease',
              }}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Compact Single-Line Date Selector Capsule with Custom Neumorphic Popover Lists */}
        <div
          className="calendar-quick-selector"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 'var(--space-3)',
            width: '100%',
            position: 'relative',
          }}
        >
          <div
            style={{
              padding: '4px 8px',
              backgroundColor: 'var(--bg-surface-elevated)',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              outline: 'none',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              maxWidth: '100%',
              boxSizing: 'border-box',
              position: 'relative',
              transform: 'none',
              transition: 'none',
            }}
          >
            {/* 1. Date Selector Button */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenDropdown((prev) => (prev === 'day' ? null : 'day'));
                }}
                aria-label="Select Date"
                title="Select Date"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 9px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: openDropdown === 'day' ? 'var(--bg-surface-hover)' : 'var(--bg-surface)',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  boxShadow: 'var(--neu-shadow-raised-sm)',
                  cursor: 'pointer',
                  height: 28,
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 800 }}>Date:</span>
                <span>{selectedDayNum} ({selectedDayShortName})</span>
                <ChevronDown size={12} style={{ color: 'var(--text-muted)', transform: openDropdown === 'day' ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
              </button>

              {/* Day Dropdown List with Single Weekday Header */}
              {openDropdown === 'day' && (
                <div
                  className="calendar-dropdown-menu"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    zIndex: 100,
                    width: 252,
                    padding: '8px',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Title */}
                  <div
                    style={{
                      fontSize: '0.70rem',
                      fontWeight: 800,
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      textAlign: 'center',
                      padding: '2px 4px 6px',
                      borderBottom: '1px solid var(--border-subtle)',
                      marginBottom: 6,
                    }}
                  >
                    Select Date ({SHORT_MONTH_NAMES[currentMonth - 1]} {currentYear})
                  </div>

                  {/* Single Weekday Header Row (Sun, Mon, Tue, Wed, Thu, Fri, Sat — only once!) */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(7, 1fr)',
                      gap: 3,
                      marginBottom: 5,
                      textAlign: 'center',
                    }}
                  >
                    {WEEKDAY_SHORT.map((wd, idx) => {
                      const isTodayDay = idx === todayDayOfWeek && currentYear === todayYear && currentMonth === todayMonth;
                      return (
                        <div
                          key={wd}
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            color: isTodayDay ? 'var(--brand-primary)' : 'var(--text-muted)',
                            textTransform: 'uppercase',
                            padding: '2px 0',
                          }}
                        >
                          {wd}
                        </div>
                      );
                    })}
                  </div>

                  {/* 7-Column Date Grid */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(7, 1fr)',
                      gap: 3,
                    }}
                  >
                    {/* Empty cells for leading days of previous month */}
                    {Array.from({ length: new Date(currentYear, currentMonth - 1, 1).getDay() }).map((_, i) => (
                      <div key={`empty-${i}`} style={{ width: 30, height: 30 }} />
                    ))}

                    {/* Day Number Buttons */}
                    {Array.from({ length: daysInCurrentMonth }, (_, i) => i + 1).map((d) => {
                      const isSel = d === selectedDayNum;
                      const isDToday = currentYear === todayYear && currentMonth === todayMonth && d === todayDay;

                      return (
                        <button
                          key={d}
                          type="button"
                          className={isSel ? 'selected-dropdown-item' : ''}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDayChange(d);
                            setOpenDropdown(null);
                          }}
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 'var(--radius-md, 8px)',
                            border: 'none',
                            outline: 'none',
                            backgroundColor: isSel
                              ? 'var(--brand-primary)'
                              : isDToday
                              ? 'rgba(16, 185, 129, 0.16)'
                              : 'var(--bg-surface)',
                            color: isSel
                              ? '#ffffff'
                              : isDToday
                              ? 'var(--brand-primary)'
                              : 'var(--text-primary)',
                            fontSize: '0.80rem',
                            fontWeight: isSel || isDToday ? 800 : 600,
                            boxShadow: isSel ? 'var(--neu-shadow-raised-md)' : 'var(--neu-shadow-raised-sm)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.12s ease',
                            padding: 0,
                          }}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Month Selector Button */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenDropdown((prev) => (prev === 'month' ? null : 'month'));
                }}
                aria-label="Select Month"
                title="Select Month"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 9px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: openDropdown === 'month' ? 'var(--bg-surface-hover)' : 'var(--bg-surface)',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  boxShadow: 'var(--neu-shadow-raised-sm)',
                  cursor: 'pointer',
                  height: 28,
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 800 }}>Month:</span>
                <span>{SHORT_MONTH_NAMES[currentMonth - 1]}</span>
                <ChevronDown size={12} style={{ color: 'var(--text-muted)', transform: openDropdown === 'month' ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
              </button>

              {/* Month Dropdown List */}
              {openDropdown === 'month' && (
                <div
                  className="calendar-dropdown-menu"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 100,
                    width: 210,
                  }}
                >
                  <div style={{ fontSize: '0.70rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '4px 8px 6px', borderBottom: '1px solid var(--border-subtle)', marginBottom: 4 }}>
                    Select Month ({currentYear})
                  </div>
                  {SHORT_MONTH_NAMES.map((name, idx) => {
                    const mNum = idx + 1;
                    const isSel = mNum === currentMonth;
                    return (
                      <button
                        key={name}
                        type="button"
                        className={`calendar-dropdown-item ${isSel ? 'is-selected selected-dropdown-item' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMonthChange(mNum);
                          setOpenDropdown(null);
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: 6,
                              backgroundColor: isSel ? 'var(--brand-primary)' : 'var(--bg-surface)',
                              color: isSel ? '#ffffff' : 'var(--text-primary)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                            }}
                          >
                            {mNum < 10 ? `0${mNum}` : mNum}
                          </span>
                          <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{name}</span>
                          <span style={{ fontSize: '0.74rem', color: isSel ? 'var(--brand-primary)' : 'var(--text-muted)' }}>
                            {monthNames[idx]}
                          </span>
                        </div>
                        {isSel && <Check size={14} style={{ color: 'var(--brand-primary)', flexShrink: 0 }} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. Year Selector Button */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenDropdown((prev) => (prev === 'year' ? null : 'year'));
                }}
                aria-label="Select Year"
                title="Select Year"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 9px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: openDropdown === 'year' ? 'var(--bg-surface-hover)' : 'var(--bg-surface)',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  boxShadow: 'var(--neu-shadow-raised-sm)',
                  cursor: 'pointer',
                  height: 28,
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 800 }}>Year:</span>
                <span>{currentYear}</span>
                <ChevronDown size={12} style={{ color: 'var(--text-muted)', transform: openDropdown === 'year' ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
              </button>

              {/* Year Dropdown List */}
              {openDropdown === 'year' && (
                <div
                  className="calendar-dropdown-menu"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    zIndex: 100,
                    width: 170,
                  }}
                >
                  <div style={{ fontSize: '0.70rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '4px 8px 6px', borderBottom: '1px solid var(--border-subtle)', marginBottom: 4 }}>
                    Select Year
                  </div>
                  {yearOptions.map((yr) => {
                    const isSel = yr === currentYear;
                    const isCurrentYr = yr === todayYear;

                    return (
                      <button
                        key={yr}
                        type="button"
                        className={`calendar-dropdown-item ${isSel ? 'is-selected selected-dropdown-item' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleYearChange(yr);
                          setOpenDropdown(null);
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <span style={{ fontSize: '0.84rem', fontWeight: isSel ? 800 : 600 }}>{yr}</span>
                          {isCurrentYr && (
                            <span
                              style={{
                                fontSize: '0.64rem',
                                padding: '1px 5px',
                                borderRadius: 999,
                                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                                color: 'var(--brand-primary)',
                                fontWeight: 700,
                              }}
                            >
                              Now
                            </span>
                          )}
                        </div>
                        {isSel && <Check size={14} style={{ color: 'var(--brand-primary)', flexShrink: 0 }} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Days of Week Header — Neumorphic card pills matching date grid columns with current day highlight */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: 'clamp(4px, 1vw, 8px)',
            marginBottom: 'clamp(6px, 1vw, 10px)',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, idx) => {
            const isTodayDay = idx === todayDayOfWeek;
            return (
              <div
                key={d}
                className={`calendar-weekday-cell card card-compact ${isTodayDay ? 'is-today card-highlight' : ''}`}
                style={{
                  border: 'none',
                  outline: 'none',
                }}
              >
                {d}
              </div>
            );
          })}
        </div>

        {/* Calendar Grid — Uses minmax(0, 1fr) so grid never expands past card boundaries */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: 'clamp(4px, 1vw, 8px)',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* Empty offset padding cells for previous month remainder */}
          {Array.from({ length: calendarGrid.firstDayOfWeek }).map((_, i) => (
            <div
              key={`empty-${i}`}
              style={{
                minHeight: 'clamp(76px, 9vw, 92px)',
                backgroundColor: 'transparent',
              }}
            />
          ))}

          {/* Calendar Day Boxes — Numbers and text distinctly separated with prominent Today highlight */}
          {calendarGrid.days.map((day) => {
            const isToday = day.gregorianDate === todayStr;
            const isSelected = selectedDateStr === day.gregorianDate;
            const gregDayNum = Number(day.gregorianDate.split('-')[2]);
            const urduMonth = URDU_HIJRI_MONTHS[day.month] || day.monthNameArabic;

            return (
              <div
                key={day.gregorianDate}
                className={`calendar-day-cell card card-compact ${isToday ? 'is-today card-highlight' : ''} ${isSelected ? 'is-selected' : ''}`}
                onClick={() => setSelectedDateStr(day.gregorianDate)}
                style={{
                  minHeight: 'clamp(74px, 9vw, 88px)',
                  padding: '6px 2px 5px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  boxSizing: 'border-box',
                  width: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  border: 'none',
                  outline: 'none',
                }}
                title={`${gregDayNum} ${monthNames[currentMonth - 1]} ${currentYear} | ${day.day} ${day.monthName} ${day.year} AH (${urduMonth}) ${day.event ? `• ${day.event}` : ''}`}
              >
                {/* 1. Gregorian Day Number (Original color preserved: var(--text-primary)) */}
                <span
                  style={{
                    fontSize: 'var(--text-sm)',
                    fontWeight: isToday ? 'var(--weight-bold)' : 'normal',
                    color: 'var(--text-primary)',
                    lineHeight: 1.2,
                  }}
                >
                  {gregDayNum}
                </span>

                {/* 2. Hijri Day Number (Original gold color preserved: var(--text-gold)) */}
                <span
                  style={{
                    fontSize: '0.86rem',
                    fontWeight: 'var(--weight-semibold)',
                    color: 'var(--text-gold)',
                    lineHeight: 1.15,
                  }}
                >
                  {day.day}
                </span>

                {/* 3. Urdu Month Name (Original gold color preserved: var(--text-gold), natural multiline wrap) */}
                <span
                  className="font-arabic"
                  style={{
                    fontSize: 'clamp(0.68rem, 1vw, 0.76rem)',
                    fontWeight: 'var(--weight-semibold)',
                    color: 'var(--text-gold)',
                    lineHeight: 1.15,
                    textAlign: 'center',
                    wordBreak: 'normal',
                    whiteSpace: 'normal',
                    padding: '0 2px',
                  }}
                >
                  {urduMonth}
                </span>

                {/* Event Dot Marker */}
                {day.event && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 3,
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      backgroundColor: 'var(--brand-gold)',
                    }}
                    title={day.event}
                  />
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
