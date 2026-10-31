import React, { useState } from 'react';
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
  Sparkles,
  Settings,
  Heart,
  Library,
} from 'lucide-react';

export const MobileNavigation: React.FC = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const location = useLocation();

  const fontStack = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  const mainTabs = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/prayer-times', label: 'Prayers', icon: Clock },
    { path: '/tracker', label: 'Namaz Tracker', icon: CheckSquare },
    { path: '/quran', label: 'Quran', icon: BookOpen },
  ];

  const secondaryTabs = [
    { path: '/tracker', label: 'Namaz Tracker', icon: CheckSquare, desc: 'Daily prayers, Ada, Missed & Safar tracker' },
    { path: '/prayer-times', label: 'Prayer Times', icon: Clock, desc: 'Astronomical calculation timings' },
    { path: '/qaza', label: 'Qaza Namaz', icon: RotateCcw, desc: 'Lifetime missed prayer calculator' },
    { path: '/history', label: 'Prayer History', icon: BarChart3, desc: 'Streak analysis & prayer history' },
    { path: '/quran?surah=18', label: 'Surah Al-Kahf', icon: BookOpen, desc: 'Blessed Friday recitation (110 Verses)' },
    { path: '/surah-al-mulk', label: 'Surah Al-Mulk', icon: Moon, desc: 'Night recitation audio player' },
    { path: '/library', label: 'Islamic Library', icon: Library, desc: 'Hadith, Fiqh & Alahazrat Books' },
    { path: '/allah-names', label: 'Asma-ul-Husna', icon: Sparkles, desc: '99 Names of Allah & Asma-e-Mustafa ﷺ' },
    { path: '/azkar', label: 'Azkar & Duas', icon: Heart, desc: 'Daily authentic prayers' },
    { path: '/calendar', label: 'Islamic Calendar', icon: Calendar, desc: 'Hijri & sacred events' },
    { path: '/ramadan', label: 'Ramadan Portal', icon: Sparkles, desc: 'Sehri, Iftar & fast log' },
    { path: '/notifications', label: 'Notifications', icon: Bell, desc: 'Adhans & custom alerts' },
    { path: '/settings', label: 'Settings', icon: Settings, desc: 'Preferences & location' },
  ];

  const isMoreActive = secondaryTabs.some((tab) => tab.path === location.pathname);

  // Elegant Translucent Botanical Green Frosted Glass Palette
  const colors = {
    // Bottom bar — Rich translucent Islamic green with frosted glass blur
    barBg: 'rgba(18, 48, 38, 0.88)',
    barBorder: 'rgba(255, 255, 255, 0.14)',
    barShadow: '0 -6px 28px rgba(0, 0, 0, 0.32), 0 -1px 2px rgba(255, 255, 255, 0.05)',

    // Active Tab Pill Capsule — Soft luminous glass
    activeCapsuleBg: 'rgba(255, 255, 255, 0.20)',
    activeCapsuleBorder: 'rgba(255, 255, 255, 0.28)',
    activeCapsuleShadow: '0 2px 10px rgba(0, 0, 0, 0.25)',

    // Active item colors
    activeIcon: '#FFFFFF',
    activeText: '#FFFFFF',

    // Inactive Tab
    inactiveIcon: 'rgba(255, 255, 255, 0.65)',
    inactiveText: 'rgba(255, 255, 255, 0.65)',

    // Drawer styles — Harmonious deep green panel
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

  return (
    <>
      {/* Bottom Bar Menu — Translucent Green Frosted Glass Dock */}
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
            maxWidth: '540px',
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
                style={({ isActive }) => ({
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
                })}
              >
                {({ isActive }) => (
                  <>
                    {/* Icon Pill Capsule — Translucent Glass Highlight */}
                    <div
                      style={{
                        width: 48,
                        height: 28,
                        borderRadius: 15,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: isActive ? colors.activeCapsuleBg : 'transparent',
                        border: isActive ? `1px solid ${colors.activeCapsuleBorder}` : '1px solid transparent',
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

                    {/* Label Text */}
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

          {/* 5th Tab: More Features Drawer Trigger */}
          <button
            className={`mobile-nav-btn ${isMoreActive || isDrawerOpen ? 'active' : ''}`}
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            aria-label="More Features"
            style={{
              display: 'flex',
              flex: '1 1 0',
              minWidth: 0,
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '3px 1px',
              fontFamily: fontStack,
              cursor: 'pointer',
              border: 'none',
              background: 'transparent',
              transition: 'transform 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
              position: 'relative',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {/* Icon Pill Capsule — Translucent Glass Highlight */}
            <div
              style={{
                width: 48,
                height: 28,
                borderRadius: 15,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isMoreActive || isDrawerOpen ? colors.activeCapsuleBg : 'transparent',
                border: isMoreActive || isDrawerOpen ? `1px solid ${colors.activeCapsuleBorder}` : '1px solid transparent',
                boxShadow: isMoreActive || isDrawerOpen ? colors.activeCapsuleShadow : 'none',
                transform: isMoreActive || isDrawerOpen ? 'scale(1.05)' : 'scale(1)',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {isDrawerOpen ? (
                <X
                  size={19}
                  strokeWidth={2.4}
                  style={{
                    color: colors.activeIcon,
                    transition: 'transform 0.2s ease',
                    flexShrink: 0,
                  }}
                />
              ) : (
                <Menu
                  size={19}
                  strokeWidth={isMoreActive ? 2.4 : 1.9}
                  style={{
                    color: isMoreActive ? colors.activeIcon : colors.inactiveIcon,
                    transition: 'color 0.2s ease',
                    flexShrink: 0,
                  }}
                />
              )}
            </div>

            {/* Label Text */}
            <span
              style={{
                display: 'block',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
                fontSize: '0.63rem',
                lineHeight: 1.15,
                fontWeight: isMoreActive || isDrawerOpen ? 700 : 500,
                letterSpacing: -0.15,
                color: isMoreActive || isDrawerOpen ? colors.activeText : colors.inactiveText,
                fontFamily: fontStack,
                marginTop: 3,
                transition: 'color 0.2s ease',
              }}
            >
              More
            </span>
          </button>
        </div>
      </nav>

      {/* Slide-Up Drawer Backdrop (Transparent dismiss — Only blur, Zero black tint) */}
      <div
        className={`drawer-backdrop ${isDrawerOpen ? 'open' : ''}`}
        onClick={() => setIsDrawerOpen(false)}
        style={{
          display: isDrawerOpen ? 'block' : 'none',
          position: 'fixed',
          inset: 0,
          background: 'transparent',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          zIndex: 1050,
        }}
      />

      {/* Slide-Up Drawer Content — Translucent Green Panel */}
      <div
        className={`drawer-content ${isDrawerOpen ? 'open' : ''}`}
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          maxHeight: '84vh',
          backgroundColor: colors.drawerBg,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: `1px solid ${colors.drawerBorder}`,
          borderRadius: '24px 24px 0 0',
          padding: '18px 16px 32px',
          zIndex: 1060,
          overflowY: 'auto',
          transform: isDrawerOpen ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          color: colors.drawerCardText,
          fontFamily: fontStack,
          boxShadow: '0 -16px 40px rgba(0, 0, 0, 0.50)',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          textRendering: 'optimizeLegibility',
        }}
      >
        <div style={{ maxWidth: 640, margin: '0 auto', width: '100%' }}>
          {/* Drag Handle Indicator */}
          <div
            className="drawer-handle"
            style={{
              width: 42,
              height: 4,
              backgroundColor: colors.drawerHandle,
              borderRadius: 999,
              margin: '0 auto 16px',
            }}
          />

        {/* Drawer Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3
              style={{
                margin: 0,
                fontSize: '1.15rem',
                fontWeight: 800,
                color: colors.drawerTitle,
                fontFamily: fontStack,
                letterSpacing: -0.3,
              }}
            >
              All Features
            </h3>
            <span
              style={{
                fontSize: '0.62rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: 12,
                backgroundColor: colors.drawerBadgeBg,
                color: colors.drawerBadgeText,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                fontFamily: fontStack,
              }}
            >
              Organized
            </span>
          </div>

          <button
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close menu"
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              backgroundColor: colors.drawerCloseBg,
              border: `1px solid ${colors.drawerBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: colors.drawerCloseIcon,
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
          >
            <X size={16} strokeWidth={2.4} />
          </button>
        </div>

        {/* Grouped Sections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', paddingBottom: '90px' }}>
          {/* Section: Prayer & Tracker */}
          <div>
            <div
              style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: colors.drawerSectionTitle,
                marginBottom: 8,
                paddingLeft: 4,
                fontFamily: fontStack,
              }}
            >
              Prayer & Tracker
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
              {[
                { path: '/prayer-times', label: 'Prayer Times', icon: Clock, desc: 'Astronomical calculation timings' },
                { path: '/tracker', label: 'Namaz Tracker', icon: CheckSquare, desc: 'Daily prayers, Ada, Missed & Safar tracker' },
                { path: '/qaza', label: 'Qaza Namaz', icon: RotateCcw, desc: 'Lifetime missed prayer calculator' },
                { path: '/history', label: 'Prayer History', icon: BarChart3, desc: 'Streak analysis & prayer history' },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsDrawerOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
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
                        color: isActive ? '#FFFFFF' : colors.drawerCardIconColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={18} strokeWidth={2.4} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          color: '#FFFFFF',
                          fontSize: '0.88rem',
                          fontFamily: fontStack,
                        }}
                      >
                        {item.label}
                      </div>
                      <div
                        style={{
                          fontSize: '0.73rem',
                          color: colors.drawerCardDesc,
                          fontFamily: fontStack,
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </NavLink>
                );
              })}
            </div>
          </div>

          {/* Section: Special Surahs */}
          <div>
            <div
              style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: colors.drawerSectionTitle,
                marginBottom: 8,
                paddingLeft: 4,
                fontFamily: fontStack,
              }}
            >
              Special Surahs
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
              {[
                { path: '/quran?surah=18', label: 'Surah Al-Kahf', icon: BookOpen, desc: 'Blessed Friday recitation (110 Verses)' },
                { path: '/surah-al-mulk', label: 'Surah Al-Mulk', icon: Moon, desc: 'Night recitation audio player' },
              ].map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === '/surah-al-mulk'
                    ? location.pathname === '/surah-al-mulk'
                    : location.pathname === '/quran' && location.search.includes('surah=18');
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsDrawerOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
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
                        color: isActive ? '#FFFFFF' : colors.drawerCardIconColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={18} strokeWidth={2.4} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          color: '#FFFFFF',
                          fontSize: '0.88rem',
                          fontFamily: fontStack,
                        }}
                      >
                        {item.label}
                      </div>
                      <div
                        style={{
                          fontSize: '0.73rem',
                          color: colors.drawerCardDesc,
                          fontFamily: fontStack,
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </NavLink>
                );
              })}
            </div>
          </div>

          {/* Section: Islamic Companions & Library */}
          <div>
            <div
              style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: colors.drawerSectionTitle,
                marginBottom: 8,
                paddingLeft: 4,
                fontFamily: fontStack,
              }}
            >
              Islamic Companions
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
              {[
                { path: '/library', label: 'Islamic Library', icon: Library, desc: 'Hadith, Fiqh & Alahazrat Books' },
                { path: '/allah-names', label: 'Asma-ul-Husna', icon: Sparkles, desc: '99 Names of Allah & Asma-e-Mustafa ﷺ' },
                { path: '/azkar', label: 'Azkar & Duas', icon: Heart, desc: 'Daily authentic prayers' },
                { path: '/calendar', label: 'Islamic Calendar', icon: Calendar, desc: 'Hijri & sacred events' },
                { path: '/ramadan', label: 'Ramadan Portal', icon: Sparkles, desc: 'Sehri, Iftar & fast log' },
                { path: '/notifications', label: 'Notifications', icon: Bell, desc: 'Adhans & custom alerts' },
                { path: '/settings', label: 'Settings', icon: Settings, desc: 'Preferences & location' },
              ].map((item) => {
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
                    onClick={() => setIsDrawerOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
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
                        color: isActive ? '#FFFFFF' : colors.drawerCardIconColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={18} strokeWidth={2.4} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          color: '#FFFFFF',
                          fontSize: '0.88rem',
                          fontFamily: fontStack,
                        }}
                      >
                        {item.label}
                      </div>
                      <div
                        style={{
                          fontSize: '0.73rem',
                          color: colors.drawerCardDesc,
                          fontFamily: fontStack,
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
};
