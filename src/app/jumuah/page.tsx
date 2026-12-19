import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';

const TITLE = 'Jummah Prayer Sunnahs & Surah Al-Kahf';
const DESCRIPTION =
  'Prepare for Jummah prayer with five Friday Sunnah acts, direct access to Surah Al-Kahf, a Hijri date badge, and a Salawat Durood recitation counter.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/jumuah' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/jumuah',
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

export default function JumuahRoutePage() {
  return (
    <>
      <h1 className="sr-only">Essential Sunnah Acts for Jummah Prayer and Surah Al-Kahf</h1>
      <p className="sr-only">
        Prepare for weekly jummah prayer by practicing five recommended acts, including ritual ghusl, wearing clean clothes, applying attar, using miswak, and arriving early for the khutbah. Check the current Hijri date, open the 110 verses of Surah Al-Kahf, and count Salawat upon the Prophet with the built-in Durood tracker.
      </p>
      <nav className="sr-only" aria-label="Site pages">
        <a href="/">Istiqamat ul Aimma Home</a>
        <a href="/prayer-times">Daily Salah Schedule</a>
        <a href="/quran">Read Quran Online with Translation</a>
        <a href="/library">Islamic Library Hadith and Fiqh Books</a>
        <a href="/azkar">Daily Azkar and Masnoon Duas</a>
        <a href="/allah-names">99 Names of Allah and Asma-e-Mustafa</a>
        <a href="/surah-al-mulk">Surah Al Mulk Nightly Reading and Audio</a>
        <a href="/calendar">Islamic Calendar and Hijri Dates</a>
        <a href="/jumuah">Jumuah Prayer Sunnahs and Surah Al-Kahf</a>
        <a href="/qaza">Qaza Namaz Counter and Makeup Log</a>
      </nav>
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/jumuah" />
      <ClientApp />
    </>
  );
}
