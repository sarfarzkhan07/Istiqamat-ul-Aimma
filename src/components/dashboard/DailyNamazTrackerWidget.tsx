import React from 'react';
import { Check, Flame } from 'lucide-react';
import { useTrackerStore, TrackablePrayer } from '../../stores/useTrackerStore';
import { requireAuth } from '../../utils/requireAuth';
import { calculateNamazStreak } from '../../utils/prayerStreak';
import { getLocalDateKey } from '../../utils/dateUtils';

export const DailyNamazTrackerWidget: React.FC = () => {
  const {
    recordsByDate,
    setPrayerStatus,
    getQazaCompletionInfo,
    markQazaAsAda,
  } = useTrackerStore();
  const streakInfo = calculateNamazStreak(recordsByDate);

  // Always use LOCAL calendar date - matches Namaz Tracker and Daily Prayer Chart.
  const todayStr = getLocalDateKey();
  const todayRecord = recordsByDate[todayStr] || {};

  const prayers: { id: TrackablePrayer; label: string }[] = [
    { id: 'fajr', label: 'Fajr' },
    { id: 'zuhr', label: 'Dhuhr' },
    { id: 'asr', label: 'Asr' },
    { id: 'maghrib', label: 'Maghrib' },
    { id: 'isha', label: 'Isha' },
  ];

  const togglePrayer = (id: TrackablePrayer) => {
    requireAuth(() => {
      const current = todayRecord[id] || 'NONE';
      if (current === 'MISSED' || current === 'QAZA') {
        markQazaAsAda(todayStr, id, todayStr);
        return;
      }
      const nextStatus = current === 'ADA' || current === 'SAFAR' || current === 'EXCUSED' ? 'NONE' : 'ADA';
      setPrayerStatus(todayStr, id, nextStatus);
    });
  };

  const completedCount = prayers.filter((p) => {
    const s = todayRecord[p.id];
    return s === 'ADA' || s === 'SAFAR' || s === 'EXCUSED';
  }).length;
  const percentage = Math.round((completedCount / 5) * 100);

  return (
    <div
      className="card"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: 22,
        padding: '24px 22px',
        border: 'none',
        boxShadow: 'var(--neu-shadow-raised)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 16,
        height: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        transition: 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)',
      }}
    >
      <div>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Daily Namaz Tracker
          </h3>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: 14,
              backgroundColor: 'var(--bg-surface-elevated)',
              color: 'var(--text-primary)',
              border: 'none',
              boxShadow: 'var(--neu-shadow-raised-sm)',
            }}
            title="40-Day Namaz Streak (چلہ استقامت نماز)"
          >
            <Flame size={12} style={{ color: '#C5A059' }} />
            <span>Streak: {streakInfo.currentStreak} / 40 Days</span>
          </span>
        </div>

        {/* 5 Prayers Checklist */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {prayers.map((prayer) => {
            const status = todayRecord[prayer.id] || 'NONE';
            const qazaInfo = getQazaCompletionInfo(todayStr, prayer.id);
            const isChecked = status === 'ADA' || status === 'SAFAR' || status === 'EXCUSED';
            const isPendingQaza = status === 'MISSED' || status === 'QAZA';

            return (
              <div
                key={prayer.id}
                onClick={() => togglePrayer(prayer.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: 12,
                  backgroundColor: isChecked
                    ? 'rgba(30, 58, 47, 0.05)'
                    : isPendingQaza
                      ? 'rgba(239, 68, 68, 0.06)'
                      : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease, transform 0.15s ease',
                }}
                title={
                  isChecked && qazaInfo
                    ? 'Qaza prayed today - logged'
                    : isChecked
                      ? 'Already logged - do not repeat'
                      : isPendingQaza
                        ? 'Marked Qaza due - click to mark Qaza prayed'
                        : 'Click to mark as Ada'
                }
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontSize: '0.86rem',
                      fontWeight: 500,
                      color: isChecked ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {prayer.label}
                  </span>
                  {isChecked && qazaInfo && (
                    <span style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--status-ada-text, #065F46)' }}>
                      (Qaza Paid ✓)
                    </span>
                  )}
                  {status === 'SAFAR' && (
                    <span style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--status-safar-text, #0369A1)' }}>
                      (Safar)
                    </span>
                  )}
                  {isPendingQaza && (
                    <span style={{ fontSize: '0.66rem', fontWeight: 700, color: status === 'QAZA' ? 'var(--status-qaza-text, #92400E)' : 'var(--status-missed-text, #B91C1C)' }}>
                      ({status === 'QAZA' ? 'Qaza Due' : 'Missed'})
                    </span>
                  )}
                </div>

                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 7,
                    border: 'none',
                    boxShadow: isChecked ? 'var(--neu-shadow-raised-sm)' : 'var(--neu-shadow-inset-sm)',
                    backgroundColor: isChecked ? '#1E3A2F' : 'var(--bg-surface-elevated)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                  }}
                >
                  {isChecked && <Check size={13} strokeWidth={3} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Footer */}
      <div style={{ marginTop: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
          <span>{completedCount} of 5 Prayers completed</span>
          <span style={{ fontWeight: 700, color: 'var(--text-gold, #7A5B1E)' }}>{percentage}%</span>
        </div>
        <div style={{ width: '100%', height: 7, backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 10, overflow: 'hidden', boxShadow: 'var(--neu-shadow-inset-sm)' }}>
          <div
            style={{
              width: `${percentage}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #10B981 0%, #D4AF37 100%)',
              borderRadius: 10,
              transition: 'width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
