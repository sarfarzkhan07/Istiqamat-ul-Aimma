import type { BlogPost } from '../../content/blog/types';

const SITE_URL = 'https://istiqamat-ul-aimma.vercel.app';
const SITE_NAME = 'Istiqamat ul Aimma';
const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;

interface ArticleJsonLdProps {
  post: BlogPost;
}

export function ArticleJsonLd({ post }: ArticleJsonLdProps) {
  const url = `${SITE_URL}/blog/${post.slug}`;

  const faqBlocks = post.blocks.filter(
    (block): block is Extract<(typeof post.blocks)[number], { type: 'faq' }> =>
      block.type === 'faq'
  );

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      headline: post.headline,
      description: post.description,
      author: {
        '@type': 'Person',
        name: post.author.name,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
      },
      datePublished: post.datePublished,
      dateModified: post.dateModified,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': url,
      },
      image: OG_IMAGE_URL,
    },
    {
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
          name: post.headline,
          item: url,
        },
      ],
    },
  ];

  if (faqBlocks.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqBlocks.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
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
