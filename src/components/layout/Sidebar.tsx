import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Clock,
  CheckSquare,
  BookOpen,
  Library,
  Heart,
  RotateCcw,
  BarChart3,
  Moon,
  Calendar,
  Sparkles,
  Users,
  Sun,
  Settings,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useThemeStore } from '../../stores/useThemeStore';

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  // Dropdown states — Closed by default per specifications
  const [isNamazOpen, setIsNamazOpen] = useState(false);
  const [isSpecialSurahOpen, setIsSpecialSurahOpen] = useState(false);

  // Namaz Dropdown Items
  const namazNavItems = [
    { path: '/prayer-times', label: 'Prayer Times', icon: Clock },
    { path: '/jumuah', label: "Jumu'ah Specials", icon: Users },
    { path: '/qaza', label: 'Qaza Namaz', icon: RotateCcw },
  ];

  // Special Surah Dropdown Items
  const specialSurahNavItems = [
    { path: '/surah-al-mulk', label: 'Surah Al-Mulk', icon: Moon, badge: 'Sleep' },
    { path: '/surah-al-kahf', label: 'Surah Al-Kahf', icon: BookOpen, badge: 'Friday' },
  ];

  // Primary Companion & Features Section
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

  const helveticaFont = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  // Harmonious botanical green shade matching the app with minimal neumorphism
  const colors = {
    bg: isDark ? '#0D261C' : '#DFEAE2',
    sectionTitle: isDark ? '#6C8276' : '#5A7366',
    itemInactiveText: isDark ? '#A3BCB0' : '#2D483A',
    itemInactiveIcon: isDark ? '#7E9C8E' : '#476856',
    itemHoverBg: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(30, 58, 47, 0.08)',
    itemHoverText: isDark ? '#FFFFFF' : '#142E23',
    itemActiveBg: '#1E3A2F',
    itemActiveText: '#FFFFFF',
    itemActiveIcon: '#FFFFFF',
    dropdownSubBorder: isDark ? 'rgba(74, 124, 89, 0.28)' : 'rgba(30, 58, 47, 0.16)',
  };

  const isNamazSubItemActive = (subPath: string) => {
    const currentPath = location.pathname;
    if (subPath === '/prayer-times') {
      return (
        (currentPath === '/prayer-times' && !location.search.includes('tab=qaza')) ||
        currentPath === '/tracker' ||
        currentPath === '/history'
      );
    }
    if (subPath === '/qaza') {
      return currentPath === '/qaza' || (currentPath === '/prayer-times' && location.search.includes('tab=qaza'));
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

  const isCompanionItemActive = (itemPath: string) => {
    const currentPath = location.pathname;
    if (itemPath === '/allah-names') {
      return (
        currentPath === '/allah-names' ||
        currentPath === '/asma-ul-husna' ||
        currentPath === '/prophet-names' ||
        currentPath === '/asma-e-mustafa'
      );
    }
    return currentPath === itemPath;
  };

  return (
    <aside
      className="sidebar"
      aria-label="Main Navigation"
      style={{
        backgroundColor: colors.bg,
        color: colors.itemInactiveText,
        fontFamily: helveticaFont,
        borderRight: 'none',
        boxShadow: isDark
          ? '6px 0 24px rgba(0, 0, 0, 0.50), 2px 0 6px rgba(255, 255, 255, 0.02)'
          : '6px 0 20px rgba(30, 58, 47, 0.08), -2px 0 6px rgba(255, 255, 255, 0.65)',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        textRendering: 'optimizeLegibility',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
        filter: 'none',
      }}
    >
      {/* Sidebar Header — Brand icon only; brand name is placed on navbar left side */}
      <div
        className="sidebar-header"
        style={{
          padding: 'var(--space-4) 14px',
          height: 'auto',
          minHeight: 70,
          borderBottom: 'none',
          backgroundColor: 'transparent',
        }}
      >
        <div className="sidebar-brand-wrapper" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          {/* Circular Moon Logo Badge */}
          <div
            className="sidebar-brand-logo-badge"
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              backgroundColor: isDark ? '#143326' : '#CFDDD2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isDark ? '#E5B842' : '#1E3A2F',
              boxShadow: isDark
                ? '3px 3px 8px rgba(0, 0, 0, 0.55), -2px -2px 6px rgba(255, 255, 255, 0.03)'
                : '3px 3px 8px rgba(30, 58, 47, 0.12), -2px -2px 6px rgba(255, 255, 255, 0.8)',
              flexShrink: 0,
            }}
          >
            <Moon size={19} strokeWidth={2.4} />
          </div>

          {/* Preserved semantic container for test compatibility without repeating brand name */}
          <div className="sidebar-brand-text" aria-hidden="true" style={{ display: 'none' }} />
        </div>
      </div>

      {/* Navigation Groups */}
      <div
        className="sidebar-nav"
        style={{
          padding: 'var(--space-4) var(--space-3)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
        }}
      >
        {/* Section 1: DAILY PRACTICE */}
        <div className="nav-section">
          <span
            className="nav-section-title"
            style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              letterSpacing: '0.12em',
              color: colors.sectionTitle,
              paddingLeft: 'var(--space-3)',
              marginBottom: 6,
              textTransform: 'uppercase',
              fontFamily: helveticaFont,
            }}
          >
            DAILY PRACTICE
          </span>

          {/* 1. Dashboard */}
          <NavLink
            to="/"
            end
            title="Dashboard"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onMouseEnter={() => setHoveredPath('/')}
            onMouseLeave={() => setHoveredPath(null)}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '9px 14px',
              borderRadius: 24,
              fontSize: '0.88rem',
              fontWeight: isActive ? 700 : 500,
              backgroundColor: isActive
                ? colors.itemActiveBg
                : hoveredPath === '/'
                  ? colors.itemHoverBg
                  : 'transparent',
              color: isActive
                ? colors.itemActiveText
                : hoveredPath === '/'
                  ? colors.itemHoverText
                  : colors.itemInactiveText,
              boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
              textDecoration: 'none',
              transition: 'all 0.15s ease',
              marginBottom: 2,
              fontFamily: helveticaFont,
            })}
          >
            {({ isActive }) => (
              <>
                <span className="nav-item-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Home
                    size={18}
                    strokeWidth={isActive ? 2.4 : 2.0}
                    style={{
                      color: isActive
                        ? colors.itemActiveIcon
                        : hoveredPath === '/'
                          ? colors.itemHoverText
                          : colors.itemInactiveIcon,
                      transition: 'color 0.15s ease',
                    }}
                  />
                </span>
                <span className="nav-item-label">Dashboard</span>
              </>
            )}
          </NavLink>

          {/* 2. Namaz Dropdown (Tracker, Prayer Times, Jumu'ah, Qaza, History) */}
          <div className="nav-dropdown-group" style={{ marginBottom: 2 }}>
            <button
              type="button"
              onClick={() => setIsNamazOpen((prev) => !prev)}
              className={`nav-item nav-dropdown-trigger ${isNamazActive && !isNamazOpen ? 'active' : ''}`}
              aria-expanded={isNamazOpen}
              aria-label="Toggle Namaz menu"
              title="Namaz"
              onMouseEnter={() => setHoveredPath('dropdown-namaz')}
              onMouseLeave={() => setHoveredPath(null)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '9px 14px',
                borderRadius: 24,
                fontSize: '0.88rem',
                fontWeight: isNamazActive || isNamazOpen ? 700 : 500,
                backgroundColor:
                  isNamazActive && !isNamazOpen
                    ? colors.itemActiveBg
                    : hoveredPath === 'dropdown-namaz'
                      ? colors.itemHoverBg
                      : isNamazOpen
                        ? isDark
                          ? 'rgba(255, 255, 255, 0.06)'
                          : 'rgba(30, 58, 47, 0.05)'
                        : 'transparent',
                color:
                  isNamazActive && !isNamazOpen
                    ? colors.itemActiveText
                    : hoveredPath === 'dropdown-namaz'
                      ? colors.itemHoverText
                      : colors.itemInactiveText,
                boxShadow: isNamazActive && !isNamazOpen ? 'var(--neu-shadow-raised-sm)' : 'none',
                border: 'none',
                cursor: 'pointer',
                width: '100%',
                textAlign: 'left',
                transition: 'all 0.15s ease',
                fontFamily: helveticaFont,
              }}
            >
              <span className="nav-item-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Clock
                  size={18}
                  strokeWidth={isNamazActive || isNamazOpen ? 2.4 : 2.0}
                  style={{
                    color:
                      isNamazActive && !isNamazOpen
                        ? colors.itemActiveIcon
                        : hoveredPath === 'dropdown-namaz'
                          ? colors.itemHoverText
                          : colors.itemInactiveIcon,
                    transition: 'color 0.15s ease',
                  }}
                />
              </span>
              <span className="nav-item-label" style={{ flex: 1 }}>Namaz</span>
              <span className="nav-dropdown-chevron" style={{ alignItems: 'center', color: colors.itemInactiveIcon }}>
                {isNamazOpen ? <ChevronUp size={15} strokeWidth={2.4} /> : <ChevronDown size={15} strokeWidth={2.4} />}
              </span>
            </button>

            {/* Namaz Sub-items */}
            {isNamazOpen && (
              <div
                className="nav-sub-menu"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  marginTop: 4,
                  marginBottom: 6,
                  paddingLeft: 12,
                  marginLeft: 18,
                  borderLeft: `2px solid ${colors.dropdownSubBorder}`,
                }}
              >
                {namazNavItems.map((subItem) => {
                  const SubIcon = subItem.icon;
                  const isHovered = hoveredPath === subItem.path;
                  const isActive = isNamazSubItemActive(subItem.path);

                  return (
                    <NavLink
                      key={subItem.path}
                      to={subItem.path}
                      className={`nav-sub-item ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setHoveredPath(subItem.path)}
                      onMouseLeave={() => setHoveredPath(null)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '7px 12px',
                        borderRadius: 20,
                        fontSize: '0.82rem',
                        fontWeight: isActive ? 700 : 500,
                        backgroundColor: isActive
                          ? colors.itemActiveBg
                          : isHovered
                            ? colors.itemHoverBg
                            : 'transparent',
                        color: isActive
                          ? colors.itemActiveText
                          : isHovered
                            ? colors.itemHoverText
                            : colors.itemInactiveText,
                        boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                        fontFamily: helveticaFont,
                      }}
                    >
                      <SubIcon
                        size={16}
                        strokeWidth={isActive ? 2.4 : 2.0}
                        style={{
                          color: isActive
                            ? colors.itemActiveIcon
                            : isHovered
                              ? colors.itemHoverText
                              : colors.itemInactiveIcon,
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ whiteSpace: 'nowrap' }}>{subItem.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Holy Quran */}
          <NavLink
            to="/quran"
            title="Holy Quran"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onMouseEnter={() => setHoveredPath('/quran')}
            onMouseLeave={() => setHoveredPath(null)}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '9px 14px',
              borderRadius: 24,
              fontSize: '0.88rem',
              fontWeight: isActive ? 700 : 500,
              backgroundColor: isActive
                ? colors.itemActiveBg
                : hoveredPath === '/quran'
                  ? colors.itemHoverBg
                  : 'transparent',
              color: isActive
                ? colors.itemActiveText
                : hoveredPath === '/quran'
                  ? colors.itemHoverText
                  : colors.itemInactiveText,
              boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
              textDecoration: 'none',
              transition: 'all 0.15s ease',
              marginBottom: 2,
              fontFamily: helveticaFont,
            })}
          >
            {({ isActive }) => (
              <>
                <span className="nav-item-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <BookOpen
                    size={18}
                    strokeWidth={isActive ? 2.4 : 2.0}
                    style={{
                      color: isActive
                        ? colors.itemActiveIcon
                        : hoveredPath === '/quran'
                          ? colors.itemHoverText
                          : colors.itemInactiveIcon,
                      transition: 'color 0.15s ease',
                    }}
                  />
                </span>
                <span className="nav-item-label">Holy Quran</span>
              </>
            )}
          </NavLink>

          {/* 4. Special Surah Dropdown (Surah Al-Mulk, Surah Al-Kahf) */}
          <div className="nav-dropdown-group" style={{ marginBottom: 2 }}>
            <button
              type="button"
              onClick={() => setIsSpecialSurahOpen((prev) => !prev)}
              className={`nav-item nav-dropdown-trigger ${isSpecialSurahActive && !isSpecialSurahOpen ? 'active' : ''}`}
              aria-expanded={isSpecialSurahOpen}
              aria-label="Toggle Special Surah menu"
              title="Special Surah"
              onMouseEnter={() => setHoveredPath('dropdown-surah')}
              onMouseLeave={() => setHoveredPath(null)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '9px 14px',
                borderRadius: 24,
                fontSize: '0.88rem',
                fontWeight: isSpecialSurahActive || isSpecialSurahOpen ? 700 : 500,
                backgroundColor:
                  isSpecialSurahActive && !isSpecialSurahOpen
                    ? colors.itemActiveBg
                    : hoveredPath === 'dropdown-surah'
                      ? colors.itemHoverBg
                      : isSpecialSurahOpen
                        ? isDark
                          ? 'rgba(255, 255, 255, 0.06)'
                          : 'rgba(30, 58, 47, 0.05)'
                        : 'transparent',
                color:
                  isSpecialSurahActive && !isSpecialSurahOpen
                    ? colors.itemActiveText
                    : hoveredPath === 'dropdown-surah'
                      ? colors.itemHoverText
                      : colors.itemInactiveText,
                boxShadow: isSpecialSurahActive && !isSpecialSurahOpen ? 'var(--neu-shadow-raised-sm)' : 'none',
                border: 'none',
                cursor: 'pointer',
                width: '100%',
                textAlign: 'left',
                transition: 'all 0.15s ease',
                fontFamily: helveticaFont,
              }}
            >
              <span className="nav-item-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Moon
                  size={18}
                  strokeWidth={isSpecialSurahActive || isSpecialSurahOpen ? 2.4 : 2.0}
                  style={{
                    color:
                      isSpecialSurahActive && !isSpecialSurahOpen
                        ? colors.itemActiveIcon
                        : hoveredPath === 'dropdown-surah'
                          ? colors.itemHoverText
                          : colors.itemInactiveIcon,
                    transition: 'color 0.15s ease',
                  }}
                />
              </span>
              <span className="nav-item-label" style={{ flex: 1 }}>Special Surah</span>
              <span className="nav-dropdown-chevron" style={{ alignItems: 'center', color: colors.itemInactiveIcon }}>
                {isSpecialSurahOpen ? <ChevronUp size={15} strokeWidth={2.4} /> : <ChevronDown size={15} strokeWidth={2.4} />}
              </span>
            </button>

            {/* Special Surah Sub-items */}
            {isSpecialSurahOpen && (
              <div
                className="nav-sub-menu"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  marginTop: 4,
                  marginBottom: 6,
                  paddingLeft: 12,
                  marginLeft: 18,
                  borderLeft: `2px solid ${colors.dropdownSubBorder}`,
                }}
              >
                {specialSurahNavItems.map((subItem) => {
                  const SubIcon = subItem.icon;
                  const isHovered = hoveredPath === subItem.path;

                  return (
                    <NavLink
                      key={subItem.path}
                      to={subItem.path}
                      className={({ isActive }) => `nav-sub-item ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setHoveredPath(subItem.path)}
                      onMouseLeave={() => setHoveredPath(null)}
                      style={({ isActive }) => ({
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '7px 12px',
                        borderRadius: 20,
                        fontSize: '0.82rem',
                        fontWeight: isActive ? 700 : 500,
                        backgroundColor: isActive
                          ? colors.itemActiveBg
                          : isHovered
                            ? colors.itemHoverBg
                            : 'transparent',
                        color: isActive
                          ? colors.itemActiveText
                          : isHovered
                            ? colors.itemHoverText
                            : colors.itemInactiveText,
                        boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                        fontFamily: helveticaFont,
                      })}
                    >
                      {({ isActive }) => (
                        <>
                          <SubIcon
                            size={16}
                            strokeWidth={isActive ? 2.4 : 2.0}
                            style={{
                              color: isActive
                                ? colors.itemActiveIcon
                                : isHovered
                                  ? colors.itemHoverText
                                  : colors.itemInactiveIcon,
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ flex: 1, whiteSpace: 'nowrap' }}>{subItem.label}</span>
                          {subItem.badge && (
                            <span
                              style={{
                                fontSize: '0.60rem',
                                padding: '1px 6px',
                                borderRadius: 10,
                                fontWeight: 700,
                                backgroundColor: isDark ? 'rgba(74, 222, 128, 0.18)' : '#DCFCE7',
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

          {/* 5. Islamic Library */}
          <NavLink
            to="/library"
            title="Islamic Library"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onMouseEnter={() => setHoveredPath('/library')}
            onMouseLeave={() => setHoveredPath(null)}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '9px 14px',
              borderRadius: 24,
              fontSize: '0.88rem',
              fontWeight: isActive ? 700 : 500,
              backgroundColor: isActive
                ? colors.itemActiveBg
                : hoveredPath === '/library'
                  ? colors.itemHoverBg
                  : 'transparent',
              color: isActive
                ? colors.itemActiveText
                : hoveredPath === '/library'
                  ? colors.itemHoverText
                  : colors.itemInactiveText,
              boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
              textDecoration: 'none',
              transition: 'all 0.15s ease',
              marginBottom: 2,
              fontFamily: helveticaFont,
            })}
          >
            {({ isActive }) => (
              <>
                <span className="nav-item-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Library
                    size={18}
                    strokeWidth={isActive ? 2.4 : 2.0}
                    style={{
                      color: isActive
                        ? colors.itemActiveIcon
                        : hoveredPath === '/library'
                          ? colors.itemHoverText
                          : colors.itemInactiveIcon,
                      transition: 'color 0.15s ease',
                    }}
                  />
                </span>
                <span className="nav-item-label">Islamic Library</span>
              </>
            )}
          </NavLink>

          {/* 6. Azkar & Duas */}
          <NavLink
            to="/azkar"
            title="Azkar & Duas"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onMouseEnter={() => setHoveredPath('/azkar')}
            onMouseLeave={() => setHoveredPath(null)}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '9px 14px',
              borderRadius: 24,
              fontSize: '0.88rem',
              fontWeight: isActive ? 700 : 500,
              backgroundColor: isActive
                ? colors.itemActiveBg
                : hoveredPath === '/azkar'
                  ? colors.itemHoverBg
                  : 'transparent',
              color: isActive
                ? colors.itemActiveText
                : hoveredPath === '/azkar'
                  ? colors.itemHoverText
                  : colors.itemInactiveText,
              boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
              textDecoration: 'none',
              transition: 'all 0.15s ease',
              marginBottom: 2,
              fontFamily: helveticaFont,
            })}
          >
            {({ isActive }) => (
              <>
                <span className="nav-item-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Heart
                    size={18}
                    strokeWidth={isActive ? 2.4 : 2.0}
                    style={{
                      color: isActive
                        ? colors.itemActiveIcon
                        : hoveredPath === '/azkar'
                          ? colors.itemHoverText
                          : colors.itemInactiveIcon,
                      transition: 'color 0.15s ease',
                    }}
                  />
                </span>
                <span className="nav-item-label">Azkar & Duas</span>
              </>
            )}
          </NavLink>
        </div>

        {/* Section 2: COMPANION & FEATURES */}
        <div className="nav-section">
          <span
            className="nav-section-title"
            style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              letterSpacing: '0.12em',
              color: colors.sectionTitle,
              paddingLeft: 'var(--space-3)',
              marginBottom: 6,
              textTransform: 'uppercase',
              fontFamily: helveticaFont,
            }}
          >
            FEATURES
          </span>
          {companionNav.map((item) => {
            const Icon = item.icon;
            const isHovered = hoveredPath === item.path;
            const isActive = isCompanionItemActive(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={item.label}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onMouseEnter={() => setHoveredPath(item.path)}
                onMouseLeave={() => setHoveredPath(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '9px 14px',
                  borderRadius: 24,
                  fontSize: '0.88rem',
                  fontWeight: isActive ? 700 : 500,
                  backgroundColor: isActive
                    ? colors.itemActiveBg
                    : isHovered
                      ? colors.itemHoverBg
                      : 'transparent',
                  color: isActive
                    ? colors.itemActiveText
                    : isHovered
                      ? colors.itemHoverText
                      : colors.itemInactiveText,
                  boxShadow: isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                  marginBottom: 2,
                  fontFamily: helveticaFont,
                }}
              >
                <span className="nav-item-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon
                    size={18}
                    strokeWidth={isActive ? 2.4 : 2.0}
                    style={{
                      color: isActive
                        ? colors.itemActiveIcon
                        : isHovered
                          ? colors.itemHoverText
                          : colors.itemInactiveIcon,
                      transition: 'color 0.15s ease',
                    }}
                  />
                </span>
                <span className="nav-item-label" style={{ flex: 1 }}>{item.label}</span>
                    {item.badge && (
                      <span
                        className="nav-item-badge"
                        style={{
                          fontSize: '0.62rem',
                          padding: '2px 7px',
                          borderRadius: 12,
                          fontWeight: 700,
                          fontFamily: helveticaFont,
                          backgroundColor:
                            item.badgeType === 'gold'
                              ? isDark
                                ? 'rgba(197, 160, 89, 0.22)'
                                : '#FEF3C7'
                              : isDark
                                ? 'rgba(30, 58, 47, 0.4)'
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

      {/* Sidebar Footer — Minimal Neumorphic Theme & Settings */}
      <div
        className="sidebar-footer"
        style={{
          padding: 'var(--space-3) var(--space-4)',
          borderTop: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: helveticaFont,
          flexShrink: 0,
          position: 'sticky',
          bottom: 0,
          backgroundColor: colors.bg,
          zIndex: 10,
        }}
      >
        <NavLink
          to="/settings"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 10px',
            borderRadius: 16,
            color: colors.itemInactiveText,
            fontSize: '0.8rem',
            textDecoration: 'none',
            fontWeight: 600,
            fontFamily: helveticaFont,
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = colors.itemHoverText;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = colors.itemInactiveText;
          }}
        >
          <Settings size={15} strokeWidth={2.2} style={{ color: colors.itemInactiveIcon, flexShrink: 0 }} />
          <span className="sidebar-footer-settings-text">Settings</span>
        </NavLink>

        <button
          onClick={toggleTheme}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(30, 58, 47, 0.08)',
            border: 'none',
            color: colors.itemInactiveText,
            cursor: 'pointer',
            boxShadow: 'var(--neu-shadow-raised-sm)',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = isDark
              ? 'rgba(255, 255, 255, 0.14)'
              : 'rgba(30, 58, 47, 0.14)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = isDark
              ? 'rgba(255, 255, 255, 0.08)'
              : 'rgba(30, 58, 47, 0.08)';
          }}
        >
          {isDark ? <Sun size={15} strokeWidth={2.2} /> : <Moon size={15} strokeWidth={2.2} />}
        </button>
      </div>
    </aside>
  );
};
