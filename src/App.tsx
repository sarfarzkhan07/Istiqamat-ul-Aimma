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

  // On live website launch: automatically detect user location if not already auto-detected
  useEffect(() => {
    const loc = useLocationStore.getState();
    if (!loc.isAutoDetected) {
      loc.detectLocation();
    }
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