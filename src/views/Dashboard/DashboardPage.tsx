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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 24 }}>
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

      {/* 4. Bottom 3-Column Interactive Practice Grid — Uniform balanced cards across all devices */}
      <div className="dashboard-practice-grid">
        <DailyNamazTrackerWidget />
        <DigitalTasbihWidget />
        <SurahAlMulkWidget />
      </div>

      {/* Quick Companion Shortcuts */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 12,
          padding: '12px 18px',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 14,
          border: '1px solid var(--border-subtle)',
          fontSize: '0.82rem',
        }}
      >
        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Quick Access:</span>
        <Link to="/prayer-times" style={{ color: 'var(--brand-primary, #1E3A2F)', fontWeight: 500, textDecoration: 'none' }}>
          Prayer Times
        </Link>
        <span style={{ color: 'var(--text-muted)' }}>•</span>
        <Link to="/quran" style={{ color: '#1E3A2F', fontWeight: 500, textDecoration: 'none' }}>
          Noble Quran
        </Link>
        <span style={{ color: 'var(--text-muted)' }}>•</span>
        <Link to="/surah-al-mulk" style={{ color: '#1E3A2F', fontWeight: 500, textDecoration: 'none' }}>
          Surah Al-Mulk
        </Link>
        <span style={{ color: 'var(--text-muted)' }}>•</span>
        <Link to="/azkar" style={{ color: '#1E3A2F', fontWeight: 500, textDecoration: 'none' }}>
          Azkar & Duas
        </Link>
        <span style={{ color: 'var(--text-muted)' }}>•</span>
        <Link to="/qaza" style={{ color: '#1E3A2F', fontWeight: 500, textDecoration: 'none' }}>
          Qaza-e-Umri Manager
        </Link>
      </div>

      {/* 5. Sanctuary Dashboard Footer */}
      <footer
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          paddingTop: 16,
          marginTop: 8,
          borderTop: '1px solid var(--border-subtle)',
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
        }}
      >
        <div>
          <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Istiqamat ul Aimma</span>
          {' — '}
          <span>Guided by the Four Imams, refined for a disciplined life</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
          <Link to="/settings" style={{ color: 'inherit', textDecoration: 'none' }}>
            Privacy
          </Link>
          <span>•</span>
          <Link to="/settings" style={{ color: 'inherit', textDecoration: 'none' }}>
            Calculation Methods
          </Link>
          <span>•</span>
          <Link to="/settings" style={{ color: 'inherit', textDecoration: 'none' }}>
            Report an Issue
          </Link>
          <span>•</span>
          <span style={{ color: '#1E3A2F', fontWeight: 600 }}>Fiqh: Hanafi / MWL Timings</span>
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
