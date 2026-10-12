import React from 'react';
import { Moon, BookOpen, Volume2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const SurahAlMulkWidget: React.FC = () => {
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
        height: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        transition: 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)',
      }}
    >
      <div>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#1E3A2F',
                display: 'inline-block',
                boxShadow: '0 0 8px rgba(30, 58, 47, 0.4)',
              }}
            />
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Surah Al-Mulk
            </h4>
          </div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.72rem',
              fontWeight: 600,
              padding: '4px 12px',
              borderRadius: 14,
              backgroundColor: 'var(--bg-surface-elevated)',
              color: '#1E3A2F',
              border: 'none',
              boxShadow: 'var(--neu-shadow-raised-sm)',
            }}
          >
            <Moon size={11} />
            <span>Sunnah before Sleep</span>
          </span>
        </div>

        {/* Hadith Quote Box — Neumorphic Soft Inset */}
        <div
          style={{
            border: 'none',
            borderRadius: 16,
            padding: '16px 14px',
            backgroundColor: 'var(--bg-surface-elevated)',
            boxShadow: 'var(--neu-shadow-inset-sm)',
            marginBottom: 14,
          }}
        >
          <p
            style={{
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              margin: '0 0 10px 0',
              fontStyle: 'italic',
            }}
          >
            The Prophet <span style={{ color: '#C5A059', fontWeight: 700 }}>ﷺ</span> said: &ldquo;Surah Al-Mulk is a protector from the punishment of the grave.&rdquo;
          </p>
          <div
            style={{
              fontSize: '0.72rem',
              color: 'var(--text-muted)',
              display: 'flex',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <span>30 Verses</span>
            <span>•</span>
            <span>2 Ruku</span>
            <span>•</span>
            <span>~7 mins read</span>
          </div>
        </div>
      </div>

      <div>
        {/* Action Button — Neumorphic Raised Pill */}
        <Link
          to="/surah-al-mulk"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            width: '100%',
            padding: '12px 18px',
            borderRadius: 24,
            backgroundColor: 'var(--bg-surface-elevated)',
            color: '#1E3A2F',
            fontSize: '0.86rem',
            fontWeight: 700,
            textDecoration: 'none',
            border: 'none',
            boxShadow: 'var(--neu-shadow-raised-sm)',
            transition: 'transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.18s ease',
            marginBottom: 8,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = 'var(--neu-shadow-hover)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = 'var(--neu-shadow-raised-sm)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <BookOpen size={14} />
          <span>Read &amp; Listen Surah Al-Mulk</span>
        </Link>

        {/* Footer info */}
        <div style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          Recited 4 times this week
        </div>
      </div>
    </div>
  );
};
