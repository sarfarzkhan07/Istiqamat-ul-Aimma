import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';

const TITLE = 'The 99 Names of Allah & Asma-e-Mustafa';
const DESCRIPTION =
  'Learn the 99 names of Allah and the blessed titles of Prophet Muhammad together with Arabic calligraphy, clear transliteration, and Roman Urdu meanings.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/allah-names' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/allah-names',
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

export default function AllahNamesRoutePage() {
  return (
    <>
      <h1 className="sr-only">Asma-ul-Husna: Reflecting on the 99 Names of Allah</h1>
      <p className="sr-only">
        Study the 99 names of Allah alongside the blessed names and titles of Prophet Muhammad in a clear responsive grid. Each card presents crisp Arabic calligraphy, readable transliteration, and concise Roman Urdu meaning, accompanied by authentic Sahih al-Bukhari and Sahih Muslim Hadith references on this dedicated names page.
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
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/allah-names" />
      <ClientApp />
    </>
  );
}
