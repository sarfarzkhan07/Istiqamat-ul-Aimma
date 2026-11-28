import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Clock,
  BookOpen,
  Library,
  Heart,
  RotateCcw,
  Moon,
  Calendar,
  Sparkles,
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

  // Dropdown states — Closed by default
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

  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);

  /* ── close on route change (skip the initial mount) ── */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    onCloseRef.current();
  }, [location.pathname, location.search]);

  /* ── body scroll lock (iOS-safe, restores exact scroll position) ── */
  useEffect(() => {
    if (!isOpen) return;
    const scrollY = window.scrollY;
    const body = document.body;
    const prev = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    return () => {
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.width = prev.width;
      body.style.overflow = prev.overflow;
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  /* ── focus in on open, restore on close ── */
  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(t);
      previouslyFocused?.focus?.();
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
    { path: '/jumuah', label: "Jumu'ah Specials", icon: Users },
    { path: '/qaza', label: 'Qaza Namaz', icon: RotateCcw },
  ];

  const specialSurahNavItems = [
    { path: '/surah-al-mulk', label: 'Surah Al-Mulk', icon: Moon, badge: 'Sleep' },
    { path: '/surah-al-kahf', label: 'Surah Al-Kahf', icon: BookOpen, badge: 'Friday' },
  ];

  const companionNav = [
    {
      path: '/allah-names',
      label: 'Asma-ul-Husna',
      icon: Sparkles,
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
    dropdownSubBorder: 'var(--border-subtle)',
  };

  const isNamazSubItemActive = (subPath: string) => {
    const currentPath = location.pathname;
    const tab = new URLSearchParams(location.search).get('tab');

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
    location.pathname === '/prayer-times';

  const isSpecialSurahActive =
    location.pathname === '/surah-al-mulk' ||
    location.pathname === '/surah-al-kahf' ||
    (location.pathname === '/quran' && location.search.includes('surah=18'));

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 flex"
      style={{ zIndex: 9999 }}
      role="dialog"
      aria-modal="true"
      aria-label="Navigation Menu"
    >
      {/* ─── SCRIM ─────────────────────────────────────────────
          zIndex 0  → BELOW the panel (was 9999 = above it)
          tinted    → was 'transparent' (that's the frosted smear)
          blur 4px  → was 12px (too strong for full-screen)
      ────────────────────────────────────────────────────────── */}
      <div
        className="hm-drawer-scrim"
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          backgroundColor: isDark ? 'rgba(0, 0, 0, 0.62)' : 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
      />

      {/* ─── PANEL ─────────────────────────────────────────────
          zIndex 1 → above the scrim. No backdrop-filter.
      ────────────────────────────────────────────────────────── */}
      <div
        ref={panelRef}
        className="hm-drawer-panel w-[285px] sm:w-[300px] max-w-[85vw] h-full flex flex-col overflow-hidden animate-in slide-in-from-left duration-200"
        style={{
          position: 'relative',
          zIndex: 1,
          backgroundColor: colors.bg,
          borderRight: 'none',
          boxShadow: isDark
            ? '6px 0 24px rgba(0, 0, 0, 0.50)'
            : '6px 0 20px rgba(30, 58, 47, 0.12)',
          color: colors.itemInactiveText,
          fontFamily: helveticaFont,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          textRendering: 'optimizeLegibility',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          isolation: 'isolate',
        }}
      >
        {/* Drawer Header */}
        <div
          className="px-4 py-3.5 flex items-center justify-between flex-shrink-0"
          style={{
            borderBottom: '1px solid var(--border-subtle)',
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
              border: 'none',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              cursor: 'pointer',
            }}
            aria-label="Close navigation menu"
          >
            <X size={16} strokeWidth={2.4} />
          </button>
        </div>

        {/* Scrollable Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {/* Section 1: Daily Practice */}
          <div className="nav-section">
            <div
              className="px-2 pb-1.5 text-[10px] font-extrabold tracking-wider uppercase"
              style={{ color: colors.sectionTitle, fontFamily: helveticaFont }}
            >
              Daily Practice
            </div>
            <div className="space-y-1">
              {/* Dashboard */}
              <NavLink
                to="/"
                end
                className="flex items-center gap-2.5 px-3 py-2 rounded-full transition-all text-decoration-none"
                style={({ isActive }) => ({
                  fontFamily: helveticaFont,
                  backgroundColor: isActive ? colors.itemActiveBg : 'transparent',
                  color: isActive ? colors.itemActiveText : colors.itemInactiveText,
                  fontWeight: isActive ? 700 : 500,
                  boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                })}
              >
                {({ isActive }) => (
                  <>
                    <Home
                      size={16}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? colors.itemActiveIcon : colors.itemInactiveIcon,
                      }}
                    />
                    <span className="text-xs font-semibold truncate flex-1">Dashboard</span>
                  </>
                )}
              </NavLink>

              {/* Namaz Dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => setIsNamazOpen((prev) => !prev)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-full transition-all text-left"
                  style={{
                    fontFamily: helveticaFont,
                    backgroundColor:
                      isNamazActive && !isNamazOpen
                        ? colors.itemActiveBg
                        : isNamazOpen
                        ? isDark
                          ? 'rgba(255, 255, 255, 0.06)'
                          : 'rgba(30, 58, 47, 0.06)'
                        : 'transparent',
                    color:
                      isNamazActive && !isNamazOpen
                        ? colors.itemActiveText
                        : colors.itemInactiveText,
                    fontWeight: isNamazActive || isNamazOpen ? 700 : 500,
                    boxShadow:
                      isNamazActive && !isNamazOpen ? 'var(--neu-shadow-raised-sm)' : 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <Clock
                    size={16}
                    strokeWidth={isNamazActive || isNamazOpen ? 2.4 : 2.0}
                    style={{
                      color:
                        isNamazActive && !isNamazOpen
                          ? colors.itemActiveIcon
                          : colors.itemInactiveIcon,
                    }}
                  />
                  <span className="text-xs font-semibold truncate flex-1">Namaz</span>
                  {isNamazOpen ? (
                    <ChevronUp
                      size={14}
                      strokeWidth={2.4}
                      style={{ color: colors.itemInactiveIcon }}
                    />
                  ) : (
                    <ChevronDown
                      size={14}
                      strokeWidth={2.4}
                      style={{ color: colors.itemInactiveIcon }}
                    />
                  )}
                </button>

                {isNamazOpen && (
                  <div
                    className="ml-4 pl-3 my-1 space-y-1"
                    style={{ borderLeft: `2px solid ${colors.dropdownSubBorder}` }}
                  >
                    {namazNavItems.map((subItem) => {
                      const SubIcon = subItem.icon;
                      const isActive = isNamazSubItemActive(subItem.path);
                      return (
                        <NavLink
                          key={subItem.path}
                          to={subItem.path}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-full transition-all text-decoration-none"
                          style={{
                            fontFamily: helveticaFont,
                            backgroundColor: isActive ? colors.itemActiveBg : 'transparent',
                            color: isActive ? colors.itemActiveText : colors.itemInactiveText,
                            fontWeight: isActive ? 700 : 500,
                            boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                            fontSize: '0.78rem',
                          }}
                        >
                          <SubIcon
                            size={14}
                            strokeWidth={isActive ? 2.4 : 2.0}
                            style={{
                              color: isActive ? colors.itemActiveIcon : colors.itemInactiveIcon,
                            }}
                          />
                          <span className="truncate">{subItem.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Holy Quran */}
              <NavLink
                to="/quran"
                className="flex items-center gap-2.5 px-3 py-2 rounded-full transition-all text-decoration-none"
                style={({ isActive }) => ({
                  fontFamily: helveticaFont,
                  backgroundColor: isActive ? colors.itemActiveBg : 'transparent',
                  color: isActive ? colors.itemActiveText : colors.itemInactiveText,
                  fontWeight: isActive ? 700 : 500,
                  boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                })}
              >
                {({ isActive }) => (
                  <>
                    <BookOpen
                      size={16}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? colors.itemActiveIcon : colors.itemInactiveIcon,
                      }}
                    />
                    <span className="text-xs font-semibold truncate flex-1">Holy Quran</span>
                  </>
                )}
              </NavLink>

              {/* Special Surah Dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => setIsSpecialSurahOpen((prev) => !prev)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-full transition-all text-left"
                  style={{
                    fontFamily: helveticaFont,
                    backgroundColor:
                      isSpecialSurahActive && !isSpecialSurahOpen
                        ? colors.itemActiveBg
                        : isSpecialSurahOpen
                        ? isDark
                          ? 'rgba(255, 255, 255, 0.06)'
                          : 'rgba(30, 58, 47, 0.06)'
                        : 'transparent',
                    color:
                      isSpecialSurahActive && !isSpecialSurahOpen
                        ? colors.itemActiveText
                        : colors.itemInactiveText,
                    fontWeight: isSpecialSurahActive || isSpecialSurahOpen ? 700 : 500,
                    boxShadow:
                      isSpecialSurahActive && !isSpecialSurahOpen
                        ? 'var(--neu-shadow-raised-sm)'
                        : 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <Moon
                    size={16}
                    strokeWidth={isSpecialSurahActive || isSpecialSurahOpen ? 2.4 : 2.0}
                    style={{
                      color:
                        isSpecialSurahActive && !isSpecialSurahOpen
                          ? colors.itemActiveIcon
                          : colors.itemInactiveIcon,
                    }}
                  />
                  <span className="text-xs font-semibold truncate flex-1">Special Surah</span>
                  {isSpecialSurahOpen ? (
                    <ChevronUp
                      size={14}
                      strokeWidth={2.4}
                      style={{ color: colors.itemInactiveIcon }}
                    />
                  ) : (
                    <ChevronDown
                      size={14}
                      strokeWidth={2.4}
                      style={{ color: colors.itemInactiveIcon }}
                    />
                  )}
                </button>

                {isSpecialSurahOpen && (
                  <div
                    className="ml-4 pl-3 my-1 space-y-1"
                    style={{ borderLeft: `2px solid ${colors.dropdownSubBorder}` }}
                  >
                    {specialSurahNavItems.map((subItem) => {
                      const SubIcon = subItem.icon;
                      return (
                        <NavLink
                          key={subItem.path}
                          to={subItem.path}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-full transition-all text-decoration-none"
                          style={({ isActive }) => ({
                            fontFamily: helveticaFont,
                            backgroundColor: isActive ? colors.itemActiveBg : 'transparent',
                            color: isActive ? colors.itemActiveText : colors.itemInactiveText,
                            fontWeight: isActive ? 700 : 500,
                            boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                            fontSize: '0.78rem',
                          })}
                        >
                          {({ isActive }) => (
                            <>
                              <SubIcon
                                size={14}
                                strokeWidth={isActive ? 2.4 : 2.0}
                                style={{
                                  color: isActive
                                    ? colors.itemActiveIcon
                                    : colors.itemInactiveIcon,
                                }}
                              />
                              <span className="truncate flex-1">{subItem.label}</span>
                              {subItem.badge && (
                                <span
                                  style={{
                                    fontSize: '0.60rem',
                                    padding: '1px 5px',
                                    borderRadius: 8,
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
                className="flex items-center gap-2.5 px-3 py-2 rounded-full transition-all text-decoration-none"
                style={({ isActive }) => ({
                  fontFamily: helveticaFont,
                  backgroundColor: isActive ? colors.itemActiveBg : 'transparent',
                  color: isActive ? colors.itemActiveText : colors.itemInactiveText,
                  fontWeight: isActive ? 700 : 500,
                  boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                })}
              >
                {({ isActive }) => (
                  <>
                    <Library
                      size={16}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? colors.itemActiveIcon : colors.itemInactiveIcon,
                      }}
                    />
                    <span className="text-xs font-semibold truncate flex-1">Islamic Library</span>
                  </>
                )}
              </NavLink>

              {/* Azkar & Duas */}
              <NavLink
                to="/azkar"
                className="flex items-center gap-2.5 px-3 py-2 rounded-full transition-all text-decoration-none"
                style={({ isActive }) => ({
                  fontFamily: helveticaFont,
                  backgroundColor: isActive ? colors.itemActiveBg : 'transparent',
                  color: isActive ? colors.itemActiveText : colors.itemInactiveText,
                  fontWeight: isActive ? 700 : 500,
                  boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                })}
              >
                {({ isActive }) => (
                  <>
                    <Heart
                      size={16}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? colors.itemActiveIcon : colors.itemInactiveIcon,
                      }}
                    />
                    <span className="text-xs font-semibold truncate flex-1">Azkar & Duas</span>
                  </>
                )}
              </NavLink>
            </div>
          </div>

          {/* Section 2: Companion & Features */}
          <div className="nav-section">
            <div
              className="px-2 pb-1.5 text-[10px] font-extrabold tracking-wider uppercase"
              style={{ color: colors.sectionTitle, fontFamily: helveticaFont }}
            >
              Features
            </div>
            <div className="space-y-1">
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
                    className="flex items-center gap-2.5 px-3 py-2 rounded-full transition-all text-decoration-none"
                    style={{
                      fontFamily: helveticaFont,
                      backgroundColor: isActive ? colors.itemActiveBg : 'transparent',
                      color: isActive ? colors.itemActiveText : colors.itemInactiveText,
                      fontWeight: isActive ? 700 : 500,
                      boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                    }}
                  >
                    <Icon
                      size={16}
                      strokeWidth={isActive ? 2.4 : 2.0}
                      style={{
                        color: isActive ? colors.itemActiveIcon : colors.itemInactiveIcon,
                      }}
                    />
                    <span className="text-xs font-semibold truncate flex-1">
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                        style={{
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

        {/* Drawer Footer — Settings & Theme Toggle */}
        <div
          className="p-3 flex items-center justify-between flex-shrink-0"
          style={{
            borderTop: 'none',
            backgroundColor: colors.bg,
            paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <NavLink
            to="/settings"
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors text-decoration-none"
            style={{
              color: colors.itemInactiveText,
              fontFamily: helveticaFont,
            }}
          >
            <Settings size={15} strokeWidth={2.2} style={{ color: colors.itemInactiveIcon }} />
            <span>Settings</span>
          </NavLink>

          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(30, 58, 47, 0.08)',
              color: colors.itemInactiveText,
              border: 'none',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              cursor: 'pointer',
            }}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          >
            {isDark ? <Sun size={15} strokeWidth={2.2} /> : <Moon size={15} strokeWidth={2.2} />}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default HamburgerMenuDrawer;