import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';

const TITLE = 'Islamic Library: Hadith & Fiqh Books';
const DESCRIPTION =
  'Explore the Islamic library of authentic Hadith collections and Hanafi Fiqh volumes featuring language filters, search tools, and a clean page reader.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/library' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/library',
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

export default function LibraryRoutePage() {
  return (
    <>
      <h1 className="sr-only">Explore Hadith and Hanafi Fiqh in the Islamic Library</h1>
      <p className="sr-only">
        Browse the digital Islamic library featuring classical Sunni Hadith collections, Hanafi Fiqh works, Fatawa volumes, and community books. Search titles cleanly by keyword or language filter, open multi-volume works in a distraction-free canvas book reader, jump directly to page numbers, and zoom comfortably on any device.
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
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/library" />
      <ClientApp />
    </>
  );
}
