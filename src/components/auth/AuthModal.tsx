import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useAuthStore, MASTER_ADMIN_EMAIL } from '../../stores/useAuthStore';
import { fetchUserTrackerFromAppwrite, fetchUserTasbeehFromAppwrite } from '../../services/appwriteSyncService';
import {
  FEMALE_BULUGH_AGE,
  MALE_BULUGH_AGE,
  calculateQazaBacklogFromBirthdate,
} from '../../utils/qazaCalculator';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { X, Lock, Mail, User, Calendar, Check, ShieldCheck, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authModalMode,
    authNoticeMessage,
    pendingVerificationEmail,
    isLoading,
    error,
    login,
    register,
    resendVerification,
    clearPendingVerification,
    closeAuthModal,
    openLoginModal,
    openRegisterModal,
    clearError,
  } = useAuthStore();
  const { madhhab } = useSettingsStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [gender, setGender] = useState<'female' | 'male'>('male');
  const [formError, setFormError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const balighAge = gender === 'female' ? FEMALE_BULUGH_AGE : MALE_BULUGH_AGE;

  const today = new Date();
  const maxBirthdate = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())
    .toISOString()
    .split('T')[0];
  const minBirthdate = '1920-01-01';

  const registerCalcPreview = useMemo(() => {
    if (authModalMode !== 'register' || !birthdate) return null;
    const res = calculateQazaBacklogFromBirthdate(birthdate, balighAge);
    if (res.isValid === false) return null;
    const fardMultiplier = madhhab === 'hanafi' ? 6 : 5;
    return {
      ...res,
      totalPrayers: res.elapsedDays * fardMultiplier,
    };
  }, [authModalMode, birthdate, balighAge, madhhab]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setFormError(null);

    if (!email || !password) return;

    if (authModalMode === 'login') {
      const ok = await login(email, password);
      if (ok) {
        setSuccessToast('Successfully signed in! Syncing your Namaz & Tasbeeh progress...');
        await Promise.allSettled([
          fetchUserTrackerFromAppwrite(),
          fetchUserTasbeehFromAppwrite(),
        ]);
        setTimeout(() => {
          setSuccessToast(null);
          closeAuthModal();
        }, 1200);
      }
    } else {
      if (!birthdate) {
        setFormError('Please enter your Date of Birth to calculate your Qaza backlog.');
        return;
      }
      const parsedDob = new Date(`${birthdate}T12:00:00`);
      if (isNaN(parsedDob.getTime()) || parsedDob >= today || parsedDob.getFullYear() < 1920) {
        setFormError('Please enter a valid Date of Birth (1920 or later, in the past).');
        return;
      }

      const ok = await register(email, password, name, {
        birthdate,
        balighAge,
        gender,
      });
      if (ok) {
        if (useAuthStore.getState().pendingVerificationEmail) {
          return;
        }
        setSuccessToast('Account created! Your DOB, gender & calculated Qaza have been saved.');
        setTimeout(() => {
          setSuccessToast(null);
          closeAuthModal();
        }, 1200);
      }
    }
  };

  const isMasterAttempt = email.toLowerCase().trim() === MASTER_ADMIN_EMAIL.toLowerCase().trim();

  const modalContent = (
    <div
      className="modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '12px',
        animation: 'fadeIn 0.2s ease',
      }}
      onClick={closeAuthModal}
    >
      <div
        className="auth-modal-dialog"
        style={{
          width: '100%',
          maxWidth: 420,
          maxHeight: '92dvh',
          overflowY: 'auto',
          backgroundColor: 'var(--bg-card, #EAF0EB)',
          borderRadius: 22,
          padding: '22px 20px',
          boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.32), 0 2px 8px rgba(0, 0, 0, 0.06)',
          border: '1px solid var(--border-default, rgba(30, 58, 47, 0.12))',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={closeAuthModal}
          style={{
            position: 'absolute',
            top: 18,
            right: 18,
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 4,
            borderRadius: 8,
          }}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 16,
              backgroundColor: 'rgba(126, 156, 142, 0.15)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--brand-primary, #7E9C8E)',
              marginBottom: 12,
            }}
          >
            {isMasterAttempt ? <ShieldCheck size={24} style={{ color: 'var(--brand-gold, #D4AF37)' }} /> : <User size={24} />}
          </div>
          <h3 style={{ fontSize: '1.22rem', fontWeight: 700, margin: '0 0 6px', color: 'var(--text-primary)' }}>
            {authModalMode === 'login' ? 'Sign In' : 'Create Account'}
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
            {authModalMode === 'login'
              ? 'Sync your Namaz, Qaza & streaks across devices.'
              : 'Save your Namaz & Qaza progress.'}
          </p>
        </div>

        {/* Auth Guard Notice (if triggered by protected action) */}
        {authNoticeMessage && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              backgroundColor: 'rgba(197, 160, 89, 0.14)',
              border: '1px solid rgba(197, 160, 89, 0.40)',
              color: 'var(--text-gold, #8C6A2A)',
              padding: '10px 14px',
              borderRadius: 12,
              fontSize: '0.80rem',
              fontWeight: 700,
              marginBottom: 16,
              textAlign: 'center',
            }}
          >
            <Lock size={15} style={{ flexShrink: 0 }} />
            <span>{authNoticeMessage}</span>
          </div>
        )}

        {/* Mode Switcher Tabs */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--bg-surface-elevated, rgba(255, 255, 255, 0.05))',
            borderRadius: 14,
            padding: 4,
            marginBottom: 20,
          }}
        >
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setSuccessToast(null);
              openLoginModal();
            }}
            style={{
              flex: 1,
              padding: '8px 12px',
              border: 'none',
              borderRadius: 10,
              fontSize: '0.85rem',
              fontWeight: authModalMode === 'login' ? 700 : 500,
              backgroundColor: authModalMode === 'login' ? 'var(--brand-primary, #1E3A2F)' : 'transparent',
              color: authModalMode === 'login' ? '#ffffff' : 'var(--text-muted)',
              boxShadow: authModalMode === 'login' ? '0 1px 4px rgba(0, 0, 0, 0.12)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setSuccessToast(null);
              clearPendingVerification();
              openRegisterModal();
            }}
            style={{
              flex: 1,
              padding: '8px 12px',
              border: 'none',
              borderRadius: 10,
              fontSize: '0.85rem',
              fontWeight: authModalMode === 'register' ? 700 : 500,
              backgroundColor: authModalMode === 'register' ? 'var(--brand-primary, #1E3A2F)' : 'transparent',
              color: authModalMode === 'register' ? '#ffffff' : 'var(--text-muted)',
              boxShadow: authModalMode === 'register' ? '0 1px 4px rgba(0, 0, 0, 0.12)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            Register
          </button>
        </div>

        {/* Error Banner */}
        {(error || formError) && (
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
            <span>{formError || error}</span>
          </div>
        )}

        {/* Email Verification Pending Notice */}
        {pendingVerificationEmail && (
          <div
            style={{
              padding: '12px 14px',
              backgroundColor: 'rgba(197, 160, 89, 0.14)',
              border: '1px solid rgba(197, 160, 89, 0.42)',
              borderRadius: 12,
              color: 'var(--text-primary)',
              fontSize: '0.78rem',
              lineHeight: 1.45,
              marginBottom: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Mail size={15} style={{ flexShrink: 0, marginTop: 2, color: 'var(--brand-gold, #C5A059)' }} />
              <span>
                We sent a verification link to <strong>{pendingVerificationEmail}</strong>. Open your inbox (or spam folder) and click the link to activate your account before signing in.
              </span>
            </div>
            <button
              type="button"
              disabled={isLoading || !email || !password}
              onClick={async () => {
                setFormError(null);
                const sent = await resendVerification(email || pendingVerificationEmail, password);
                if (sent) {
                  setSuccessToast('Verification email sent! Please check your inbox and spam folder.');
                }
              }}
              style={{
                alignSelf: 'flex-start',
                background: 'none',
                border: '1px solid rgba(197, 160, 89, 0.55)',
                borderRadius: 8,
                padding: '5px 10px',
                fontSize: '0.74rem',
                fontWeight: 700,
                color: 'var(--text-gold, #8C6A2A)',
                cursor: isLoading || !email || !password ? 'not-allowed' : 'pointer',
                opacity: isLoading || !email || !password ? 0.65 : 1,
              }}
            >
              Resend verification email
            </button>
          </div>
        )}

        {/* Success Toast */}
        {successToast && (
          <div
            style={{
              padding: '10px 14px',
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: 12,
              color: '#10b981',
              fontSize: '0.80rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 16,
            }}
          >
            <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
            <span>{successToast}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {authModalMode === 'register' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: 5, color: 'var(--text-secondary)' }}>
                Your Name
              </label>
              <div style={{ position: 'relative' }}>
                <User size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="e.g. Ahmed Raza"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input"
                  style={{ width: '100%', paddingLeft: 36, fontSize: '0.88rem' }}
                />
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: 5, color: 'var(--text-secondary)' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                style={{ width: '100%', paddingLeft: 36, fontSize: '0.88rem' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: 5, color: 'var(--text-secondary)' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
              <input
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                style={{ width: '100%', paddingLeft: 36, fontSize: '0.88rem' }}
              />
            </div>
          </div>

          {authModalMode === 'register' && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: 5, color: 'var(--text-secondary)' }}>
                  Date of Birth <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input
                    type="date"
                    required
                    min={minBirthdate}
                    max={maxBirthdate}
                    value={birthdate}
                    onChange={(e) => {
                      setBirthdate(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    className="input"
                    aria-label="Date of Birth"
                    style={{ width: '100%', paddingLeft: 36, fontSize: '0.88rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: 5, color: 'var(--text-secondary)' }}>
                  Gender &amp; Bulugh Age (بلوغ شرعی) <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setGender('female')}
                    aria-pressed={gender === 'female'}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 10,
                      border: gender === 'female' ? '2px solid var(--brand-gold, #C5A059)' : '1px solid var(--border-default, rgba(30, 58, 47, 0.12))',
                      backgroundColor: gender === 'female' ? 'rgba(197, 160, 89, 0.16)' : 'var(--bg-surface)',
                      color: gender === 'female' ? 'var(--text-gold, #8C6A2A)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.76rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                    }}
                  >
                    {gender === 'female' && <Check size={13} />}
                    <span>Female (8 Years)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    aria-pressed={gender === 'male'}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 10,
                      border: gender === 'male' ? '2px solid var(--brand-gold, #C5A059)' : '1px solid var(--border-default, rgba(30, 58, 47, 0.12))',
                      backgroundColor: gender === 'male' ? 'rgba(197, 160, 89, 0.16)' : 'var(--bg-surface)',
                      color: gender === 'male' ? 'var(--text-gold, #8C6A2A)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.76rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                    }}
                  >
                    {gender === 'male' && <Check size={13} />}
                    <span>Male (15 Years)</span>
                  </button>
                </div>
              </div>

              {registerCalcPreview && (
                <div
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    backgroundColor: 'rgba(16, 185, 129, 0.10)',
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    fontSize: '0.74rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.4,
                  }}
                >
                  Bulugh: <strong style={{ color: 'var(--text-primary)' }}>{registerCalcPreview.bulughDate}</strong> ({balighAge} yrs) •{' '}
                  <strong style={{ color: 'var(--text-gold, #8C6A2A)' }}>{registerCalcPreview.totalPrayers.toLocaleString()} Qaza prayers</strong>
                </div>
              )}
            </>
          )}

          {/* ─── NEW: Forgot Password link (login mode only) ─── */}
          {authModalMode === 'login' && (
            <button
              type="button"
              onClick={() => {
                if (!email) {
                  useAuthStore.getState().showAuthToast('Enter your email first, then click Forgot Password.');
                  return;
                }
                useAuthStore.getState().sendPasswordRecovery(email);
              }}
              style={{
                alignSelf: 'flex-end',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                fontSize: '0.75rem',
                cursor: 'pointer',
                padding: 0,
                marginTop: -6,
                textDecoration: 'underline',
              }}
            >
              Forgot password?
            </button>
          )}

          {/* Master Admin Note if email matches */}
          {isMasterAttempt && (
            <div
              style={{
                padding: '8px 12px',
                backgroundColor: 'rgba(197, 160, 89, 0.12)',
                border: '1px solid rgba(197, 160, 89, 0.35)',
                borderRadius: 10,
                fontSize: '0.74rem',
                color: 'var(--text-gold, #8C6A2A)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <ShieldCheck size={14} />
              <span>Admin account detected.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary"
            style={{
              padding: '12px 18px',
              fontWeight: 700,
              fontSize: '0.92rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              marginTop: 6,
              borderRadius: 14,
              backgroundColor: '#1E3A2F',
              color: '#ffffff',
              border: 'none',
              boxShadow: '0 2px 8px rgba(30, 58, 47, 0.22)',
              cursor: 'pointer',
            }}
          >
            {isLoading ? (
              <>
                <RefreshCw size={15} className="animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>{authModalMode === 'login' ? 'Sign In' : 'Create Account'}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};