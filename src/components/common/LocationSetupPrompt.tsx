'use client';

import React from 'react';
import { MapPin, Navigation, RefreshCw, X } from 'lucide-react';
import { useLocationStore } from '../../stores/useLocationStore.js';

interface LocationSetupPromptProps {
  onOpenManualPicker: () => void;
}

export const LocationSetupPrompt: React.FC<LocationSetupPromptProps> = ({
  onOpenManualPicker,
}) => {
  const {
    isLocationPromptOpen,
    status,
    errorMessage,
    detectLocation,
    closeLocationPrompt,
  } = useLocationStore();

  if (!isLocationPromptOpen) return null;

  const isDetecting = status === 'detecting';

  const handleUseCurrentLocation = async () => {
    await detectLocation({ force: false, silent: false });
  };

  const handleChooseManually = () => {
    closeLocationPrompt({ persistDismiss: false });
    onOpenManualPicker();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(5px)',
        zIndex: 9998,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-4)',
      }}
      onClick={() => closeLocationPrompt({ persistDismiss: true })}
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-setup-prompt-title"
    >
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 18,
          border: '1px solid var(--border-default)',
          boxShadow: 'var(--neu-shadow-raised-lg)',
          padding: '22px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: 'var(--brand-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <MapPin size={19} />
            </div>
            <h2
              id="location-setup-prompt-title"
              style={{
                margin: 0,
                fontSize: '1.02rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                lineHeight: 1.3,
              }}
            >
              Set Your Location for Prayer Times
            </h2>
          </div>

          <button
            type="button"
            onClick={() => closeLocationPrompt({ persistDismiss: true })}
            aria-label="Close location prompt"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 6,
              margin: -6,
              minWidth: 32,
              minHeight: 32,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <p
          style={{
            margin: 0,
            fontSize: '0.88rem',
            lineHeight: 1.55,
            color: 'var(--text-secondary)',
          }}
        >
          Save your city so prayer timings load instantly on future visits. Your location is saved locally on this device and only requested when you ask.
        </p>

        {errorMessage && (
          <p
            style={{
              margin: 0,
              fontSize: '0.82rem',
              lineHeight: 1.45,
              color: 'var(--status-missed, #EF4444)',
            }}
          >
            {errorMessage}
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 2 }}>
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isDetecting}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              width: '100%',
              minHeight: 42,
              padding: '9px 16px',
              borderRadius: 12,
              backgroundColor: 'var(--brand-primary)',
              color: '#FFFFFF',
              fontSize: '0.88rem',
              fontWeight: 600,
              border: 'none',
              cursor: isDetecting ? 'wait' : 'pointer',
            }}
          >
            {isDetecting ? (
              <RefreshCw size={15} className="animate-spin" />
            ) : (
              <Navigation size={15} />
            )}
            <span>{isDetecting ? 'Detecting location...' : 'Use my current location'}</span>
          </button>

          <button
            type="button"
            onClick={handleChooseManually}
            style={{
              width: '100%',
              minHeight: 40,
              padding: '8px 16px',
              borderRadius: 12,
              backgroundColor: 'var(--bg-surface-elevated)',
              color: 'var(--text-primary)',
              fontSize: '0.86rem',
              fontWeight: 600,
              border: '1px solid var(--border-default)',
              cursor: 'pointer',
            }}
          >
            Choose city manually
          </button>
        </div>
      </div>
    </div>
  );
};
