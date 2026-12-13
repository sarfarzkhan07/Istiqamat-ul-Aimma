import type { Metadata } from 'next';
import ClientApp from '../ClientApp';

const TITLE = 'Jumuah Prayer Sunnahs & Surah Al-Kahf';
const DESCRIPTION =
  'Prepare for Jumuah prayer with essential Friday Sunnah acts, direct access to Surah Al-Kahf, Hijri date display, and a Salawat Durood recitation counter.';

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
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function JumuahRoutePage() {
  return (
    <>
      <h1 className="sr-only">Sunnah Acts for Jumuah Prayer with Surah Al-Kahf and Salawat</h1>
      <p className="sr-only">
        Prepare for weekly Jumuah prayer by following five authentic Friday Sunnah acts including ghusl, clean attire, attar, miswak, and arriving early. View the current Hijri date badge, open the 110 verses of Surah Al-Kahf with one tap, and send Salawat upon the Prophet with the built-in Durood counter.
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
      <ClientApp />
    </>
  );
}
