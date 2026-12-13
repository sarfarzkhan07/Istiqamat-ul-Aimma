import type { Metadata } from 'next';
import ClientApp from '../ClientApp';

const TITLE = 'Daily Azkar, Duas & Tasbih Counter';
const DESCRIPTION =
  'Recite authentic daily azkar for morning and evening remembrance alongside Durood Shareef, Sunnah supplications, translations, and a digital Tasbih counter.';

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
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function AzkarRoutePage() {
  return (
    <>
      <h1 className="sr-only">Morning and Evening Supplications with Daily Azkar</h1>
      <p className="sr-only">
        Recite authentic daily azkar organized for morning and evening remembrance, Durood Shareef, and Sunnah supplications across everyday moments. Read clear Arabic text alongside transliteration and English translation, tap the integrated digital Tasbih counter to count your dhikr repetitions, and switch categories effortlessly between supplication collections.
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
