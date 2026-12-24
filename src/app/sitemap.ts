import type { MetadataRoute } from 'next';
import { posts } from '../content/blog/posts';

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
  '/blog',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = routes.map((r) => ({
    url: `${BASE}${r}`,
    lastModified: new Date(),
  }));

  const blogEntries: MetadataRoute.Sitemap = posts
    .filter((post) => post.status === 'published')
    .map((post) => ({
      url: `${BASE}/blog/${post.slug}`,
      lastModified: new Date(post.dateModified),
    }));

  return [...staticEntries, ...blogEntries];
}
