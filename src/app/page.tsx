import type { Metadata } from 'next';
import ClientApp from './ClientApp';
import { ServerHadithCard } from '../components/dashboard/ServerHadithCard';
import { PageJsonLd } from '../components/seo/PageJsonLd';

export const revalidate = 3600;

const TITLE = 'Istiqamat ul Aimma Islamic Companion';
const DESCRIPTION =
  'Istiqamat ul Aimma is a complete Islamic companion featuring daily Salah timings, online Quran pages, Hadith books, daily supplications, and Asma-ul-Husna.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/',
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

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">Your Daily Islamic Companion for Salah, Quran and Knowledge</h1>
      <p className="sr-only">
        Istiqamat ul Aimma brings essential daily worship tools together in one calm digital space. Users can view local Salah schedules for Hanafi and Shafi calculations, read Quran Mushaf pages with translations and audio, browse Hadith and Fiqh books, recite morning and evening supplications, and reflect on Asma-ul-Husna and Asma-e-Mustafa.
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
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/" />
      <ClientApp serverShell={<ServerHadithCard />} />
    </>
  );
}
