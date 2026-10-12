import React from 'react';
import { IslamicNameItem } from '../../data/islamic/types.js';
import { useNamesStore } from '../../stores/useNamesStore.js';
import { Card } from '../common/Card.js';
import { Badge } from '../common/Badge.js';
import { Volume2, VolumeX, Pause, Heart, BookOpen, Loader2 } from 'lucide-react';

interface NameCardProps {
  item: IslamicNameItem;
  onSelect: (item: IslamicNameItem) => void;
  showFavorite?: boolean;
}

export const NameCard: React.FC<NameCardProps> = ({ item, onSelect, showFavorite = false }) => {
  const { currentCategory, currentPlayingId, isPlaying, isLoading, playName, toggleFavorite, isFavorite } =
    useNamesStore();

  const itemCategory = item.category || 'allah';
  const isCurrentPlaying = currentPlayingId === item.id && currentCategory === itemCategory && isPlaying;
  const isCurrentLoading = currentPlayingId === item.id && currentCategory === itemCategory && isLoading;
  const favorited = isFavorite(item.id);


  const handleAudioClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.audioUrl) {
      playName(item);
    }
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(item.id);
  };

  // Determine balanced, responsive Arabic font size
  const arabicLength = item.arabic.length;
  const arabicFontSize =
    arabicLength > 20
      ? '1.35rem'
      : arabicLength > 14
      ? '1.50rem'
      : arabicLength > 9
      ? '1.75rem'
      : '1.95rem';

  const hasAudio = Boolean(item.audioUrl);

  return (
    <Card
      id={`name-card-${item.id}`}
      className={`card-hover asma-name-card ${isCurrentPlaying ? 'card-highlight' : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'var(--space-4)',
        cursor: 'pointer',
        transition: 'all 0.25s ease',
        position: 'relative',
        minHeight: 255,
        borderColor: isCurrentPlaying ? 'var(--brand-gold)' : undefined,
        boxShadow: isCurrentPlaying ? '0 0 14px rgba(245, 158, 11, 0.25)' : undefined,
      }}
      onClick={() => onSelect(item)}
    >
      {/* Top Header: Number Badge & Favorite */}
      <div className="flex-between" style={{ marginBottom: 'var(--space-2)' }}>
        <Badge variant={isCurrentPlaying ? 'gold' : 'gray'} style={{ fontSize: '0.72rem', fontWeight: 'bold' }}>
          #{String(item.number).padStart(2, '0')}
        </Badge>

        {showFavorite && (
          <button
            onClick={handleFavoriteClick}
            className="btn-icon btn-icon-sm"
            style={{
              color: favorited ? '#ef4444' : 'var(--text-muted)',
              backgroundColor: favorited ? 'rgba(239, 68, 68, 0.1)' : 'transparent',
              width: 28,
              height: 28,
            }}
            aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
            title={favorited ? 'Favorited' : 'Favorite'}
          >
            <Heart size={15} fill={favorited ? '#ef4444' : 'none'} />
          </button>
        )}
      </div>

      {/* Main Arabic & Typography Body */}
      <div
        style={{
          textAlign: 'center',
          margin: 'var(--space-1) 0',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        {/* Sacred Arabic Dedicated Inner Card */}
        <div
          className="asma-name-arabic-box"
          style={{
            backgroundColor: isCurrentPlaying ? 'rgba(197, 160, 89, 0.08)' : 'var(--bg-surface-elevated)',
            borderRadius: 'var(--radius-lg)',
            padding: '8px 12px',
            marginBottom: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: isCurrentPlaying
              ? '0 0 12px rgba(197, 160, 89, 0.20)'
              : 'var(--neu-shadow-inset-sm)',
            border: isCurrentPlaying
              ? '1px solid rgba(197, 160, 89, 0.35)'
              : '1px solid var(--border-subtle)',
            transition: 'all 0.25s ease',
            minHeight: 54,
          }}
        >
          <h2
            className="font-arabic"
            style={{
              textAlign: 'center',
              fontSize: arabicFontSize,
              lineHeight: 1.5,
              margin: 0,
              color: isCurrentPlaying ? 'var(--text-gold)' : 'var(--text-primary)',
              direction: 'rtl',
              fontWeight: 'var(--weight-bold)',
              userSelect: 'text',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 4,
            }}
          >
            <span>{item.arabic}</span>
            {itemCategory === 'allah' && (
              <span
                style={{
                  fontSize: '0.62em',
                  fontWeight: 'normal',
                  marginRight: '6px',
                  color: 'var(--text-primary)',
                  fontFamily: 'inherit',
                  opacity: 0.85,
                }}
              >
                جَلَّ جَلَالُهُ
              </span>
            )}
          </h2>
        </div>

        {/* 2. English Transliteration */}
        <div
          style={{
            textAlign: 'center',
            fontWeight: 700,
            fontSize: '0.98rem',
            color: 'var(--text-primary)',
            letterSpacing: '0.01em',
            lineHeight: 1.3,
            marginBottom: 2,
            width: '100%',
          }}
        >
          {item.transliteration}
        </div>

        {/* 3. Authentic Urdu Meaning in Nastaliq */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: 'var(--font-urdu)',
            fontSize: '1.05rem',
            color: 'var(--text-primary)',
            direction: 'rtl',
            lineHeight: 1.85,
            fontWeight: 500,
            marginBottom: 2,
            width: '100%',
          }}
        >
          {item.urdu}
        </div>

        {/* 4. Roman Urdu Meaning */}
        {item.romanUrdu && (
          <div
            style={{
              fontSize: '0.80rem',
              color: 'var(--text-secondary)',
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            {item.romanUrdu}
          </div>
        )}

        {/* 5. English Meaning */}
        <div
          style={{
            fontSize: '0.80rem',
            color: 'var(--text-muted)',
            lineHeight: 1.4,
          }}
        >
          {item.english}
        </div>
      </div>

      {/* Footer: Compact Reference & Guaranteed Visible Audio Control */}
      <div
        className="flex-between"
        style={{
          marginTop: 'var(--space-3)',
          paddingTop: 'var(--space-2)',
          borderTop: '1px solid var(--border-subtle)',
          gap: 'var(--space-2)',
        }}
      >
        <span
          className="text-muted"
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: 130,
            fontSize: '0.70rem',
          }}
          title={item.reference}
        >
          <BookOpen size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
          {item.reference.split(';')[0]}
        </span>

        {/* Always Visible Audio Button */}
        {hasAudio ? (
          <button
            onClick={handleAudioClick}
            className={`btn btn-sm ${isCurrentPlaying ? 'btn-gold' : 'btn-outline'}`}
            style={{
              padding: '4px 10px',
              fontSize: '0.74rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              borderRadius: 'var(--radius-md)',
              fontWeight: 'var(--weight-semibold)',
            }}
            aria-label={isCurrentPlaying ? 'Pause audio' : 'Play authentic pronunciation'}
            title={isCurrentPlaying ? 'Pause pronunciation' : 'Play authentic pronunciation'}
          >
            {isCurrentLoading ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Loading...</span>
              </>
            ) : isCurrentPlaying ? (
              <>
                <Pause size={13} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Volume2 size={13} />
                <span>Play Name</span>
              </>
            )}
          </button>
        ) : (
          <button
            disabled
            className="btn btn-sm btn-outline"
            style={{
              padding: '4px 8px',
              fontSize: '0.70rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              borderRadius: 'var(--radius-md)',
              opacity: 0.65,
              cursor: 'not-allowed',
              color: 'var(--text-muted)',
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'transparent',
            }}
            title="Authentic audio recording not currently available"
            aria-label="Audio unavailable"
          >
            <VolumeX size={12} />
            <span>Audio unavailable</span>
          </button>
        )}
      </div>
    </Card>
  );
};
