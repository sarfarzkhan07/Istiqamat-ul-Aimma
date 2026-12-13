import type { MetadataRoute } from 'next';

const BASE = 'https://istiqamat-ul-aimma.vercel.app';

// Har batch ke baad yahan naye paths add karte jayenge
const routes = [
  '',
  '/prayer-times',
  '/quran',
  '/library',
  '/azkar',
  '/allah-names',
  '/surah-al-mulk',
  '/calendar',
  '/jumuah',
  '/qaza',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({
    url: `${BASE}${r}`,
    lastModified: new Date(),
  }));
}
