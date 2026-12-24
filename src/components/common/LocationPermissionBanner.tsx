import React, { useState } from 'react';
import { MapPin, Navigation, X, RefreshCw } from 'lucide-react';
import { useLocationStore } from '../../stores/useLocationStore.js';

interface LocationPermissionBannerProps {
  onOpenManualPicker?: () => void;
}

export const LocationPermissionBanner: React.FC<LocationPermissionBannerProps> = ({
  onOpenManualPicker,
}) => {
  const {
    hasSavedLocation,
    isAutoDetected,
    isPermissionBannerDismissed,
    permissionStatus,
    status,
    detectLocation,
    dismissPermissionBanner,
  } = useLocationStore();

  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [initiallyHidden] = useState(
    () =>
      hasSavedLocation ||
      isAutoDetected ||
      isPermissionBannerDismissed ||
      permissionStatus === 'denied' ||
      permissionStatus === 'unsupported'
  );

  // Lock initial visibility across background refresh so above-the-fold layout never shifts post-paint
  if (
    initiallyHidden ||
    (hasUserInteracted &&
      (hasSavedLocation ||
        isAutoDetected ||
        isPermissionBannerDismissed ||
        permissionStatus === 'denied' ||
        permissionStatus === 'unsupported'))
  ) {
    return null;
  }

  const isDetecting = status === 'detecting';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 'var(--space-3)',
        padding: '12px 20px',
        backgroundColor: 'var(--bg-card)',
        borderRadius: 16,
        border: '1px solid var(--border-default)',
        position: 'relative',
        animation: 'fadeIn 0.3s ease',
        boxShadow: 'var(--neu-shadow-raised-sm)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '1 1 320px' }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            color: 'var(--brand-primary, #10B981)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <MapPin size={18} />
        </div>
        <div>
          <h2
            style={{
              fontSize: '0.88rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              margin: 0,
            }}
          >
            Use Your Location for Accurate Prayer Timings
          </h2>
          <p
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
              margin: '2px 0 0 0',
            }}
          >
            Allow location access to calculate exact astronomical prayer timings and Kaaba direction for your area.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          onClick={() => {
            setHasUserInteracted(true);
            detectLocation();
          }}
          disabled={isDetecting}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 16px',
            borderRadius: 20,
            backgroundColor: '#1E3A2F',
            color: '#FFFFFF',
            fontSize: '0.82rem',
            fontWeight: 600,
            border: 'none',
            cursor: isDetecting ? 'wait' : 'pointer',
            boxShadow: '0 2px 6px rgba(30, 58, 47, 0.2)',
          }}
        >
          {isDetecting ? (
            <RefreshCw size={13} className="animate-spin" />
          ) : (
            <Navigation size={13} />
          )}
          <span>{isDetecting ? 'Detecting...' : 'Allow Location'}</span>
        </button>

        {onOpenManualPicker && (
          <button
            type="button"
            onClick={() => {
              setHasUserInteracted(true);
              onOpenManualPicker();
            }}
            style={{
              padding: '7px 16px',
              borderRadius: 20,
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              fontSize: '0.82rem',
              fontWeight: 500,
              border: '1px solid var(--border-default)',
              cursor: 'pointer',
            }}
          >
            Set Manually
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setHasUserInteracted(true);
            dismissPermissionBanner();
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 8,
            margin: -4,
            minWidth: 32,
            minHeight: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-label="Dismiss banner"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};
