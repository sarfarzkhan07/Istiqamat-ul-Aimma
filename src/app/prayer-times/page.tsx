import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';
import { SiteNav } from '../../components/seo/SiteNav';
import { RouteServerShell } from '../../components/seo/RouteServerShell';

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
      <SiteNav />
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/prayer-times" />
      <ClientApp
        serverShell={
          <RouteServerShell
            breadcrumb="Prayer Times"
            headline="Local Prayer Times Calendar with Hanafi and Shafi Options"
            intro="View daily prayer times for Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha based on your city or GPS coordinates, with Hanafi and Shafi juristic settings and Hijri date conversions."
            sections={[
              {
                heading: "Today's Five Fard Prayers",
                body: 'Daily timetables cover Fajr, Dhuhr, Asr, Maghrib, and Isha with clear start times, ending windows, and countdowns.',
              },
              {
                heading: 'Prayer Timetable and Related Pages',
                body: 'Browse upcoming dates with Hijri conversions and manage daily worship schedules.',
                links: [
                  { href: '/jumuah', label: "Jumu'ah Prayer Sunnahs" },
                  { href: '/calendar', label: 'Islamic Calendar (Hijri Dates)' },
                  { href: '/qaza', label: 'Qaza Namaz Counter' },
                ],
              },
            ]}
          />
        }
      />
    </>
  );
}
