'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AppLoadingScreen } from '../components/common/AppLoadingScreen';

const DynamicApp = dynamic(() => import('../App'), {
  ssr: false,
  loading: () => <AppLoadingScreen />,
});

const MIN_SPLASH_MS = 1400;
const FADE_OUT_MS = 320;

export default function ClientApp() {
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
      {appReady && <DynamicApp />}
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
