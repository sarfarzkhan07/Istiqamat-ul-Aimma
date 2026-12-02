import React, { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNavigation } from './MobileNavigation';
import { GlobalQuranAudioController } from '../quran/GlobalQuranAudioController';
import { GlobalMiniQuranPlayer } from '../quran/GlobalMiniQuranPlayer';
import { GlobalMiniKanzulImanPlayer } from '../quran/GlobalMiniKanzulImanPlayer';

export const AppShell: React.FC = () => {
  const { pathname, search } = useLocation();
  const isReaderRoute = pathname.includes('/library/') && pathname.endsWith('/read');

  // Always start every newly opened page cleanly at the top (before paint / reader jump effects)
  useLayoutEffect(() => {
    if (isReaderRoute || typeof window === 'undefined') return;
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } catch {
      window.scrollTo(0, 0);
    }
  }, [pathname, search, isReaderRoute]);

  return (
    <div className="app-shell">
      <GlobalQuranAudioController />
      <Sidebar />

      <div className="main-wrapper">
        <Header />
        <main className="content-container">
          <React.Suspense
            fallback={
              <div className="state-container" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner" />
                <p className="text-secondary font-medium" style={{ marginTop: '12px' }}>Loading authentic resources...</p>
              </div>
            }
          >
            <Outlet />
          </React.Suspense>
        </main>
      </div>

      {/* 
        FIX: Wrapped both players in a single fixed container.
        This prevents them from overlapping each other or the mobile navigation.
        Ideally, in the future, you will build a single <GlobalAudioPlayer />.
      */}
      <div className="global-players-wrapper" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100, pointerEvents: 'none' }}>
        <div style={{ pointerEvents: 'auto' }}>
          <GlobalMiniQuranPlayer />
        </div>
        <div style={{ pointerEvents: 'auto' }}>
          <GlobalMiniKanzulImanPlayer />
        </div>
      </div>

      <MobileNavigation />
    </div>
  );
};