import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';

const TITLE = 'Morning Azkar, Duas & Durood Shareef';
const DESCRIPTION =
  'Recite morning azkar, evening duas, Durood-e-Taj, and post-Namaz supplications with clear Arabic script, Roman Urdu transliteration, translations, and audio.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/azkar' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/azkar',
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

export default function AzkarRoutePage() {
  return (
    <>
      <h1 className="sr-only">Read Morning Azkar with Durood Shareef and Quranic Duas</h1>
      <p className="sr-only">
        Read morning azkar alongside daily azkar collections including Durood-e-Taj, post-prayer supplications, and selected Quranic duas in one organized space. Browse Arabic text with Roman Urdu transliteration, Urdu and English translations, search by keyword, adjust Arabic font sizes, listen to Durood audio recitation, and bookmark or copy favorite supplications.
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
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/azkar" />
      <ClientApp />
    </>
  );
}
