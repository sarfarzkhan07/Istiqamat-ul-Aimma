import React, { useState, useEffect } from 'react';
import { Card } from '../common/Card.js';
import { Button } from '../common/Button.js';
import { ProgressBar } from '../common/ProgressBar.js';
import {
  useTrackerStore,
} from '../../stores/useTrackerStore.js';
import { useSettingsStore } from '../../stores/useSettingsStore.js';
import { useAuthStore } from '../../stores/useAuthStore.js';
import { calculateQazaBacklogFromBirthdate } from '../../utils/qazaCalculator.js';
import { getLocalDateKey } from '../../utils/dateUtils.js';
import { requireAuth } from '../../utils/requireAuth.js';
import {
  Plus,
  Check,
  CheckCircle2,
  Edit2,
  Save,
  X,
  Calendar,
} from 'lucide-react';

interface QazaTrackerSectionProps {
  embedded?: boolean;
}

type QazaPrayerKey = 'fajr' | 'zuhr' | 'asr' | 'maghrib' | 'isha' | 'witr';

export const QazaTrackerSection: React.FC<QazaTrackerSectionProps> = ({ embedded = false }) => {
  const {
    recordsByDate,
    qazaLogs,
    qazaCompletionsByDate,
    qazaSummary,
    incrementQaza,
    repayQaza,
    setQazaCounts,
    markQazaAsAda,
  } = useTrackerStore();
  const { madhhab } = useSettingsStore();
  const {
    isAuthenticated,
    isLoading: authLoading,
    birthdate,
    balighAge,
    openBirthdateModal,
    openLoginModal,
    openRegisterModal,
  } = useAuthStore();
  const isHanafi = madhhab === 'hanafi';
  const todayStr = getLocalDateKey();

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      import('../../services/appwriteSyncService.js')
        .then(({ fetchUserTrackerFromAppwrite }) => fetchUserTrackerFromAppwrite())
        .catch(() => {});
    }
  }, [authLoading, isAuthenticated]);

  // If authenticated user truly has no birthdate in DB, prompt BirthdateModal
  useEffect(() => {
    if (!authLoading && isAuthenticated && !birthdate) {
      openBirthdateModal();
    }
  }, [authLoading, isAuthenticated, birthdate, openBirthdateModal]);

  const backlogCalc = birthdate ? calculateQazaBacklogFromBirthdate(birthdate, balighAge) : null;

  // Inline edit state for directly setting a prayer's count
  const [editingKey, setEditingKey] = useState<QazaPrayerKey | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const prayers: {
    key: QazaPrayerKey;
    label: string;
    count: number;
  }[] = [
    { key: 'fajr', label: 'Fajr', count: qazaSummary.fajr },
    { key: 'zuhr', label: 'Zuhr', count: qazaSummary.zuhr },
    { key: 'asr', label: 'Asr', count: qazaSummary.asr },
    { key: 'maghrib', label: 'Maghrib', count: qazaSummary.maghrib },
    { key: 'isha', label: 'Isha', count: qazaSummary.isha },
    ...(isHanafi
      ? ([
          {
            key: 'witr' as const,
            label: 'Witr',
            count: qazaSummary.witr,
          },
        ] as const)
      : []),
  ];

  const totalRemaining =
    qazaSummary.fajr +
    qazaSummary.zuhr +
    qazaSummary.asr +
    qazaSummary.maghrib +
    qazaSummary.isha +
    (isHanafi ? qazaSummary.witr : 0);

  const totalCompleted = qazaSummary.totalCompleted || 0;
  const lifetimeTotal = totalRemaining + totalCompleted;
  // With a clean (all-zero) store there is nothing owed and nothing repaid -
  // report 0%, not 100%, so a fresh install does not look "fully complete".
  const overallProgress =
    lifetimeTotal > 0 ? Math.min(100, (totalCompleted / lifetimeTotal) * 100) : 0;

  // Quick 1-click batch action: Repay 1 full day (all 6 prayers)
  const handleRepayFullDay = () => {
    requireAuth(() => {
      prayers.forEach((p) => {
        if (p.count > 0) {
          repayQaza(p.key, 1);
        }
      });
    });
  };

  // Quick 1-click batch action: Add 1 full day (+1 to all 6 prayers)
  const handleAddFullDay = () => {
    requireAuth(() => {
      prayers.forEach((p) => {
        incrementQaza(p.key, 1);
      });
    });
  };

  // Start inline editing
  const handleStartEdit = (key: QazaPrayerKey, currentCount: number) => {
    requireAuth(() => {
      setEditingKey(key);
      setEditValue(currentCount.toString());
    });
  };

  // Save inline edit
  const handleSaveEdit = (key: QazaPrayerKey) => {
    requireAuth(() => {
      const parsed = parseInt(editValue, 10);
      if (!isNaN(parsed) && parsed >= 0) {
        setQazaCounts({ [key]: parsed });
      }
      setEditingKey(null);
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Birthdate & Baligh Qaza Calculation Banner */}
      {!isAuthenticated ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            borderRadius: 14,
            backgroundColor: 'rgba(197, 160, 89, 0.12)',
            border: '1px solid rgba(197, 160, 89, 0.35)',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: '1 1 220px', minWidth: 0 }}>
            <Calendar size={18} style={{ color: 'var(--brand-gold, #C5A059)', flexShrink: 0, marginTop: 2 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.3 }}>
                Sign In to Track Qaza Namaz
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.4 }}>
                Calculate missed prayers from Baligh (Female: 8 yrs / Male: 15 yrs).
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => openLoginModal('Sign in or register to calculate and save your Qaza Namaz.')}
              className="btn btn-sm"
              style={{
                backgroundColor: 'var(--brand-gold, #C5A059)',
                color: '#0A1712',
                fontWeight: 700,
                padding: '7px 14px',
                borderRadius: 9,
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openRegisterModal()}
              className="btn btn-outline btn-sm"
              style={{
                fontWeight: 700,
                padding: '7px 14px',
                borderRadius: 9,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Register
            </button>
          </div>
        </div>
      ) : !birthdate ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 18px',
            borderRadius: 14,
            backgroundColor: 'rgba(212, 175, 55, 0.12)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calendar size={18} style={{ color: '#D4AF37' }} />
            <div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Calculate Qaza Backlog from Date of Birth
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                Provide your birthdate and gender to calculate elapsed obligatory prayers since Bulugh (Female: 8 yrs / Male: 15 yrs).
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => requireAuth(() => openBirthdateModal(), 'Please login or register before entering your Date of Birth.')}
            className="btn btn-sm"
            style={{
              backgroundColor: '#D4AF37',
              color: '#0A1712',
              fontWeight: 700,
              padding: '6px 14px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Enter Date of Birth
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            borderRadius: 12,
            backgroundColor: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-default)',
            fontSize: '0.80rem',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={14} style={{ color: '#D4AF37' }} />
            <span>
              DOB: <strong>{birthdate}</strong> (Bulugh:{' '}
              <strong>
                {balighAge === 8 || balighAge === 9
                  ? 'Female • 8 yrs'
                  : balighAge === 15
                    ? 'Male • 15 yrs'
                    : `${balighAge} yrs`}
              </strong>
              ) •{' '}
              <strong style={{ color: '#D4AF37' }}>{backlogCalc?.elapsedDays.toLocaleString() || 0}</strong> days total
            </span>
          </div>
          <button
            type="button"
            onClick={() => requireAuth(() => openBirthdateModal(), 'Please login to update your Date of Birth.')}
            className="btn btn-outline btn-sm"
            style={{ padding: '3px 10px', fontSize: '0.72rem', height: 26 }}
          >
            Update DOB
          </button>
        </div>
      )}

      {/* 1. Sleek, Single-Line Overview Bar */}
      <Card
        highlighted
        style={{
          background: 'linear-gradient(135deg, var(--bg-card), rgba(212, 175, 55, 0.05))',
          padding: '8px 16px',
          borderRadius: 'var(--radius-xl)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          {/* Left: Metric on one line */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.80rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Missed:
            </span>
            <span
              style={{
                fontSize: '1.45rem',
                fontWeight: 800,
                color: totalRemaining > 0 ? 'var(--brand-gold, #D4AF37)' : 'var(--brand-primary)',
                fontFamily: 'var(--font-sans)',
                lineHeight: 1,
              }}
            >
              {totalRemaining}
            </span>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Remaining
            </span>
            {totalCompleted > 0 && (
              <span
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--brand-primary)',
                  fontWeight: 600,
                  padding: '1px 7px',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  borderRadius: 'var(--radius-full, 9999px)',
                  marginLeft: 4,
                }}
              >
                ✓ {totalCompleted} Repaid
              </span>
            )}
          </div>

          {/* Right: Quick Day Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRepayFullDay}
              disabled={totalRemaining <= 0}
              title="Deduct 1 from each prayer (Fajr to Witr)"
              style={{
                gap: 5,
                fontWeight: 600,
                borderRadius: 'var(--radius-md, 8px)',
                padding: '4px 10px',
                height: 30,
                fontSize: '0.78rem',
              }}
            >
              <CheckCircle2 size={13} style={{ color: 'var(--brand-primary)' }} />
              <span>Prayed 1 Day (-1 All)</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleAddFullDay}
              title="Add 1 to each prayer"
              style={{
                gap: 4,
                borderRadius: 'var(--radius-md, 8px)',
                padding: '4px 10px',
                height: 30,
                fontSize: '0.78rem',
              }}
            >
              <Plus size={13} />
              <span>+1 Day</span>
            </Button>
          </div>
        </div>

        {totalCompleted > 0 && (
          <div style={{ marginTop: 8 }}>
            <ProgressBar progress={overallProgress} height={4} />
          </div>
        )}
      </Card>

      {/* 2. Compact Single-Line Prayer Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {prayers.map((item) => {
          const isEditing = editingKey === item.key;

          return (
            <Card
              key={item.key}
              className="qaza-prayer-row"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '7px 14px',
                borderRadius: 'var(--radius-lg, 10px)',
                minHeight: 44,
                border: item.count > 0 ? '1px solid var(--border-subtle)' : '1px solid rgba(16, 185, 129, 0.25)',
                backgroundColor: item.count === 0 ? 'rgba(16, 185, 129, 0.03)' : 'var(--bg-surface)',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              {/* Part 1: Prayer Name */}
              <div style={{ display: 'flex', alignItems: 'center', minWidth: 70 }}>
                <span style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {item.label}
                </span>
              </div>

              {/* Part 2: Count Display & Inline Edit (Center) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {isEditing ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    <input
                      type="number"
                      min="0"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit(item.key);
                        if (e.key === 'Escape') setEditingKey(null);
                      }}
                      autoFocus
                      style={{
                        width: 50,
                        padding: '2px 4px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        borderRadius: 4,
                        border: '1px solid var(--brand-primary)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        textAlign: 'right',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(item.key)}
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 4px', color: 'var(--brand-primary)' }}
                      title="Save"
                      aria-label="Save"
                    >
                      <Save size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingKey(null)}
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 4px', color: 'var(--text-muted)' }}
                      title="Cancel"
                      aria-label="Cancel"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                                    <div
                    style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}
                    onClick={() => handleStartEdit(item.key, item.count)}
                    title="Click to edit number directly"
                    role="button"
                    tabIndex={0}
                  >
                    <span
                      style={{
                        fontSize: '1.20rem',
                        fontWeight: 800,
                        lineHeight: 1,
                        color: item.count > 0 ? 'var(--brand-gold, #D4AF37)' : 'var(--brand-primary)',
                        fontFamily: 'var(--font-sans)',
                      }}
                    >
                      {item.count}
                    </span>
                    <Edit2 size={11} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
                  </div>
                )}
              </div>

              {/* Part 3: Actions in One Line: Prayed (-1) & Quick Add */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Button
                  variant={item.count > 0 ? 'primary' : 'outline'}
                  size="sm"
                  disabled={item.count <= 0}
                  onClick={() => requireAuth(() => repayQaza(item.key, 1))}
                  style={{
                    gap: 4,
                    fontWeight: 600,
                    height: 28,
                    padding: '0 10px',
                    fontSize: '0.76rem',
                    borderRadius: 6,
                  }}
                >
                  <Check size={12} />
                  <span>{item.count > 0 ? 'Prayed (-1)' : 'Done ✓'}</span>
                </Button>

                <div style={{ display: 'flex', gap: 3 }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => requireAuth(() => incrementQaza(item.key, 1))}
                    style={{ padding: '0 7px', fontSize: '0.72rem', height: 28, minWidth: 26, borderRadius: 6 }}
                    title="Add 1"
                  >
                    +1
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => requireAuth(() => incrementQaza(item.key, 5))}
                    style={{ padding: '0 7px', fontSize: '0.72rem', height: 28, minWidth: 26, borderRadius: 6 }}
                    title="Add 5"
                  >
                    +5
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => requireAuth(() => incrementQaza(item.key, 10))}
                    style={{ padding: '0 7px', fontSize: '0.72rem', height: 28, minWidth: 28, borderRadius: 6 }}
                    title="Add 10"
                  >
                    +10
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default QazaTrackerSection;