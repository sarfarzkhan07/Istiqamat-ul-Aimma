import React from 'react';

export interface LoadingStateProps {
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ message = 'Loading...' }) => {
  return (
    <div className="state-container" style={{ padding: '48px 20px', textAlign: 'center' }}>
      <div className="sanctuary-loader-emblem" style={{ width: 56, height: 56, borderRadius: 16, margin: '0 auto 14px' }} aria-hidden="true">
        <svg viewBox="0 0 80 80" width="44" height="44" fill="none" xmlns="http://www.w3.org/2000/svg" className="sanctuary-loader-svg">
          <rect x="16" y="16" width="48" height="48" rx="4" stroke="currentColor" strokeWidth="1.8" className="sanctuary-svg-emerald" />
          <rect x="16" y="16" width="48" height="48" rx="4" transform="rotate(45 40 40)" stroke="currentColor" strokeWidth="1.8" className="sanctuary-svg-gold" />
          <path
            d="M44.5 32.5C40.4 32.5 37 35.9 37 40C37 44.1 40.4 47.5 44.5 47.5C46.4 47.5 48.1 46.8 49.4 45.6C46.7 46 44 43.8 44 40C44 36.2 46.7 34 49.4 34.4C48.1 33.2 46.4 32.5 44.5 32.5Z"
            fill="currentColor"
            className="sanctuary-svg-gold"
          />
        </svg>
      </div>
      <div className="sanctuary-loader-track" style={{ width: 130, margin: '0 auto 10px' }} aria-hidden="true">
        <div className="sanctuary-loader-bar" />
      </div>
      <p className="text-secondary font-medium" style={{ fontSize: '0.88rem', margin: 0 }}>{message}</p>
    </div>
  );
};
