import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { posts } from '../../../content/blog/posts';
import { BlogArticle } from '../../../components/blog/BlogArticle';
import { ArticleJsonLd } from '../../../components/seo/ArticleJsonLd';

const SITE_URL = 'https://istiqamat-ul-aimma.vercel.app';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);

  if (!post) {
    return {};
  }

  const canonical = `${SITE_URL}/blog/${post.slug}`;
  const isDraft = post.status === 'draft';

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical },
    ...(isDraft ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      url: canonical,
      siteName: 'Istiqamat ul Aimma',
      locale: 'en_US',
      publishedTime: post.datePublished,
      modifiedTime: post.dateModified,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: ['/og-image.jpg'],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);

  if (!post) {
    notFound();
  }

  if (post.status === 'draft' && process.env.NODE_ENV === 'production') {
    notFound();
  }

  return (
    <>
      <BlogArticle post={post} />
      <ArticleJsonLd post={post} />
    </>
  );
}
