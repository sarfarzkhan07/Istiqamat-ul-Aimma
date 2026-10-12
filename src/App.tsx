import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes/AppRoutes';
import { useThemeStore } from './stores/useThemeStore';
import { azaanScheduler } from './core/azaan/azaanScheduler';
import { useLocationStore } from './stores/useLocationStore';

export const App: React.FC = () => {
  const { theme } = useThemeStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Initialize automated Azaan & 15-minute Islamic reminder scheduler
  useEffect(() => {
    azaanScheduler.init();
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
    </BrowserRouter>
  );
};

export default App;
