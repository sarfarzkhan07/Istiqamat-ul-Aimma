import type { Metadata } from 'next';
import ClientApp from '../ClientApp';

const TITLE = 'Islamic Library: Hadith & Fiqh Books';
const DESCRIPTION =
  'Browse the Islamic library of Hadith collections and Hanafi Fiqh volumes with multi-volume navigation, page search, zoom controls, and reading progress.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/library' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/library',
  },
};

export default function LibraryRoutePage() {
  return (
    <>
      <h1 className="sr-only">Explore Hadith and Hanafi Fiqh in the Islamic Library</h1>
      <ClientApp />
    </>
  );
}
