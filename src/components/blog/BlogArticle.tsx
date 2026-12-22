import '../../styles/blog.css';
import type { BlogPost, Block } from '../../content/blog/types';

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

function renderBlock(block: Block, index: number) {
  switch (block.type) {
    case 'h2':
      return (
        <h2 key={index} id={block.id} className="blog-h2">
          {block.text}
        </h2>
      );
    case 'h3':
      return (
        <h3 key={index} className="blog-h3">
          {block.text}
        </h3>
      );
    case 'p':
      return (
        <p key={index} className="blog-p">
          {block.text}
        </p>
      );
    case 'ul':
      return (
        <ul key={index} className="blog-list">
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex} className="blog-list-item">
              {item}
            </li>
          ))}
        </ul>
      );
    case 'quote':
      return (
        <blockquote key={index} className="blog-quote">
          <p className="blog-quote-arabic" dir="rtl" lang="ar">
            {block.arabic}
          </p>
          <p className="blog-quote-translation">{block.translation}</p>
          <cite className="blog-quote-source">{block.source}</cite>
        </blockquote>
      );
    case 'link':
      return (
        <p key={index} className="blog-link-p">
          {block.text}{' '}
          <a href={block.href} className="blog-link">
            {block.label}
          </a>
        </p>
      );
    case 'faq':
      return (
        <div key={index} className="blog-faq">
          <h3 className="blog-faq-q">{block.question}</h3>
          <p className="blog-faq-a">{block.answer}</p>
        </div>
      );
  }
}

interface BlogArticleProps {
  post: BlogPost;
}

export function BlogArticle({ post }: BlogArticleProps) {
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
          <h1 className="blog-title">{post.headline}</h1>

          <p className="blog-direct-answer">{post.directAnswer}</p>

          <p className="blog-byline">
            <span className="blog-byline-author">{post.author.name}</span>
            <span>
              Published{' '}
              <time dateTime={post.datePublished}>
                {formatDate(post.datePublished)}
              </time>
            </span>
            <span>
              Updated{' '}
              <time dateTime={post.dateModified}>
                {formatDate(post.dateModified)}
              </time>
            </span>
          </p>

          {post.blocks.map((block, index) => renderBlock(block, index))}

          <aside className="blog-author" aria-label="About the author">
            <p className="blog-author-name">{post.author.name}</p>
            <p className="blog-author-bio">{post.author.bio}</p>
          </aside>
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
            <a href="/azkar" className="blog-footer-link">
              Azkar
            </a>
            <a href="/surah-al-mulk" className="blog-footer-link">
              Surah Al-Mulk
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
