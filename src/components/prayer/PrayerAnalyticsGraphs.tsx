import React, { useState, useMemo } from 'react';
import { Card } from '../common/Card.js';
import { useTrackerStore } from '../../stores/useTrackerStore.js';
import {
  BarChart3,
  ChevronDown,
  Clock,
  AlertCircle,
  Sparkles,
  ChevronUp,
  UserCheck,
  Check,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

export type AnalyticsTimeframe = 'today' | 'week' | 'month' | 'year' | 'custom';

// Executive 6-Color Palette inspired by modern executive dashboard styles
export const DASHBOARD_PALETTE = {
  deepNavy: '#071739',
  slateBlue: '#4B6382',
  mutedSky: '#A4B5C4',
  softMist: '#CDD5DB',
  warmCaramel: '#A68868',
  softSand: '#E3C39D',
  emeraldAccent: '#10B981',
  goldAccent: '#D4AF37',
};

const PRAYER_KEYS = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'] as const;
const PRAYER_LABELS: Record<string, string> = {
  fajr: 'Fajr',
  zuhr: 'Zuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
};

const PRAYER_ARABIC: Record<string, string> = {
  fajr: 'الفجر',
  zuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

const PRAYER_COLORS: Record<string, string> = {
  fajr: DASHBOARD_PALETTE.deepNavy,
  zuhr: DASHBOARD_PALETTE.slateBlue,
  asr: DASHBOARD_PALETTE.mutedSky,
  maghrib: DASHBOARD_PALETTE.warmCaramel,
  isha: DASHBOARD_PALETTE.softSand,
};

interface DayDataPoint {
  dateStr: string;
  label: string;
  fullDate: string;
  ada: number;
  safar: number;
  qaza: number;
  missed: number;
  totalTracked: number;
  completionRate: number;
}

export const PrayerAnalyticsGraphs: React.FC = () => {
  const [timeframe, setTimeframe] = useState<AnalyticsTimeframe>('week');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [hoveredPoint, setHoveredPoint] = useState<DayDataPoint | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);

  // Custom date range state
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [customStart, setCustomStart] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d.toISOString().split('T')[0];
  });
  const [customEnd, setCustomEnd] = useState<string>(todayStr);

  // Read real tracker state
  const recordsByDate = useTrackerStore((state) => state.recordsByDate);
  const safarQazaByDate = useTrackerStore((state) => state.safarQazaByDate);
  const qazaSummary = useTrackerStore((state) => state.qazaSummary);

  // Calculate target dates based on selected timeframe
  const targetDates = useMemo<string[]>(() => {
    const dates: string[] = [];
    const now = new Date();

    if (timeframe === 'today') {
      dates.push(todayStr);
    } else if (timeframe === 'week') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        dates.push(d.toISOString().split('T')[0]);
      }
    } else if (timeframe === 'month') {
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        dates.push(d.toISOString().split('T')[0]);
      }
    } else if (timeframe === 'year') {
      const startYear = new Date(now);
      startYear.setDate(now.getDate() - 364);
      const curr = new Date(startYear);
      while (curr <= now) {
        dates.push(curr.toISOString().split('T')[0]);
        curr.setDate(curr.getDate() + 1);
      }
    } else if (timeframe === 'custom') {
      const s = new Date(customStart);
      const e = new Date(customEnd);
      if (!isNaN(s.getTime()) && !isNaN(e.getTime()) && s <= e) {
        const curr = new Date(s);
        while (curr <= e && dates.length < 366) {
          dates.push(curr.toISOString().split('T')[0]);
          curr.setDate(curr.getDate() + 1);
        }
      } else {
        dates.push(todayStr);
      }
    }

    return dates;
  }, [timeframe, todayStr, customStart, customEnd]);

  // Real-time aggregate statistics from recordsByDate
  const stats = useMemo(() => {
    let totalAda = 0;
    let totalSafar = 0;
    let totalQaza = 0;
    let totalMissed = 0;
    let totalTracked = 0;

    const prayerBreakdown: Record<
      string,
      { ada: number; safar: number; qaza: number; missed: number; total: number }
    > = {
      fajr: { ada: 0, safar: 0, qaza: 0, missed: 0, total: 0 },
      zuhr: { ada: 0, safar: 0, qaza: 0, missed: 0, total: 0 },
      asr: { ada: 0, safar: 0, qaza: 0, missed: 0, total: 0 },
      maghrib: { ada: 0, safar: 0, qaza: 0, missed: 0, total: 0 },
      isha: { ada: 0, safar: 0, qaza: 0, missed: 0, total: 0 },
    };

    const daysCount = targetDates.length;
    const totalPossibleObligations = daysCount * 5;

    targetDates.forEach((dateStr) => {
      const dayRecs = recordsByDate[dateStr] || {};
      const daySafar = safarQazaByDate[dateStr] || {};

      PRAYER_KEYS.forEach((p) => {
        const status = dayRecs[p] || 'NONE';
        const isSq = Boolean(daySafar[p]);

        if (status !== 'NONE') {
          totalTracked++;
          prayerBreakdown[p].total++;
        }

        if (status === 'ADA') {
          totalAda++;
          prayerBreakdown[p].ada++;
        } else if (status === 'SAFAR' || status === 'EXCUSED') {
          totalSafar++;
          prayerBreakdown[p].safar++;
        } else if (status === 'QAZA' || isSq) {
          totalQaza++;
          prayerBreakdown[p].qaza++;
        } else if (status === 'MISSED') {
          totalMissed++;
          prayerBreakdown[p].missed++;
        }
      });
    });

    const completed = totalAda + totalSafar;
    const denominator = totalTracked > 0 ? totalTracked : totalPossibleObligations;
    const completionRate = denominator > 0 ? Math.round((completed / denominator) * 100) : 0;
    const onTimeRate = denominator > 0 ? Math.round((totalAda / denominator) * 100) : 0;

    // Calculate current streak
    let currentStreak = 0;
    const checkDate = new Date();
    for (let i = 0; i < 60; i++) {
      const dStr = checkDate.toISOString().split('T')[0];
      const dRecs = recordsByDate[dStr] || {};
      const allDone = PRAYER_KEYS.every((p) => {
        const s = dRecs[p];
        return s === 'ADA' || s === 'SAFAR' || s === 'EXCUSED';
      });

      if (allDone) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        if (i === 0) {
          checkDate.setDate(checkDate.getDate() - 1);
          continue;
        }
        break;
      }
    }

    return {
      daysCount,
      totalPossibleObligations,
      totalTracked,
      totalAda,
      totalSafar,
      totalQaza,
      totalMissed,
      completed,
      completionRate,
      onTimeRate,
      currentStreak,
      prayerBreakdown,
    };
  }, [targetDates, recordsByDate, safarQazaByDate]);

  // Timeline Graph Data Points
  const timelinePoints = useMemo<DayDataPoint[]>(() => {
    if (timeframe === 'year') {
      const monthsMap: Record<string, { ada: number; safar: number; qaza: number; missed: number; total: number }> = {};
      const monthKeys: string[] = [];

      targetDates.forEach((dStr) => {
        const mKey = dStr.slice(0, 7);
        if (!monthsMap[mKey]) {
          monthsMap[mKey] = { ada: 0, safar: 0, qaza: 0, missed: 0, total: 0 };
          monthKeys.push(mKey);
        }
        const recs = recordsByDate[dStr] || {};
        PRAYER_KEYS.forEach((p) => {
          const s = recs[p] || 'NONE';
          if (s !== 'NONE') monthsMap[mKey].total++;
          if (s === 'ADA') monthsMap[mKey].ada++;
          else if (s === 'SAFAR' || s === 'EXCUSED') monthsMap[mKey].safar++;
          else if (s === 'QAZA') monthsMap[mKey].qaza++;
          else if (s === 'MISSED') monthsMap[mKey].missed++;
        });
      });

      return monthKeys.slice(-12).map((mKey) => {
        const item = monthsMap[mKey];
        const dateObj = new Date(`${mKey}-01`);
        const label = dateObj.toLocaleDateString('en-US', { month: 'short' });
        const completed = item.ada + item.safar;
        const rate = item.total > 0 ? Math.round((completed / item.total) * 100) : 0;
        return {
          dateStr: mKey,
          label,
          fullDate: dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          ada: item.ada,
          safar: item.safar,
          qaza: item.qaza,
          missed: item.missed,
          totalTracked: item.total,
          completionRate: rate,
        };
      });
    }

    return targetDates.map((dateStr) => {
      const recs = recordsByDate[dateStr] || {};
      const safarFlags = safarQazaByDate[dateStr] || {};
      const dObj = new Date(dateStr + 'T12:00:00');

      let ada = 0;
      let safar = 0;
      let qaza = 0;
      let missed = 0;
      let total = 0;

      PRAYER_KEYS.forEach((p) => {
        const s = recs[p] || 'NONE';
        const isSq = Boolean(safarFlags[p]);
        if (s !== 'NONE') total++;
        if (s === 'ADA') ada++;
        else if (s === 'SAFAR' || s === 'EXCUSED') safar++;
        else if (s === 'QAZA' || isSq) qaza++;
        else if (s === 'MISSED') missed++;
      });

      const label =
        timeframe === 'week'
          ? dObj.toLocaleDateString('en-US', { weekday: 'short' })
          : timeframe === 'today'
          ? 'Today'
          : dObj.getDate().toString();

      const fullDate = dObj.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

      const completed = ada + safar;
      const rate = total > 0 ? Math.round((completed / total) * 100) : completed > 0 ? 100 : 0;

      return {
        dateStr,
        label,
        fullDate,
        ada,
        safar,
        qaza,
        missed,
        totalTracked: total,
        completionRate: rate,
      };
    });
  }, [timeframe, targetDates, recordsByDate, safarQazaByDate]);

  // Donut chart calculations: Prayer by Prayer (Fajr, Zuhr, Asr, Maghrib, Isha)
  const donutPrayerData = useMemo(() => {
    const totalAda = stats.totalAda || 1;
    return PRAYER_KEYS.map((pKey) => {
      const count = stats.prayerBreakdown[pKey].ada;
      const percent = Math.round((count / totalAda) * 100) || (stats.totalAda === 0 ? 20 : 0);
      return {
        key: pKey,
        name: PRAYER_LABELS[pKey],
        arabic: PRAYER_ARABIC[pKey],
        count,
        percent,
        color: PRAYER_COLORS[pKey],
      };
    });
  }, [stats]);

  // SVG Donut Path Builder for the Executive Donut Chart
  const donutSegments = useMemo(() => {
    const total = donutPrayerData.reduce((acc, curr) => acc + (curr.percent || 1), 0) || 100;
    const radius = 56;
    const cx = 75;
    const cy = 75;
    const strokeWidth = 24;
    let accumulatedAngle = -90;

    return donutPrayerData.map((slice) => {
      const angle = Math.max(8, ((slice.percent || 1) / total) * 360);
      const startAngle = accumulatedAngle;
      const endAngle = accumulatedAngle + angle;
      accumulatedAngle += angle;

      const startRad = (startAngle * Math.PI) / 180;
      const endRad = (endAngle * Math.PI) / 180;

      const x1 = cx + radius * Math.cos(startRad);
      const y1 = cy + radius * Math.sin(startRad);
      const x2 = cx + radius * Math.cos(endRad);
      const y2 = cy + radius * Math.sin(endRad);

      const largeArcFlag = angle > 180 ? 1 : 0;
      const path = `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`;

      return {
        ...slice,
        path,
        strokeWidth,
      };
    });
  }, [donutPrayerData]);

  // Best & Lowest performance insight
  const performanceInsights = useMemo(() => {
    let best = { prayer: 'Fajr', rate: -1 };
    let lowest = { prayer: 'Isha', rate: 101 };

    PRAYER_KEYS.forEach((p) => {
      const item = stats.prayerBreakdown[p];
      const completed = item.ada + item.safar;
      const rate = item.total > 0 ? Math.round((completed / item.total) * 100) : 0;

      if (rate > best.rate) best = { prayer: PRAYER_LABELS[p], rate };
      if (rate < lowest.rate) lowest = { prayer: PRAYER_LABELS[p], rate };
    });

    return { best, lowest };
  }, [stats.prayerBreakdown]);

  // Standard site theme variables
  const containerBg = 'transparent';
  const cardBg = 'var(--bg-card)';
  const cardBorder = 'var(--border-subtle)';
  const textPrimary = 'var(--text-primary)';
  const textMuted = 'var(--text-muted)';
  const subtleTint = 'var(--bg-surface-elevated)';

  return (
    <div
      className="pt-analytics-dashboard-section"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: '6px',
        backgroundColor: containerBg,
        borderRadius: 20,
        transition: 'all 0.3s ease',
      }}
    >
      {/* 1. Header Toolbar with Title, Palette Switcher & Timeframe Filters */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          padding: '16px 20px',
          backgroundColor: cardBg,
          borderRadius: 18,
          border: `1px solid ${cardBorder}`,
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              backgroundColor: 'rgba(212, 175, 55, 0.14)',
              color: 'var(--brand-gold, #D4AF37)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}
          >
            <BarChart3 size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: textPrimary, letterSpacing: '-0.01em' }}>
                Prayer Analytics & Graphs
              </h3>
              <span
                style={{
                  fontSize: '0.70rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 9999,
                  backgroundColor: 'rgba(212, 175, 55, 0.16)',
                  color: '#D4AF37',
                  textTransform: 'uppercase',
                }}
              >
                Executive Style
              </span>
            </div>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: textMuted }}>
              Modern clean layouts • Soft aesthetic colors • Real-time database metrics
            </p>
          </div>
        </div>

        {/* Right Controls: Timeframe Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Timeframe Selector Pills */}
          <div
            style={{
              display: 'inline-flex',
              backgroundColor: subtleTint,
              padding: 3,
              borderRadius: 10,
              border: `1px solid ${cardBorder}`,
            }}
          >
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'Week' },
                { id: 'month', label: 'Month' },
                { id: 'year', label: 'Year' },
                { id: 'custom', label: 'Custom' },
              ] as const
            ).map((tab) => {
              const isActive = timeframe === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTimeframe(tab.id)}
                  style={{
                    border: 'none',
                    background: isActive
                      ? 'linear-gradient(135deg, var(--brand-primary), #0D5C3A)'
                      : 'transparent',
                    color: isActive ? '#FFFFFF' : textMuted,
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontSize: '0.76rem',
                    fontWeight: isActive ? 700 : 600,
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            style={{
              border: 'none',
              background: 'transparent',
              color: textMuted,
              cursor: 'pointer',
              padding: '6px',
            }}
            title={isCollapsed ? 'Expand Analytics' : 'Collapse Analytics'}
            aria-label="Toggle Section"
          >
            {isCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>
      </div>

      {/* Custom Date Range Drawer */}
      {timeframe === 'custom' && !isCollapsed && (
        <div
          style={{
            padding: '12px 18px',
            backgroundColor: cardBg,
            borderRadius: 12,
            border: `1px solid ${cardBorder}`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.78rem', color: textMuted, fontWeight: 600 }}>From:</span>
            <input
              type="date"
              value={customStart}
              max={customEnd || todayStr}
              onChange={(e) => setCustomStart(e.target.value)}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: `1px solid ${cardBorder}`,
                backgroundColor: subtleTint,
                color: textPrimary,
                fontSize: '0.80rem',
                outline: 'none',
              }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.78rem', color: textMuted, fontWeight: 600 }}>To:</span>
            <input
              type="date"
              value={customEnd}
              min={customStart}
              max={todayStr}
              onChange={(e) => setCustomEnd(e.target.value)}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: `1px solid ${cardBorder}`,
                backgroundColor: subtleTint,
                color: textPrimary,
                fontSize: '0.80rem',
                outline: 'none',
              }}
            />
          </div>
        </div>
      )}

      {!isCollapsed && (
        <>
          {/* 2. Top Metric Cards (5 Cards exactly matching the uploaded dashboard inspiration) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: 12,
            }}
          >
            {/* Card 1: Total Obligations / Headcount equivalent */}
            <div
              style={{
                padding: '16px 18px',
                borderRadius: 16,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(7, 23, 57, 0.10)',
                    color: DASHBOARD_PALETTE.deepNavy,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <UserCheck size={14} />
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: textMuted, textTransform: 'capitalize' }}>
                  Total Obligations
                </span>
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: textPrimary, lineHeight: 1.1 }}>
                {stats.totalTracked || stats.totalPossibleObligations}
              </div>
              <div style={{ fontSize: '0.70rem', color: textMuted }}>
                Across {stats.daysCount} active {stats.daysCount === 1 ? 'day' : 'days'}
              </div>
            </div>

            {/* Card 2: Ada On-Time / Balance */}
            <div
              style={{
                padding: '16px 18px',
                borderRadius: 16,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(75, 99, 130, 0.12)',
                    color: DASHBOARD_PALETTE.slateBlue,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Clock size={14} />
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: textMuted, textTransform: 'capitalize' }}>
                  Ada On-Time
                </span>
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: textPrimary, lineHeight: 1.1 }}>
                {stats.totalAda}
              </div>
              <div style={{ fontSize: '0.70rem', color: textMuted }}>
                {stats.onTimeRate}% on-time consistency
              </div>
            </div>

            {/* Card 3: Compliance Rate */}
            <div
              style={{
                padding: '16px 18px',
                borderRadius: 16,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    color: '#10B981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ShieldCheck size={14} />
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: textMuted, textTransform: 'capitalize' }}>
                  Compliance Rate
                </span>
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--brand-primary, #10B981)', lineHeight: 1.1 }}>
                {stats.completionRate}%
              </div>
              <div style={{ fontSize: '0.70rem', color: textMuted }}>
                Up to date fulfillment
              </div>
            </div>

            {/* Card 4: Qaza Repaid */}
            <div
              style={{
                padding: '16px 18px',
                borderRadius: 16,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(166, 136, 104, 0.16)',
                    color: DASHBOARD_PALETTE.warmCaramel,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <RotateCcw size={14} />
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: textMuted, textTransform: 'capitalize' }}>
                  Qaza / Safar
                </span>
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: textPrimary, lineHeight: 1.1 }}>
                {stats.totalQaza} <span style={{ fontSize: '1rem', color: textMuted }}>/ {stats.totalSafar}</span>
              </div>
              <div style={{ fontSize: '0.70rem', color: textMuted }}>
                Lifetime {qazaSummary.totalCompleted} completed
              </div>
            </div>

            {/* Card 5: Missed Prayers */}
            <div
              style={{
                padding: '16px 18px',
                borderRadius: 16,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(239, 68, 68, 0.12)',
                    color: '#EF4444',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <AlertCircle size={14} />
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: textMuted, textTransform: 'capitalize' }}>
                  Missed Prayers
                </span>
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: stats.totalMissed > 0 ? '#EF4444' : textPrimary, lineHeight: 1.1 }}>
                {stats.totalMissed}
              </div>
              <div style={{ fontSize: '0.70rem', color: textMuted }}>
                {stats.totalMissed === 0 ? 'Flawless record' : 'Pending repayment'}
              </div>
            </div>
          </div>

          {/* 3. The Core 3-Chart Section (Donut Chart, Clean Minimalist Bar Chart, Circular Gauge with Wave Chart) */}
          <div
            className="analytics-charts-grid"
            style={{
              display: 'grid',
              gap: 14,
            }}
          >
            {/* Chart A (Left 4-Cols): Status Distribution Breakdown (Donut Chart matching "Headcount by Department") */}
            <div
              className="analytics-chart-col-4"
              style={{
                padding: '20px',
                borderRadius: 18,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div>
                <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: textPrimary }}>
                  Status Distribution Breakdown
                </h4>
                <div style={{ fontSize: '0.74rem', color: textMuted, marginTop: 2 }}>
                  Fajr to Isha breakdown by prayer
                </div>
              </div>

              {/* Donut and Legend Layout (Directly matching the image) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginTop: 18,
                  marginBottom: 10,
                }}
              >
                {/* SVG Donut */}
                <div style={{ position: 'relative', width: 118, height: 118, flexShrink: 0 }}>
                  <svg viewBox="0 0 150 150" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                    {donutSegments.map((seg) => {
                      const isHovered = hoveredSlice === seg.key;
                      return (
                        <path
                          key={seg.key}
                          d={seg.path}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth={isHovered ? 28 : seg.strokeWidth}
                          strokeLinecap="round"
                          style={{
                            cursor: 'pointer',
                            transition: 'stroke-width 0.2s ease, opacity 0.2s ease',
                            opacity: hoveredSlice && !isHovered ? 0.35 : 1,
                          }}
                          onMouseEnter={() => setHoveredSlice(seg.key)}
                          onMouseLeave={() => setHoveredSlice(null)}
                        />
                      );
                    })}
                  </svg>
                  {/* Center percentage */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: textPrimary, lineHeight: 1 }}>
                      {stats.completionRate}%
                    </div>
                    <div style={{ fontSize: '0.62rem', color: textMuted, textTransform: 'uppercase', marginTop: 2 }}>
                      Fulfill
                    </div>
                  </div>
                </div>

                {/* Right Legend with colored dots & aligned percentages */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 0, paddingLeft: 6 }}>
                  {donutPrayerData.map((item) => (
                    <div
                      key={item.key}
                      onMouseEnter={() => setHoveredSlice(item.key)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '0.76rem',
                        cursor: 'pointer',
                        padding: '2px 4px',
                        borderRadius: 4,
                        backgroundColor: hoveredSlice === item.key ? subtleTint : 'transparent',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
                        <span style={{ color: textPrimary, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                      </div>
                      <span style={{ color: textMuted, fontWeight: 700, marginLeft: 'auto', flexShrink: 0 }}>
                        {item.percent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Insight Badge */}
              <div
                style={{
                  padding: '6px 10px',
                  borderRadius: 8,
                  backgroundColor: subtleTint,
                  fontSize: '0.72rem',
                  color: textMuted,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Sparkles size={12} style={{ color: DASHBOARD_PALETTE.warmCaramel }} />
                <span>Top adherence: <strong>{performanceInsights.best.prayer}</strong> ({performanceInsights.best.rate}%)</span>
              </div>
            </div>

            {/* Chart B (Center 5-Cols): Prayer Performance Timeline (Bar Chart matching "PTO Balance Overview") */}
            <div
              className="analytics-chart-col-5"
              style={{
                padding: '20px',
                borderRadius: 18,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div>
                <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: textPrimary }}>
                  Prayer Performance Timeline
                </h4>
                <div style={{ fontSize: '0.74rem', color: textMuted, marginTop: 2 }}>
                  Daily Ada vs Qaza volume & trend
                </div>
              </div>

              {/* Minimalist Bar Chart SVG */}
              <div style={{ width: '100%', height: 165, position: 'relative', marginTop: 12 }}>
                <svg
                  viewBox={`0 0 ${Math.max(340, timelinePoints.length * 42)} 150`}
                  style={{ width: '100%', height: '100%', overflow: 'visible' }}
                >
                  {/* Subtle Horizontal Y-Axis Lines (0, 1, 2, 3, 4, 5 prayers) */}
                  {[0, 25, 50, 75, 100].map((val) => {
                    const y = 130 - (val / 100) * 110;
                    return (
                      <g key={val}>
                        <line
                          x1="24"
                          y1={y}
                          x2="100%"
                          y2={y}
                          stroke="rgba(255, 255, 255, 0.06)"
                          strokeDasharray="4 4"
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y={y + 3}
                          fill={textMuted}
                          fontSize="9"
                          fontWeight="600"
                          opacity="0.7"
                        >
                          {val === 100 ? '5' : val === 50 ? '3' : val === 0 ? '0' : ''}
                        </text>
                      </g>
                    );
                  })}

                  {/* Minimalist Bars with Rounded Top Caps (Soft Executive Colors) */}
                  {timelinePoints.map((pt, idx) => {
                    const barWidth = 16;
                    const spacing = (Math.max(340, timelinePoints.length * 42) - 40) / timelinePoints.length;
                    const x = 32 + idx * spacing;
                    const totalSlots = 5;
                    const maxH = 110;

                    const hAda = (pt.ada / totalSlots) * maxH;
                    const yAda = 130 - hAda;
                    const isHovered = hoveredPoint?.dateStr === pt.dateStr;

                    const barColor = idx % 2 === 0 ? '#10B981' : '#D4AF37';

                    return (
                      <g
                        key={pt.dateStr}
                        onMouseEnter={() => setHoveredPoint(pt)}
                        onMouseLeave={() => setHoveredPoint(null)}
                        style={{ cursor: 'pointer' }}
                      >
                        {/* Background subtle pill */}
                        <rect
                          x={x}
                          y={20}
                          width={barWidth}
                          height={maxH}
                          rx={5}
                          fill={subtleTint}
                        />

                        {/* Solid Value Bar with Rounded Top */}
                        {hAda > 0 && (
                          <rect
                            x={x}
                            y={yAda}
                            width={barWidth}
                            height={hAda}
                            rx={5}
                            fill={barColor}
                            opacity={isHovered ? 1 : 0.88}
                            style={{ transition: 'all 0.2s ease' }}
                          />
                        )}

                        {/* Label underneath */}
                        <text
                          x={x + barWidth / 2}
                          y={144}
                          textAnchor="middle"
                          fill={isHovered ? textPrimary : textMuted}
                          fontSize="9.5"
                          fontWeight={isHovered ? 800 : 600}
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Floating Tooltip */}
                {hoveredPoint && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      backgroundColor: cardBg,
                      border: `1px solid ${cardBorder}`,
                      boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                      borderRadius: 10,
                      padding: '6px 12px',
                      fontSize: '0.74rem',
                      zIndex: 20,
                      pointerEvents: 'none',
                    }}
                  >
                    <div style={{ fontWeight: 800, color: textPrimary }}>{hoveredPoint.fullDate}</div>
                    <div style={{ color: textMuted, marginTop: 2 }}>
                      Ada: <strong style={{ color: textPrimary }}>{hoveredPoint.ada}</strong> / 5 ({hoveredPoint.completionRate}%)
                    </div>
                  </div>
                )}
              </div>

              {/* Legend */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 16,
                  fontSize: '0.72rem',
                  color: textMuted,
                  marginTop: 6,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#10B981' }} />
                  <span>Ada (On-Time)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: DASHBOARD_PALETTE.warmCaramel }} />
                  <span>Qaza / Safar</span>
                </div>
              </div>
            </div>

            {/* Chart C (Right 3-Cols): Compliance Rate with Organic Layered Wave Chart */}
            <div
              className="analytics-chart-col-3"
              style={{
                padding: '20px',
                borderRadius: 18,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div>
                <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: textPrimary }}>
                  Compliance Rate
                </h4>
                <div style={{ fontSize: '0.74rem', color: textMuted, marginTop: 2 }}>
                  Overall consistency index
                </div>
              </div>

              {/* Circular Progress Gauge */}
              <div style={{ textAlign: 'center', margin: '14px 0 6px 0' }}>
                <div style={{ position: 'relative', width: 96, height: 96, margin: '0 auto' }}>
                  <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke={subtleTint}
                      strokeWidth="10"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="10"
                      strokeDasharray="251.2"
                      strokeDashoffset={251.2 - (251.2 * stats.completionRate) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: textPrimary, lineHeight: 1 }}>
                      {stats.completionRate}%
                    </div>
                    <div style={{ fontSize: '0.62rem', color: textMuted, marginTop: 2 }}>Overall</div>
                  </div>
                </div>
              </div>

              {/* Signature Organic Multi-Layer Wave Curve (Just like the inspiration image) */}
              <div style={{ width: '100%', height: 60, position: 'relative', marginTop: 10 }}>
                <svg
                  viewBox="0 0 200 60"
                  style={{ width: '100%', height: '100%', display: 'block' }}
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="waveGradient1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={DASHBOARD_PALETTE.warmCaramel} stopOpacity="0.45" />
                      <stop offset="100%" stopColor={DASHBOARD_PALETTE.warmCaramel} stopOpacity="0.08" />
                    </linearGradient>
                    <linearGradient id="waveGradient2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={DASHBOARD_PALETTE.softSand} stopOpacity="0.65" />
                      <stop offset="100%" stopColor={DASHBOARD_PALETTE.softSand} stopOpacity="0.15" />
                    </linearGradient>
                  </defs>
                  {/* Layer 1 back wave */}
                  <path
                    d="M 0 35 Q 50 15, 100 30 T 200 25 L 200 60 L 0 60 Z"
                    fill="url(#waveGradient1)"
                  />
                  {/* Layer 2 front wave */}
                  <path
                    d="M 0 45 Q 60 25, 120 40 T 200 35 L 200 60 L 0 60 Z"
                    fill="url(#waveGradient2)"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* 4. Salah Performance Status Overview Table (Matching "Employee Status Overview" in the image) */}
          <div
            style={{
              padding: '20px',
              borderRadius: 18,
              backgroundColor: cardBg,
              border: `1px solid ${cardBorder}`,
              boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch',
              maxWidth: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: textPrimary }}>
                  Individual Prayer Consistency Breakdown
                </h4>
                <div style={{ fontSize: '0.74rem', color: textMuted, marginTop: 2 }}>
                  Comprehensive performance audit across each obligatory prayer window
                </div>
              </div>
              <div style={{ fontSize: '0.72rem', color: textMuted }}>
                Active timeframe: <strong>{timeframe.toUpperCase()}</strong>
              </div>
            </div>

            {/* Clean Modern Table Layout */}
            <table style={{ width: '100%', minWidth: 560, borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
              <thead>
                <tr
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: textPrimary,
                    borderRadius: 10,
                  }}
                >
                  <th style={{ padding: '10px 14px', borderRadius: '8px 0 0 8px', fontWeight: 800 }}>Salah</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Obligations</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Ada (On-Time)</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Safar</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Qaza</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Missed</th>
                  <th style={{ padding: '10px 14px', borderRadius: '0 8px 8px 0', fontWeight: 800, textAlign: 'right' }}>
                    Compliance %
                  </th>
                </tr>
              </thead>
              <tbody>
                {PRAYER_KEYS.map((pKey, idx) => {
                  const item = stats.prayerBreakdown[pKey];
                  const completed = item.ada + item.safar;
                  const total = item.total > 0 ? item.total : stats.daysCount;
                  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

                  return (
                    <tr
                      key={pKey}
                      style={{
                        borderBottom: '1px solid var(--border-subtle)',
                        backgroundColor: idx % 2 === 0 ? 'transparent' : subtleTint,
                        transition: 'background-color 0.15s ease',
                      }}
                    >
                      <td style={{ padding: '12px 14px', fontWeight: 800, color: textPrimary }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: PRAYER_COLORS[pKey] }} />
                          <span>{PRAYER_LABELS[pKey]}</span>
                          <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-arabic)', color: textMuted }}>
                            {PRAYER_ARABIC[pKey]}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '12px', color: textMuted }}>{total}</td>
                      <td style={{ padding: '12px', fontWeight: 700, color: '#10B981' }}>
                        {item.ada}
                      </td>
                      <td style={{ padding: '12px', color: textMuted }}>{item.safar}</td>
                      <td style={{ padding: '12px', color: DASHBOARD_PALETTE.warmCaramel }}>{item.qaza}</td>
                      <td style={{ padding: '12px', color: item.missed > 0 ? '#EF4444' : textMuted }}>
                        {item.missed}
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 9999,
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            backgroundColor:
                              pct >= 80
                                ? 'rgba(16, 185, 129, 0.14)'
                                : pct >= 50
                                ? 'rgba(245, 158, 11, 0.14)'
                                : 'rgba(239, 68, 68, 0.14)',
                            color: pct >= 80 ? '#10B981' : pct >= 50 ? '#F59E0B' : '#EF4444',
                          }}
                        >
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 5. Bottom 3-Widget Cards (Training Progress, Recent Activities, PTO Usage YTD) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 14,
            }}
          >
            {/* Widget 1: Training Progress Equivalent (Dawn & Night Consistency) */}
            <div
              style={{
                padding: '18px 20px',
                borderRadius: 18,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '0.74rem', color: textMuted, fontWeight: 700, textTransform: 'capitalize' }}>
                  Dawn & Night Consistency
                </div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: textPrimary, marginTop: 4 }}>
                  {Math.round(((stats.prayerBreakdown.fajr.ada + stats.prayerBreakdown.isha.ada) / Math.max(1, (stats.daysCount * 2))) * 100)}%
                </div>
                <div style={{ fontSize: '0.70rem', color: textMuted, marginTop: 2 }}>
                  Fajr & Isha combined rate
                </div>
              </div>

              {/* Mini Circular Gauge */}
              <div style={{ position: 'relative', width: 68, height: 68, flexShrink: 0 }}>
                <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                  <circle cx="50" cy="50" r="38" fill="none" stroke={subtleTint} strokeWidth="10" />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke={DASHBOARD_PALETTE.warmCaramel}
                    strokeWidth="10"
                    strokeDasharray="238.7"
                    strokeDashoffset={
                      238.7 -
                      (238.7 *
                        Math.min(
                          100,
                          Math.round(
                            ((stats.prayerBreakdown.fajr.ada + stats.prayerBreakdown.isha.ada) /
                              Math.max(1, stats.daysCount * 2)) *
                              100
                          )
                        )) /
                        100
                    }
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Widget 2: Recent Activities Equivalent (Clean Checklist) */}
            <div
              style={{
                padding: '18px 20px',
                borderRadius: 18,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontSize: '0.74rem', color: textMuted, fontWeight: 700, textTransform: 'capitalize' }}>
                Recent Activity Status
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.76rem', color: textPrimary }}>
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(16, 185, 129, 0.15)',
                      color: '#10B981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Check size={11} />
                  </span>
                  <span>Daily obligatory prayers logged</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.76rem', color: textPrimary }}>
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(75, 99, 130, 0.15)',
                      color: DASHBOARD_PALETTE.slateBlue,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Check size={11} />
                  </span>
                  <span>Real-time graph synchronization active</span>
                </div>
              </div>
            </div>

            {/* Widget 3: PTO Usage YTD Equivalent (Annual Completion with Wave Curves) */}
            <div
              style={{
                padding: '18px 20px',
                borderRadius: 18,
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div>
                <div style={{ fontSize: '0.74rem', color: textMuted, fontWeight: 700, textTransform: 'capitalize' }}>
                  Fulfillment Consistency
                </div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: textPrimary, marginTop: 4 }}>
                  {stats.completionRate}%
                </div>
                <div style={{ fontSize: '0.70rem', color: textMuted, marginTop: 2 }}>Target adherence</div>
              </div>

              {/* Bottom organic multi-layer wave */}
              <div style={{ width: '100%', height: 42, position: 'relative', marginTop: 8 }}>
                <svg viewBox="0 0 160 42" style={{ width: '100%', height: '100%', display: 'block' }} preserveAspectRatio="none">
                  <path
                    d="M 0 25 Q 40 10, 80 20 T 160 15 L 160 42 L 0 42 Z"
                    fill={DASHBOARD_PALETTE.warmCaramel}
                    opacity="0.3"
                  />
                  <path
                    d="M 0 32 Q 50 18, 100 28 T 160 22 L 160 42 L 0 42 Z"
                    fill={DASHBOARD_PALETTE.softSand}
                    opacity="0.55"
                  />
                </svg>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default PrayerAnalyticsGraphs;
