import React, { useState } from 'react';
import { NextPrayerHero } from '../../components/prayer/NextPrayerHero';
import { LocationPermissionBanner } from '../../components/common/LocationPermissionBanner.js';
import { LocationPickerModal } from '../../components/common/LocationPickerModal.js';
import { usePrayerTimes } from '../../hooks/usePrayerTimes.js';
import { DailyHadithCard } from '../../components/dashboard/DailyHadithCard';
import { DailyNamazTrackerWidget } from '../../components/dashboard/DailyNamazTrackerWidget';
import { DigitalTasbihWidget } from '../../components/dashboard/DigitalTasbihWidget';
import { SurahAlMulkWidget } from '../../components/dashboard/SurahAlMulkWidget';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { timetable, displayName } = usePrayerTimes();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  return (
    <div className="dashboard-main-stack">
      {/* 1. Location Access Permission Banner */}
      <LocationPermissionBanner onOpenManualPicker={() => setIsLocationModalOpen(true)} />

      {/* 2. Hero Prayer Section with Countdown and 6-Prayer Ribbon */}
      <NextPrayerHero
        timetable={timetable}
        locationName={displayName || `${timetable.location.city}, ${timetable.location.country}`}
        onOpenLocationPicker={() => setIsLocationModalOpen(true)}
      />

      {/* 3. Authentic Hadith of the Day Card (Sahih al-Bukhari) */}
      <DailyHadithCard />

      {/* 4. Bottom 3-Column Interactive Practice Grid - Uniform balanced cards across all devices */}
      <div className="dashboard-practice-grid">
        <DailyNamazTrackerWidget />
        <DigitalTasbihWidget />
        <SurahAlMulkWidget />
      </div>

      {/* Quick Companion Shortcuts & Unified Footer */}
      <footer
        className="dashboard-footer-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          padding: '16px 20px',
          marginTop: 10,
          backgroundColor: 'var(--bg-card)',
          borderRadius: 'var(--radius-xl, 16px)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--neu-shadow-raised-sm)',
          fontSize: '0.8rem',
        }}
      >
        {/* Quick Access Capsule Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              flexShrink: 0,
            }}
          >
            Quick Access:
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {[
              { label: 'Prayer Times', to: '/prayer-times' },
              { label: 'Noble Quran', to: '/quran' },
              { label: 'Surah Al-Mulk', to: '/surah-al-mulk' },
              { label: 'Azkar & Duas', to: '/azkar' },
              { label: 'Qaza-e-Umri Manager', to: '/qaza' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  padding: '4px 12px',
                  borderRadius: 9999,
                  backgroundColor: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  fontSize: '0.76rem',
                  textDecoration: 'none',
                  transition: 'all 0.18s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, backgroundColor: 'var(--border-subtle)', width: '100%' }} />

        {/* Footer Meta Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            color: 'var(--text-muted)',
            fontSize: '0.76rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 800, color: 'var(--brand-primary)', fontSize: '0.82rem' }}>
              Istiqamat ul Aimma
            </span>
            <span style={{ opacity: 0.5 }}>-</span>
            <span>Guided by the Four Imams, refined for a disciplined life</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Link to="/settings" style={{ color: 'inherit', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', padding: '4px 0', margin: '-4px 0' }}>
              Privacy
            </Link>
            <span style={{ opacity: 0.5 }}>•</span>
            <Link to="/settings" style={{ color: 'inherit', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', padding: '4px 0', margin: '-4px 0' }}>
              Calculation Methods
            </Link>
            <span style={{ opacity: 0.5 }}>•</span>
            <Link to="/settings" style={{ color: 'inherit', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', padding: '4px 0', margin: '-4px 0' }}>
              Report an Issue
            </Link>
            <span style={{ opacity: 0.5 }}>•</span>
            <span style={{ color: 'var(--brand-primary)', fontWeight: 700 }}>
              Fiqh: Hanafi / MWL Timings
            </span>
          </div>
        </div>
      </footer>

      {/* Global Location Picker Modal */}
      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />
    </div>
  );
};
