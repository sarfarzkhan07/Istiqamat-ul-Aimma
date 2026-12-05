import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: 'https://istiqamat-ul-aimma.vercel.app/sitemap.xml',
  };
}