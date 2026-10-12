import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Share2,
} from 'lucide-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  SAHIH_BUKHARI_DAILY_HADITHS,
  getHadithByRef,
} from '../../data/dailyHadithData';

export const BukhariHadithReader: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [copied, setCopied] = useState(false);

  const hadithQuery = searchParams.get('hadith') || searchParams.get('hadithId');
  const pageQuery = searchParams.get('page');

  // Look up Hadith by number or reference, fallback to 2736 (99 Names Hadith)
  const currentHadith =
    (hadithQuery ? getHadithByRef(hadithQuery) : undefined) ||
    (pageQuery ? getHadithByRef(pageQuery) : undefined) ||
    getHadithByRef('2736') ||
    SAHIH_BUKHARI_DAILY_HADITHS[0];

  // Find index for previous / next navigation
  const currentIndex = SAHIH_BUKHARI_DAILY_HADITHS.findIndex(
    (h) => h.hadithNumber === currentHadith.hadithNumber
  );

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prev = SAHIH_BUKHARI_DAILY_HADITHS[currentIndex - 1];
      setSearchParams({ page: String(prev.pageNumber), hadith: String(prev.hadithNumber) });
    }
  };

  const handleNext = () => {
    if (currentIndex < SAHIH_BUKHARI_DAILY_HADITHS.length - 1) {
      const next = SAHIH_BUKHARI_DAILY_HADITHS[currentIndex + 1];
      setSearchParams({ page: String(next.pageNumber), hadith: String(next.hadithNumber) });
    }
  };

  const handleCopy = () => {
    const textToCopy = `${currentHadith.arabicText}\n\nاردو ترجمہ (اعلیٰ حضرت امام احمد رضا خان علیہ الرحمہ):\n${currentHadith.urduTranslation}\n\nEnglish Translation:\n${currentHadith.englishTranslation}\n\nReference: ${currentHadith.reference} — Page ${currentHadith.pageNumber}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
        maxWidth: 960,
        margin: '0 auto',
        padding: 'var(--space-2) 0 var(--space-8)',
      }}
    >
      {/* Top Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <button
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate('/allah-names');
            }
          }}
          className="btn btn-sm btn-outline"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Badge variant="gold" style={{ fontSize: '0.80rem', fontWeight: 700 }}>
            <BookOpen size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
            Sahih al-Bukhari • صحیح البخاری شریف
          </Badge>
          <Badge variant="gray" style={{ fontSize: '0.80rem', fontWeight: 600 }}>
            Page {currentHadith.pageNumber}
          </Badge>
        </div>
      </div>

      {/* Main Authentic Hadith Reader Card */}
      <Card
        style={{
          padding: 'clamp(20px, 4vw, 32px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          borderLeft: '4px solid var(--brand-primary)',
          backgroundColor: 'var(--bg-surface-elevated)',
        }}
      >
        {/* Book & Chapter Details */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            paddingBottom: 16,
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span
              style={{
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'var(--brand-gold)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Hadith No. {currentHadith.hadithNumber} • {currentHadith.reference}
            </span>

            <span
              className="text-xs text-muted"
              style={{ fontWeight: 600 }}
            >
              Narrated by: {currentHadith.narrator}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div
              style={{
                fontSize: '0.95rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
              }}
            >
              {currentHadith.bookNameEnglish}
              {currentHadith.chapterNameEnglish && ` — ${currentHadith.chapterNameEnglish}`}
            </div>

            <div
              className="font-arabic"
              style={{
                fontSize: '1.05rem',
                color: 'var(--text-secondary)',
                direction: 'rtl',
                textAlign: 'right',
                lineHeight: 1.6,
              }}
            >
              {currentHadith.bookNameArabic}
              {currentHadith.chapterNameArabic && ` — ${currentHadith.chapterNameArabic}`}
            </div>
          </div>
        </div>

        {/* Authentic Arabic Text with Tashkeel */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px 20px',
            boxShadow: 'var(--neu-shadow-inset-sm)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            className="font-arabic"
            style={{
              fontSize: 'clamp(1.25rem, 2.8vw, 1.55rem)',
              color: 'var(--text-primary)',
              direction: 'rtl',
              textAlign: 'center',
              lineHeight: 2.1,
              fontWeight: 500,
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
            }}
          >
            {currentHadith.arabicText}
          </div>
        </div>

        {/* Authentic Urdu Translation by Ala Hazrat */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px 20px',
            boxShadow: 'var(--neu-shadow-raised-sm)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.78rem',
              fontWeight: 700,
              color: 'var(--brand-gold)',
            }}
          >
            <Sparkles size={13} fill="currentColor" />
            <span>اردو ترجمہ: {currentHadith.urduTranslator}</span>
          </div>

          <div
            style={{
              fontFamily: 'var(--font-urdu)',
              fontSize: 'clamp(1.05rem, 2.2vw, 1.25rem)',
              color: 'var(--text-primary)',
              direction: 'rtl',
              textAlign: 'center',
              lineHeight: 2.0,
              fontWeight: 500,
            }}
          >
            {currentHadith.urduTranslation}
          </div>
        </div>

        {/* English Translation */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            padding: '16px 20px',
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <span
            style={{
              fontSize: '0.76rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            English Translation
          </span>
          <p
            style={{
              margin: 0,
              fontSize: 'clamp(0.90rem, 1.8vw, 0.98rem)',
              color: 'var(--text-secondary)',
              lineHeight: 1.65,
            }}
          >
            {currentHadith.englishTranslation}
          </p>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            paddingTop: 12,
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {/* Previous / Next Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrev}
              disabled={currentIndex <= 0}
              icon={<ChevronLeft size={15} />}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNext}
              disabled={currentIndex >= SAHIH_BUKHARI_DAILY_HADITHS.length - 1}
              icon={<ChevronRight size={15} />}
              iconPosition="right"
            >
              Next
            </Button>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              icon={copied ? <Check size={14} /> : <Copy size={14} />}
            >
              {copied ? 'Copied' : 'Copy Hadith'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/allah-names')}
              icon={<Sparkles size={14} />}
            >
              99 Names of Allah
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
