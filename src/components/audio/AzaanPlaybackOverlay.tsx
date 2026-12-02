import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Moon, Square, Play, VolumeX, Check } from 'lucide-react';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { azaanScheduler } from '../../core/azaan/azaanScheduler';

/**
 * Global Azaan / 15-min reminder playback overlay.
 * Mounted once in <App />, outside the router, so it appears on every route.
 *
 * z-index 1200 → above MobileNavigation (100), the hamburger drawer (9999 is
 * avoided here deliberately: the drawer is modal, the adhan banner is not).
 */
export const AzaanPlaybackOverlay: React.FC = () => {
  const { azaanPlayback, stopAzaanPlayback } = useNotificationStore();
  const { isPlaying, kind, prayerName, audioBlocked, source } = azaanPlayback;

  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => setMounted(true), []);

  /* Re-arm dismissal whenever a NEW playback starts */
  useEffect(() => {
    if (isPlaying) {
      if (startedAtRef.current !== azaanPlayback.startedAt) {
        startedAtRef.current = azaanPlayback.startedAt;
        setDismissed(false);
      }
    } else {
      startedAtRef.current = null;
      setDismissed(false);
    }
  }, [isPlaying, azaanPlayback.startedAt]);

  if (!mounted || !isPlaying || dismissed) return null;

  const isReminder = kind === 'REMINDER_15MIN';
  const label = isReminder ? '15-Min Namaz Reminder' : 'Azaan';
  const accent = isReminder ? '#C5A059' : '#2A5A44';
  const accentSoft = isReminder ? 'rgba(197, 160, 89, 0.16)' : 'rgba(42, 90, 68, 0.16)';

  const handleStop = () => {
    azaanScheduler.stopAudio();
    stopAzaanPlayback();
    setDismissed(true);
  };

  const handlePlay = () => {
    azaanScheduler.resumeBlockedAudio();
  };

  return createPortal(
    <div
      role="status"
      aria-live="assertive"
      aria-atomic="true"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1200,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 12px',
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          pointerEvents: 'auto',
          width: '100%',
          maxWidth: 520,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 14px',
          borderRadius: 18,
          backgroundColor: 'var(--bg-card, #0E2018)',
          border: `1px solid ${accent}`,
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.45)',
          fontFamily:
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          animation: 'azaanSlideUp 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <style>{`
          @keyframes azaanSlideUp {
            from { transform: translateY(120%); opacity: 0; }
            to   { transform: translateY(0);    opacity: 1; }
          }
          @keyframes azaanPulse {
            0%, 100% { opacity: 1; }
            50%      { opacity: 0.45; }
          }
        `}</style>

        {/* Icon */}
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 14,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: accentSoft,
            color: accent,
          }}
        >
          {audioBlocked ? (
            <VolumeX size={20} />
          ) : isReminder ? (
            <Moon size={20} />
          ) : (
            <Moon size={20} />
          )}
        </div>

        {/* Text */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.86rem',
              fontWeight: 800,
              color: 'var(--text-primary, #F0F6F2)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {label}
              {prayerName ? ` - ${prayerName}` : ''}
            </span>
            {source === 'preview' && (
              <span
                style={{
                  fontSize: '0.58rem',
                  fontWeight: 800,
                  padding: '1px 6px',
                  borderRadius: 8,
                  backgroundColor: accentSoft,
                  color: accent,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  flexShrink: 0,
                }}
              >
                Preview
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: '0.72rem',
              color: 'var(--text-secondary, #9EB5A8)',
              marginTop: 2,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {audioBlocked
              ? 'Browser blocked autoplay - tap Play to hear the recitation'
              : isReminder
                ? "Hayya 'alas-Salah · Hayya 'alal-Falah"
                : 'Masjid an-Nabawi ﷺ - playing now'}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {audioBlocked ? (
            <button
              type="button"
              onClick={handlePlay}
              aria-label="Play adhan audio"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '7px 12px',
                borderRadius: 12,
                border: 'none',
                backgroundColor: accent,
                color: '#FFFFFF',
                fontSize: '0.76rem',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              <Play size={14} strokeWidth={2.4} />
              Play
            </button>
          ) : (
            <span
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: accent,
                animation: 'azaanPulse 1.4s ease-in-out infinite',
              }}
            />
          )}

          <button
            type="button"
            onClick={handleStop}
            aria-label={`Stop ${label}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 12px',
              borderRadius: 12,
              border: `1px solid ${accent}`,
              backgroundColor: 'transparent',
              color: accent,
              fontSize: '0.76rem',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <Square size={13} strokeWidth={2.6} fill={accent} />
            Stop
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default AzaanPlaybackOverlay;