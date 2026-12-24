import type { Metadata } from 'next';
import '../../styles/blog.css';
import { posts } from '../../content/blog/posts';
import { PageJsonLd } from '../../components/seo/PageJsonLd';

const SITE_URL = 'https://istiqamat-ul-aimma.vercel.app';
const TITLE = 'Istiqamat ul Aimma Blog & Guides';
const DESCRIPTION =
  'Read published Islamic articles and Hadith-based guides from Istiqamat ul Aimma, including Surah Mulk benefits and Surah Kahf on Friday.';
const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Istiqamat ul Aimma - Guided by the Four Imams',
};

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!year || monthIndex < 0 || monthIndex > 11 || !day) return isoDate;
  return `${day} ${MONTHS[monthIndex]} ${year}`;
}

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/blog`,
    siteName: 'Istiqamat ul Aimma',
    locale: 'en_US',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og-image.jpg'],
  },
};

export default function BlogIndexPage() {
  const publishedPosts = posts
    .filter((post) => post.status === 'published')
    .sort((a, b) => b.datePublished.localeCompare(a.datePublished));

  return (
    <div className="blog-shell">
      <header className="blog-header">
        <div className="blog-header-inner">
          <a href="/" className="blog-brand">
            Istiqamat ul Aimma
          </a>
        </div>
      </header>

      <main className="blog-main">
        <article className="blog-article">
          <h1 className="blog-title">Islamic Articles &amp; Guides</h1>
          <p className="blog-direct-answer">
            Published articles from Istiqamat ul Aimma covering Quranic surahs,
            Friday recitation practices, and referenced Hadith narrations.
          </p>

          {publishedPosts.map((post) => (
            <section key={post.slug} className="blog-faq">
              <h2 className="blog-h2">
                <a href={`/blog/${post.slug}`} className="blog-link">
                  {post.headline}
                </a>
              </h2>
              <p className="blog-p">{post.description}</p>
              <p className="blog-byline">
                <span className="blog-byline-author">{post.author.name}</span>
                <span>
                  Published{' '}
                  <time dateTime={post.datePublished}>
                    {formatDate(post.datePublished)}
                  </time>
                </span>
                <a href={`/blog/${post.slug}`} className="blog-link">
                  Read article
                </a>
              </p>
            </section>
          ))}
        </article>
      </main>

      <footer className="blog-footer">
        <div className="blog-footer-inner">
          <nav className="blog-footer-nav" aria-label="Footer navigation">
            <a href="/" className="blog-footer-link">
              Home
            </a>
            <a href="/quran" className="blog-footer-link">
              Quran
            </a>
            <a href="/prayer-times" className="blog-footer-link">
              Prayer Times
            </a>
            <a href="/library" className="blog-footer-link">
              Library
            </a>
            <a href="/azkar" className="blog-footer-link">
              Azkar
            </a>
            <a href="/surah-al-mulk" className="blog-footer-link">
              Surah Al-Mulk
            </a>
          </nav>
        </div>
      </footer>

      <PageJsonLd name={TITLE} description={DESCRIPTION} path="/blog" />
    </div>
  );
}
