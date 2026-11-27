import React from 'react';
import { TrackerStatus } from '../../stores/useTrackerStore.js';
import { Check, RotateCcw, Clock, RefreshCw, Plane, X } from 'lucide-react';
import clsx from 'clsx';
import { requireAuth } from '../../utils/requireAuth';

export interface PrayerStatusToggleProps {
  prayerKey: string;
  displayName: string;
  arabicName?: string;
  time?: string;
  status: TrackerStatus;
  onStatusChange: (prayerKey: string, status: TrackerStatus) => void;
  isSafarQaza?: boolean;
  onSafarQazaChange?: (prayerKey: string, isSafarQaza: boolean) => void;
  isVoluntary?: boolean;
}

export const PrayerStatusToggle: React.FC<PrayerStatusToggleProps> = ({
  prayerKey,
  displayName,
  arabicName,
  status,
  onStatusChange,
  isVoluntary = false,
}) => {
  const isAda = status === 'ADA';
  const isMissed = status === 'MISSED';
  const isSafar = status === 'SAFAR' || status === 'EXCUSED';
  const isQaza = status === 'QAZA';
  const isMarked = status !== 'NONE';

  const getStatusColor = () => {
    if (isAda) return 'var(--brand-primary)';
    if (isQaza) return 'var(--status-missed, #ef4444)';
    if (isSafar) return 'var(--status-safar, #0ea5e9)';
    if (isMissed) return 'var(--status-missed, #ef4444)';
    return 'var(--text-muted)';
  };

  const handleAction = (newStatus: TrackerStatus) => {
    requireAuth(() => onStatusChange(prayerKey, newStatus));
  };

  return (
    <div
      className={clsx(
        'card card-compact',
        isAda && 'card-highlight',
        'card-hover'
      )}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--space-3) var(--space-4)',
        flexWrap: 'wrap',
        gap: 'var(--space-3)',
        width: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', minWidth: 0, flex: '1 1 180px' }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isMarked ? getStatusColor() : 'var(--bg-surface-elevated)',
            color: isMarked ? '#ffffff' : 'var(--text-muted)',
            fontWeight: 'var(--weight-bold)',
            flexShrink: 0,
            transition: 'all var(--transition-fast)',
          }}
        >
          {isAda ? (
            <Check size={18} />
          ) : isQaza ? (
            <RefreshCw size={16} />
          ) : isSafar ? (
            <Plane size={17} />
          ) : (
            <Clock size={18} />
          )}
        </div>

        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-base)' }}>
              {displayName}
            </span>
            {isSafar && (
              <span
                className="prayer-safar-indicator safar-status"
                title="Prayer performed during Safar (Travel)"
              >
                <Plane size={11} /> Safar
              </span>
            )}
            {isQaza && (
              <span
                className="badge badge-red"
                style={{ fontSize: '0.68rem', padding: '1px 6px' }}
                title="Qaza"
              >
                Qaza
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Status Controls Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap', flexShrink: 0 }}>
        <button
          className={clsx('btn btn-sm', isAda ? 'btn-primary' : 'btn-outline')}
          style={{ padding: '4px 10px', height: 'auto', fontSize: 'var(--text-xs)' }}
          onClick={() => handleAction(isAda ? 'NONE' : 'ADA')}
        >
          <Check size={13} /> Ada
        </button>

        {!isVoluntary && (
          <>
            <button
              className={clsx('btn btn-sm', isQaza ? 'btn-qaza' : 'btn-outline')}
              style={{
                padding: '4px 10px',
                height: 'auto',
                fontSize: 'var(--text-xs)',
              }}
              onClick={() => handleAction(isQaza ? 'NONE' : 'QAZA')}
              title="Qaza Prayer"
            >
              <RefreshCw size={12} /> Qaza
            </button>

            <button
              className={clsx('btn btn-sm', isMissed ? 'btn-danger' : 'btn-outline')}
              style={{
                padding: '4px 9px',
                height: 'auto',
                fontSize: 'var(--text-xs)',
                borderColor: isMissed ? 'var(--status-missed, #ef4444)' : undefined,
                backgroundColor: isMissed ? 'var(--status-missed, #ef4444)' : undefined,
                color: isMissed ? '#ffffff' : undefined,
              }}
              onClick={() => handleAction(isMissed ? 'NONE' : 'MISSED')}
              title="Missed Prayer"
            >
              <X size={12} /> Missed
            </button>

            <button
              className={clsx('btn btn-sm', isSafar ? 'btn-safar' : 'btn-outline')}
              style={{
                padding: '4px 9px',
                height: 'auto',
                fontSize: 'var(--text-xs)',
              }}
              onClick={() => handleAction(isSafar ? 'NONE' : 'SAFAR')}
              title="Safar (Travel / Qasr Prayer)"
            >
              <Plane size={12} /> Safar
            </button>
          </>
        )}

        {isMarked && (
          <button
            className="btn btn-sm btn-ghost"
            style={{ padding: '4px 6px', height: 'auto', color: 'var(--text-muted)' }}
            onClick={() => handleAction('NONE')}
            title="Reset / Undo"
          >
            <RotateCcw size={12} />
          </button>
        )}
      </div>
    </div>
  );
};

