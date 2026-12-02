import React from 'react';
import { Moon, BookOpen } from 'lucide-react';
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
                backgroundColor: 'var(--brand-primary, #10B981)',
                display: 'inline-block',
                boxShadow: '0 0 8px rgba(16, 185, 129, 0.4)',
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
              color: 'var(--text-primary)',
              border: 'none',
              boxShadow: 'var(--neu-shadow-raised-sm)',
            }}
          >
            <Moon size={11} />
            <span>Sunnah before Sleep</span>
          </span>
        </div>

        {/* Hadith Quote Box - Neumorphic Soft Inset */}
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
          </div>
        </div>
      </div>

      {/* Action Button - Neumorphic Botanical Primary Pill */}
      <Link
        to="/surah-al-mulk"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          width: '100%',
          height: 44,
          minHeight: 44,
          padding: '0 18px',
          borderRadius: 14,
          backgroundColor: 'var(--brand-primary, #1E3A2F)',
          color: '#FFFFFF',
          fontSize: '0.86rem',
          fontWeight: 700,
          textDecoration: 'none',
          border: 'none',
          boxShadow: '0 4px 14px rgba(30, 58, 47, 0.25)',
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
        <span>Read &amp; Listen Surah Al-Mulk</span>
      </Link>
    </div>
  );
};
