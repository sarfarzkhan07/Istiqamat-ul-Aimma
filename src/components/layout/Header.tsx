import React, { useState, useEffect, useRef } from 'react';
import { Bell, MapPin, Calendar, ChevronRight, Settings, Sparkles, Menu, Moon, User, LogOut, ShieldCheck, Crown } from 'lucide-react';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useLocationStore } from '../../stores/useLocationStore';
import { useCentralHijriDate } from '../../hooks/useCentralHijriDate.js';
import { useAuthStore } from '../../stores/useAuthStore';
import { LocationPickerModal } from '../common/LocationPickerModal';
import { HamburgerMenuDrawer } from './HamburgerMenuDrawer';
import { AuthModal } from '../auth/AuthModal';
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

  const centralHijri = useCentralHijriDate();
  const hijriDateStr = centralHijri.formatted;
  const shortHijriDateStr = `${centralHijri.day} ${centralHijri.monthName}`;

  const isCalendarOpen = location.pathname.startsWith('/calendar');

  // Track the most recent non-calendar route so closing the calendar restores the previous screen
  React.useEffect(() => {
    if (!location.pathname.startsWith('/calendar')) {
      sessionStorage.setItem('lastNonCalendarPath', location.pathname + location.search);
    }
  }, [location.pathname, location.search]);

  const handleCalendarToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isCalendarOpen) {
      const returnPath = sessionStorage.getItem('lastNonCalendarPath');
      if (returnPath && returnPath !== '/calendar') {
        navigate(returnPath);
      } else if (window.history.length > 1) {
        navigate(-1);
      } else {
        navigate('/');
      }
    } else {
      navigate('/calendar');
    }
  };

  const locDisplay = displayName || city || 'Delhi, India';
  const helveticaFont = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  // Format breadcrumb based on current route
  const getBreadcrumbTitle = () => {
    const path = location.pathname;
    if (path === '/' || path === '') return 'Sanctuary Dashboard';
    if (path.startsWith('/prayer-times')) {
      if (location.search.includes('tab=tracker')) return 'Namaz Tracker';
      if (location.search.includes('tab=history')) return 'Prayer History';
      return 'Prayer Timings';
    }
    if (path.startsWith('/tracker')) return 'Namaz Tracker';
    if (path.startsWith('/quran')) return 'Holy Quran';
    if (path.startsWith('/library/post') || path.startsWith('/post-book')) return 'Post Islamic Book';
    if (path.startsWith('/library')) return 'Islamic Library';
    if (path.startsWith('/azkar')) return 'Azkar & Duas';
    if (path.startsWith('/allah-names') || path.startsWith('/asma-ul-husna')) {
      return location.search.includes('tab=prophet') ? 'Asma-e-Mustafa' : 'Asma-ul-Husna';
    }
    if (path.startsWith('/prophet-names') || path.startsWith('/asma-e-mustafa')) return 'Asma-e-Mustafa';
    if (path.startsWith('/surah-al-mulk')) return 'Surah Al-Mulk';
    if (path.startsWith('/calendar')) return 'Islamic Hijri Calendar';
    if (path.startsWith('/ramadan')) return 'Ramadan Portal';
    if (path.startsWith('/qaza')) return 'Qaza Namaz';
    if (path.startsWith('/history')) return 'Prayer History';
    if (path.startsWith('/settings')) return 'Settings';
    return 'Sanctuary Dashboard';
  };

  return (
    <>
      <header className="top-header" style={{ fontFamily: helveticaFont }}>
        {/* Left: Mobile-only Hamburger & Brand Name on Navbar Left Side */}
        <div className="header-left flex items-center gap-2 sm:gap-3">
          {/* Hamburger Menu Button — ONLY on Mobile screens, strictly hidden on desktop and iPad */}
          <button
            onClick={() => setIsHamburgerOpen(true)}
            className="header-hamburger-mobile w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors border-none focus:outline-none focus:ring-2 focus:ring-[#1E3A2F]"
            aria-label="Open mobile navigation menu"
            title="Open navigation menu"
          >
            <Menu size={18} strokeWidth={2.4} />
          </button>

          {/* Brand Logo & Name — Navbar Left Side */}
          <Link
            to="/"
            className="header-brand-link flex items-center gap-2.5 text-inherit no-underline"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              textDecoration: 'none',
              color: 'var(--text-primary)',
              fontFamily: helveticaFont,
            }}
          >
            <div
              className="header-brand-logo"
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                backgroundColor: '#1E3A2F',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: 'var(--neu-shadow-raised-sm)',
                flexShrink: 0,
              }}
            >
              <Moon size={18} strokeWidth={2.4} style={{ color: '#E5B842' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
              <span className="header-brand-title font-bold text-base tracking-tight" style={{ fontSize: '1.05rem', fontWeight: 700, letterSpacing: -0.3, fontFamily: helveticaFont }}>
                Istiqamat <span style={{ color: 'var(--brand-gold)', fontWeight: 800 }}>ul Aimma</span>
              </span>
              <span className="header-brand-mobile-only" style={{ fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: 0.1 }}>
                Guided by the Four Imams
              </span>
            </div>
          </Link>
        </div>

        {/* Right: Header Actions & Persistent Hijri Date Capsule */}
        <div className="header-right" style={{ fontFamily: helveticaFont }}>
          {/* Desktop/iPad Opened Page Name — Pushed towards right side */}
          <div className="header-desktop-title-trail" style={{ fontFamily: helveticaFont, marginRight: 4 }}>
            <span
              style={{
                color: 'var(--text-primary)',
                fontWeight: 700,
                fontSize: '0.96rem',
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

          {/* Hijri Date Capsule — Persistent on both Desktop & Mobile; Toggles open/close on tap */}
          <button
            type="button"
            onClick={handleCalendarToggle}
            className={`header-calendar-capsule ${isCalendarOpen ? 'active' : ''}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '5px 12px',
              borderRadius: 20,
              backgroundColor: isCalendarOpen ? 'var(--bg-surface-elevated)' : 'var(--bg-surface)',
              border: isCalendarOpen ? '1px solid var(--brand-gold)' : 'none',
              color: isCalendarOpen ? 'var(--brand-gold)' : 'var(--text-primary)',
              fontSize: '0.80rem',
              fontWeight: 600,
              textDecoration: 'none',
              boxShadow: isCalendarOpen
                ? '0 0 12px rgba(229, 184, 66, 0.28), var(--neu-shadow-raised-sm)'
                : 'var(--neu-shadow-raised-sm)',
              fontFamily: helveticaFont,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              cursor: 'pointer',
              outline: 'none',
              transition: 'transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.2s ease, border-color 0.2s ease',
            }}
            title={isCalendarOpen ? "Close Islamic Calendar" : "View Islamic Calendar"}
            aria-label={isCalendarOpen ? "Close Islamic Calendar" : "View Islamic Calendar"}
          >
            <Calendar size={13} strokeWidth={2.4} style={{ color: 'var(--brand-gold)', flexShrink: 0 }} />
            <span className="hidden md:inline">{hijriDateStr}</span>
            <span className="md:hidden">{shortHijriDateStr}</span>
            {isCalendarOpen && (
              <span
                style={{
                  fontSize: '0.70rem',
                  marginLeft: 3,
                  fontWeight: 800,
                  opacity: 0.9,
                  lineHeight: 1,
                }}
              >
                ✕
              </span>
            )}
          </button>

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
                    backgroundColor: 'var(--bg-card, #14231b)',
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
                    <Sparkles size={13} />
                    <span>My Namaz Status</span>
                  </Link>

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
              onClick={openLoginModal}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 12px',
                borderRadius: 20,
                backgroundColor: 'var(--bg-surface)',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.80rem',
                fontWeight: 600,
                boxShadow: 'var(--neu-shadow-raised-sm)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              title="Sign in to save prayer history & Qaza progress"
            >
              <User size={13} style={{ color: 'var(--brand-primary)' }} />
              <span>Sign In</span>
            </button>
          )}

          {/* Notification Bell (Desktop & Tablet) */}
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

      {/* Universal Hamburger Navigation Drawer */}
      <HamburgerMenuDrawer
        isOpen={isHamburgerOpen}
        onClose={() => setIsHamburgerOpen(false)}
      />

      {/* Global Location Picker Modal */}
      <LocationPickerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {/* Global Appwrite Authentication Modal */}
      <AuthModal />
    </>
  );
};
