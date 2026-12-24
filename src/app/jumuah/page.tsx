import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';
import { SiteNav } from '../../components/seo/SiteNav';
import { RouteServerShell } from '../../components/seo/RouteServerShell';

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
      <SiteNav />
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/jumuah" />
      <ClientApp
        serverShell={
          <RouteServerShell
            breadcrumb="Jumu'ah Specials"
            headline="Essential Sunnah Acts for Jummah Prayer and Surah Al-Kahf"
            intro="Prepare for weekly Jummah prayer with five recommended Friday Sunnah acts, direct access to Surah Al-Kahf (110 verses), the current Hijri date, and a built-in Salawat Durood counter."
            sections={[
              {
                heading: 'Surah Al-Kahf (The Cave)',
                body: 'Chapter 18 of the Qur’an contains 110 verses.',
                links: [
                  { href: '/quran?surah=18', label: 'Open Surah Al-Kahf' },
                  {
                    href: '/blog/surah-kahf-on-friday',
                    label: 'Read: Surah Kahf on Friday — Benefits and Hadith',
                  },
                ],
              },
              {
                heading: 'Sunnah Acts of Friday',
                items: [
                  'Perform Ghusl (Ritual Bath) — Purify before attending Salah',
                  'Wear Clean / Best Clothes — Dress in pure white or neat attire',
                  'Apply Perfume / Attar — Sunnah fragrance (for men)',
                  'Use Miswak / Clean Teeth — Oral hygiene before congregation',
                  'Early Arrival to the Masjid — Listen attentively to the Khutbah',
                ],
                links: [
                  { href: '/prayer-times', label: 'View Friday prayer times' },
                  { href: '/azkar', label: 'Browse Azkar & Duas' },
                ],
              },
            ]}
          />
        }
      />
    </>
  );
}
