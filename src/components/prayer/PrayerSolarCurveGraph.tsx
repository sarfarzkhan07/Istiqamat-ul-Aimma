import React, { useMemo, useState } from 'react';
import { Card } from '../common/Card.js';
import { DailyPrayerTimesResult, CalculatedPrayerSlot } from '../../core/prayerEngine/types.js';
import { Sun, Clock, CloudSun, Haze, SunDim, Flame, MoonStar } from 'lucide-react';

interface PrayerSolarCurveGraphProps {
  timetable: DailyPrayerTimesResult;
  selectedDate: Date;
}

interface TimelineMarker {
  key: string;
  name: string;
  arabicName: string;
  timeFormatted: string;
  minutes: number;
  xPercent: number;
  y: number;
  isFard: boolean;
  isActive: boolean;
  isProhibited: boolean;
  iconType: string;
}

export const PrayerSolarCurveGraph: React.FC<PrayerSolarCurveGraphProps> = ({
  timetable,
  selectedDate,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  // Current time in minutes from midnight (0 - 1440)
  const now = new Date();
  const isSelectedToday = selectedDate.toDateString() === now.toDateString();
  const currentMinutes = isSelectedToday ? now.getHours() * 60 + now.getMinutes() : -1;
  const currentPercent = currentMinutes >= 0 ? (currentMinutes / 1440) * 100 : -1;

  // Key prayer points along the 24-hour cycle
  const markers = useMemo<TimelineMarker[]>(() => {
    const desiredKeys = ['fajr', 'sunrise', 'zuhr', 'asr', 'maghrib', 'isha'];

    const getMinutesFromSlot = (slot?: CalculatedPrayerSlot): number => {
      if (!slot) return 0;
      const d = new Date(slot.date);
      return d.getHours() * 60 + d.getMinutes();
    };

    return desiredKeys
      .map((k) => {
        const slot = timetable.prayers.find((p) => p.key === k);
        if (!slot) return null;

        const minutes = getMinutesFromSlot(slot);
        const xPercent = (minutes / 1440) * 100;

        // Elevated celestial arch heights (svgHeight = 180, baseline at y = 135)
        // Zuhr (solar noon peak) reaches highest: y = 35
        // Asr: y = 68
        // Sunrise: y = 92
        // Maghrib (sunset horizon): y = 100
        // Fajr (dawn twilight): y = 125
        // Isha (night baseline): y = 130
        let y = 130;
        if (k === 'fajr') y = 125;
        else if (k === 'sunrise') y = 92;
        else if (k === 'zuhr') y = 35;
        else if (k === 'asr') y = 68;
        else if (k === 'maghrib') y = 100;
        else if (k === 'isha') y = 130;

        const isCurrentActive = timetable.currentPrayer?.key === k;

        return {
          key: k,
          name: slot.name,
          arabicName: slot.arabicName,
          timeFormatted: slot.timeFormatted,
          minutes,
          xPercent,
          y,
          isFard: Boolean(slot.isFard),
          isActive: isCurrentActive,
          isProhibited: Boolean(slot.isProhibited),
          iconType: k,
        };
      })
      .filter((m): m is TimelineMarker => m !== null);
  }, [timetable]);

  // SVG viewBox coordinates (taller & wider for maximum breathing room)
  const svgWidth = 900;
  const svgHeight = 170;
  const baselineY = 135;

  // Generate smooth SVG curve path from the markers
  const curvePath = useMemo(() => {
    if (markers.length === 0) return '';
    const points = markers.map((m) => ({
      x: (m.xPercent / 100) * (svgWidth - 80) + 40,
      y: m.y,
    }));

    // Start from midnight on left (y = 135)
    let path = `M 20 ${baselineY} `;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (i === 0) {
        path += `Q ${p.x * 0.45} ${baselineY}, ${p.x} ${p.y} `;
      } else {
        const prev = points[i - 1];
        const midX = (prev.x + p.x) / 2;
        const midY = Math.min(prev.y, p.y) - 6;
        path += `Q ${midX} ${midY}, ${p.x} ${p.y} `;
      }
    }
    // End smoothly to midnight on right (y = 135)
    path += `Q ${svgWidth - 20} ${baselineY}, ${svgWidth - 10} ${baselineY}`;
    return path;
  }, [markers]);

  const getMarkerIcon = (key: string, size = 14) => {
    switch (key) {
      case 'fajr':
        return <CloudSun size={size} />;
      case 'sunrise':
        return <Haze size={size} />;
      case 'zuhr':
        return <Sun size={size} />;
      case 'asr':
        return <SunDim size={size} />;
      case 'maghrib':
        return <Flame size={size} />;
      case 'isha':
        return <MoonStar size={size} />;
      default:
        return <Clock size={size} />;
    }
  };

  const activeMarker = useMemo(() => {
    if (hoveredKey) return markers.find((m) => m.key === hoveredKey);
    return markers.find((m) => m.isActive);
  }, [markers, hoveredKey]);

  return (
    <Card
      style={{
        padding: '22px 24px',
        borderRadius: 'var(--radius-xl, 18px)',
        background: 'linear-gradient(180deg, var(--bg-card, #131E19) 0%, rgba(16, 185, 129, 0.04) 100%)',
        border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.22)',
      }}
    >
      {/* Header with Title, Active Indicator, and Solar Legends */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
          flexWrap: 'wrap',
          gap: 12,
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
              boxShadow: '0 0 12px rgba(212, 175, 55, 0.2)',
            }}
          >
            <Sun size={20} />
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              24-Hour Solar & Prayer Timeline
            </h4>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Celestial diurnal trajectory • Sun elevation & obligatory prayer intervals
            </span>
          </div>
        </div>

        {/* Legend Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block' }} />
            <span>Fard Salah</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#D4AF37', display: 'inline-block' }} />
            <span>Solar / Sunrise</span>
          </div>
          {currentPercent >= 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  backgroundColor: '#EF4444',
                  boxShadow: '0 0 8px #EF4444',
                  display: 'inline-block',
                }}
              />
              <span style={{ color: '#EF4444', fontWeight: 600 }}>Live Time</span>
            </div>
          )}
        </div>
      </div>

      {/* SVG Solar Arc Chart with Generous Height & Breathing Room */}
      <div style={{ width: '100%', minHeight: 180, position: 'relative' }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', height: '100%', minHeight: 180, overflow: 'visible' }}
          preserveAspectRatio="none"
        >
          <defs>
            {/* Multi-stop Diurnal Sky Gradient */}
            <linearGradient id="solarDayGradientEnhanced" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0B132B" stopOpacity="0.85" />
              <stop offset="18%" stopColor="#1E3A2F" stopOpacity="0.9" />
              <stop offset="42%" stopColor="#D4AF37" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#E0A96D" stopOpacity="0.95" />
              <stop offset="78%" stopColor="#E76F51" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#0B132B" stopOpacity="0.85" />
            </linearGradient>

            {/* Glowing Golden Solar Fill Under Arch */}
            <linearGradient id="solarAreaGradientEnhanced" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(212, 175, 55, 0.28)" />
              <stop offset="60%" stopColor="rgba(16, 185, 129, 0.08)" />
              <stop offset="100%" stopColor="rgba(16, 185, 129, 0.0)" />
            </linearGradient>

            {/* High-DPI Glow Filter for Active Markers */}
            <filter id="solarGlowFilter" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Daylight Horizon Baseline with clean subtle stroke */}
          <line
            x1="20"
            y1={baselineY}
            x2={svgWidth - 20}
            y2={baselineY}
            stroke="var(--border-subtle, rgba(255,255,255,0.12))"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />

          {/* Layered Organic Waves (Inspired by Modern Executive Dashboard Curves) */}
          <path
            d={`M 20 ${baselineY} Q ${svgWidth * 0.25} ${baselineY - 26}, ${svgWidth * 0.5} ${baselineY - 14} T ${svgWidth - 20} ${baselineY - 18} L ${svgWidth - 20} ${baselineY} Z`}
            fill="#A68868"
            opacity="0.18"
          />
          <path
            d={`M 20 ${baselineY} Q ${svgWidth * 0.35} ${baselineY - 18}, ${svgWidth * 0.65} ${baselineY - 28} T ${svgWidth - 20} ${baselineY - 10} L ${svgWidth - 20} ${baselineY} Z`}
            fill="#E3C39D"
            opacity="0.28"
          />

          {/* Shaded Area under the celestial curve */}
          <path
            d={`${curvePath} L ${svgWidth - 10} ${baselineY} L 20 ${baselineY} Z`}
            fill="url(#solarAreaGradientEnhanced)"
            opacity="0.85"
          />

          {/* Smooth Celestial Curve */}
          <path
            d={curvePath}
            fill="none"
            stroke="url(#solarDayGradientEnhanced)"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Real-Time Live Now Needle */}
          {currentPercent >= 0 && (
            <g>
              <line
                x1={(currentPercent / 100) * (svgWidth - 80) + 40}
                y1="16"
                x2={(currentPercent / 100) * (svgWidth - 80) + 40}
                y2={baselineY + 6}
                stroke="#EF4444"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
              <circle
                cx={(currentPercent / 100) * (svgWidth - 80) + 40}
                cy="18"
                r="5"
                fill="#EF4444"
                filter="url(#solarGlowFilter)"
              />
            </g>
          )}

          {/* Markers along the Curve */}
          {markers.map((m) => {
            const x = (m.xPercent / 100) * (svgWidth - 80) + 40;
            const y = m.y;
            const isHovered = hoveredKey === m.key;
            const isFard = m.isFard;
            const isCurrent = m.isActive;

            return (
              <g
                key={m.key}
                onMouseEnter={() => setHoveredKey(m.key)}
                onMouseLeave={() => setHoveredKey(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Vertical guideline down to horizon */}
                <line
                  x1={x}
                  y1={y}
                  x2={x}
                  y2={baselineY}
                  stroke={isCurrent ? '#D4AF37' : 'rgba(255, 255, 255, 0.12)'}
                  strokeWidth={isCurrent ? 1.5 : 1}
                  strokeDasharray={isCurrent ? undefined : '2 3'}
                />

                {/* Outer Glow Halo for Active or Hovered Prayer */}
                {(isCurrent || isHovered) && (
                  <circle
                    cx={x}
                    cy={y}
                    r={isCurrent ? 14 : 11}
                    fill={isCurrent ? 'rgba(212, 175, 55, 0.32)' : 'rgba(16, 185, 129, 0.25)'}
                    filter="url(#solarGlowFilter)"
                  />
                )}

                {/* Marker Node Dot */}
                <circle
                  cx={x}
                  cy={y}
                  r={isCurrent ? 7 : isFard ? 5.5 : 4.5}
                  fill={isCurrent ? '#D4AF37' : isFard ? '#10B981' : '#E0A96D'}
                  stroke="#FFFFFF"
                  strokeWidth={isCurrent ? 2.5 : 1.5}
                />

                {/* Top Prayer Name Callout */}
                <text
                  x={x}
                  y={y - 12}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isCurrent ? 800 : 700}
                  fill={isCurrent ? '#D4AF37' : isHovered ? '#FFFFFF' : 'var(--text-primary)'}
                  letterSpacing="0.2"
                >
                  {m.name}
                </text>

                {/* Timing Callout Beneath Baseline */}
                <text
                  x={x}
                  y={baselineY + 16}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isCurrent ? 800 : 600}
                  fill={isCurrent ? '#D4AF37' : 'var(--text-muted)'}
                >
                  {m.timeFormatted}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip Card */}
        {activeMarker && (
          <div
            style={{
              position: 'absolute',
              top: 8,
              left: `${Math.min(82, Math.max(14, activeMarker.xPercent))}%`,
              transform: 'translateX(-50%)',
              backgroundColor: 'var(--bg-surface-elevated, #1B2B24)',
              border: activeMarker.isActive ? '1px solid #D4AF37' : '1px solid var(--border-subtle)',
              boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
              borderRadius: 10,
              padding: '8px 14px',
              fontSize: '0.80rem',
              zIndex: 30,
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
              backdropFilter: 'blur(8px)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: 'var(--text-primary)' }}>
              <span>{activeMarker.name}</span>
              <span style={{ fontFamily: 'var(--font-arabic)', color: 'var(--brand-gold, #D4AF37)', fontSize: '0.95rem' }}>
                {activeMarker.arabicName}
              </span>
              {activeMarker.isActive && (
                <span
                  style={{
                    fontSize: '0.68rem',
                    padding: '2px 6px',
                    borderRadius: 9999,
                    backgroundColor: 'rgba(212, 175, 55, 0.2)',
                    color: '#D4AF37',
                    fontWeight: 700,
                  }}
                >
                  Active Now
                </span>
              )}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.74rem', marginTop: 3 }}>
              Exact time: <strong style={{ color: '#FAF9F6' }}>{activeMarker.timeFormatted}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Clean Timeline Bottom Strip (Responsive pills with zero label crash) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
          gap: 10,
          marginTop: 18,
          paddingTop: 14,
          borderTop: '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
        }}
      >
        {markers.map((m) => {
          const isCurrent = m.isActive;
          const isHovered = hoveredKey === m.key;

          return (
            <div
              key={m.key}
              onMouseEnter={() => setHoveredKey(m.key)}
              onMouseLeave={() => setHoveredKey(null)}
              style={{
                padding: '8px 10px',
                borderRadius: 10,
                backgroundColor: isCurrent
                  ? 'rgba(212, 175, 55, 0.14)'
                  : isHovered
                  ? 'rgba(255, 255, 255, 0.06)'
                  : 'rgba(255, 255, 255, 0.02)',
                border: isCurrent
                  ? '1px solid var(--brand-gold, #D4AF37)'
                  : '1px solid var(--border-subtle, rgba(255, 255, 255, 0.06))',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    color: isCurrent ? 'var(--brand-gold, #D4AF37)' : m.isFard ? '#10B981' : '#E0A96D',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {getMarkerIcon(m.key, 13)}
                </span>
                <span
                  style={{
                    fontSize: '0.76rem',
                    fontFamily: 'var(--font-arabic)',
                    color: isCurrent ? '#D4AF37' : 'var(--text-muted)',
                  }}
                >
                  {m.arabicName}
                </span>
              </div>
              <div
                style={{
                  fontSize: '0.80rem',
                  fontWeight: isCurrent ? 800 : 700,
                  color: isCurrent ? '#FAF9F6' : 'var(--text-primary)',
                }}
              >
                {m.name}
              </div>
              <div
                style={{
                  fontSize: '0.74rem',
                  color: isCurrent ? '#D4AF37' : 'var(--text-secondary)',
                  fontWeight: 600,
                }}
              >
                {m.timeFormatted}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default PrayerSolarCurveGraph;
