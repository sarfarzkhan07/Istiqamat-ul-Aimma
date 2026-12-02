import React from 'react';
import { Lock, LogIn, UserPlus, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';

interface LibraryAuthGateProps {
  children: React.ReactNode;
}

/**
 * Ensures only signed-in users can view or read library books.
 * Guests (logged-out visitors) are shown a login/signup prompt instead of book content.
 */
export const LibraryAuthGate: React.FC<LibraryAuthGateProps> = ({ children }) => {
  const { isAuthenticated, user, isLoading, openLoginModal, openRegisterModal } = useAuthStore();

  if (isLoading) {
    return (
      <div
        style={{
          maxWidth: 560,
          margin: '80px auto',
          padding: '0 20px',
          textAlign: 'center',
        }}
      >
        <div
          className="card"
          style={{
            padding: '40px 28px',
            borderRadius: 24,
            backgroundColor: 'var(--bg-card)',
            boxShadow: 'var(--neu-shadow-raised)',
          }}
        >
          <Loader2
            size={32}
            className="animate-spin"
            style={{ color: 'var(--brand-gold)', margin: '0 auto 14px' }}
          />
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 500 }}>
            Checking library access...
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div
        style={{
          maxWidth: 560,
          margin: '60px auto',
          padding: '0 20px',
          textAlign: 'center',
        }}
      >
        <div
          className="card"
          style={{
            padding: '40px 32px',
            borderRadius: 24,
            backgroundColor: 'var(--bg-card)',
            boxShadow: 'var(--neu-shadow-raised)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              backgroundColor: 'rgba(245, 158, 11, 0.14)',
              color: 'var(--brand-gold)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
            }}
          >
            <Lock size={30} />
          </div>

          <h2
            style={{
              fontSize: '1.4rem',
              fontWeight: 800,
              color: 'var(--text-primary)',
              marginBottom: 10,
            }}
          >
            Login Required to Read Books
          </h2>

          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.93rem',
              lineHeight: 1.6,
              maxWidth: 440,
              margin: '0 auto 24px',
            }}
          >
            Only signed-in members can view and read books in the Islamic Library. Please log in or
            create a free account to continue.
          </p>

          <div
            style={{
              display: 'flex',
              gap: 12,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openLoginModal('Please log in to view and read Islamic Library books.')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 22px',
                fontWeight: 700,
                borderRadius: 12,
              }}
            >
              <LogIn size={16} />
              <span>Log In</span>
            </button>

            <button
              type="button"
              className="btn btn-outline"
              onClick={() => openRegisterModal()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 22px',
                fontWeight: 700,
                borderRadius: 12,
              }}
            >
              <UserPlus size={16} />
              <span>Create Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
