import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';

const TITLE = 'Surah Mulk Nightly Audio & Sleep Timer';
const DESCRIPTION =
  'Listen to Surah Mulk every night with four Quran reciters, audio loop and seek controls, volume adjustment, and a built-in sleep timer for Surah Al-Mulk.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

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
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og-image.jpg'],
  },
};

export default function SurahAlMulkRoutePage() {
  return (
    <>
      <h1 className="sr-only">Listen to Surah Mulk Audio Recitation Before Sleep</h1>
      <p className="sr-only">
        Listen to surah mulk before sleep with this dedicated audio player featuring Surah 67 across four renowned reciters. Switch between Mishary Alafasy, Husary, Abdul Basit, and Ghamdi recitations, scrub or loop playback, adjust audio volume, set a countdown timer until end of surah, and read the Sunnah virtue narration.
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
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/surah-al-mulk" />
      <ClientApp />
    </>
  );
}
