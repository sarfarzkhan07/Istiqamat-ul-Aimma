'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function VerifyEmailContent() {
  const params = useSearchParams();
  const router = useRouter();
  const verifiedRef = useRef(false);

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    if (verifiedRef.current) return;
    verifiedRef.current = true;

    const userId = params.get('userId')?.trim() || '';
    const secret = params.get('secret')?.trim() || '';

    if (!userId || !secret) {
      setStatus('error');
      setMessage('This verification link is missing required parameters. Please request a new link from the Sign In dialog.');
      return;
    }

    fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, secret }),
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (res.ok && body?.success) {
          setStatus('success');
          setMessage('Your email has been verified. You can now sign in with your email and password.');
        } else {
          setStatus('error');
          setMessage(
            body?.error || 'This verification link is invalid or has expired. Please request a new one.'
          );
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('Could not verify your email right now. Please try again shortly.');
      });
  }, [params]);

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1
          style={{
            fontSize: '1.4rem',
            fontWeight: 700,
            marginBottom: 12,
            color:
              status === 'success'
                ? '#10b981'
                : status === 'error'
                ? '#ef4444'
                : 'var(--text-primary, #1E3A2F)',
          }}
        >
          {status === 'success'
            ? 'Email Verified'
            : status === 'error'
            ? 'Verification Failed'
            : 'Verifying Email'}
        </h1>
        <p
          style={{
            color: 'var(--text-secondary, #4a5c53)',
            fontSize: '0.9rem',
            lineHeight: 1.5,
            marginBottom: status === 'verifying' ? 0 : 20,
          }}
        >
          {message}
        </p>

        {status !== 'verifying' && (
          <button
            type="button"
            onClick={() => router.push('/')}
            style={{
              padding: '11px 20px',
              borderRadius: 14,
              border: 'none',
              backgroundColor: '#1E3A2F',
              color: '#fff',
              fontSize: '0.92rem',
              fontWeight: 700,
              cursor: 'pointer',
              width: '100%',
            }}
          >
            {status === 'success' ? 'Go to Home & Sign In' : 'Back to Home'}
          </button>
        )}
      </div>
    </div>
  );
}

export function VerifyEmailClient() {
  return (
    <Suspense
      fallback={
        <div style={pageStyle}>
          <div style={cardStyle}>
            <p style={{ color: 'var(--text-secondary, #4a5c53)' }}>Verifying email...</p>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 24,
  backgroundColor: 'var(--bg-app, #EAF0EB)',
};

const cardStyle: React.CSSProperties = {
  maxWidth: 440,
  width: '100%',
  padding: '32px 28px',
  borderRadius: 20,
  backgroundColor: 'var(--bg-card, #EAF0EB)',
  border: '1px solid var(--border-default, rgba(30,58,47,0.15))',
  textAlign: 'center',
};
