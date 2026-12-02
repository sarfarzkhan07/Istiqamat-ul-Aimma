import React from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { BackArrowButton } from '../../components/common/BackArrowButton';
import { Moon } from 'lucide-react';

export const RamadanPage: React.FC = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        padding: 'var(--space-6)',
      }}
    >
      <div style={{ width: '100%', maxWidth: 520, marginBottom: 'var(--space-3)', display: 'flex', justifyContent: 'flex-start' }}>
        <BackArrowButton to="/" label="Home" title="Back to Dashboard" />
      </div>
      <Card
        highlighted
        style={{
          maxWidth: 520,
          width: '100%',
          textAlign: 'center',
          padding: '40px 28px',
          borderRadius: 20,
          borderTop: '4px solid var(--brand-gold)',
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            color: 'var(--brand-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px',
          }}
        >
          <Moon size={30} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <Badge variant="gold">
            Ramadan Portal
          </Badge>
        </div>

        <h2
          className="heading-2"
          style={{
            margin: '0 0 10px',
            fontSize: '1.65rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
          }}
        >
          Coming Soon
        </h2>

        <p
          style={{
            margin: 0,
            fontSize: '0.95rem',
            lineHeight: 1.6,
            color: 'var(--text-secondary)',
          }}
        >
          We are preparing the Ramadan Portal
        </p>
      </Card>
    </div>
  );
};

/*
 * Previous Ramadan Portal implementation (temporarily commented out for Coming Soon):
 *
import React from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Moon } from 'lucide-react';

export const RamadanPage: React.FC = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        padding: 'var(--space-6)',
      }}
    >
      <Card
        highlighted
        style={{
          maxWidth: 520,
          width: '100%',
          textAlign: 'center',
          padding: '40px 28px',
          borderRadius: 20,
          borderTop: '4px solid var(--brand-gold)',
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            color: 'var(--brand-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px',
          }}
        >
          <Moon size={30} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <Badge variant="gold">
            <Sparkles size={12} /> Ramadan Portal
          </Badge>
        </div>

        <h2
          className="heading-2"
          style={{
            margin: '0 0 10px',
            fontSize: '1.65rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
          }}
        >
          Coming Soon
        </h2>

        <p
          style={{
            margin: 0,
            fontSize: '0.95rem',
            lineHeight: 1.6,
            color: 'var(--text-secondary)',
          }}
        >
          We are preparing the Ramadan Portal with Sehri &amp; Iftar timings, authentic duas, and daily Ramadan guidance. Stay tuned!
        </p>
      </Card>
    </div>
  );
};
*/

