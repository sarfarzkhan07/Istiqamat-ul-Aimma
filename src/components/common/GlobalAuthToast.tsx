import React from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { Lock, X } from 'lucide-react';

export const GlobalAuthToast: React.FC = () => {
  const { authToastMessage, clearAuthToast, openLoginModal } = useAuthStore();

  if (!authToastMessage) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        position: 'fixed',
        top: 24,
        right: 24,
        zIndex: 10001,
        backgroundColor: '#14231b',
        color: '#FAF9F6',
        borderRadius: 14,
        padding: '12px 18px',
        boxShadow: '0 8px 24px -4px rgba(0, 0, 0, 0.28), 0 0 0 1px rgba(212, 175, 55, 0.3)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        maxWidth: 380,
        animation: 'slideInRight 0.25s ease',
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 10,
          backgroundColor: 'rgba(212, 175, 55, 0.15)',
          color: '#D4AF37',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Lock size={16} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: '0.86rem', fontWeight: 600, color: '#FAF9F6', lineHeight: 1.3 }}>
          {authToastMessage}
        </p>
        <button
          type="button"
          onClick={() => openLoginModal(authToastMessage)}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            margin: '4px 0 0 0',
            fontSize: '0.76rem',
            color: '#D4AF37',
            fontWeight: 700,
            cursor: 'pointer',
            textDecoration: 'underline',
          }}
        >
          Sign in now →
        </button>
      </div>

      <button
        type="button"
        onClick={clearAuthToast}
        style={{
          background: 'none',
          border: 'none',
          color: '#8C9E94',
          cursor: 'pointer',
          padding: 4,
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
};
