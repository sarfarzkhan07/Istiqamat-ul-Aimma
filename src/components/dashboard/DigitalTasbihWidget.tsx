import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { requireAuth } from '../../utils/requireAuth';
import {
  saveTasbeehToAppwrite,
  resetTasbeehInAppwrite,
  fetchUserTasbeehFromAppwrite,
} from '../../services/appwriteSyncService';

export const DigitalTasbihWidget: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const [count, setCount] = useState<number>(() => {
    return 0;
  });

  const target = 100;
  const latestCountRef = useRef<number>(count);
  const debounceTimerRef = useRef<any>(null);

  // Keep ref in sync with count state
  useEffect(() => {
    latestCountRef.current = count;
  }, [count]);

  // On load (logged-in): fetch latest count from Appwrite database and restore (0 if empty DB)
  useEffect(() => {
    if (isAuthenticated && user) {
      let isSubscribed = true;
      fetchUserTasbeehFromAppwrite('SubhanAllahi wa bihamdihi')
        .then((res) => {
          if (!isSubscribed) return;
          if (res && typeof res.count === 'number') {
            setCount(res.count);
          } else {
            setCount(0);
          }
        })
        .catch(() => {});
      return () => {
        isSubscribed = false;
      };
    } else {
      setCount(0);
    }
  }, [isAuthenticated, user]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleIncrement = () => {
    // Remove any upper limit - counter supports unlimited counts (store as number, no cap)
    const nextCount = count + 1;
    setCount(nextCount);
    latestCountRef.current = nextCount;

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(20);
      } catch {}
    }

    // On increment: update DB (debounced ~500ms to avoid spam and race conditions)
    if (isAuthenticated && user) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        saveTasbeehToAppwrite(latestCountRef.current, 'SubhanAllahi wa bihamdihi', target).catch(() => {});
      }, 500);
    }
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();

    // If user is logged out: counter still works in memory, but clicking reset prompts login (per Phase 1 rule)
    requireAuth(() => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      setCount(0);
      latestCountRef.current = 0;
      resetTasbeehInAppwrite('SubhanAllahi wa bihamdihi', target).catch(() => {});
    });
  };

  return (
    <div
      className="card"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: 22,
        padding: '24px 22px',
        border: 'none',
        boxShadow: 'var(--neu-shadow-raised)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 16,
        textAlign: 'center',
        height: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        transition: 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)',
      }}
    >
      <div>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Digital Tasbih Counter
          </h3>
          <button
            type="button"
            onClick={handleReset}
            style={{
              boxSizing: 'border-box',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 32,
              minHeight: 32,
              padding: '6px 0',
              margin: '-6px 0',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '0.72rem',
                fontWeight: 600,
                padding: '4px 12px',
                borderRadius: 12,
                backgroundColor: 'var(--bg-surface-elevated)',
                color: 'var(--text-secondary)',
                boxShadow: 'var(--neu-shadow-raised-sm)',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
            >
              <RotateCcw size={11} />
              <span>Reset</span>
            </span>
          </button>
        </div>

        {/* Golden Neumorphic Inset Well */}
        <div
          style={{
            border: 'none',
            borderRadius: 16,
            padding: '18px 16px',
            backgroundColor: 'var(--bg-surface-elevated)',
            boxShadow: 'var(--neu-shadow-inset-sm)',
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: '1.1rem', color: 'var(--brand-gold, #000000ff)!', fontStyle: 'italic', marginBottom: 6 }}>
Sallallahu alayhi wa aalihi wasallam
          </div>
          <div
            className="font-arabic"
            style={{
              fontSize: '1.5rem',
              color: 'var(--text-primary)',
              lineHeight: 1.4,
              fontWeight: 600,
              marginBottom: 12,
              textAlign:'center'
            }}
          >
صَلَّى ٱللّٰهُ عَلَيْهِ وَآلِهِ وَسَلَّمَ
          </div>
          <div
            style={{
              fontSize: count >= 100000 ? '1.6rem' : count >= 10000 ? '1.85rem' : count >= 1000 ? '2.1rem' : '2.4rem',
              fontWeight: 800,
              fontFamily: 'monospace, var(--font-sans)',
              color: 'var(--text-primary)',
              lineHeight: 1.5,
              wordBreak: 'break-all',
              transition: 'font-size 0.2s ease',
            }}
          >
            {count.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.70rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: 6, letterSpacing: 0.3 }}>
            Unlimited Counter
          </div>
        </div>
      </div>

      {/* Big Tactile Neumorphic Button: TAP TO COUNT */}
      <button
        type="button"
        onClick={handleIncrement}
        style={{
          width: '100%',
          height: 44,
          minHeight: 44,
          padding: '0 18px',
          borderRadius: 14,
          backgroundColor: 'var(--brand-primary, #1E3A2F)',
          color: '#FFFFFF',
          fontSize: '0.86rem',
          fontWeight: 700,
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(30, 58, 47, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          letterSpacing: 0.3,
          boxSizing: 'border-box',
          whiteSpace: 'nowrap',
          marginTop: 'auto',
          transition: 'all 0.18s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#162C23';
          e.currentTarget.style.boxShadow = '0 6px 18px rgba(30, 58, 47, 0.35)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--brand-primary, #1E3A2F)';
          e.currentTarget.style.boxShadow = '0 4px 14px rgba(30, 58, 47, 0.25)';
          e.currentTarget.style.transform = 'none';
        }}
        onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.97)')}
        onMouseUp={(e) => (e.currentTarget.style.transform = 'none')}
      >
        <span>TAP TO COUNT (تسبیح)</span>
      </button>
    </div>
  );
};
