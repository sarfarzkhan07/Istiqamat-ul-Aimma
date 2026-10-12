import React, { useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader.js';
import { Card } from '../../components/common/Card.js';
import { Button } from '../../components/common/Button.js';
import { ASMA_UL_HUSNA } from '../../data/islamic/asmaUlHusnaData.js';
import { ASMA_E_MUSTAFA } from '../../data/islamic/asmaEMustafaData.js';
import { IslamicNameItem } from '../../data/islamic/types.js';
import { NameCard } from '../../components/names/NameCard.js';
import { NameDetailModal } from '../../components/names/NameDetailModal.js';
import { useNamesStore } from '../../stores/useNamesStore.js';
import {
  Play,
  Pause,
  Square,
  BookOpen,
  Sparkles,
  Heart,
} from 'lucide-react';

export const AsmaUlHusnaPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isProphetPath =
    location.pathname.startsWith('/prophet-names') ||
    location.pathname.startsWith('/asma-e-mustafa') ||
    searchParams.get('tab') === 'prophet';

  const activeTab: 'allah' | 'prophet' = isProphetPath ? 'prophet' : 'allah';

  const [selectedItem, setSelectedItem] = useState<IslamicNameItem | null>(null);

  const {
    isAutoPlaying,
    autoPlayCategory,
    isPlaying,
    currentCategory,
    currentPlayingId,
    playAll,
    pauseAudio,
    resumeAudio,
    stopAudio,
  } = useNamesStore();

  const currentCategoryKey = activeTab === 'allah' ? 'allah' : 'prophet';
  const allCurrentItems = activeTab === 'allah' ? ASMA_UL_HUSNA : ASMA_E_MUSTAFA;

  const isThisSectionPlaying = currentCategory === currentCategoryKey && isPlaying;
  const isThisSectionAutoPlaying = isAutoPlaying && autoPlayCategory === currentCategoryKey;

  const handleTabChange = (tab: 'allah' | 'prophet') => {
    if (tab === 'prophet') {
      navigate('/allah-names?tab=prophet');
    } else {
      navigate('/allah-names');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      {/* Page Header */}
      <PageHeader
        title={activeTab === 'allah' ? 'Asma-ul-Husna' : 'Asma-e-Mustafa ﷺ'}
        arabicTitle={activeTab === 'allah' ? 'أَسْمَاءُ اللَّهِ الْحُسْنَى' : 'أَسْمَاءُ النَّبِيِّ الْمُصْطَفَى ﷺ'}
        subtitle={
          activeTab === 'allah'
            ? 'The 99 Blessed Names of Allah Ta’ala with authentic meanings, references & continuous audio recitation.'
            : 'The Blessed Names and Noble Titles of Prophet Muhammad Mustafa ﷺ with meanings, references & audio recitation.'
        }
      />

      {/* Category Navigation Switcher: Asma-ul-Husna & Asma-e-Mustafa */}
      <div className="asma-category-switcher">
        <button
          onClick={() => handleTabChange('allah')}
          className={`asma-tab-btn ${activeTab === 'allah' ? 'active' : ''}`}
          aria-label="Asma-ul-Husna 99 Names of Allah"
          title="Switch to 99 Names of Allah Ta'ala"
        >
          <Sparkles size={17} style={{ color: activeTab === 'allah' ? 'var(--brand-gold, #f59e0b)' : 'inherit' }} />
          <span>Asma-ul-Husna (99 Names of Allah)</span>
        </button>

        <button
          onClick={() => handleTabChange('prophet')}
          className={`asma-tab-btn ${activeTab === 'prophet' ? 'active' : ''}`}
          aria-label="Asma-e-Mustafa Blessed Names of Prophet Muhammad ﷺ"
          title="Switch to Blessed Names and Titles of the Prophet ﷺ"
        >
          <Heart size={16} fill={activeTab === 'prophet' ? 'var(--brand-gold, #f59e0b)' : 'none'} style={{ color: activeTab === 'prophet' ? 'var(--brand-gold, #f59e0b)' : 'inherit' }} />
          <span>Asma-e-Mustafa ﷺ (Names of the Prophet)</span>
        </button>
      </div>

      {/* Unified Authentic Hadith & Audio Recitation Hero Card */}
      <Card
        className="asma-hero-card"
        style={{
          padding: '22px 26px',
          borderLeft: activeTab === 'allah' ? '4px solid var(--brand-primary)' : '4px solid var(--brand-gold)',
          backgroundColor: 'var(--bg-surface-elevated)',
          boxSizing: 'border-box',
          overflow: 'hidden',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          boxShadow: isThisSectionAutoPlaying ? '0 0 16px rgba(245, 158, 11, 0.20)' : undefined,
          transition: 'all 0.3s ease',
        }}
      >
        {activeTab === 'allah' ? (
          /* Authentic Prophetic Hadith Section for Asma-ul-Husna */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              width: '100%',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div
              className="font-arabic"
              style={{
                fontSize: 'clamp(1.18rem, 2.5vw, 1.40rem)',
                color: 'var(--text-primary)',
                direction: 'rtl',
                textAlign: 'center',
                lineHeight: 1.9,
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                fontWeight: 500,
                width: '100%',
              }}
            >
              إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْمًا، مِائَةً إِلَّا وَاحِدًا، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ
            </div>

            <p
              style={{
                margin: 0,
                fontSize: 'clamp(0.86rem, 1.8vw, 0.94rem)',
                lineHeight: 1.6,
                color: 'var(--text-secondary)',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                textAlign: 'center',
                maxWidth: 720,
              }}
            >
              Verily, Allah has ninety-nine names, one hundred less one; whoever enumerates, memorizes, and reflects upon them will enter Paradise.
            </p>

            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/library/sahih-al-bukhari/read?page=268&hadith=2736')}
              icon={<BookOpen size={14} style={{ color: 'var(--brand-gold)' }} />}
              style={{
                fontWeight: 600,
                fontSize: '0.80rem',
                color: 'var(--brand-gold)',
                letterSpacing: '0.01em',
                marginTop: 2,
              }}
              title="Read Sahih al-Bukhari 2736 in Library"
            >
              Sahih al-Bukhari 2736 • Sahih Muslim 2677
            </Button>
          </div>
        ) : (
          /* Authentic Prophetic Hadith Section for Asma-e-Mustafa ﷺ */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              width: '100%',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div
              className="font-arabic"
              style={{
                fontSize: 'clamp(1.18rem, 2.5vw, 1.40rem)',
                color: 'var(--text-primary)',
                direction: 'rtl',
                textAlign: 'center',
                lineHeight: 1.9,
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                fontWeight: 500,
                width: '100%',
              }}
            >
              لِي خَمْسَةُ أَسْمَاءٍ: أَنَا مُحَمَّدٌ، وَأَنَا أَحْمَدُ، وَأَنَا الْمَاحِي... وَأَنَا الْحَاشِرُ... وَأَنَا الْعَاقِبُ
            </div>

            <p
              style={{
                margin: 0,
                fontSize: 'clamp(0.86rem, 1.8vw, 0.94rem)',
                lineHeight: 1.6,
                color: 'var(--text-secondary)',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                textAlign: 'center',
                maxWidth: 720,
              }}
            >
              I have five names: I am Muhammad, and I am Ahmad, and I am Al-Mahi through whom Allah obliterates disbelief, and I am Al-Hashir, and I am Al-'Aqib.
            </p>

            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/library/sahih-al-bukhari/read?page=485&hadith=4896')}
              icon={<BookOpen size={14} style={{ color: 'var(--brand-gold)' }} />}
              style={{
                fontWeight: 600,
                fontSize: '0.80rem',
                color: 'var(--brand-gold)',
                letterSpacing: '0.01em',
                marginTop: 2,
              }}
              title="Read Sahih al-Bukhari 4896 in Library"
            >
              Sahih al-Bukhari 4896 • Sahih Muslim 2354
            </Button>
          </div>
        )}

        {/* Elegant Subtle Separator Line */}
        <div
          style={{
            height: 1,
            backgroundColor: 'var(--border-subtle)',
            width: '100%',
          }}
        />

        {/* Continuous Audio Recitation Controller */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            width: '100%',
          }}
        >
          {!isThisSectionPlaying ? (
            <Button
              variant="primary"
              onClick={() => {
                if (isThisSectionAutoPlaying) {
                  resumeAudio();
                } else {
                  playAll(allCurrentItems);
                }
              }}
              icon={<Play size={15} fill="currentColor" />}
              style={{ fontWeight: 600 }}
            >
              {activeTab === 'allah' ? 'Play All Names' : 'Play Prophetic Names'}
            </Button>
          ) : (
            <Button
              variant="gold"
              onClick={pauseAudio}
              icon={<Pause size={15} />}
              style={{ fontWeight: 600 }}
            >
              Pause
            </Button>
          )}

          <Button
            variant="outline"
            onClick={stopAudio}
            icon={<Square size={14} />}
            style={{ fontWeight: 600 }}
          >
            Stop
          </Button>
        </div>
      </Card>

      {/* Names Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 'var(--space-4)',
        }}
      >
        {allCurrentItems.map((item) => (
          <NameCard key={item.id} item={item} onSelect={setSelectedItem} showFavorite={false} />
        ))}
      </div>

      {/* Name Detail Modal */}
      {selectedItem && (
        <NameDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
};
