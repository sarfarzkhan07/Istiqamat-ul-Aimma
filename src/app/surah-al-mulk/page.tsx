import type { Metadata } from 'next';
import ClientApp from '../ClientApp';

const TITLE = 'Surah Al Mulk: Nightly Reading & Audio';
const DESCRIPTION =
  'Read and listen to Surah Al Mulk every night with clear Arabic script, Urdu and English translations, verse navigation, and dedicated audio recitation controls.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/surah-al-mulk' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/surah-al-mulk',
    siteName: 'Istiqamat ul Aimma',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function SurahAlMulkRoutePage() {
  return (
    <>
      <h1 className="sr-only">Read and Listen to Surah Al Mulk Before Sleep</h1>
      <p className="sr-only">
        Prepare for peaceful rest by reading and listening to Surah Al Mulk, Surah 67 of the Holy Quran, recommended for nightly recitation. Follow all thirty verses in clear Arabic script with translation support, play soothing audio recitation, and use dedicated playback and timer controls designed for nightly reflection.
      </p>
      <nav className="sr-only" aria-label="Site pages">
        <a href="/">Istiqamat ul Aimma Home</a>
        <a href="/prayer-times">Daily Prayer Times and Salah Schedule</a>
        <a href="/quran">Read Quran Online with Translation</a>
        <a href="/library">Islamic Library Hadith and Fiqh Books</a>
        <a href="/azkar">Daily Azkar and Masnoon Duas</a>
        <a href="/allah-names">99 Names of Allah and Asma-e-Mustafa</a>
        <a href="/surah-al-mulk">Surah Al Mulk Nightly Reading and Audio</a>
      </nav>
      <ClientApp />
    </>
  );
}
