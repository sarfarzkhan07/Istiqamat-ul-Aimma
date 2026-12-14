'use client';

import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AppLoadingScreen } from '../components/common/AppLoadingScreen';

const DynamicApp = dynamic(() => import('../App'), {
  ssr: false,
  loading: () => <AppLoadingScreen />,
});

const DynamicAppForShell = dynamic(
  async () => {
    const mod = await import('../App');
    const LoadedApp = mod.default;
    return function HydratedShellApp({ onReady }: { onReady: () => void }) {
      useLayoutEffect(() => {
        onReady();
      }, [onReady]);
      return <LoadedApp />;
    };
  },
  {
    ssr: false,
    loading: () => null,
  }
);

const MIN_SPLASH_MS = 0;
const FADE_OUT_MS = 220;

interface ClientAppProps {
  serverShell?: React.ReactNode;
}

export default function ClientApp({ serverShell }: ClientAppProps = {}) {
  const [shellVisible, setShellVisible] = useState(Boolean(serverShell));
  const [appReady, setAppReady] = useState(false);
  const [minDelayPassed, setMinDelayPassed] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [showSplash, setShowSplash] = useState(!serverShell);

  const handleShellReady = useCallback(() => {
    setShellVisible(false);
  }, []);

  useEffect(() => {
    if (serverShell) return;
    setAppReady(true);
    const timer = setTimeout(() => {
      setMinDelayPassed(true);
    }, MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, [serverShell]);

  useEffect(() => {
    if (serverShell) return;
    if (appReady && minDelayPassed && showSplash) {
      setFadingOut(true);
      const fadeTimer = setTimeout(() => {
        setShowSplash(false);
      }, FADE_OUT_MS);
      return () => clearTimeout(fadeTimer);
    }
  }, [serverShell, appReady, minDelayPassed, showSplash]);

  if (serverShell) {
    return (
      <>
        {shellVisible && serverShell}
        <DynamicAppForShell onReady={handleShellReady} />
      </>
    );
  }

  return (
    <>
      <DynamicApp />
      {showSplash && (
        <div
          className={`sanctuary-splash-overlay ${fadingOut ? 'is-fading-out' : ''}`}
          aria-hidden={!showSplash}
        >
          <AppLoadingScreen />
        </div>
      )}
    </>
  );
}
