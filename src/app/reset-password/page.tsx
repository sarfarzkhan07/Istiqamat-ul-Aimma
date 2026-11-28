'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuthStore } from '../../stores/useAuthStore';

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const resetPassword = useAuthStore((s) => s.resetPassword);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [userId, setUserId] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Force-reset store state so a stuck isLoading from earlier can't freeze this page
    useAuthStore.setState({ isLoading: false, error: null });

    const u = params.get('userId');
    const s = params.get('secret');
    setUserId(u);
    setSecret(s);
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!userId || !secret) {
      setLocalError('Invalid reset link. Missing parameters.');
      return;
    }
    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setLocalError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await resetPassword(userId, secret, password);
      if (ok) {
        setDone(true);
        setTimeout(() => router.push('/'), 2000);
      }
    } catch (err: any) {
      setLocalError(err?.message || 'Reset failed unexpectedly. Please request a new link.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div style={pageStyle}>
        <div style={cardStyle}>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#10b981', marginBottom: 12 }}>
            Password Reset
          </h1>
          <p style={{ color: 'var(--text-secondary, #aaa)', fontSize: '0.9rem' }}>
            Your password has been updated. Redirecting to home...
          </p>
        </div>
      </div>
    );
  }

  if (!userId || !secret) {
    return (
      <div style={pageStyle}>
        <div style={cardStyle}>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#ef4444', marginBottom: 12 }}>
            Invalid Link
          </h1>
          <p style={{ color: 'var(--text-secondary, #aaa)', fontSize: '0.9rem' }}>
            This reset link is missing required parameters. Please request a new password reset.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 8, color: 'var(--text-primary, #fff)' }}>
          Reset Your Password
        </h1>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary, #aaa)', marginBottom: 20 }}>
          Enter a new password below. Minimum 8 characters.
        </p>

        {(localError || error) && (
          <div
            style={{
              padding: '10px 14px',
              backgroundColor: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 12,
              color: '#ef4444',
              fontSize: '0.82rem',
              marginBottom: 16,
            }}
          >
            {localError || error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary, #aaa)' }}>
            New Password
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              style={{ width: '100%', marginTop: 6, padding: '10px 14px', fontSize: '0.9rem' }}
            />
          </label>
          <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary, #aaa)' }}>
            Confirm Password
            <input
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="input"
              style={{ width: '100%', marginTop: 6, padding: '10px 14px', fontSize: '0.9rem' }}
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            style={{
              marginTop: 8,
              padding: '12px 18px',
              borderRadius: 14,
              border: 'none',
              backgroundColor: submitting ? '#4a5c53' : '#1E3A2F',
              color: '#fff',
              fontSize: '0.92rem',
              fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
            }}
          >
            {submitting ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div style={pageStyle}>
          <div style={cardStyle}>
            <p style={{ color: 'var(--text-secondary, #aaa)' }}>Loading...</p>
          </div>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 24,
  backgroundColor: 'var(--bg-page, #0d1a14)',
};

const cardStyle: React.CSSProperties = {
  maxWidth: 440,
  width: '100%',
  padding: '32px 28px',
  borderRadius: 20,
  backgroundColor: 'var(--bg-card, #14231b)',
  border: '1px solid var(--border-default, rgba(30,58,47,0.15))',
};