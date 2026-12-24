import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';
import { SiteNav } from '../../components/seo/SiteNav';
import { RouteServerShell } from '../../components/seo/RouteServerShell';

const TITLE = 'Read Quran Online with Translation';
const DESCRIPTION =
  'Read Quran online with Arabic script and Tajweed Mushaf pages alongside Urdu and English translations, Surah and Juz navigation, and audio recitation.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/quran' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/quran',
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

export default function QuranRoutePage() {
  return (
    <>
      <SiteNav />
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/quran" />
      <ClientApp
        serverShell={
          <RouteServerShell
            breadcrumb="Holy Quran"
            headline="Read Quran Online by Surah, Juz and Mushaf Page"
            intro="Read the Qur’an online in 13-line Tajweed Mushaf pages or verse-by-verse Arabic script paired with Urdu and English translations, Surah and Juz navigation, and audio recitation."
            sections={[
              {
                heading: 'Navigate by Surah',
                body: 'Open commonly recited chapters directly in the interactive reader.',
                links: [
                  { href: '/quran?surah=1', label: 'Surah Al-Fatihah (1)' },
                  { href: '/quran?surah=18', label: 'Surah Al-Kahf (18)' },
                  { href: '/quran?surah=36', label: 'Surah Ya-Sin (36)' },
                  { href: '/quran?surah=67', label: 'Surah Al-Mulk (67)' },
                ],
              },
              {
                heading: 'Related Audio and Reading Guides',
                links: [
                  { href: '/surah-al-mulk', label: 'Surah Al-Mulk Audio & Sleep Timer' },
                  { href: '/blog/surah-mulk-benefits', label: 'Surah Mulk Benefits and Hadith' },
                  {
                    href: '/blog/surah-kahf-on-friday',
                    label: 'Surah Kahf on Friday: Benefits and Hadith',
                  },
                  { href: '/azkar', label: 'Morning Azkar & Duas' },
                ],
              },
            ]}
          />
        }
      />
    </>
  );
}
