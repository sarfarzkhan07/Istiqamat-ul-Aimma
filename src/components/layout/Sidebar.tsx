import React, { useState } from 'react';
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

  // Dropdown states - Closed by default per specifications
  const [isNamazOpen, setIsNamazOpen] = useState(false);
  const [isSpecialSurahOpen, setIsSpecialSurahOpen] = useState(false);

  // Namaz Dropdown Items (4 Prayer pages line-wise, then Jumu'ah Specials last)
  const namazNavItems = [
    { path: '/prayer-times', label: 'Prayer Times', icon: Clock },
    { path: '/tracker', label: 'Namaz Tracker', icon: CheckSquare },
    { path: '/history', label: 'Prayer History', icon: BarChart3 },
    { path: '/qaza', label: 'Qaza Namaz', icon: RotateCcw },
    { path: '/jumuah', label: "Jumu'ah Specials", icon: Users },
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
      icon: Star,
      badge: '99 Names',
      badgeType: 'gold' as const,
    },
    { path: '/calendar', label: 'Islamic Calendar', icon: Calendar },
    { path: '/ramadan', label: 'Ramadan Portal', icon: Sun },
  ];

  const helveticaFont = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  // Harmonious theme palette matching the website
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
    dropdownSubBorder: 'var(--border-subtle)',
  };

  const isNamazSubItemActive = (subPath: string) => {
    const currentPath = location.pathname;
    const searchParams = new URLSearchParams(location.search);
    const tab = searchParams.get('tab');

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
    if (subPath === '/jumuah') {
      return currentPath === '/jumuah';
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
      {/* Sidebar Header - Semantic container preserved for tests */}
      <div
        className="sidebar-header"
        style={{
          display: 'none',
          padding: 0,
          margin: 0,
          height: 0,
          minHeight: 0,
        }}
      >
        <div className="sidebar-brand-wrapper" style={{ display: 'none' }}>
          <div className="sidebar-brand-logo-badge" style={{ display: 'none' }} />
          <div className="sidebar-brand-text" aria-hidden="true" style={{ display: 'none' }} />
        </div>
      </div>

      {/* Navigation Groups */}
      <div
        className="sidebar-nav"
        style={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Section 1: DAILY PRACTICE */}
        <div className="nav-section">
          <span
            className="nav-section-title"
            style={{
              fontFamily: helveticaFont,
            }}
          >
            DAILY PRACTICE
          </span>

          {/* 1. Dashboard */}
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onMouseEnter={() => setHoveredPath('/')}
            onMouseLeave={() => setHoveredPath(null)}
            style={{ fontFamily: helveticaFont }}
          >
            {({ isActive }) => (
              <>
                <span className="nav-item-icon">
                  <Home
                    size={19}
                    strokeWidth={isActive ? 2.4 : 2.0}
                  />
                </span>
                <span className="nav-item-label">Dashboard</span>
              </>
            )}
          </NavLink>

          {/* 2. Namaz Dropdown (Tracker, Prayer Times, Jumu'ah, Qaza, History) */}
          <div className="nav-dropdown-group">
            <button
              type="button"
              onClick={() => setIsNamazOpen((prev) => !prev)}
              className={`nav-item nav-dropdown-trigger ${isNamazActive && !isNamazOpen ? 'active' : ''} ${isNamazOpen ? 'open' : ''}`}
              aria-expanded={isNamazOpen}
              onMouseEnter={() => setHoveredPath('dropdown-namaz')}
              onMouseLeave={() => setHoveredPath(null)}
              style={{ fontFamily: helveticaFont }}
            >
              <span className="nav-item-icon">
                <Clock
                  size={19}
                  strokeWidth={isNamazActive || isNamazOpen ? 2.4 : 2.0}
                />
              </span>
              <span className="nav-item-label" style={{ flex: 1 }}>Namaz</span>
              <span className="nav-dropdown-chevron">
                {isNamazOpen ? <ChevronUp size={15} strokeWidth={2.4} /> : <ChevronDown size={15} strokeWidth={2.4} />}
              </span>
            </button>

            {/* Namaz Sub-items */}
            {isNamazOpen && (
              <div className="nav-sub-menu">
                {namazNavItems.map((subItem) => {
                  const SubIcon = subItem.icon;
                  const isActive = isNamazSubItemActive(subItem.path);

                  return (
                    <Link
                      key={subItem.path}
                      to={subItem.path}
                      className={`nav-sub-item ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setHoveredPath(subItem.path)}
                      onMouseLeave={() => setHoveredPath(null)}
                      style={{ fontFamily: helveticaFont }}
                    >
                      <SubIcon
                        size={16}
                        strokeWidth={isActive ? 2.4 : 2.0}
                        style={{ flexShrink: 0 }}
                      />
                      <span style={{ whiteSpace: 'nowrap' }}>{subItem.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Holy Quran */}
          <NavLink
            to="/quran"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onMouseEnter={() => setHoveredPath('/quran')}
            onMouseLeave={() => setHoveredPath(null)}
            style={{ fontFamily: helveticaFont }}
          >
            {({ isActive }) => (
              <>
                <span className="nav-item-icon">
                  <BookOpen
                    size={19}
                    strokeWidth={isActive ? 2.4 : 2.0}
                  />
                </span>
                <span className="nav-item-label">Holy Quran</span>
              </>
            )}
          </NavLink>

          {/* 4. Special Surah Dropdown (Surah Al-Mulk, Surah Al-Kahf) */}
          <div className="nav-dropdown-group">
            <button
              type="button"
              onClick={() => setIsSpecialSurahOpen((prev) => !prev)}
              className={`nav-item nav-dropdown-trigger ${isSpecialSurahActive && !isSpecialSurahOpen ? 'active' : ''} ${isSpecialSurahOpen ? 'open' : ''}`}
              aria-expanded={isSpecialSurahOpen}
              onMouseEnter={() => setHoveredPath('dropdown-surah')}
              onMouseLeave={() => setHoveredPath(null)}
              style={{ fontFamily: helveticaFont }}
            >
              <span className="nav-item-icon">
                <Moon
                  size={19}
                  strokeWidth={isSpecialSurahActive || isSpecialSurahOpen ? 2.4 : 2.0}
                />
              </span>
              <span className="nav-item-label" style={{ flex: 1 }}>Special Surah</span>
              <span className="nav-dropdown-chevron">
                {isSpecialSurahOpen ? <ChevronUp size={15} strokeWidth={2.4} /> : <ChevronDown size={15} strokeWidth={2.4} />}
              </span>
            </button>

            {/* Special Surah Sub-items */}
            {isSpecialSurahOpen && (
              <div className="nav-sub-menu">
                {specialSurahNavItems.map((subItem) => {
                  const SubIcon = subItem.icon;

                  return (
                    <NavLink
                      key={subItem.path}
                      to={subItem.path}
                      className={({ isActive }) => `nav-sub-item ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setHoveredPath(subItem.path)}
                      onMouseLeave={() => setHoveredPath(null)}
                      style={{ fontFamily: helveticaFont }}
                    >
                      {({ isActive }) => (
                        <>
                          <SubIcon
                            size={16}
                            strokeWidth={isActive ? 2.4 : 2.0}
                            style={{ flexShrink: 0 }}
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
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onMouseEnter={() => setHoveredPath('/library')}
            onMouseLeave={() => setHoveredPath(null)}
            style={{ fontFamily: helveticaFont }}
          >
            {({ isActive }) => (
              <>
                <span className="nav-item-icon">
                  <Library
                    size={19}
                    strokeWidth={isActive ? 2.4 : 2.0}
                  />
                </span>
                <span className="nav-item-label">Islamic Library</span>
              </>
            )}
          </NavLink>

          {/* 6. Azkar & Duas */}
          <NavLink
            to="/azkar"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onMouseEnter={() => setHoveredPath('/azkar')}
            onMouseLeave={() => setHoveredPath(null)}
            style={{ fontFamily: helveticaFont }}
          >
            {({ isActive }) => (
              <>
                <span className="nav-item-icon">
                  <Heart
                    size={19}
                    strokeWidth={isActive ? 2.4 : 2.0}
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
              fontFamily: helveticaFont,
            }}
          >
            FEATURES
          </span>
          {companionNav.map((item) => {
            const Icon = item.icon;
            const isActive = isCompanionItemActive(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onMouseEnter={() => setHoveredPath(item.path)}
                onMouseLeave={() => setHoveredPath(null)}
                style={{ fontFamily: helveticaFont }}
              >
                <span className="nav-item-icon">
                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.4 : 2.0}
                  />
                </span>
                <span
                  className="nav-item-label"
                  style={{
                    whiteSpace: 'nowrap',
                    letterSpacing: '-0.01em',
                    marginRight: 10,
                  }}
                >
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className="nav-item-badge"
                    style={{
                      fontSize: '0.62rem',
                      padding: '2px 8px',
                      borderRadius: 10,
                      fontWeight: 700,
                      fontFamily: helveticaFont,
                      flexShrink: 0,
                      marginLeft: 'auto',
                      whiteSpace: 'nowrap',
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

      {/* Sidebar Footer - Minimal Neumorphic Theme & Settings */}
      <div className="sidebar-footer">
        <NavLink
          to="/settings"
          className="sidebar-footer-settings-btn"
          aria-label="Settings"
          style={{ fontFamily: helveticaFont }}
        >
          <Settings size={18} strokeWidth={2.2} />
          <span className="sidebar-footer-settings-text">Settings</span>
        </NavLink>

        <button
          onClick={toggleTheme}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          className="sidebar-footer-theme-btn"
        >
          {isDark ? <Sun size={18} strokeWidth={2.2} /> : <Moon size={18} strokeWidth={2.2} />}
        </button>
      </div>
    </aside>
  );
};
