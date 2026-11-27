import React, { useState } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { X, Lock, AlertCircle, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';

export const ChangePasswordModal: React.FC = () => {
  const {
    changePasswordModalOpen,
    changePasswordError,
    changePasswordSuccess,
    changePassword,
    closeChangePasswordModal,
  } = useAuthStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!changePasswordModalOpen) return null;

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setLocalError(null);
    setSubmitting(false);
  };

  const handleClose = () => {
    resetForm();
    closeChangePasswordModal();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!currentPassword) {
      setLocalError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setLocalError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError('New passwords do not match.');
      return;
    }
    if (newPassword === currentPassword) {
      setLocalError('New password must be different from current password.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await changePassword(currentPassword, newPassword);
      if (ok) {
        // Give user a brief success message, then auto-close
        setTimeout(() => {
          handleClose();
        }, 1600);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10001,
        padding: '16px',
        animation: 'fadeIn 0.2s ease',
      }}
      onClick={handleClose}
    >
      <div
        className="auth-modal-dialog"
        style={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: 'var(--bg-card, #14231b)',
          borderRadius: 22,
          padding: '28px 24px',
          boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.32), 0 2px 8px rgba(0, 0, 0, 0.06)',
          border: '1px solid var(--border-default, rgba(30, 58, 47, 0.12))',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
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

        {/* Header */}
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
            <ShieldCheck size={24} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 6px', color: 'var(--text-primary)' }}>
            Reset Password
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
            Enter your current password to confirm, then choose a new one.
          </p>
        </div>

        {/* Error Banner */}
        {(localError || changePasswordError) && (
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
            <span>{localError || changePasswordError}</span>
          </div>
        )}

        {/* Success Banner */}
        {changePasswordSuccess && (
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
            <span>{changePasswordSuccess}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: 5, color: 'var(--text-secondary)' }}>
              Current Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="input"
                style={{ width: '100%', paddingLeft: 36, fontSize: '0.88rem' }}
                autoComplete="current-password"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: 5, color: 'var(--text-secondary)' }}>
              New Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
              <input
                type="password"
                required
                minLength={8}
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input"
                style={{ width: '100%', paddingLeft: 36, fontSize: '0.88rem' }}
                autoComplete="new-password"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: 5, color: 'var(--text-secondary)' }}>
              Confirm New Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input"
                style={{ width: '100%', paddingLeft: 36, fontSize: '0.88rem' }}
                autoComplete="new-password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !!changePasswordSuccess}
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
              backgroundColor: submitting || changePasswordSuccess ? '#4a5c53' : '#1E3A2F',
              color: '#ffffff',
              border: 'none',
              boxShadow: '0 2px 8px rgba(30, 58, 47, 0.22)',
              cursor: submitting || changePasswordSuccess ? 'not-allowed' : 'pointer',
            }}
          >
            {submitting ? (
              <>
                <RefreshCw size={15} className="animate-spin" />
                <span>Updating...</span>
              </>
            ) : (
              <span>{changePasswordSuccess ? 'Password Updated' : 'Update Password'}</span>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Forgot your current password? Use "Forgot Password" on the sign-in screen instead.
          </span>
        </div>
      </div>
    </div>
  );
};