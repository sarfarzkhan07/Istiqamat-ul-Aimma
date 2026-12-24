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

  // On returning visits, wait ~2.5s then check browser permission.
  // Only refresh coordinates silently if permission is already "granted".
  useEffect(() => {
    const timer = setTimeout(() => {
      useLocationStore
        .getState()
        .silentRefreshIfGranted()
        .catch(() => {});
    }, 2500);

    return () => clearTimeout(timer);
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