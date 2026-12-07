import type { Metadata } from 'next';
import ClientApp from '../ClientApp';

const TITLE = 'Daily Prayer Times & Salah Tracker';
const DESCRIPTION =
  "Check daily prayer times by city or GPS with Hanafi and Shafi'i options, track your five Salah records, review prayer history, and manage Qaza Namaz.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/prayer-times' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/prayer-times',
  },
};

export default function PrayerTimesRoutePage() {
  return (
    <>
      <h1 className="sr-only">Local Prayer Times Schedule and Namaz Tracker</h1>
      <ClientApp />
    </>
  );
}
