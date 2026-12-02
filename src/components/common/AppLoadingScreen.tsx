'use client';

import React from 'react';

interface AppLoadingScreenProps {
  message?: string;
}

export const AppLoadingScreen: React.FC<AppLoadingScreenProps> = ({
  message = 'Loading...',
}) => {
  return (
    <div className="sanctuary-loader-backdrop" role="status" aria-live="polite">
      <div className="sanctuary-loader-card">
        <div className="sanctuary-loader-arch-line" aria-hidden="true" />

        <p className="sanctuary-loader-bismillah" dir="rtl" lang="ar" aria-hidden="true">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>

        <p className="sanctuary-loader-title">Istiqamat ul Aimma</p>
        <p className="sanctuary-loader-subtitle">
          Guided by the Four Imams, refined for a disciplined life
        </p>

        <div className="sanctuary-loader-track" aria-hidden="true">
          <div className="sanctuary-loader-bar" />
        </div>

        <span className="sanctuary-loader-status">{message}</span>
      </div>
    </div>
  );
};