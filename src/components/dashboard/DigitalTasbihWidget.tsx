import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';

export const DigitalTasbihWidget: React.FC = () => {
  const [count, setCount] = useState(33);
  const target = 100;

  const handleIncrement = () => {
    setCount((prev) => (prev >= target ? 1 : prev + 1));
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(20);
    }
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCount(0);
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
          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Digital Tasbih Counter
          </h4>
          <button
            type="button"
            onClick={handleReset}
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
              border: 'none',
              boxShadow: 'var(--neu-shadow-raised-sm)',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <RotateCcw size={11} />
            <span>Reset</span>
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
          <div style={{ fontSize: '0.75rem', color: '#B8860B', fontStyle: 'italic', marginBottom: 6 }}>
            SubhanAllahi wa bihamdihi
          </div>
          <div
            className="font-arabic"
            style={{
              fontSize: '1.5rem',
              color: 'var(--text-primary)',
              lineHeight: 1.4,
              fontWeight: 600,
              marginBottom: 12,
            }}
          >
            سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ
          </div>
          <div
            style={{
              fontSize: '2.2rem',
              fontWeight: 800,
              fontFamily: 'monospace, var(--font-sans)',
              color: '#1E3A2F',
              lineHeight: 1,
            }}
          >
            {count} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ {target}</span>
          </div>
        </div>
      </div>

      {/* Big Tactile Neumorphic Button: TAP TO COUNT */}
      <button
        type="button"
        onClick={handleIncrement}
        style={{
          width: '100%',
          padding: '12px 18px',
          borderRadius: 24,
          backgroundColor: '#1E3A2F',
          color: '#FFFFFF',
          fontSize: '0.9rem',
          fontWeight: 700,
          border: 'none',
          cursor: 'pointer',
          boxShadow: 'var(--neu-shadow-raised-sm), 0 4px 14px rgba(30, 58, 47, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          letterSpacing: 0.3,
          transition: 'transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.15s ease',
        }}
        onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.98)')}
        onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        <span>TAP TO COUNT (تسبیح)</span>
      </button>
    </div>
  );
};
