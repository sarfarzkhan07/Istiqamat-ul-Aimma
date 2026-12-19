const SITE_URL = 'https://istiqamat-ul-aimma.vercel.app';
const SITE_NAME = 'Istiqamat ul Aimma';

interface PageJsonLdProps {
  name: string;
  description: string;
  path: string;
}

export function PageJsonLd({ name, description, path }: PageJsonLdProps) {
  const url = `${SITE_URL}${path}`;
  const isHome = path === '/';

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      name,
      description,
      url,
      inLanguage: 'en',
      isPartOf: {
        '@type': 'WebSite',
        name: SITE_NAME,
        url: SITE_URL,
      },
    },
  ];

  if (!isHome) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_URL}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name,
          item: url,
        },
      ],
    });
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
      }}
    />
  );
}
