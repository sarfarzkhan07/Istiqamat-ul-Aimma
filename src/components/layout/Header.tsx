import React, { useState, useEffect, useRef } from 'react';
import { Bell, Settings, Clock, Menu, User, LogOut, ShieldCheck, Crown, KeyRound } from 'lucide-react';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useLocationStore } from '../../stores/useLocationStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { LocationPickerModal } from '../common/LocationPickerModal';
import { LocationSetupPrompt } from '../common/LocationSetupPrompt';
import { HamburgerMenuDrawer } from './HamburgerMenuDrawer';
import { AuthModal } from '../auth/AuthModal';
import { BirthdateModal } from '../auth/BirthdateModal';
import { ChangePasswordModal } from '../auth/ChangePasswordModal';
import { GlobalAuthToast } from '../common/GlobalAuthToast';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export const Header: React.FC = () => {
  const { madhhab } = useSettingsStore();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    city,
    displayName,
  } = useLocationStore();

  const {
    user,
    isAuthenticated,
    isMasterAdmin,
    checkSession,
    openLoginModal,
    logout,
  } = useAuthStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const locDisplay = displayName || city || 'Delhi, India';
  const helveticaFont = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  const getBreadcrumbTitle = () => {
    const path = location.pathname;
    if (path === '/' || path === '') return 'Dashboard';
    if (path.startsWith('/prayer-times')) {
      if (location.search.includes('tab=tracker')) return 'Namaz Tracker';
      if (location.search.includes('tab=history')) return 'Prayer History';
      if (location.search.includes('tab=qaza')) return 'Qaza Namaz';
      return 'Prayer Times';
    }
    if (path.startsWith('/jumuah')) return "Jumu'ah Specials";
    if (path.startsWith('/qaza')) return 'Qaza Namaz';
    if (path.startsWith('/tracker')) return 'Namaz Tracker';
    if (path.startsWith('/history')) return 'Prayer History';
    if (path.startsWith('/quran')) return 'Holy Quran';
    if (path.startsWith('/surah-al-mulk')) return 'Surah Al-Mulk';
    if (path.startsWith('/surah-al-kahf')) return 'Surah Al-Kahf';
    if (path.startsWith('/library')) return 'Islamic Library';
    if (path.startsWith('/azkar')) return 'Azkar & Duas';
    if (path.startsWith('/allah-names') || path.startsWith('/asma-ul-husna') || path.startsWith('/prophet-names') || path.startsWith('/asma-e-mustafa')) {
      return 'Asma-ul-Husna';
    }
    if (path.startsWith('/calendar')) return 'Islamic Calendar';
    if (path.startsWith('/ramadan')) return 'Ramadan Portal';
    if (path.startsWith('/settings')) return 'Settings';
    return 'Dashboard';
  };

  return (
    <>
      <header className="top-header" style={{ fontFamily: helveticaFont, position: 'sticky', top: 0, zIndex: 'var(--z-header, 50)' }}>
        {/* Left: Mobile-only Hamburger Menu Button */}
        <div className="header-left flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setIsHamburgerOpen(true)}
            className="header-hamburger-mobile w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors border-none outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 active:outline-none active:ring-0"
            style={{ WebkitTapHighlightColor: 'transparent', outline: 'none', border: 'none', boxShadow: 'none' }}
            aria-label="Open mobile navigation menu"
            title="Open navigation menu"
          >
            <Menu size={18} strokeWidth={2.4} />
          </button>
          <span className="header-brand-mobile-only" style={{ display: 'none' }} />
        </div>

        {/* Center: Title */}
        <div className="header-center-title">
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              textDecoration: 'none',
              color: 'var(--text-primary)',
              fontFamily: helveticaFont,
            }}
          >
            <span
              className="header-brand-title"
              style={{
                fontSize: '1.20rem',
                fontWeight: 700,
                letterSpacing: -0.3,
                fontFamily: helveticaFont,
                whiteSpace: 'nowrap',
              }}
            >
              Istiqamat <span style={{ color: 'var(--brand-gold)', fontWeight: 800 }}>ul Aimma</span>
            </span>
          </Link>
        </div>

        {/* Right: Breadcrumb + Account */}
        <div className="header-right" style={{ fontFamily: helveticaFont, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="header-desktop-title-trail" style={{ fontFamily: helveticaFont, marginRight: 4 }}>
            <span
              style={{
                color: 'var(--text-primary)',
                fontWeight: 700,
                fontSize: '0.90rem',
                letterSpacing: -0.2,
                padding: '5px 14px',
                borderRadius: 20,
                backgroundColor: 'var(--bg-surface)',
                boxShadow: 'var(--neu-shadow-raised-sm)',
                fontFamily: helveticaFont,
                display: 'inline-block',
                whiteSpace: 'nowrap',
              }}
            >
              {getBreadcrumbTitle()}
            </span>
          </div>

          {/* User Account Capsule / Sign In Button */}
          {isAuthenticated && user ? (
            <div style={{ position: 'relative' }} ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen((prev) => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 10px',
                  borderRadius: 20,
                  backgroundColor: isMasterAdmin ? 'rgba(212, 175, 55, 0.15)' : 'var(--bg-surface)',
                  border: isMasterAdmin ? '1px solid var(--brand-gold)' : 'none',
                  color: isMasterAdmin ? 'var(--brand-gold)' : 'var(--text-primary)',
                  fontSize: '0.80rem',
                  fontWeight: 600,
                  boxShadow: 'var(--neu-shadow-raised-sm)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                title={isMasterAdmin ? 'Master Administrator' : 'User Profile'}
              >
                {isMasterAdmin ? (
                  <Crown size={14} style={{ color: 'var(--brand-gold)' }} />
                ) : (
                  <User size={13} style={{ color: 'var(--brand-primary)' }} />
                )}
                <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {isMasterAdmin ? 'Master Admin' : user.name || user.email.split('@')[0]}
                </span>
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div
                  className="card"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    width: 220,
                    padding: 12,
                    borderRadius: 16,
                    backgroundColor: 'var(--bg-card, #EAF0EB)',
                    boxShadow: '0 12px 30px rgba(0, 0, 0, 0.45)',
                    zIndex: 1000,
                    border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.1))',
                    animation: 'fadeIn 0.15s ease',
                  }}
                >
                  <div style={{ paddingBottom: 8, marginBottom: 8, borderBottom: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {user.name || 'User'}
                    </div>
                    <div style={{ fontSize: '0.70rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {user.email}
                    </div>
                    {isMasterAdmin && (
                      <span
                        className="badge badge-gold"
                        style={{ fontSize: '0.66rem', marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        <ShieldCheck size={11} /> Master Account
                      </span>
                    )}
                  </div>

                  {isMasterAdmin && (
                    <Link
                      to="/library/post"
                      onClick={() => setIsUserMenuOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 8px',
                        fontSize: '0.78rem',
                        color: 'var(--brand-gold)',
                        textDecoration: 'none',
                        borderRadius: 8,
                        marginBottom: 4,
                      }}
                    >
                      <Crown size={13} />
                      <span>Post / Upload Book</span>
                    </Link>
                  )}

                  <Link
                    to="/tracker"
                    onClick={() => setIsUserMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '6px 8px',
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      textDecoration: 'none',
                      borderRadius: 8,
                      marginBottom: 4,
                    }}
                  >
                    <Clock size={13} />
                    <span>My Namaz Status</span>
                  </Link>

                  {/* Reset Password */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      useAuthStore.getState().openChangePasswordModal();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      width: '100%',
                      padding: '6px 8px',
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      background: 'none',
                      border: 'none',
                      borderRadius: 8,
                      cursor: 'pointer',
                      textAlign: 'left',
                      marginBottom: 4,
                    }}
                  >
                    <KeyRound size={13} />
                    <span>Reset Password</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      setIsUserMenuOpen(false);
                      await logout();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      width: '100%',
                      padding: '6px 8px',
                      fontSize: '0.78rem',
                      color: 'var(--status-missed, #ef4444)',
                      background: 'none',
                      border: 'none',
                      borderRadius: 8,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <LogOut size={13} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openLoginModal()}
              style={{
                boxSizing: 'border-box',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 32,
                minHeight: 32,
                padding: '4px 0',
                margin: '-4px 0',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
              }}
              title="Sign in to save prayer history & Qaza progress"
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '5px 12px',
                  borderRadius: 20,
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  fontSize: '0.80rem',
                  fontWeight: 600,
                  boxShadow: 'var(--neu-shadow-raised-sm)',
                  transition: 'all 0.15s ease',
                }}
              >
                <User size={13} style={{ color: 'var(--brand-primary)' }} />
                <span>Sign In</span>
              </span>
            </button>
          )}

          <Link
            to="/notifications"
            className="btn-icon btn-icon-sm header-actions-desktop-only"
            style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: 'var(--bg-surface)', border: 'none', boxShadow: 'var(--neu-shadow-raised-sm)' }}
            aria-label="Notifications"
            title="Notifications & Reminders"
          >
            <Bell size={15} strokeWidth={2.4} style={{ color: 'var(--text-secondary)' }} />
          </Link>
        </div>
      </header>

      <HamburgerMenuDrawer
        isOpen={isHamburgerOpen}
        onClose={() => setIsHamburgerOpen(false)}
      />

      <LocationPickerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <LocationSetupPrompt
        onOpenManualPicker={() => setIsModalOpen(true)}
      />

      <AuthModal />
      <BirthdateModal />
      <ChangePasswordModal />
      <GlobalAuthToast />
    </>
  );
};