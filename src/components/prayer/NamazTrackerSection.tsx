import React, { useMemo } from 'react';
import { Card } from '../common/Card.js';
import { ProgressBar } from '../common/ProgressBar.js';
import { PrayerStatusToggle } from './PrayerStatusToggle.js';
import {
  useTrackerStore,
  TrackerStatus,
  getQazaRepaymentsForDate,
} from '../../stores/useTrackerStore.js';
import { getLocalDateKey } from '../../utils/dateUtils.js';
import { CheckCircle2, ArrowRight } from 'lucide-react';

interface NamazTrackerSectionProps {
  embedded?: boolean;
  selectedDate?: Date;
  onOpenHistory?: () => void;
}

export const NamazTrackerSection: React.FC<NamazTrackerSectionProps> = ({
  embedded = false,
  selectedDate = new Date(),
  onOpenHistory,
}) => {
  const {
    recordsByDate,
    safarQazaByDate,
    qazaLogs,
    qazaCompletionsByDate,
    getPrayerStatus,
    setPrayerStatus,
    isPrayerSafarQaza,
    markQazaAsAda,
    getQazaCompletionInfo,
  } = useTrackerStore();

  // Local calendar date key - never UTC.
  const localDateStr = getLocalDateKey(selectedDate);
  const todayStr = getLocalDateKey();

  const obligatoryPrayers = [
    { id: 'fajr', name: 'Fajr' },
    { id: 'zuhr', name: 'Zuhr' },
    { id: 'asr', name: 'Asr' },
    { id: 'maghrib', name: 'Maghrib' },
    { id: 'isha', name: 'Isha' },
  ];

  const adaCount = obligatoryPrayers.filter(
    (p) => getPrayerStatus(localDateStr, p.id) === 'ADA',
  ).length;

  const safarCount = obligatoryPrayers.filter((p) => {
    const s = getPrayerStatus(localDateStr, p.id);
    return s === 'SAFAR' || s === 'EXCUSED';
  }).length;

  const pendingQazaCount = obligatoryPrayers.filter((p) => {
    const s = getPrayerStatus(localDateStr, p.id);
    return s === 'QAZA' || s === 'MISSED';
  }).length;

  const safarQazaCount = obligatoryPrayers.filter((p) =>
    isPrayerSafarQaza(localDateStr, p.id),
  ).length;

  const qazaPaidForDayCount = obligatoryPrayers.filter(
    (p) =>
      getPrayerStatus(localDateStr, p.id) === 'ADA' &&
      Boolean(getQazaCompletionInfo(localDateStr, p.id)),
  ).length;

  const qazaRepaidOnDate = useMemo(
    () => getQazaRepaymentsForDate(qazaLogs, qazaCompletionsByDate, localDateStr),
    [qazaLogs, qazaCompletionsByDate, localDateStr, recordsByDate, safarQazaByDate],
  );

  const completedTotal = adaCount + safarCount;
  const progressPercent = (completedTotal / obligatoryPrayers.length) * 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <Card
        highlighted
        style={{
          background: 'linear-gradient(135deg, var(--bg-card), rgba(16, 185, 129, 0.08))',
          overflow: 'hidden',
        }}
      >
        <div
          className="flex-between"
          style={{ marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: 'var(--space-2)' }}
        >
          <div style={{ minWidth: 0, flex: '1 1 200px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                marginBottom: 'var(--space-1)',
                flexWrap: 'wrap',
              }}
            >
              <span className="label" style={{ color: 'var(--brand-primary)', margin: 0 }}>
                Fard Prayers
              </span>
              <span
                className="badge badge-emerald"
                style={{ fontSize: '0.72rem', padding: '2px 8px' }}
              >
                {localDateStr === todayStr ? 'Today' : localDateStr}
              </span>
              {onOpenHistory && (
                <button
                  type="button"
                  onClick={onOpenHistory}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--brand-gold, #D4AF37)',
                    cursor: 'pointer',
                  }}
                >
                  <span>View in Daily Prayer Chart</span>
                  <ArrowRight size={12} />
                </button>
              )}
            </div>
            <h3 className="heading-2" style={{ margin: 0, wordBreak: 'break-word' }}>
              {adaCount} of {obligatoryPrayers.length} Ada Completed
            </h3>
            <p
              className="text-xs text-muted"
              style={{
                marginTop: 2,
                marginBottom: 0,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                alignItems: 'center',
              }}
            >
              {qazaPaidForDayCount > 0 && (
                <span style={{ color: 'var(--brand-primary)' }}>
                  ✓ {qazaPaidForDayCount} Qaza Prayed
                </span>
              )}
              {pendingQazaCount > 0 && (
                <span style={{ color: 'var(--status-missed, #ef4444)' }}>
                  ● {pendingQazaCount} Qaza Due
                </span>
              )}
              {safarCount > 0 && (
                <span style={{ color: 'var(--status-safar, #0ea5e9)' }}>
                  ● {safarCount} Safar
                </span>
              )}
              {safarQazaCount > 0 && (
                <span style={{ color: 'var(--status-amber, #f59e0b)' }}>
                  ● {safarQazaCount} Safar Qaza
                </span>
              )}
            </p>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'var(--text-2xl)',
                fontWeight: 'var(--weight-extrabold)',
                color: 'var(--brand-primary)',
              }}
            >
              {Math.round(progressPercent)}%
            </span>
          </div>
        </div>
        <ProgressBar progress={progressPercent} height={10} />

        {qazaRepaidOnDate.length > 0 && (
          <div
            style={{
              marginTop: 12,
              padding: '8px 12px',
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
                Qaza Namaz Prayed on {localDateStr === todayStr ? 'Today' : localDateStr}:{' '}
                {qazaRepaidOnDate
                  .map((q) => `${q.prayer.charAt(0).toUpperCase() + q.prayer.slice(1)} ×${q.count}`)
                  .join(' • ')}
              </span>
            </div>
            <span style={{ fontSize: '0.70rem', color: 'var(--text-muted)' }}>
              Synced with Daily Prayer Chart - do not repeat
            </span>
          </div>
        )}
      </Card>

      <div>
        <h3 className="heading-3" style={{ marginBottom: 'var(--space-3)' }}>
          Five Daily Fard Prayers
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {obligatoryPrayers.map((prayer) => (
            <PrayerStatusToggle
              key={prayer.id}
              prayerKey={prayer.id}
              displayName={prayer.name}
              status={getPrayerStatus(localDateStr, prayer.id)}
              isSafarQaza={isPrayerSafarQaza(localDateStr, prayer.id)}
              qazaCompletionInfo={getQazaCompletionInfo(localDateStr, prayer.id)}
              onMarkQazaPrayed={(pk) => markQazaAsAda(localDateStr, pk, todayStr)}
              onStatusChange={(pk, status: TrackerStatus) =>
                setPrayerStatus(localDateStr, pk, status)
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default NamazTrackerSection;