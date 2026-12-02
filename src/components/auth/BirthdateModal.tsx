import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { FEMALE_BULUGH_AGE, MALE_BULUGH_AGE } from '../../utils/qazaCalculator';
import { Calendar, AlertCircle, ShieldCheck, Check, X } from 'lucide-react';

export const BirthdateModal: React.FC = () => {
  const {
    isAuthenticated,
    isBirthdateModalOpen,
    saveBirthdate,
    closeBirthdateModal,
    birthdate: savedBirthdate,
    balighAge: savedBalighAge,
  } = useAuthStore();
  const [date, setDate] = useState<string>(savedBirthdate || '');
  const [balighAge, setBalighAge] = useState<number>(
    savedBalighAge === FEMALE_BULUGH_AGE || savedBalighAge === 9 ? FEMALE_BULUGH_AGE : MALE_BULUGH_AGE,
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (!isBirthdateModalOpen) return;
    setDate(savedBirthdate || '');
    setBalighAge(
      savedBalighAge === FEMALE_BULUGH_AGE || savedBalighAge === 9 ? FEMALE_BULUGH_AGE : MALE_BULUGH_AGE,
    );
    setError(null);
  }, [isBirthdateModalOpen, savedBirthdate, savedBalighAge]);

  if (!isBirthdateModalOpen || !isAuthenticated) return null;

  const canDismiss = Boolean(savedBirthdate);

  // Reasonable past date limits
  const today = new Date();
  const maxDate = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())
    .toISOString()
    .split('T')[0];
  const minDate = '1920-01-01';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!date) {
      setError('Please select a valid date of birth.');
      return;
    }

    const selectedDate = new Date(date);
    if (isNaN(selectedDate.getTime())) {
      setError('Invalid date format.');
      return;
    }

    if (selectedDate >= today) {
      setError('Date of birth must be in the past.');
      return;
    }

    if (selectedDate.getFullYear() < 1920) {
      setError('Please enter a valid year (1920 or later).');
      return;
    }

    setIsSubmitting(true);
    try {
      await saveBirthdate(date, balighAge);
    } catch (err: any) {
      setError(err?.message || 'Failed to save birthdate. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10002, // Top of any other modals
        padding: '16px',
        animation: 'fadeIn 0.2s ease',
      }}
      onClick={(e) => {
        if (canDismiss) closeBirthdateModal();
        else e.stopPropagation();
      }}
    >
      <div
        className="auth-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 440,
          backgroundColor: 'var(--bg-card, #14231b)',
          borderRadius: 22,
          padding: '28px 24px',
          boxShadow: '0 20px 45px -10px rgba(0, 0, 0, 0.4), 0 2px 8px rgba(0, 0, 0, 0.08)',
          border: '1px solid var(--border-default, rgba(30, 58, 47, 0.15))',
          position: 'relative',
          textAlign: 'left',
        }}
      >
        {canDismiss && (
          <button
            type="button"
            onClick={closeBirthdateModal}
            aria-label="Close birthdate modal"
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
              borderRadius: 8,
            }}
          >
            <X size={18} />
          </button>
        )}
        {/* Header Icon */}
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 16,
              backgroundColor: 'rgba(212, 175, 55, 0.15)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--brand-gold, #D4AF37)',
              marginBottom: 12,
            }}
          >
            <Calendar size={26} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)' }}>
            Enter your Date of Birth
          </h3>
          <p className="font-arabic" style={{ fontSize: '0.92rem', color: 'var(--brand-gold, #D4AF37)', margin: '0 0 4px', fontWeight: 700 }}>
            تَارِيْخُ المِيْلَادِ لِحِسَابِ قَضَاءِ الصَّلَاةِ
          </p>
          <p style={{ fontSize: '0.80rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
            Required to calculate your Islamic obligation age (Bulugh) and accurately initialize your Qaza-e-Umri tracker.
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: '10px 14px',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 12,
              color: '#ef4444',
              fontSize: '0.80rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 16,
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Birthdate Input */}
          <div>
            <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>
              Date of Birth <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <input
              type="date"
              required
              min={minDate}
              max={maxDate}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (error) setError(null);
              }}
              className="input"
              style={{
                width: '100%',
                padding: '10px 14px',
                fontSize: '0.90rem',
                borderRadius: 12,
                cursor: 'pointer',
              }}
            />
          </div>

          {/* Gender / Bulugh Obligation Age Selection */}
          <div>
            <label style={{ display: 'block', fontSize: '0.80rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>
              Gender &amp; Bulugh Age (بلوغ شرعی)
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                onClick={() => setBalighAge(FEMALE_BULUGH_AGE)}
                aria-pressed={balighAge === FEMALE_BULUGH_AGE}
                style={{
                  padding: '9px 10px',
                  borderRadius: 10,
                  border: balighAge === FEMALE_BULUGH_AGE ? '2px solid var(--brand-gold, #D4AF37)' : '1px solid var(--border-subtle)',
                  backgroundColor: balighAge === FEMALE_BULUGH_AGE ? 'rgba(212, 175, 55, 0.14)' : 'var(--bg-surface)',
                  color: balighAge === FEMALE_BULUGH_AGE ? 'var(--brand-gold, #D4AF37)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                {balighAge === FEMALE_BULUGH_AGE && <Check size={14} />}
                <span>Female (8 Years Old)</span>
              </button>

              <button
                type="button"
                onClick={() => setBalighAge(MALE_BULUGH_AGE)}
                aria-pressed={balighAge === MALE_BULUGH_AGE}
                style={{
                  padding: '9px 10px',
                  borderRadius: 10,
                  border: balighAge === MALE_BULUGH_AGE ? '2px solid var(--brand-gold, #D4AF37)' : '1px solid var(--border-subtle)',
                  backgroundColor: balighAge === MALE_BULUGH_AGE ? 'rgba(212, 175, 55, 0.14)' : 'var(--bg-surface)',
                  color: balighAge === MALE_BULUGH_AGE ? 'var(--brand-gold, #D4AF37)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                {balighAge === MALE_BULUGH_AGE && <Check size={14} />}
                <span>Male (15 Years Old)</span>
              </button>
            </div>
            <p style={{ fontSize: '0.70rem', color: 'var(--text-muted)', margin: '5px 0 0', lineHeight: 1.4 }}>
              In Hanafi Fiqh, Bulugh obligation begins at age 8 for females and standard age 15 for males (when physical signs do not appear earlier).
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{
              padding: '12px 18px',
              fontWeight: 700,
              fontSize: '0.92rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              marginTop: 4,
              borderRadius: 14,
              backgroundColor: '#1E3A2F',
              color: '#ffffff',
              border: 'none',
              boxShadow: '0 2px 8px rgba(30, 58, 47, 0.22)',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
            }}
          >
            <ShieldCheck size={16} />
            <span>{isSubmitting ? 'Saving to Profile...' : 'Save & Initialize Qaza Tracker'}</span>
          </button>
        </form>

        {!canDismiss && (
          <div style={{ textAlign: 'center', marginTop: 14 }}>
            <span style={{ fontSize: '0.70rem', color: 'var(--text-muted)' }}>
              This modal cannot be skipped without entering your birthdate.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
