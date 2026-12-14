'use client';

import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AppLoadingScreen } from '../components/common/AppLoadingScreen';

const DynamicApp = dynamic(() => import('../App'), {
  ssr: false,
  loading: () => <AppLoadingScreen />,
});

const DynamicAppForShell = dynamic(
  () =>
    import('../App').then((mod) => {
      const LoadedApp = mod.default;
      const AppWithMountSignal: React.FC<{ onMounted: () => void }> = ({ onMounted }) => {
        useLayoutEffect(() => {
          onMounted();
        }, [onMounted]);
        return <LoadedApp />;
      };
      return AppWithMountSignal;
    }),
  { ssr: false }
);

const MIN_SPLASH_MS = 0;
const FADE_OUT_MS = 220;

interface ClientAppProps {
  serverShell?: React.ReactNode;
}

function ClientAppWithSplash() {
  const [appReady, setAppReady] = useState(false);
  const [minDelayPassed, setMinDelayPassed] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    setAppReady(true);
    const timer = setTimeout(() => {
      setMinDelayPassed(true);
    }, MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (appReady && minDelayPassed && showSplash) {
      setFadingOut(true);
      const fadeTimer = setTimeout(() => {
        setShowSplash(false);
      }, FADE_OUT_MS);
      return () => clearTimeout(fadeTimer);
    }
  }, [appReady, minDelayPassed, showSplash]);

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

function ClientAppWithServerShell({ serverShell }: { serverShell: React.ReactNode }) {
  const [appMounted, setAppMounted] = useState(false);
  const handleMounted = useCallback(() => {
    setAppMounted(true);
  }, []);

  return (
    <>
      {!appMounted && serverShell}
      <DynamicAppForShell onMounted={handleMounted} />
    </>
  );
}

export default function ClientApp({ serverShell }: ClientAppProps = {}) {
  if (serverShell) {
    return <ClientAppWithServerShell serverShell={serverShell} />;
  }
  return <ClientAppWithSplash />;
}
