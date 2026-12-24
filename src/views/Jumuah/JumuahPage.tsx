import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { BackArrowButton } from '../../components/common/BackArrowButton';
import { Link } from 'react-router-dom';
import { useCentralHijriDate } from '../../hooks/useCentralHijriDate.js';
import { BookOpen } from 'lucide-react';

export const JumuahPage: React.FC = () => {
  const todayHijri = useCentralHijriDate();
  const [duroodCount, setDuroodCount] = useState(42);

  const sunnahActs = [
    { label: 'Perform Ghusl (Ritual Bath)', desc: 'Purify before attending Salah' },
    { label: 'Wear Clean / Best Clothes', desc: 'Dress in pure white or neat attire' },
    { label: 'Apply Perfume / Attar', desc: 'Sunnah fragrance (for men)' },
    { label: 'Use Miswak / Clean Teeth', desc: 'Oral hygiene before congregation' },
    { label: 'Early Arrival to the Masjid', desc: 'Listen attentively to the Khutbah' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
        <BackArrowButton to="/" label="Home" title="Back to Dashboard" />
      </div>
      {/* Surah Al-Kahf Featured Card (Reminder card & Mark as read button removed per specifications) */}
      <Card
        highlighted
        className="jumuah-hero-card"
        style={{
          borderLeft: '4px solid var(--brand-gold)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-3)',
          padding: '20px 24px',
          borderRadius: 'var(--radius-xl, 16px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <span className="label" style={{ color: 'var(--brand-gold)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.72rem', fontWeight: 800 }}>
              Sunnah of Friday
            </span>
            <h2 className="heading-3" style={{ margin: '4px 0 0 0', fontSize: '1.4rem', fontWeight: 800 }}>
              Surah Al-Kahf (The Cave)
            </h2>
          </div>
          <Badge variant="gold">
{todayHijri.formatted}
          </Badge>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
          <span className="text-sm text-secondary" style={{ color: 'var(--text-muted)' }}>
            110 Verses • Virtues of Surah Al-Kahf
          </span>
          <Link to="/quran?surah=18" className="btn btn-sm btn-gold" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, fontWeight: 700 }}>
            <BookOpen size={15} /> Open Surah Al-Kahf
          </Link>
        </div>
        <p style={{ margin: '2px 0 0', fontSize: '0.88rem' }}>
          <a
            href="/blog/surah-kahf-on-friday"
            style={{
              color: 'var(--brand-primary)',
              fontWeight: 600,
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
            }}
          >
            Read: Surah Kahf on Friday — Benefits and Hadith
          </a>
        </p>
      </Card>

      {/* Sunnahs of Jumu'ah - Clean Plain Text Cards (Checkboxes removed per specifications) */}
      <div>
        <h2 className="heading-3" style={{ marginBottom: 'var(--space-3)', fontSize: '1.1rem', fontWeight: 800 }}>
          Sunnah Acts of Friday
        </h2>
        <div className="grid-2">
          {sunnahActs.map((item, index) => (
            <Card
              key={item.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                padding: '14px 18px',
                borderRadius: 'var(--radius-lg, 14px)',
                backgroundColor: 'var(--bg-card)',
                boxShadow: 'var(--neu-shadow-raised-sm)',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(30, 58, 47, 0.08)',
                  color: 'var(--brand-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {index + 1}
              </div>
              <div>
                <div style={{ fontWeight: 'var(--weight-semibold)', fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                  {item.label}
                </div>
                <div className="text-xs text-muted" style={{ marginTop: 2 }}>{item.desc}</div>
              </div>
            </Card>
          ))}

          {/* Durood on the Prophet Counter Card */}
          <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', padding: '14px 18px', borderRadius: 'var(--radius-lg, 14px)' }}>
            <div className="flex-between">
              <div>
                <span className="label" style={{ color: 'var(--brand-primary)' }}>
                  Salawat / Durood
                </span>
                <div style={{ fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-sm)' }}>
                  Send Blessings on Prophet ﷺ
                </div>
              </div>
              <span style={{ fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-extrabold)', color: 'var(--brand-primary)' }}>
                {duroodCount}
              </span>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setDuroodCount(duroodCount + 1)}
            >
              + Send 1 Salawat
            </Button>
          </Card>
        </div>
        <p style={{ margin: '10px 0 0', fontSize: '0.88rem' }}>
          <Link
            to="/prayer-times"
            style={{
              color: 'var(--brand-primary)',
              fontWeight: 600,
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
            }}
          >
            View Friday prayer times
          </Link>
        </p>
      </div>
    </div>
  );
};
