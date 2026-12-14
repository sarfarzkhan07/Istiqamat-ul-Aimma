import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes/AppRoutes';
import { useThemeStore } from './stores/useThemeStore';
import { azaanScheduler } from './core/azaan/azaanScheduler';
import { useLocationStore } from './stores/useLocationStore';
import { AzaanPlaybackOverlay } from './components/audio/AzaanPlaybackOverlay';
import { NightlyQazaReminderPopup } from './components/prayer/NightlyQazaReminderPopup';

export const App: React.FC = () => {
  const { theme } = useThemeStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Initialize automated Azaan & 15-minute Islamic reminder scheduler
  useEffect(() => {
    azaanScheduler.init();
    return () => {
      // Only tear down on true unmount (HMR / tab close)
      // azaanScheduler.destroy();
    };
  }, []);

  // Defer background IP/GPS location detection so it never competes with initial LCP render
  useEffect(() => {
    const loc = useLocationStore.getState();
    if (loc.isAutoDetected) return;

    const runDetection = () => {
      const current = useLocationStore.getState();
      if (!current.isAutoDetected) {
        current.detectLocation();
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | undefined;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(runDetection, { timeout: 3500 });
    } else {
      fallbackTimer = setTimeout(runDetection, 2500);
    }

    return () => {
      if (idleId !== undefined && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (fallbackTimer !== undefined) {
        clearTimeout(fallbackTimer);
      }
    };
  }, []);

  return (
    <BrowserRouter>
      <AppRoutes />
      {/* Global adhan / reminder playback banner - rendered on every route */}
      <AzaanPlaybackOverlay />
      <NightlyQazaReminderPopup />
    </BrowserRouter>
  );
};

export default App;