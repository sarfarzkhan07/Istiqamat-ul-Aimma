import type { Metadata } from 'next';
import ClientApp from '../ClientApp';

const TITLE = 'Read Quran Online with Translation';
const DESCRIPTION =
  'Read Quran online with Arabic script and Tajweed Mushaf pages alongside Urdu and English translations, Surah navigation, and audio recitation.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/quran' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/quran',
  },
};

export default function QuranRoutePage() {
  return (
    <>
      <h1 className="sr-only">Read Quran Online by Surah, Juz and Mushaf Page</h1>
      <ClientApp />
    </>
  );
}
