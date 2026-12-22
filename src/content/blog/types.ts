export type Block =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'quote'; arabic: string; translation: string; source: string }
  | { type: 'link'; href: string; label: string; text: string }
  | { type: 'faq'; question: string; answer: string };

export type BlogPost = {
  slug: string;
  title: string;
  headline: string;
  description: string;
  primaryKeyword: string;
  status: 'draft' | 'published';
  datePublished: string;
  dateModified: string;
  author: { name: string; bio: string };
  directAnswer: string;
  blocks: Block[];
};
