import React, { useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Card } from '../../components/common/Card.js';
import { Button } from '../../components/common/Button.js';
import { ASMA_UL_HUSNA } from '../../data/islamic/asmaUlHusnaData.js';
import { ASMA_E_MUSTAFA } from '../../data/islamic/asmaEMustafaData.js';
import { NameCard } from '../../components/names/NameCard.js';
import { BookOpen, Star, Heart } from 'lucide-react';

export const AsmaUlHusnaPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isProphetPath =
    location.pathname.startsWith('/prophet-names') ||
    location.pathname.startsWith('/asma-e-mustafa') ||
    searchParams.get('tab') === 'prophet';

  const activeTab: 'allah' | 'prophet' = isProphetPath ? 'prophet' : 'allah';
  const [showHadith, setShowHadith] = useState(false);

  const allCurrentItems = activeTab === 'allah' ? ASMA_UL_HUSNA : ASMA_E_MUSTAFA;

  const handleTabChange = (tab: 'allah' | 'prophet') => {
    if (tab === 'prophet') {
      navigate('/allah-names?tab=prophet');
    } else {
      navigate('/allah-names');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Single-Row Compact Category Switcher + Optional Hadith Toggle */}
      <div className="asma-top-toolbar">
        <div className="asma-category-switcher asma-category-inline">
          <button
            onClick={() => handleTabChange('allah')}
            className={`asma-tab-btn ${activeTab === 'allah' ? 'active' : ''}`}
            aria-label="Asma-ul-Husna (99 Names of Allah)"
            title="Switch to 99 Names of Allah Ta'ala"
          >
            <Star size={14} style={{ color: activeTab === 'allah' ? 'var(--brand-gold, #f59e0b)' : 'inherit', flexShrink: 0 }} />
            <span>
              Asma-ul-Husna<span className="asma-tab-sublabel"> (99 Names of Allah)</span>
            </span>
          </button>

          <button
            onClick={() => handleTabChange('prophet')}
            className={`asma-tab-btn ${activeTab === 'prophet' ? 'active' : ''}`}
            aria-label="Asma-e-Mustafa ﷺ (Names of the Prophet)"
            title="Switch to Blessed Names and Titles of the Prophet ﷺ"
          >
            <Heart size={13} fill={activeTab === 'prophet' ? 'var(--brand-gold, #f59e0b)' : 'none'} style={{ color: activeTab === 'prophet' ? 'var(--brand-gold, #f59e0b)' : 'inherit', flexShrink: 0 }} />
            <span>
              Asma-e-Mustafa ﷺ<span className="asma-tab-sublabel"> (Names of the Prophet)</span>
            </span>
          </button>
        </div>

        <Button
          variant={showHadith ? 'gold' : 'outline'}
          size="sm"
          onClick={() => setShowHadith((prev) => !prev)}
          icon={<BookOpen size={13} style={{ color: 'var(--brand-gold)' }} />}
          className="asma-hadith-btn"
          title="Toggle Prophetic Hadith Reference"
        >
          {activeTab === 'allah' ? 'Bukhari 2736' : 'Bukhari 4896'}
        </Button>
      </div>

      {/* Optional Expandable Hadith Card */}
      {showHadith && (
        <Card
          className="asma-hero-card"
          style={{
            padding: '16px 20px',
            borderLeft: activeTab === 'allah' ? '4px solid var(--brand-primary)' : '4px solid var(--brand-gold)',
            backgroundColor: 'var(--bg-surface-elevated)',
            boxSizing: 'border-box',
            overflow: 'hidden',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          {activeTab === 'allah' ? (
            <>
              <div
                className="font-arabic"
                style={{
                  fontSize: 'clamp(1.15rem, 2.5vw, 1.38rem)',
                  color: 'var(--text-primary)',
                  direction: 'rtl',
                  lineHeight: 1.9,
                  fontWeight: 500,
                }}
              >
                إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْمًا، مِائَةً إِلَّا وَاحِدًا، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--text-secondary)', maxWidth: 720 }}>
                Verily, Allah has ninety-nine names, one hundred less one; whoever enumerates, memorizes, and reflects upon them will enter Paradise.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/library/sahih-al-bukhari/read?page=268&hadith=2736')}
                icon={<BookOpen size={14} style={{ color: 'var(--brand-gold)' }} />}
                style={{ fontWeight: 600, fontSize: '0.78rem', color: 'var(--brand-gold)' }}
              >
                Sahih al-Bukhari 2736 • Sahih Muslim 2677
              </Button>
            </>
          ) : (
            <>
              <div
                className="font-arabic"
                style={{
                  fontSize: 'clamp(1.15rem, 2.5vw, 1.38rem)',
                  color: 'var(--text-primary)',
                  direction: 'rtl',
                  lineHeight: 1.9,
                  fontWeight: 500,
                }}
              >
                لِي خَمْسَةُ أَسْمَاءٍ: أَنَا مُحَمَّدٌ، وَأَنَا أَحْمَدُ، وَأَنَا الْمَاحِي... وَأَنَا الْحَاشِرُ... وَأَنَا الْعَاقِبُ
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--text-secondary)', maxWidth: 720 }}>
                I have five names: I am Muhammad, and I am Ahmad, and I am Al-Mahi through whom Allah obliterates disbelief, and I am Al-Hashir, and I am Al-&apos;Aqib.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/library/sahih-al-bukhari/read?page=485&hadith=4896')}
                icon={<BookOpen size={14} style={{ color: 'var(--brand-gold)' }} />}
                style={{ fontWeight: 600, fontSize: '0.78rem', color: 'var(--brand-gold)' }}
              >
                Sahih al-Bukhari 4896 • Sahih Muslim 2354
              </Button>
            </>
          )}
        </Card>
      )}

      {/* Names Grid (4 per row on mobile/tablet, 5 on desktop) */}
      <div className="asma-names-grid">
        {allCurrentItems.map((item) => (
          <NameCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
};
