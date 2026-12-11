import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Clock, X, ArrowRight, History } from 'lucide-react';
import { useTrackerStore, TrackerStatus } from '../../stores/useTrackerStore';
import { getLocalDateKey } from '../../utils/dateUtils';

export const NIGHTLY_REMINDER_HOUR = 21;
export const NIGHTLY_REMINDER_MINUTE = 30;
const DISMISS_STORAGE_KEY = 'islamic_prayer_nightly_qaza_dismissed_v1';

const OBLIGATORY_PRAYER_META = [
  { key: 'fajr', label: 'Fajr' },
  { key: 'zuhr', label: 'Zuhr' },
  { key: 'asr', label: 'Asr' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isha', label: 'Isha' },
] as const;

export interface NightlyQazaReminderEvaluation {
  dateKey: string;
  isPastCutoff: boolean;
  missedPrayers: string[];
  untrackedPrayers: string[];
  shouldShow: boolean;
}

export function getNightlyQazaReminderInfo(
  now: Date,
  todayRecord?: Record<string, TrackerStatus>
): NightlyQazaReminderEvaluation {
  const dateKey = getLocalDateKey(now);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const cutoffMinutes = NIGHTLY_REMINDER_HOUR * 60 + NIGHTLY_REMINDER_MINUTE;
  const isPastCutoff = currentMinutes >= cutoffMinutes;

  const missedPrayers: string[] = [];
  const untrackedPrayers: string[] = [];

  for (const { key, label } of OBLIGATORY_PRAYER_META) {
    const status = todayRecord?.[key];
    if (status === 'MISSED' || status === 'QAZA') {
      missedPrayers.push(label);
    } else if (!status || status === 'NONE') {
      untrackedPrayers.push(label);
    }
  }

  const shouldShow =
    isPastCutoff && (missedPrayers.length > 0 || untrackedPrayers.length > 0);

  return {
    dateKey,
    isPastCutoff,
    missedPrayers,
    untrackedPrayers,
    shouldShow,
  };
}

function getDismissedDateKey(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(DISMISS_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveDismissedDateKey(dateKey: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DISMISS_STORAGE_KEY, dateKey);
  } catch {
    // ignore storage write failures in private browsing
  }
}

export const NightlyQazaReminderPopup: React.FC = () => {
  const navigate = useNavigate();
  const recordsByDate = useTrackerStore((s) => s.recordsByDate);

  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [dismissedDate, setDismissedDate] = useState<string | null>(() =>
    getDismissedDateKey()
  );

  useEffect(() => {
    setMounted(true);

    let timerId: number | null = null;

    const updateTimeIfMinuteChanged = () => {
      const next = new Date();
      setNow((prev) => {
        if (
          prev.getFullYear() === next.getFullYear() &&
          prev.getMonth() === next.getMonth() &&
          prev.getDate() === next.getDate() &&
          prev.getHours() === next.getHours() &&
          prev.getMinutes() === next.getMinutes()
        ) {
          return prev;
        }
        return next;
      });
    };

    const scheduleNextCheck = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }

      const current = new Date();
      const target = new Date(current);
      target.setHours(NIGHTLY_REMINDER_HOUR, NIGHTLY_REMINDER_MINUTE, 0, 0);

      const delayMs =
        current.getTime() < target.getTime()
          ? target.getTime() - current.getTime() + 250
          : 60_000;

      timerId = window.setTimeout(() => {
        updateTimeIfMinuteChanged();
        scheduleNextCheck();
      }, delayMs);
    };

    scheduleNextCheck();

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        updateTimeIfMinuteChanged();
        scheduleNextCheck();
      }
    };
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    return () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
    };
  }, []);

  const evaluation = useMemo(() => {
    const todayKey = getLocalDateKey(now);
    return getNightlyQazaReminderInfo(now, recordsByDate[todayKey]);
  }, [now, recordsByDate]);

  if (
    !mounted ||
    typeof document === 'undefined' ||
    !document.body ||
    !evaluation.shouldShow ||
    dismissedDate === evaluation.dateKey
  ) {
    return null;
  }

  const handleDismiss = () => {
    saveDismissedDateKey(evaluation.dateKey);
    setDismissedDate(evaluation.dateKey);
  };

  const handleGoTo = (path: string) => {
    handleDismiss();
    navigate(path);
  };

  const hasMissed = evaluation.missedPrayers.length > 0;
  const missedLabel = evaluation.missedPrayers.join(', ');

  return createPortal(
    <div
      className="nightly-qaza-reminder-wrap"
      role="dialog"
      aria-label="Nightly prayer and Qaza reminder"
    >
      <div className="nightly-qaza-reminder-card">
        <div className="nightly-qaza-reminder-top">
          <div className="nightly-qaza-reminder-badge">
            <Clock size={13} />
            <span>9:30 PM Reminder</span>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="nightly-qaza-reminder-close"
            aria-label="Dismiss reminder"
            title="Dismiss"
          >
            <X size={14} />
          </button>
        </div>

        <p className="nightly-qaza-reminder-text">
          {hasMissed
            ? `Today's Qaza (${missedLabel}) is pending — fulfill your Qaza namaz and update your prayer history.`
            : "Don't forget to offer today's pending Qaza namaz and log your prayer history."}
        </p>

        <div className="nightly-qaza-reminder-actions">
          <button
            type="button"
            className="nightly-qaza-btn-secondary"
            onClick={() => handleGoTo('/qaza')}
          >
            <span>Qaza Namaz</span>
            <ArrowRight size={13} />
          </button>
          <button
            type="button"
            className="nightly-qaza-btn-primary"
            onClick={() => handleGoTo('/history')}
          >
            <History size={13} />
            <span>Track History</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
