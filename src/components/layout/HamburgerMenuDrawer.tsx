import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Clock,
  CheckSquare,
  BarChart3,
  BookOpen,
  Library,
  Heart,
  RotateCcw,
  Moon,
  Calendar,
  Star,
  Users,
  Settings,
  X,
  ChevronDown,
  ChevronUp,
  Sun,
} from 'lucide-react';
import { useThemeStore } from '../../stores/useThemeStore';

interface HamburgerMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HamburgerMenuDrawer: React.FC<HamburgerMenuDrawerProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  // Dropdown states - Closed by default
  const [isNamazOpen, setIsNamazOpen] = useState(false);
  const [isSpecialSurahOpen, setIsSpecialSurahOpen] = useState(false);

  const helveticaFont =
    "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  /* ── stable onClose (parent passes an inline arrow) ── */
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  /* ── portal needs the DOM ── */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  /* ── Smooth entrance & exit animation state ── */
  const [isRendered, setIsRendered] = useState(isOpen);
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    let animFrame: number;
    let timer: NodeJS.Timeout;

    if (isOpen) {
      setIsRendered(true);
      animFrame = requestAnimationFrame(() => {
        animFrame = requestAnimationFrame(() => {
          setIsAnimated(true);
        });
      });
    } else {
      setIsAnimated(false);
      timer = setTimeout(() => {
        setIsRendered(false);
      }, 290);
    }

    return () => {
      cancelAnimationFrame(animFrame);
      clearTimeout(timer);
    };
  }, [isOpen]);

  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);
  const currentRouteRef = useRef(`${location.pathname}${location.search}`);
  currentRouteRef.current = `${location.pathname}${location.search}`;

  /* ── close immediately on route change ── */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setIsAnimated(false);
    setIsRendered(false);
    onCloseRef.current();
  }, [location.pathname, location.search]);

  /* ── body scroll lock ── */
  useEffect(() => {
    if (!isRendered) return;
    const scrollY = window.scrollY;
    // Preserve scrollbar width to avoid layout shift
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      const top = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      if (top) {
        window.scrollTo(0, parseInt(top || '0', 10) * -1);
      }
    };
  }, [isRendered]);

  /* ── Auto-focus close button ── */
  useEffect(() => {
    if (!isOpen) return;
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 80);
    return () => {
      window.clearTimeout(t);
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    };
  }, [isOpen]);

  /* ── Escape to close + Tab focus trap ── */
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const nodes = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      const inside = panel.contains(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  /* ── Nav data ── */
  const namazNavItems = [
    { path: '/prayer-times', label: 'Prayer Times', icon: Clock },
    { path: '/tracker', label: 'Namaz Tracker', icon: CheckSquare },
    { path: '/history', label: 'Prayer History', icon: BarChart3 },
    { path: '/qaza', label: 'Qaza Namaz', icon: RotateCcw },
    { path: '/jumuah', label: "Jumu'ah Specials", icon: Users },
  ];

  const specialSurahNavItems = [
    { path: '/surah-al-mulk', label: 'Surah Al-Mulk', icon: Moon, badge: 'Sleep' },
    { path: '/surah-al-kahf', label: 'Surah Al-Kahf', icon: BookOpen, badge: 'Friday' },
  ];

  const companionNav = [
    {
      path: '/allah-names',
      label: 'Asma-ul-Husna',
      icon: Star,
      badge: '99 Names',
      badgeType: 'gold' as const,
    },
    { path: '/calendar', label: 'Islamic Calendar', icon: Calendar },
    { path: '/ramadan', label: 'Ramadan Portal', icon: Sun },
  ];

  const colors = {
    bg: 'var(--bg-card)',
    sectionTitle: 'var(--text-muted)',
    itemInactiveText: 'var(--text-secondary)',
    itemInactiveIcon: 'var(--text-muted)',
    itemHoverBg: 'var(--bg-surface-elevated)',
    itemHoverText: 'var(--text-primary)',
    itemActiveBg: 'var(--brand-primary)',
    itemActiveText: '#FFFFFF',
    itemActiveIcon: 'var(--brand-gold)',
    brandTextIslamic: 'var(--text-primary)',
    brandTextProject: 'var(--brand-gold)',
    brandSubtitle: 'var(--text-muted)',
    dropdownSubBorder: 'var(--border-subtle, rgba(30, 58, 47, 0.12))',
  };

  const isNamazSubItemActive = (subPath: string) => {
    const currentPath = location.pathname;
    const tab = new URLSearchParams(location.search).get('tab');

    if (subPath === '/qaza') {
      return currentPath === '/qaza' || (currentPath === '/prayer-times' && tab === 'qaza');
    }
    if (subPath === '/tracker') {
      return currentPath === '/tracker' || (currentPath === '/prayer-times' && tab === 'tracker');
    }
    if (subPath === '/history') {
      return currentPath === '/history' || (currentPath === '/prayer-times' && tab === 'history');
    }
    if (subPath === '/prayer-times') {
      return currentPath === '/prayer-times' && (!tab || tab === 'times');
    }
    return currentPath === subPath;
  };

  const isNamazActive =
    namazNavItems.some((item) => location.pathname === item.path) ||
    location.pathname === '/prayer-times' ||
    location.pathname === '/tracker' ||
    location.pathname === '/history' ||
    location.pathname === '/qaza';

  const isSpecialSurahActive =
    location.pathname === '/surah-al-mulk' ||
    location.pathname === '/surah-al-kahf' ||
    (location.pathname === '/quran' && location.search.includes('surah=18'));

  const getItemStyle = (isActive: boolean) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    // Slightly tighter vertical padding for better text alignment
    padding: '8px 16px',
    borderRadius: 9999,
    fontSize: '0.88rem',
    fontWeight: isActive ? 700 : 500,
    backgroundColor: isActive ? '#1E3A2F' : 'var(--bg-surface)',
    color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
    border: isActive
      ? '1.5px solid var(--brand-gold, #C5A059)'
      : '1.5px solid var(--border-subtle, rgba(30, 58, 47, 0.08))',
    boxShadow: isActive
      ? 'var(--neu-shadow-raised-sm), 0 0 14px rgba(245, 158, 11, 0.22)'
      : 'var(--neu-shadow-raised-sm)',
    textDecoration: 'none',
    transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
    fontFamily: helveticaFont,
    width: '100%',
    boxSizing: 'border-box' as const,
  });

  const getDropdownTriggerStyle = (isOpen: boolean, isActive: boolean) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 12,
    // Match item padding exactly so text aligns with other items
    padding: '8px 16px',
    borderRadius: 9999,
    fontSize: '0.88rem',
    fontWeight: isActive || isOpen ? 700 : 500,
    backgroundColor: isActive && !isOpen
      ? '#1E3A2F'
      : isOpen
        ? 'var(--bg-surface-elevated)'
        : 'var(--bg-surface)',
    color: isActive && !isOpen
      ? '#FFFFFF'
      : isOpen
        ? 'var(--brand-primary)'
        : 'var(--text-secondary)',
    border: isActive && !isOpen
      ? '1.5px solid var(--brand-gold, #C5A059)'
      : isOpen
        ? '1.5px solid rgba(197, 160, 89, 0.4)'
        : '1.5px solid var(--border-subtle, rgba(30, 58, 47, 0.08))',
    boxShadow: isActive && !isOpen
      ? 'var(--neu-shadow-raised-sm), 0 0 14px rgba(245, 158, 11, 0.22)'
      : 'var(--neu-shadow-raised-sm)',
    cursor: 'pointer',
    width: '100%',
    textAlign: 'left' as const,
    transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
    fontFamily: helveticaFont,
    boxSizing: 'border-box' as const,
    // Override browser UA button centering
    WebkitAppearance: 'none' as const,
    appearance: 'none' as const,
  });

  const getSubItemStyle = (isActive: boolean) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    // Slightly less padding than top-level, still consistent vertical rhythm
    padding: '7px 14px',
    borderRadius: 9999,
    fontSize: '0.82rem',
    fontWeight: isActive ? 700 : 500,
    backgroundColor: isActive ? '#1E3A2F' : 'var(--bg-surface)',
    color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
    border: isActive
      ? '1.5px solid var(--brand-gold, #C5A059)'
      : '1px solid var(--border-subtle, rgba(30, 58, 47, 0.08))',
    boxShadow: isActive
      ? 'var(--neu-shadow-raised-sm), 0 0 12px rgba(245, 158, 11, 0.2)'
      : 'var(--neu-shadow-raised-sm)',
    textDecoration: 'none',
    transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
    fontFamily: helveticaFont,
    boxSizing: 'border-box' as const,
  });

  if (!mounted || !isRendered) return null;

  return createPortal(
    <div
      className="fixed inset-0 flex"
      style={{
        zIndex: 9999,
        pointerEvents: isAnimated ? 'auto' : 'none',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Navigation Menu"
    >
      {/* ─── SCRIM ───────────────────────────────────────────── */}
      <div
        className="hm-drawer-scrim"
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          backgroundColor: isDark ? 'rgba(0, 0, 0, 0.62)' : 'rgba(15, 23, 42, 0.45)',
          backdropFilter: isAnimated ? 'blur(4px)' : 'blur(0px)',
          WebkitBackdropFilter: isAnimated ? 'blur(4px)' : 'blur(0px)',
          opacity: isAnimated ? 1 : 0,
          transition: 'opacity 280ms cubic-bezier(0.16, 1, 0.3, 1), backdrop-filter 280ms ease, -webkit-backdrop-filter 280ms ease',
          pointerEvents: isAnimated ? 'auto' : 'none',
          willChange: 'opacity, backdrop-filter',
        }}
      />

      {/* ─── PANEL ───────────────────────────────────────────── */}
      <div
        ref={panelRef}
        className="hm-drawer-panel w-[290px] sm:w-[310px] max-w-[85vw] h-full flex flex-col overflow-hidden"
        style={{
          position: 'relative',
          zIndex: 1,
          backgroundColor: colors.bg,
          borderRight: '1px solid var(--border-subtle, rgba(30, 58, 47, 0.08))',
          boxShadow: isDark
            ? (isAnimated ? '6px 0 28px rgba(0, 0, 0, 0.50)' : 'none')
            : (isAnimated ? '6px 0 22px rgba(30, 58, 47, 0.14)' : 'none'),
          color: colors.itemInactiveText,
          fontFamily: helveticaFont,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          textRendering: 'optimizeLegibility',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          isolation: 'isolate',
          transform: isAnimated ? 'translateX(0)' : 'translateX(-100%)',
          opacity: isAnimated ? 1 : 0.3,
          transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 280ms ease',
          willChange: 'transform, opacity',
        }}
      >
        {/* Drawer Header */}
        <div
          className="px-4 py-3.5 flex items-center justify-between flex-shrink-0"
          style={{
            borderBottom: '1px solid var(--border-subtle, rgba(30, 58, 47, 0.08))',
            backgroundColor: 'transparent',
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="font-bold text-base tracking-tight"
              style={{ color: 'var(--text-primary)', fontFamily: helveticaFont }}
            >
              Menu
            </span>
          </div>

          <button
            ref={closeBtnRef}
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors flex-shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface-elevated)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-subtle, rgba(30, 58, 47, 0.08))',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              cursor: 'pointer',
            }}
            aria-label="Close navigation menu"
          >
            <X size={16} strokeWidth={2.4} />
          </button>
        </div>

        {/* Scrollable Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-4">
          {/* Section 1: Daily Practice */}
          <div className="nav-section">
            <div
              style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: colors.sectionTitle,
                paddingLeft: 12,
                marginBottom: 8,
                fontFamily: helveticaFont,
              }}
            >
              Daily Practice
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {/* Dashboard */}
              <NavLink
                to="/"
                end
                style={({ isActive }) => getItemStyle(isActive)}
              >
                {({ isActive }) => (
                  <>
                    <Home
                      size={18}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? 'var(--brand-gold, #C5A059)' : 'var(--text-secondary)',
                        flexShrink: 0,
                      }}
                    />
                    <span className="truncate flex-1">Dashboard</span>
                  </>
                )}
              </NavLink>

              {/* Namaz Dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => setIsNamazOpen((prev) => !prev)}
                  style={getDropdownTriggerStyle(isNamazOpen, isNamazActive)}
                >
                  <Clock
                    size={18}
                    strokeWidth={isNamazActive || isNamazOpen ? 2.4 : 2.0}
                    style={{
                      color: isNamazActive && !isNamazOpen ? 'var(--brand-gold, #C5A059)' : 'var(--text-secondary)',
                      flexShrink: 0,
                    }}
                  />
                  <span className="truncate flex-1">Namaz</span>
                  {isNamazOpen ? (
                    <ChevronUp
                      size={15}
                      strokeWidth={2.4}
                      style={{ color: colors.itemInactiveIcon, flexShrink: 0 }}
                    />
                  ) : (
                    <ChevronDown
                      size={15}
                      strokeWidth={2.4}
                      style={{ color: colors.itemInactiveIcon, flexShrink: 0 }}
                    />
                  )}
                </button>

                {isNamazOpen && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      marginTop: 6,
                      marginBottom: 6,
                      paddingLeft: 12,
                      marginLeft: 18,
                      borderLeft: `2px solid ${colors.dropdownSubBorder}`,
                    }}
                  >
                    {namazNavItems.map((subItem) => {
                      const SubIcon = subItem.icon;
                      const isActive = isNamazSubItemActive(subItem.path);
                      return (
                        <Link
                          key={subItem.path}
                          to={subItem.path}
                          style={getSubItemStyle(isActive)}
                        >
                          <SubIcon
                            size={15}
                            strokeWidth={isActive ? 2.4 : 2.0}
                            style={{
                              color: isActive ? 'var(--brand-gold, #C5A059)' : 'var(--text-secondary)',
                              flexShrink: 0,
                            }}
                          />
                          <span className="truncate">{subItem.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Holy Quran */}
              <NavLink
                to="/quran"
                style={({ isActive }) => getItemStyle(isActive)}
              >
                {({ isActive }) => (
                  <>
                    <BookOpen
                      size={18}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? 'var(--brand-gold, #C5A059)' : 'var(--text-secondary)',
                        flexShrink: 0,
                      }}
                    />
                    <span className="truncate flex-1">Holy Quran</span>
                  </>
                )}
              </NavLink>

              {/* Special Surah Dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => setIsSpecialSurahOpen((prev) => !prev)}
                  style={getDropdownTriggerStyle(isSpecialSurahOpen, isSpecialSurahActive)}
                >
                  <Moon
                    size={18}
                    strokeWidth={isSpecialSurahActive || isSpecialSurahOpen ? 2.4 : 2.0}
                    style={{
                      color: isSpecialSurahActive && !isSpecialSurahOpen ? 'var(--brand-gold, #C5A059)' : 'var(--text-secondary)',
                      flexShrink: 0,
                    }}
                  />
                  <span className="truncate flex-1">Special Surah</span>
                  {isSpecialSurahOpen ? (
                    <ChevronUp
                      size={15}
                      strokeWidth={2.4}
                      style={{ color: colors.itemInactiveIcon, flexShrink: 0 }}
                    />
                  ) : (
                    <ChevronDown
                      size={15}
                      strokeWidth={2.4}
                      style={{ color: colors.itemInactiveIcon, flexShrink: 0 }}
                    />
                  )}
                </button>

                {isSpecialSurahOpen && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      marginTop: 6,
                      marginBottom: 6,
                      paddingLeft: 12,
                      marginLeft: 18,
                      borderLeft: `2px solid ${colors.dropdownSubBorder}`,
                    }}
                  >
                    {specialSurahNavItems.map((subItem) => {
                      const SubIcon = subItem.icon;
                      return (
                        <NavLink
                          key={subItem.path}
                          to={subItem.path}
                          style={({ isActive }) => getSubItemStyle(isActive)}
                        >
                          {({ isActive }) => (
                            <>
                              <SubIcon
                                size={15}
                                strokeWidth={isActive ? 2.4 : 2.0}
                                style={{
                                  color: isActive ? 'var(--brand-gold, #C5A059)' : 'var(--text-secondary)',
                                  flexShrink: 0,
                                }}
                              />
                              <span className="truncate flex-1">{subItem.label}</span>
                              {subItem.badge && (
                                <span
                                  style={{
                                    fontSize: '0.60rem',
                                    padding: '1px 6px',
                                    borderRadius: 10,
                                    fontWeight: 700,
                                    backgroundColor: isDark
                                      ? 'rgba(74, 222, 128, 0.2)'
                                      : '#DCFCE7',
                                    color: isDark ? '#4ADE80' : '#166534',
                                  }}
                                >
                                  {subItem.badge}
                                </span>
                              )}
                            </>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Islamic Library */}
              <NavLink
                to="/library"
                style={({ isActive }) => getItemStyle(isActive)}
              >
                {({ isActive }) => (
                  <>
                    <Library
                      size={18}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? 'var(--brand-gold, #C5A059)' : 'var(--text-secondary)',
                        flexShrink: 0,
                      }}
                    />
                    <span className="truncate flex-1">Islamic Library</span>
                  </>
                )}
              </NavLink>

              {/* Azkar & Duas */}
              <NavLink
                to="/azkar"
                style={({ isActive }) => getItemStyle(isActive)}
              >
                {({ isActive }) => (
                  <>
                    <Heart
                      size={18}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? 'var(--brand-gold, #C5A059)' : 'var(--text-secondary)',
                        flexShrink: 0,
                      }}
                    />
                    <span className="truncate flex-1">Azkar & Duas</span>
                  </>
                )}
              </NavLink>
            </div>
          </div>

          {/* Section 2: Features */}
          <div className="nav-section">
            <div
              style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: colors.sectionTitle,
                paddingLeft: 12,
                marginBottom: 8,
                fontFamily: helveticaFont,
              }}
            >
              Features
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {companionNav.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === '/allah-names'
                    ? location.pathname === '/allah-names' ||
                      location.pathname === '/asma-ul-husna' ||
                      location.pathname === '/prophet-names' ||
                      location.pathname === '/asma-e-mustafa'
                    : location.pathname === item.path;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    style={getItemStyle(isActive)}
                  >
                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? 'var(--brand-gold, #C5A059)' : 'var(--text-secondary)',
                        flexShrink: 0,
                      }}
                    />
                    <span className="truncate flex-1">
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        style={{
                          fontSize: '0.62rem',
                          padding: '2px 7px',
                          borderRadius: 12,
                          fontWeight: 700,
                          backgroundColor:
                            item.badgeType === 'gold'
                              ? isDark
                                ? 'rgba(197, 160, 89, 0.25)'
                                : '#FEF3C7'
                              : isDark
                              ? 'rgba(74, 222, 128, 0.2)'
                              : '#DCFCE7',
                          color:
                            item.badgeType === 'gold'
                              ? isDark
                                ? '#E5B842'
                                : '#92400E'
                              : isDark
                              ? '#4ADE80'
                              : '#166534',
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>

        {/* Drawer Footer - Settings & Theme Toggle */}
        <div
          className="p-3.5 flex items-center justify-between flex-shrink-0"
          style={{
            borderTop: '1px solid var(--border-subtle, rgba(30, 58, 47, 0.08))',
            backgroundColor: colors.bg,
            paddingBottom: 'calc(14px + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <NavLink
            to="/settings"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 16px',
              borderRadius: 9999,
              border: '1.5px solid var(--border-subtle, rgba(30, 58, 47, 0.08))',
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              color: colors.itemInactiveText,
              fontSize: '0.82rem',
              fontWeight: 600,
              textDecoration: 'none',
              fontFamily: helveticaFont,
              transition: 'all 0.2s ease',
            }}
          >
            <Settings size={16} strokeWidth={2.2} style={{ color: colors.itemInactiveIcon }} />
            <span>Settings</span>
          </NavLink>

          <button
            onClick={toggleTheme}
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1.5px solid var(--border-subtle, rgba(30, 58, 47, 0.08))',
              backgroundColor: 'var(--bg-surface)',
              color: colors.itemInactiveText,
              boxShadow: 'var(--neu-shadow-raised-sm)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          >
            {isDark ? <Sun size={16} strokeWidth={2.2} /> : <Moon size={16} strokeWidth={2.2} />}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default HamburgerMenuDrawer;
