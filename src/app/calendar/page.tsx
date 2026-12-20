import type { Metadata } from 'next';
import ClientApp from '../ClientApp';
import { PageJsonLd } from '../../components/seo/PageJsonLd';
import { SiteNav } from '../../components/seo/SiteNav';

const TITLE = 'Islamic Calendar: Hijri & Monthly Grid';
const DESCRIPTION =
  'Explore the monthly Islamic calendar combining Hijri and Gregorian dates, Urdu lunar month names, quick date selectors, and instant Today reset tools.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/calendar' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/calendar',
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

export default function CalendarRoutePage() {
  return (
    <>
      <h1 className="sr-only">Monthly Islamic Calendar with Hijri Months and Date Selectors</h1>
      <p className="sr-only">
        Browse the monthly Islamic calendar uniting Hijri lunar dates, Urdu Hijri month names, and Gregorian days in one responsive grid. Switch across years and months using quick dropdown selectors, jump back to Today in one tap, and inspect daily calendar cells accurately across desktop and mobile.
      </p>
      <SiteNav />
      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/calendar" />
      <ClientApp />
    </>
  );
}
