import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from '../components/layout';
import {
  DashboardPage,
  PrayerTimesPage,
  TrackerPage,
  QazaPage,
  HistoryPage,
  NotificationsPage,
  SurahAlMulkPage,
  QuranPage,
  AzkarPage,
  CalendarPage,
  RamadanPage,
  JumuahPage,
  AsmaUlHusnaPage,
  SettingsPage,
  LibraryPage,
  BookDetailPage,
  BookReaderPage,
  PostBookPage,
} from '../views';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route element={<AppShell />}>
        {/* Primary Navigation Routes */}
        <Route path="/" element={<DashboardPage />} />
        
        {/* Prayer Hub & Direct Section Routes */}
        <Route path="/prayer-times" element={<PrayerTimesPage />} />
        <Route path="/tracker" element={<TrackerPage />} />
        <Route path="/qaza" element={<QazaPage />} />
        <Route path="/history" element={<HistoryPage />} />

        {/* Quran & Library Routes */}
        <Route path="/quran" element={<QuranPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/library/post" element={<PostBookPage />} />
        <Route path="/library/post-book" element={<PostBookPage />} />
        <Route path="/library/:bookId" element={<BookDetailPage />} />
        <Route path="/library/:bookId/read" element={<BookReaderPage />} />
        <Route path="/post-book" element={<Navigate to="/library/post" replace />} />
        <Route path="/books" element={<Navigate to="/library" replace />} />
        <Route path="/hadith" element={<Navigate to="/library" replace />} />
        
        {/* Azkar & Duas */}
        <Route path="/azkar" element={<AzkarPage />} />
        <Route path="/duas" element={<Navigate to="/azkar" replace />} />
        <Route path="/dua" element={<Navigate to="/azkar" replace />} />

        {/* Dedicated Islamic Names Routes */}
        <Route path="/allah-names" element={<AsmaUlHusnaPage />} />
        <Route path="/asma-ul-husna" element={<Navigate to="/allah-names" replace />} />
        <Route path="/prophet-names" element={<Navigate to="/allah-names?tab=prophet" replace />} />
        <Route path="/asma-e-mustafa" element={<Navigate to="/allah-names?tab=prophet" replace />} />

        {/* Secondary / Feature Routes */}
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/surah-al-mulk" element={<SurahAlMulkPage />} />
        <Route path="/surah-mulk" element={<Navigate to="/surah-al-mulk" replace />} />
        <Route path="/surah-al-kahf" element={<Navigate to="/quran?surah=18" replace />} />
        <Route path="/surah-kahf" element={<Navigate to="/quran?surah=18" replace />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/ramadan" element={<RamadanPage />} />
        <Route path="/jumuah" element={<JumuahPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        {/* Catch-all redirect to Dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};