// Previous Ramadan Portal implementation (commented out for Coming Soon):
//  * Previous Ramadan Portal implementation (temporarily commented out for Coming Soon):
//  *
// import React, { useState, useEffect } from 'react';
// import { Card } from '../../components/common/Card';
// import { Badge } from '../../components/common/Badge';
// import { usePrayerTimes } from '../../hooks/usePrayerTimes.js';
// import { useCentralHijriDate } from '../../hooks/useCentralHijriDate.js';
// import { Sparkles, Moon, Sun, BookOpen } from 'lucide-react';
// 
// export const RamadanPage: React.FC = () => {
//   const { timetable } = usePrayerTimes();
//   const centralHijri = useCentralHijriDate();
// 
//   const isRamadan = centralHijri.month === 9;
//   const currentHijriYear = centralHijri.year;
// 
//   const [countdownText, setCountdownText] = useState('00:00:00');
//   const [nextEventLabel, setNextEventLabel] = useState('Iftar');
// 
//   const fajrSlot = timetable.prayers.find((p) => p.key === 'fajr');
//   const maghribSlot = timetable.prayers.find((p) => p.key === 'maghrib');
// 
//   const sehriTimeStr = fajrSlot?.timeFormatted || '05:38 AM';
//   const iftarTimeStr = maghribSlot?.timeFormatted || '05:59 PM';
// 
//   // Live countdown calculation
//   useEffect(() => {
//     const updateCountdown = () => {
//       const now = new Date();
//       if (!fajrSlot || !maghribSlot) return;
// 
//       const fajrDate = fajrSlot.date;
//       const maghribDate = maghribSlot.date;
// 
//       let targetDate = maghribDate;
//       let label = 'Iftar';
// 
//       if (now < fajrDate) {
//         targetDate = fajrDate;
//         label = 'Sehri Ends (Fajr)';
//       } else if (now < maghribDate) {
//         targetDate = maghribDate;
//         label = 'Iftar Time (Maghrib)';
//       } else {
//         // Next day Fajr
//         targetDate = new Date(fajrDate.getTime() + 24 * 60 * 60 * 1000);
//         label = 'Tomorrow Sehri (Fajr)';
//       }
// 
//       setNextEventLabel(label);
// 
//       const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
//       const hours = Math.floor(diffMs / (1000 * 60 * 60));
//       const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
//       const secs = Math.floor((diffMs % (1000 * 60)) / 1000);
// 
//       setCountdownText(
//         `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
//       );
//     };
// 
//     updateCountdown();
//     const interval = setInterval(updateCountdown, 1000);
//     return () => clearInterval(interval);
//   }, [fajrSlot, maghribSlot]);
// 
//   return (
//     <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
//       {/* 1. Ramadan Timings Strip: Sehri, Iftar & Live Countdown */}
//       <div className="grid-3">
//         {/* Sehri Cutoff Card */}
//         <Card highlighted style={{ borderLeft: '4px solid var(--brand-primary)', padding: '16px 20px', borderRadius: 16 }}>
//           <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
//             <div
//               style={{
//                 width: 44,
//                 height: 44,
//                 borderRadius: 'var(--radius-md)',
//                 backgroundColor: 'rgba(16, 185, 129, 0.15)',
//                 color: 'var(--brand-primary)',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 flexShrink: 0,
//               }}
//             >
//               <Moon size={22} />
//             </div>
//             <div>
//               <span className="label" style={{ color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.72rem', fontWeight: 700 }}>
//                 Sehri Ends / Fajr
//               </span>
//               <div
//                 style={{
//                   fontSize: '1.45rem',
//                   fontWeight: 800,
//                   fontFamily: 'var(--font-sans)',
//                   lineHeight: 1.15,
//                   whiteSpace: 'nowrap',
//                 }}
//               >
//                 {sehriTimeStr}
//               </div>
//             </div>
//           </div>
//         </Card>
// 
//         {/* Iftar Time Card */}
//         <Card highlighted style={{ borderLeft: '4px solid var(--brand-gold)', padding: '16px 20px', borderRadius: 16 }}>
//           <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
//             <div
//               style={{
//                 width: 44,
//                 height: 44,
//                 borderRadius: 'var(--radius-md)',
//                 backgroundColor: 'rgba(245, 158, 11, 0.15)',
//                 color: 'var(--brand-gold)',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 flexShrink: 0,
//               }}
//             >
//               <Sun size={22} />
//             </div>
//             <div>
//               <span className="label" style={{ color: 'var(--brand-gold)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.72rem', fontWeight: 700 }}>
//                 Iftar / Maghrib
//               </span>
//               <div
//                 style={{
//                   fontSize: '1.45rem',
//                   fontWeight: 800,
//                   fontFamily: 'var(--font-sans)',
//                   color: 'var(--text-gold)',
//                   lineHeight: 1.15,
//                   whiteSpace: 'nowrap',
//                 }}
//               >
//                 {iftarTimeStr}
//               </div>
//             </div>
//           </div>
//         </Card>
// 
//         {/* Countdown Card */}
//         <Card
//           style={{
//             background: 'linear-gradient(135deg, var(--bg-card), rgba(16, 185, 129, 0.06))',
//             padding: '16px 20px',
//             borderRadius: 16,
//             display: 'flex',
//             flexDirection: 'column',
//             justifyContent: 'center',
//           }}
//         >
//           <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
//             <span className="label" style={{ color: 'var(--brand-primary)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.72rem', fontWeight: 700 }}>
//               To {nextEventLabel}
//             </span>
//             <Badge variant="gold">
//               <Sparkles size={10} /> {isRamadan ? `${currentHijriYear} AH` : 'Ramadan'}
//             </Badge>
//           </div>
//           <div
//             style={{
//               fontSize: '1.45rem',
//               fontWeight: 800,
//               fontFamily: 'monospace, var(--font-sans)',
//               color: 'var(--brand-primary)',
//               letterSpacing: '0.05em',
//               marginTop: 2,
//               whiteSpace: 'nowrap',
//             }}
//           >
//             {countdownText}
//           </div>
//           <span className="text-xs text-muted" style={{ marginTop: 2 }}>{timetable.location.city || 'Local'} Timetable</span>
//         </Card>
//       </div>
// 
//       {/* 2. Authentic Ramadan Hadiths & Supplications */}
//       <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginTop: 8 }}>
//         <h3 className="heading-3" style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
//           <BookOpen size={18} style={{ color: 'var(--brand-gold)' }} />
//           Authentic Ramadan Hadith & Duas
//         </h3>
// 
//         {/* Hadith 1: Blessings of Ramadan */}
//         <Card style={{ borderLeft: '4px solid var(--brand-primary)', padding: '20px 24px', borderRadius: 16 }}>
//           <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
//             <Badge variant="emerald">Virtues of Ramadan</Badge>
//             <span className="reference-text" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
//               Sahih al-Bukhari #1899 • Sahih Muslim #1079
//             </span>
//           </div>
// 
//           <p
//             className="dua-text"
//             style={{ fontSize: '1.35rem', margin: '14px 0', color: 'var(--text-primary)', textAlign: 'right', lineHeight: 1.8 }}
//             dir="rtl"
//           >
//             إِذَا دَخَلَ رَمَضَانُ فُتِّحَتْ أَبْوَابُ السَّمَاءِ، وَغُلِّقَتْ أَبْوَابُ جَهَنَّمَ، وَسُلْسِلَتِ الشَّيَاطِينُ
//           </p>
// 
//           <p className="translation-text" style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: '6px 0 0 0', lineHeight: 1.5 }}>
//             Sayyiduna Abu Hurairah (رضي الله عنه) narrated that Rasulullah (ﷺ) said:
//             <br />
//             <strong>"When the month of Ramadan arrives, the gates of heaven are opened, the gates of Hellfire are closed, and the devils are chained."</strong>
//           </p>
//         </Card>
// 
//         {/* Hadith 2: Forgiveness for Fasting */}
//         <Card style={{ borderLeft: '4px solid var(--brand-gold)', padding: '20px 24px', borderRadius: 16 }}>
//           <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
//             <Badge variant="gold">Fasting with Faith</Badge>
//             <span className="reference-text" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
//               Sahih al-Bukhari #1904 • Sahih Muslim #760
//             </span>
//           </div>
// 
//           <p
//             className="dua-text"
//             style={{ fontSize: '1.35rem', margin: '14px 0', color: 'var(--text-primary)', textAlign: 'right', lineHeight: 1.8 }}
//             dir="rtl"
//           >
//             مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ
//           </p>
// 
//           <p className="translation-text" style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: '6px 0 0 0', lineHeight: 1.5 }}>
//             Sayyiduna Abu Hurairah (رضي الله عنه) narrated that the Messenger of Allah (ﷺ) said:
//             <br />
//             <strong>"Whoever fasts the month of Ramadan out of sincere faith and hoping for Allah's reward, all his previous sins will be forgiven."</strong>
//           </p>
//         </Card>
// 
//         {/* Authentic Iftar & Laylat al-Qadr Duas Grid */}
//         <div className="grid-2">
//           {/* Iftar Dua */}
//           <Card style={{ borderLeft: '4px solid var(--brand-gold)', padding: '18px 20px', borderRadius: 16 }}>
//             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
//               <Badge variant="gold">Authentic Iftar Supplication</Badge>
//               <span className="reference-text" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Sunan Abi Dawud #2357</span>
//             </div>
//             <p
//               className="dua-text"
//               style={{ fontSize: '1.3rem', margin: '12px 0', color: 'var(--text-primary)', textAlign: 'right', lineHeight: 1.8 }}
//               dir="rtl"
//             >
//               ذَهَبَ الظَّمَأُ وَابْتَلَّتِ العُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ
//             </p>
//             <p className="translation-text" style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
//               "The thirst has vanished, the veins are moistened, and the reward is established, if Allah wills."
//             </p>
//           </Card>
// 
//           {/* Laylat al-Qadr Dua */}
//           <Card style={{ borderLeft: '4px solid var(--brand-primary)', padding: '18px 20px', borderRadius: 16 }}>
//             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
//               <Badge variant="emerald">Laylat al-Qadr Supplication</Badge>
//               <span className="reference-text" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Jami` at-Tirmidhi #3513</span>
//             </div>
//             <p
//               className="dua-text"
//               style={{ fontSize: '1.3rem', margin: '12px 0', color: 'var(--text-primary)', textAlign: 'right', lineHeight: 1.8 }}
//               dir="rtl"
//             >
//               اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ العَفْوَ فَاعْفُ عَنِّي
//             </p>
//             <p className="translation-text" style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
//               "O Allah, You are Most Forgiving, and You love forgiveness; so pardon and forgive me."
//             </p>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// };

export default RamadanPage;
