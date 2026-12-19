import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';

const TITLE = 'Qaza Namaz Counter & Backlog Schedule';
const DESCRIPTION =
  'Calculate missed prayers since Baligh age and log qaza namaz completions across Fajr, Zuhr, Asr, Maghrib, Isha, and Hanafi Witr with private account sync.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/qaza' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/qaza',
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

export default function QazaRoutePage() {
  return (
    <>
      <h1 className="sr-only">Manage Qaza Namaz Completions and Lifetime Backlog Counts</h1>
      <p className="sr-only">
        Organize your qaza namaz obligations cleanly across Fajr, Zuhr, Asr, Maghrib, Isha, and Hanafi Witr. Estimate lifetime missed prayers from your birthdate and Baligh age, update or repay counts individually as you complete makeup prayers, and keep your fulfillment progress saved securely with your account.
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
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/qaza" />
      <ClientApp />
    </>
  );
}
