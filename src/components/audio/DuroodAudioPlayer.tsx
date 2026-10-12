import React from 'react';
import { Sparkles, ExternalLink, Play } from 'lucide-react';

interface DuroodAudioPlayerProps {
  youtubeId?: string;
  youtubeUrl?: string;
  audioUrl?: string;
  title?: string;
}

export const DuroodAudioPlayer: React.FC<DuroodAudioPlayerProps> = ({
  youtubeId = '0CAI4e_7WsE',
  youtubeUrl = 'https://youtu.be/0CAI4e_7WsE?si=r2oCBh9xqPHz6zHm',
  title = 'Durood-e-Taj Arabic Recitation',
}) => {
  return (
    <div
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderRadius: 'var(--radius-lg, 12px)',
        border: '1px solid rgba(20, 184, 166, 0.35)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
        padding: 'clamp(14px, 3vw, 20px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        boxSizing: 'border-box',
        width: '100%',
      }}
    >
      {/* Player Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#10b981',
              boxShadow: '0 0 8px #10b981',
            }}
          />
          <span
            style={{
              fontSize: '0.92rem',
              fontWeight: 700,
              color: '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Sparkles size={15} style={{ color: 'var(--brand-gold, #f59e0b)' }} />
            {title}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '0.72rem',
              padding: '2px 8px',
              borderRadius: '12px',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: '#f87171',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Play size={11} fill="currentColor" /> YouTube Official Recitation
          </span>

          {youtubeUrl && (
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-xs btn-outline"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '0.72rem',
                color: '#f87171',
                borderColor: 'rgba(239, 68, 68, 0.35)',
                textDecoration: 'none',
              }}
              title="Open video in YouTube"
            >
              <ExternalLink size={11} />
              <span>YouTube</span>
            </a>
          )}
        </div>
      </div>

      {/* Embedded YouTube Player */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          borderRadius: 'var(--radius-md, 8px)',
          overflow: 'hidden',
          backgroundColor: '#000000',
          border: '1px solid rgba(20, 184, 166, 0.25)',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
          aspectRatio: '16 / 9',
          maxHeight: '380px',
        }}
      >
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1&playsinline=1`}
          title="Durood-e-Taj YouTube Recitation"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 0,
          }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      {/* Footer Info */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.74rem',
          color: '#94a3b8',
          padding: '0 4px',
        }}
      >
        <span>▶️ Click Play to listen to continuous recitation</span>
        <span style={{ color: 'var(--brand-gold)' }}>Complete Durood-e-Taj Audio</span>
      </div>
    </div>
  );
};
