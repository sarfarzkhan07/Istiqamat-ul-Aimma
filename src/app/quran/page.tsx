import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';

const TITLE = 'Read Quran Online with Translation';
const DESCRIPTION =
  'Read Quran online with Arabic script and Tajweed Mushaf pages alongside Urdu and English translations, Surah and Juz navigation, and audio recitation.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/quran' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/quran',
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

export default function QuranRoutePage() {
  return (
    <>
      <h1 className="sr-only">Read Quran Online by Surah, Juz and Mushaf Page</h1>
      <p className="sr-only">
        Read Quran online in crisp 13-line Tajweed Mushaf pages or verse-by-verse Arabic script paired with Urdu and English translations. Navigate effortlessly by Surah name, Juz number, or printed page index, listen to clear audio recitations from renowned Qaris, and adjust viewing zoom cleanly across desktop and mobile screens.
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
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/quran" />
      <ClientApp />
    </>
  );
}
