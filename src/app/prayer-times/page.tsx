import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';
import { SiteNav } from '../../components/seo/SiteNav';

const TITLE = 'Daily Prayer Times & Salah Schedule';
const DESCRIPTION =
  'Check accurate daily prayer times by city or GPS coordinates with Hanafi and Shafi options, Hijri calendar dates, and all five obligatory Salah timings.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/prayer-times' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/prayer-times',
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

export default function PrayerTimesRoutePage() {
  return (
    <>
      <h1 className="sr-only">Local Prayer Times Calendar with Hanafi and Shafi Options</h1>
      <p className="sr-only">
        View accurate daily prayer times for Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha based on your city or GPS coordinates. Switch smoothly between Hanafi and Shafi juristic settings, browse upcoming calendar dates with Hijri conversions, and review clear countdowns for each upcoming Salah time throughout the day.
      </p>
      <SiteNav />
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/prayer-times" />
      <ClientApp />
    </>
  );
}
