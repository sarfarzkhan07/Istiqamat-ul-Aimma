import type { Metadata, Viewport } from 'next';
import '../styles/main.css';

export const metadata: Metadata = {
  title: 'Istiqamat ul Aimma | Guided by the Four Imams, refined for a disciplined life',
  description: 'Istiqamat ul Aimma — Guided by the Four Imams, refined for a disciplined life. Complete authentic Islamic web application with high-precision prayer times, Quran recitation, multi-volume Hadith & Fiqh library, Qibla compass, and Islamic tools.',
  keywords: [
    'Istiqamat ul Aimma',
    'Guided by the Four Imams',
    'Islamic Prayer',
    'Namaz Tracker',
    'Noble Quran',
    'Kanzul Iman',
    'Hadith Library',
    'Sahih Bukhari',
    'Sahih Muslim',
    'Fatawa-e-Razviya',
    'Bahar-e-Shariat',
    'Sunan Abu Dawood',
    'Jami at-Tirmidhi',
    'Qibla Compass',
    'Hijri Calendar',
    'Ramadan Times',
    'Islamic Azkar',
  ],
  authors: [{ name: 'Istiqamat ul Aimma Team' }],
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  openGraph: {
    title: 'Istiqamat ul Aimma | Guided by the Four Imams, refined for a disciplined life',
    description: 'Guided by the Four Imams, refined for a disciplined life. High-precision prayer times, Quran recitation, multi-volume authentic Hadith & Fiqh library, and Islamic tools.',
    siteName: 'Istiqamat ul Aimma',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Istiqamat ul Aimma | Guided by the Four Imams, refined for a disciplined life',
    description: 'Guided by the Four Imams, refined for a disciplined life. High-precision prayer times, Quran recitation, multi-volume authentic Hadith & Fiqh library, and Islamic tools.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#081512',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Inter:wght@300;400;500;600;700&family=Noto+Nastaliq+Urdu:wght@400;500;600;700&family=Outfit:wght@300;400;500;600;700;800&family=Scheherazade+New:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
