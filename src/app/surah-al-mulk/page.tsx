import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';
import { SiteNav } from '../../components/seo/SiteNav';
import { RouteServerShell } from '../../components/seo/RouteServerShell';

const TITLE = 'Surah Mulk Nightly Audio & Sleep Timer';
const DESCRIPTION =
  'Listen to Surah Mulk every night with four Quran reciters, audio loop and seek controls, volume adjustment, and a built-in sleep timer for Surah Al-Mulk.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/surah-al-mulk' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/surah-al-mulk',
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

export default function SurahAlMulkRoutePage() {
  return (
    <>
      <SiteNav />
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/surah-al-mulk" />
      <ClientApp
        serverShell={
          <RouteServerShell
            breadcrumb="Surah Al-Mulk"
            headline="Listen to Surah Mulk Audio Recitation Before Sleep"
            intro="Listen to Surah Al-Mulk (Surah 67, 30 verses) across four reciters with seek and loop controls, volume adjustment, and a built-in sleep timer."
            sections={[
              {
                heading: 'Reciters and Sleep Timer Controls',
                body: 'Sleep timer options include 10, 20, 30, 45, and 60 minutes, or stop automatically at the end of the Surah.',
                items: [
                  'Sheikh Mishary Rashid Alafasy (Hafs an Asim)',
                  'Sheikh Mahmoud Khalil Al-Husary (Murattal)',
                  'Sheikh Abdul Basit Abdul Samad (Murattal)',
                  'Sheikh Saad Al-Ghamdi (Hafs an Asim)',
                ],
              },
              {
                heading: 'Reading and Virtue Sources',
                body: 'Referenced collections: Jami‘ at-Tirmidhi 2891 and Sunan Abi Dawud 1400.',
                links: [
                  { href: '/quran?surah=67', label: 'Read Surah Al-Mulk in Quran' },
                  {
                    href: '/blog/surah-mulk-benefits',
                    label: 'Read: Surah Mulk Benefits and Hadith',
                  },
                ],
              },
            ]}
          />
        }
      />
    </>
  );
}
