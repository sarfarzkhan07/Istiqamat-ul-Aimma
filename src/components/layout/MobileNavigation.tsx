import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Clock,
  CheckSquare,
  BookOpen,
  Menu,
  X,
  RotateCcw,
  BarChart3,
  Bell,
  Moon,
  Calendar,
  Star,
  Settings,
  Heart,
  Library,
} from 'lucide-react';

export const MobileNavigation: React.FC = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const location = useLocation();
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const fontStack =
    "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  // 5 tabs: Prayers | Namaz Tracker | Home (center) | Quran | Library
  const mainTabs = [
    { path: '/prayer-times', label: 'Prayers', icon: Clock },
    { path: '/tracker', label: 'Namaz Tracker', icon: CheckSquare },
    { path: '/', label: 'Home', icon: Home, end: true },
    { path: '/quran', label: 'Quran', icon: BookOpen },
    { path: '/library', label: 'Library', icon: Library },
  ];

  const secondaryTabs = [
    { path: '/tracker', label: 'Namaz Tracker', icon: CheckSquare, desc: 'Daily prayers, Ada, Missed & Safar tracker' },
    { path: '/prayer-times', label: 'Prayer Times', icon: Clock, desc: 'Astronomical calculation timings' },
    { path: '/qaza', label: 'Qaza Namaz', icon: RotateCcw, desc: 'Lifetime missed prayer calculator' },
    { path: '/history', label: 'Prayer History', icon: BarChart3, desc: 'Streak analysis & prayer history' },
    { path: '/quran?surah=18', label: 'Surah Al-Kahf', icon: BookOpen, desc: 'Blessed Friday recitation (110 Verses)' },
    { path: '/surah-al-mulk', label: 'Surah Al-Mulk', icon: Moon, desc: 'Night recitation audio player' },
    { path: '/library', label: 'Islamic Library', icon: Library, desc: 'Hadith, Fiqh & Alahazrat Books' },
    { path: '/allah-names', label: 'Asma-ul-Husna', icon: Star, desc: '99 Names of Allah & Asma-e-Mustafa ﷺ' },
    { path: '/azkar', label: 'Azkar & Duas', icon: Heart, desc: 'Daily authentic prayers' },
    { path: '/calendar', label: 'Islamic Calendar', icon: Calendar, desc: 'Hijri & sacred events' },
    { path: '/ramadan', label: 'Ramadan Portal', icon: Moon, desc: 'Sehri, Iftar & fast log' },
    { path: '/notifications', label: 'Notifications', icon: Bell, desc: 'Adhans & custom alerts' },
    { path: '/settings', label: 'Settings', icon: Settings, desc: 'Preferences & location' },
  ];

  const isMoreActive = false; // More button removed
  const currentRouteRef = React.useRef(`${location.pathname}${location.search}`);
  currentRouteRef.current = `${location.pathname}${location.search}`;

  /* ── scroll lock for the sheet ── */
  useEffect(() => {
    if (!isDrawerOpen) return;
    const scrollY = window.scrollY;
    const openedRoute = currentRouteRef.current;
    const body = document.body;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prev = { position: body.style.position, top: body.style.top, width: body.style.width, overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.width = prev.width;
      body.style.overflow = prev.overflow;
      body.style.paddingRight = prev.paddingRight;
      const targetY = currentRouteRef.current === openedRoute ? scrollY : 0;
      try {
        window.scrollTo({ top: targetY, left: 0, behavior: 'instant' as ScrollBehavior });
      } catch {
        window.scrollTo(0, targetY);
      }
    };
  }, [isDrawerOpen]);

  /* ── Esc to close ── */
  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isDrawerOpen]);

  /* ── close on route change ── */
  useEffect(() => {
    setIsDrawerOpen(false);
  }, [location.pathname, location.search]);

  const colors = {
    barBg: 'rgba(18, 48, 38, 0.88)',
    barBorder: 'rgba(255, 255, 255, 0.14)',
    barShadow: '0 -6px 28px rgba(0, 0, 0, 0.32), 0 -1px 2px rgba(255, 255, 255, 0.05)',
    activeCapsuleBg: 'rgba(255, 255, 255, 0.20)',
    activeCapsuleBorder: 'rgba(255, 255, 255, 0.28)',
    activeCapsuleShadow: '0 2px 10px rgba(0, 0, 0, 0.25)',
    activeIcon: '#FFFFFF',
    activeText: '#FFFFFF',
    inactiveIcon: 'rgba(255, 255, 255, 0.65)',
    inactiveText: 'rgba(255, 255, 255, 0.65)',
    drawerBg: 'rgba(15, 42, 33, 0.96)',
    drawerBorder: 'rgba(255, 255, 255, 0.16)',
    drawerHandle: 'rgba(255, 255, 255, 0.32)',
    drawerTitle: '#FFFFFF',
    drawerBadgeBg: 'rgba(255, 255, 255, 0.18)',
    drawerBadgeText: '#FFFFFF',
    drawerCardBg: 'rgba(255, 255, 255, 0.07)',
    drawerCardBorder: 'rgba(255, 255, 255, 0.10)',
    drawerCardShadow: 'none',
    drawerCardActiveBg: 'rgba(255, 255, 255, 0.22)',
    drawerCardActiveText: '#FFFFFF',
    drawerCardText: '#FFFFFF',
    drawerCardDesc: 'rgba(255, 255, 255, 0.70)',
    drawerCardIconBg: 'rgba(255, 255, 255, 0.14)',
    drawerCardIconColor: '#FFFFFF',
    drawerSectionTitle: 'rgba(255, 255, 255, 0.65)',
    drawerCloseBg: 'rgba(255, 255, 255, 0.14)',
    drawerCloseIcon: '#FFFFFF',
  };

  const renderCard = (item: { path: string; label: string; icon: React.ElementType; desc: string }) => {
    const Icon = item.icon;
    const isActive =
      item.path === '/allah-names'
        ? ['/allah-names', '/asma-ul-husna', '/prophet-names', '/asma-e-mustafa'].includes(location.pathname)
        : item.path === '/surah-al-mulk'
          ? location.pathname === '/surah-al-mulk'
          : item.path === '/quran?surah=18'
            ? location.pathname === '/quran' && location.search.includes('surah=18')
            : location.pathname === item.path;

    return (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={() => setIsDrawerOpen(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 14px',
          borderRadius: 16,
          backgroundColor: isActive ? colors.drawerCardActiveBg : colors.drawerCardBg,
          border: `1px solid ${isActive ? colors.activeCapsuleBorder : colors.drawerCardBorder}`,
          boxShadow: isActive ? '0 2px 10px rgba(0, 0, 0, 0.25)' : colors.drawerCardShadow,
          textDecoration: 'none',
          transition: 'all 0.15s ease',
          fontFamily: fontStack,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            backgroundColor: isActive ? 'rgba(255, 255, 255, 0.2)' : colors.drawerCardIconBg,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={18} strokeWidth={2.4} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, color: '#FFFFFF', fontSize: '0.88rem', fontFamily: fontStack }}>
            {item.label}
          </div>
          <div style={{ fontSize: '0.73rem', color: colors.drawerCardDesc, fontFamily: fontStack }}>
            {item.desc}
          </div>
        </div>
      </NavLink>
    );
  };

  return (
    <>
      {/* ─── BOTTOM DOCK ─── */}
      <nav
        className="mobile-nav-bar"
        aria-label="Mobile Navigation"
        style={{
          position: 'fixed',
          bottom: 0,
          height: 'calc(var(--mobile-nav-height, 68px) + env(safe-area-inset-bottom, 0px))',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          backgroundColor: colors.barBg,
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderTop: `1px solid ${colors.barBorder}`,
          boxShadow: colors.barShadow,
          zIndex: 100,
          fontFamily: fontStack,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          textRendering: 'optimizeLegibility',
        }}
      >
        <div
          className="mobile-nav-items"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            width: '100%',
            height: '100%',
            maxWidth: 540,
            margin: '0 auto',
            padding: '4px 6px',
            boxSizing: 'border-box',
          }}
        >
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
                end={tab.path === '/'}
                style={{
                  display: 'flex',
                  flex: '1 1 0',
                  minWidth: 0,
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '3px 1px',
                  textDecoration: 'none',
                  fontFamily: fontStack,
                  transition: 'transform 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                {({ isActive }) => (
                  <>
                    <div
                      style={{
                        width: 48,
                        height: 28,
                        borderRadius: 15,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: isActive ? colors.activeCapsuleBg : 'transparent',
                        border: `1px solid ${isActive ? colors.activeCapsuleBorder : 'transparent'}`,
                        boxShadow: isActive ? colors.activeCapsuleShadow : 'none',
                        transform: isActive ? 'scale(1.05)' : 'scale(1)',
                        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      <Icon
                        size={19}
                        strokeWidth={isActive ? 2.4 : 1.9}
                        style={{
                          color: isActive ? colors.activeIcon : colors.inactiveIcon,
                          transition: 'color 0.2s ease',
                          flexShrink: 0,
                        }}
                      />
                    </div>
                    <span
                      style={{
                        display: 'block',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '100%',
                        fontSize: '0.63rem',
                        lineHeight: 1.15,
                        fontWeight: isActive ? 700 : 500,
                        letterSpacing: -0.15,
                        color: isActive ? colors.activeText : colors.inactiveText,
                        fontFamily: fontStack,
                        marginTop: 3,
                        transition: 'color 0.2s ease',
                      }}
                    >
                      {tab.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default MobileNavigation;