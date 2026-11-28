import React from 'react';
import { Card } from '../common/Card.js';
import { ProgressBar } from '../common/ProgressBar.js';
import { PrayerStatusToggle } from './PrayerStatusToggle.js';
import { useTrackerStore, TrackerStatus } from '../../stores/useTrackerStore.js';
import { getLocalDateKey } from '../../utils/dateUtils.js';

interface NamazTrackerSectionProps {
  embedded?: boolean;
  selectedDate?: Date;
}

export const NamazTrackerSection: React.FC<NamazTrackerSectionProps> = ({
  embedded = false,
  selectedDate = new Date(),
}) => {
  const { getPrayerStatus, setPrayerStatus, isPrayerSafarQaza } = useTrackerStore();

  // Local calendar date key — never UTC.
  const localDateStr = getLocalDateKey(selectedDate);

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

  const qazaCount = obligatoryPrayers.filter(
    (p) => getPrayerStatus(localDateStr, p.id) === 'QAZA',
  ).length;

  const safarQazaCount = obligatoryPrayers.filter((p) =>
    isPrayerSafarQaza(localDateStr, p.id),
  ).length;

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
              }}
            >
              <span className="label" style={{ color: 'var(--brand-primary)', margin: 0 }}>
                Fard Prayers
              </span>
              <span
                className="badge badge-emerald"
                style={{ fontSize: '0.72rem', padding: '2px 8px' }}
              >
                {localDateStr === getLocalDateKey() ? 'Today' : localDateStr}
              </span>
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
              {qazaCount > 0 && (
                <span style={{ color: 'var(--status-missed, #ef4444)' }}>● {qazaCount} Qaza</span>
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