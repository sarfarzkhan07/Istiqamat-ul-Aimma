import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from '../components/layout';
import { DashboardPage, RamadanPage } from '../views';

const PrayerTimesPage = React.lazy(() =>
  import('../views/PrayerTimes/PrayerTimesPage').then((m) => ({ default: m.PrayerTimesPage }))
);
const TrackerPage = React.lazy(() =>
  import('../views/Tracker/TrackerPage').then((m) => ({ default: m.TrackerPage }))
);
const QazaPage = React.lazy(() =>
  import('../views/Qaza/QazaPage').then((m) => ({ default: m.QazaPage }))
);
const HistoryPage = React.lazy(() =>
  import('../views/History/HistoryPage').then((m) => ({ default: m.HistoryPage }))
);
const NotificationsPage = React.lazy(() =>
  import('../views/Notifications/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const SurahAlMulkPage = React.lazy(() =>
  import('../views/SurahAlMulk/SurahAlMulkPage').then((m) => ({ default: m.SurahAlMulkPage }))
);
const QuranPage = React.lazy(() =>
  import('../views/Quran/QuranPage').then((m) => ({ default: m.QuranPage }))
);
const AzkarPage = React.lazy(() =>
  import('../views/Azkar/AzkarPage').then((m) => ({ default: m.AzkarPage }))
);
const CalendarPage = React.lazy(() =>
  import('../views/Calendar/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const JumuahPage = React.lazy(() =>
  import('../views/Jumuah/JumuahPage').then((m) => ({ default: m.JumuahPage }))
);
const AsmaUlHusnaPage = React.lazy(() =>
  import('../views/Names/AsmaUlHusnaPage').then((m) => ({ default: m.AsmaUlHusnaPage }))
);
const SettingsPage = React.lazy(() =>
  import('../views/Settings/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const LibraryPage = React.lazy(() =>
  import('../views/Library/LibraryPage').then((m) => ({ default: m.LibraryPage }))
);
const BookDetailPage = React.lazy(() =>
  import('../views/Library/BookDetailPage').then((m) => ({ default: m.BookDetailPage }))
);
const BookReaderPage = React.lazy(() =>
  import('../views/Library/BookReaderPage').then((m) => ({ default: m.BookReaderPage }))
);
const PostBookPage = React.lazy(() =>
  import('../views/Library/PostBookPage').then((m) => ({ default: m.PostBookPage }))
);

export const AppRoutes: React.FC = () => {
  return (
    <React.Suspense fallback={null}>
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
    </React.Suspense>
  );
};