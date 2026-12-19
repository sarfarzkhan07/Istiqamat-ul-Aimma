import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { BackArrowButton } from '../../components/common/BackArrowButton';
import { useSettingsStore } from '../../stores/useSettingsStore.js';
import { useLocationStore } from '../../stores/useLocationStore.js';
import { useThemeStore } from '../../stores/useThemeStore.js';
import { useCentralHijriDate } from '../../hooks/useCentralHijriDate.js';
import { HIJRI_MONTHS } from '../../utils/hijriCalendar.js';
import { LocationPickerModal } from '../../components/common/LocationPickerModal.js';
import { requireAuth } from '../../utils/requireAuth.js';
import {
  MapPin,
  Moon,
  Sun,
  Clock,
  Check,
  RefreshCw,
  Search,
  Bell,
  Calendar,
  Compass,
  ChevronRight,
} from 'lucide-react';
import { CalculationMethod, SunniMadhhab } from '../../core/prayerEngine/types.js';

export const SettingsPage: React.FC = () => {
  const {
    madhhab,
    setMadhhab,
    calculationMethod,
    setCalculationMethod,
    timeFormat,
    setTimeFormat,
    hijriMode,
    setHijriMode,
    hijriAdjustment,
    setHijriAdjustment,
    manualHijriDate,
    setManualHijriDate,
    resetHijriToAutomatic,
  } = useSettingsStore();

  const {
    city,
    state: regionState,
    country,
    displayName,
    isAutoDetected,
    status: locationStatus,
    refreshLocation,
  } = useLocationStore();

  const currentActiveHijri = useCentralHijriDate();

  const [manualDay, setManualDay] = useState(manualHijriDate?.day || 1);
  const [manualMonth, setManualMonth] = useState(manualHijriDate?.month || 1);
  const [manualYear, setManualYear] = useState(manualHijriDate?.year || 1448);

  useEffect(() => {
    if (manualHijriDate) {
      setManualDay(manualHijriDate.day);
      setManualMonth(manualHijriDate.month);
      setManualYear(manualHijriDate.year);
    }
  }, [manualHijriDate]);

  const { theme, setTheme } = useThemeStore();
  const [saveToast, setSaveToast] = useState(false);
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);

  const isLocating = locationStatus === 'detecting';

  const triggerSaveToast = () => {
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2200);
  };

  const handleRefreshLocation = async () => {
    requireAuth(async () => {
      const ok = await refreshLocation();
      if (ok) triggerSaveToast();
    });
  };

  const cleanLocationTitle =
    city && country
      ? [city, regionState, country].filter(Boolean).join(', ')
      : displayName || 'Select your city';

  return (
    <div className="settings-compact-root">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <BackArrowButton to="/" label="Home" title="Back to Dashboard" />
      </div>
      {saveToast && (
        <div className="settings-toast" role="status">
          <Check size={16} />
          <span>Settings updated</span>
        </div>
      )}

      {/* Brand Header */}
      <Card className="settings-section-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              width: 52,
              height: 64,
              borderRadius: 12,
              overflow: 'hidden',
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#eaf0ec',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <img
              src="/og-image.jpg"
              alt="Istiqamat ul Aimma logo"
              width={52}
              height={64}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                transform: 'scale(1.42)',
                display: 'block',
              }}
            />
          </span>
          <div style={{ minWidth: 0 }}>
            <h2
              style={{
                margin: 0,
                fontSize: '1.35rem',
                fontWeight: 700,
                letterSpacing: -0.3,
                color: 'var(--text-primary)',
                lineHeight: 1.2,
              }}
            >
              Istiqamat <span style={{ color: 'var(--brand-gold)', fontWeight: 800 }}>ul Aimma</span>
            </h2>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
                lineHeight: 1.4,
              }}
            >
              Guided by the Four Imams, refined for a disciplined life
            </p>
          </div>
        </div>
      </Card>

      {/* 1. Location */}
      <Card className="settings-section-card">
        <div className="settings-row-header">
          <div className="settings-title-group">
            <MapPin size={18} className="settings-icon-emerald" />
            <h3 className="settings-section-title">Location</h3>
          </div>
          <Badge variant={isAutoDetected ? 'emerald' : 'gray'}>
            {isAutoDetected ? 'Auto GPS' : 'Selected City'}
          </Badge>
        </div>

        <div className="settings-location-bar">
          <div className="settings-location-name">{cleanLocationTitle}</div>
          <div className="settings-btn-group">
            <Button
              variant="primary"
              size="sm"
              isLoading={isLocating}
              icon={<RefreshCw size={14} className={isLocating ? 'animate-spin' : ''} />}
              onClick={handleRefreshLocation}
            >
              {isLocating ? 'Detecting...' : 'Auto Detect'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Search size={14} />}
              onClick={() => setIsCityModalOpen(true)}
            >
              Change City
            </Button>
          </div>
        </div>
      </Card>

      {/* 2. Prayer Time Calculation */}
      <Card className="settings-section-card">
        <div className="settings-row-header">
          <div className="settings-title-group">
            <Compass size={18} className="settings-icon-emerald" />
            <h3 className="settings-section-title">Prayer Time Calculation</h3>
          </div>
        </div>

        <div className="settings-two-col">
          <div className="settings-field">
            <label className="settings-field-label">Asr Juristic Method</label>
            <div className="settings-segmented">
              {(['hanafi', 'shafii'] as SunniMadhhab[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`settings-seg-btn ${madhhab === m ? 'is-active' : ''}`}
                  onClick={() => {
                    requireAuth(() => {
                      setMadhhab(m);
                      triggerSaveToast();
                    });
                  }}
                >
                  {m === 'hanafi' ? 'Hanafi' : "Shafi'i"}
                </button>
              ))}
            </div>
          </div>

          <div className="settings-field">
            <label htmlFor="calc-method-select" className="settings-field-label">
              Calculation Authority
            </label>
            <select
              id="calc-method-select"
              className="settings-select"
              value={calculationMethod}
              onChange={(e) => {
                const val = e.target.value as CalculationMethod;
                requireAuth(() => {
                  setCalculationMethod(val);
                  triggerSaveToast();
                });
              }}
            >
              <option value="Karachi">Karachi (South Asia)</option>
              <option value="MWL">Muslim World League</option>
              <option value="ISNA">ISNA (North America)</option>
              <option value="UmmAlQura">Umm al-Qura (Makkah)</option>
              <option value="Egypt">Egyptian General Authority</option>
              <option value="Tehran">University of Tehran</option>
              <option value="Gulf">Gulf / UAE</option>
              <option value="Moonsighting">Moonsighting Committee</option>
            </select>
          </div>
        </div>
      </Card>

      {/* 3. Islamic / Hijri Date */}
      <Card className="settings-section-card">
        <div className="settings-row-header">
          <div className="settings-title-group">
            <Calendar size={18} className="settings-icon-gold" />
            <h3 className="settings-section-title">Islamic Date</h3>
          </div>
          <Badge variant={hijriMode === 'automatic' ? 'emerald' : 'gold'}>
            {currentActiveHijri.formatted}
          </Badge>
        </div>

        <div className="settings-two-col">
          <div className="settings-field">
            <label className="settings-field-label">Date Mode</label>
            <div className="settings-segmented">
              <button
                type="button"
                className={`settings-seg-btn ${hijriMode === 'automatic' ? 'is-active' : ''}`}
                onClick={() => {
                  requireAuth(() => {
                    setHijriMode('automatic');
                    triggerSaveToast();
                  });
                }}
              >
                Automatic
              </button>
              <button
                type="button"
                className={`settings-seg-btn ${hijriMode === 'manual' ? 'is-active' : ''}`}
                onClick={() => {
                  requireAuth(() => {
                    setHijriMode('manual');
                    triggerSaveToast();
                  });
                }}
              >
                Manual
              </button>
            </div>
          </div>

          {hijriMode === 'automatic' && (
            <div className="settings-field">
              <label className="settings-field-label">Moon Adjustment (Updates at Maghrib)</label>
              <div className="settings-segmented">
                {[-1, 0, 1].map((adj) => (
                  <button
                    key={adj}
                    type="button"
                    className={`settings-seg-btn ${hijriAdjustment === adj ? 'is-active' : ''}`}
                    onClick={() => {
                      requireAuth(() => {
                        setHijriAdjustment(adj);
                        triggerSaveToast();
                      });
                    }}
                  >
                    {adj > 0 ? `+${adj} Day` : adj < 0 ? `${adj} Day` : 'Default'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {hijriMode === 'manual' && (
          <div className="settings-manual-hijri">
            <div className="settings-manual-hijri-fields">
              <select
                className="settings-select"
                value={manualDay}
                aria-label="Hijri Day"
                onChange={(e) => setManualDay(parseInt(e.target.value, 10))}
              >
                {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    Day {d}
                  </option>
                ))}
              </select>

              <select
                className="settings-select"
                value={manualMonth}
                aria-label="Hijri Month"
                onChange={(e) => setManualMonth(parseInt(e.target.value, 10))}
              >
                {HIJRI_MONTHS.map((m) => (
                  <option key={m.number} value={m.number}>
                    {m.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                className="settings-select"
                min={1400}
                max={1500}
                value={manualYear}
                aria-label="Hijri Year"
                onChange={(e) => setManualYear(parseInt(e.target.value, 10) || 1448)}
              />
            </div>

            <div className="settings-btn-group">
              <Button
                variant="primary"
                size="sm"
                icon={<Check size={14} />}
                onClick={() => {
                  setManualHijriDate({ day: manualDay, month: manualMonth, year: manualYear });
                  triggerSaveToast();
                }}
              >
                Save Date
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  resetHijriToAutomatic();
                  triggerSaveToast();
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* 4. Display & Azaan Notifications */}
      <Card className="settings-section-card">
        <div className="settings-row-header">
          <div className="settings-title-group">
            {theme === 'dark' ? (
              <Moon size={18} className="settings-icon-gold" />
            ) : (
              <Sun size={18} className="settings-icon-gold" />
            )}
            <h3 className="settings-section-title">Appearance &amp; Alerts</h3>
          </div>
        </div>

        <div className="settings-two-col">
          <div className="settings-field">
            <label className="settings-field-label">Theme</label>
            <div className="settings-segmented">
              <button
                type="button"
                className={`settings-seg-btn ${theme === 'light' ? 'is-active' : ''}`}
                onClick={() => {
                  requireAuth(() => {
                    setTheme('light');
                    triggerSaveToast();
                  });
                }}
              >
                <Sun size={14} /> Light
              </button>
              <button
                type="button"
                className={`settings-seg-btn ${theme === 'dark' ? 'is-active' : ''}`}
                onClick={() => {
                  requireAuth(() => {
                    setTheme('dark');
                    triggerSaveToast();
                  });
                }}
              >
                <Moon size={14} /> Dark
              </button>
            </div>
          </div>

          <div className="settings-field">
            <label className="settings-field-label">Time Format</label>
            <div className="settings-segmented">
              <button
                type="button"
                className={`settings-seg-btn ${timeFormat === '12h' ? 'is-active' : ''}`}
                onClick={() => {
                  requireAuth(() => {
                    setTimeFormat('12h');
                    triggerSaveToast();
                  });
                }}
              >
                <Clock size={14} /> 12-Hour
              </button>
              <button
                type="button"
                className={`settings-seg-btn ${timeFormat === '24h' ? 'is-active' : ''}`}
                onClick={() => {
                  requireAuth(() => {
                    setTimeFormat('24h');
                    triggerSaveToast();
                  });
                }}
              >
                <Clock size={14} /> 24-Hour
              </button>
            </div>
          </div>
        </div>

        <Link to="/notifications" className="settings-azaan-link">
          <div className="settings-title-group">
            <Bell size={16} className="settings-icon-emerald" />
            <span>Azaan &amp; Notification Preferences</span>
          </div>
          <ChevronRight size={16} />
        </Link>
      </Card>

      <LocationPickerModal
        isOpen={isCityModalOpen}
        onClose={() => setIsCityModalOpen(false)}
      />
    </div>
  );
};
