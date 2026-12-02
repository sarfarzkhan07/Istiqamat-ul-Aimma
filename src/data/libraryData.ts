import { IslamicBook, CategoryMeta, LibraryCategory, BookVolume } from '../types/library.types';
import { CLOUD_KANZUL_IMAN_ENGLISH_COVER_URL } from './kanzulImanEnglishData';

export const LIBRARY_CATEGORIES: CategoryMeta[] = [
  {
    id: 'all',
    name: 'All Books',
    arabicName: 'جميع الكتب',
    urduName: 'تمام کتب',
    description: 'Complete catalog of Classical Sunni Hadith and Ahl-e-Sunnat literature.',
    iconName: 'Library',
  },
  {
    id: 'alahazrat',
    name: 'Alahazrat Heritage',
    arabicName: 'تراث الإمام أحمد رضا خان',
    urduName: 'تراث اعلیٰ حضرت',
    description: 'Monumental works, translations, Fatawa, and research of Imam Ahmad Raza Khan Barelvi (Rehmatullah Alaih).',
    iconName: 'BookMarked',
    badgeColor: 'gold',
  },
  {
    id: 'tafseer',
    name: 'Tafseer & Quranic Studies',
    arabicName: 'التفسير وعلوم القرآن',
    urduName: 'تفسیر و علوم قرآن',
    description: 'Revered Quran translations and companion commentaries upholding prophetic veneration.',
    iconName: 'BookMarked',
    badgeColor: 'indigo',
  },
  {
    id: 'hadith',
    name: 'Hadith Collections',
    arabicName: 'كتب الحديث الشريف',
    urduName: 'کتب حدیث',
    description: 'Classical authentic Sunni Hadith compendiums.',
    iconName: 'BookOpen',
    badgeColor: 'emerald',
  },
  {
    id: 'fiqh',
    name: 'Fiqh & Masail',
    arabicName: 'الفقه والمسائل',
    urduName: 'فقہ و مسائل',
    description: 'Comprehensive Sunni Hanafi jurisprudence and rulings.',
    iconName: 'Scale',
    badgeColor: 'cyan',
  },
  {
    id: 'fatawa',
    name: 'Fatawa & Verdicts',
    arabicName: 'الفتاوى والقرارات الشرعية',
    urduName: 'فتاویٰ و احکام',
    description: 'Authoritative Hanafi legal verdicts.',
    iconName: 'FileText',
    badgeColor: 'gold',
  },
  {
    id: 'aqeedah',
    name: 'Aqeedah & Beliefs',
    arabicName: 'العقيدة وأصول الدين',
    urduName: 'عقائد و کلام',
    description: 'Sound orthodox Sunni / Ahl-e-Sunnat wa Jama’at creed and theology.',
    iconName: 'Shield',
    badgeColor: 'purple',
  },
  {
    id: 'seerat',
    name: 'Seerat-un-Nabi ﷺ',
    arabicName: 'السيرة النبوية العطرة',
    urduName: 'سیرت النبی ﷺ',
    description: 'The blessed biography and character of the Holy Prophet Muhammad ﷺ.',
    iconName: 'Heart',
    badgeColor: 'emerald',
  },
  {
    id: 'durood',
    name: 'Durood & Salam',
    arabicName: 'الصلاة والسلام على النبي ﷺ',
    urduName: 'درود و سلام',
    description: 'Sacred Salawat collections and poetry.',
    iconName: 'Flower2',
    badgeColor: 'gold',
  },
  {
    id: 'azkar',
    name: 'Azkar & Duas',
    arabicName: 'الأذكار والأدعية المأثورة',
    urduName: 'اذکار و ادعیہ',
    description: 'Authentic daily supplications and spiritual Awrad.',
    iconName: 'SunMedium',
    badgeColor: 'teal',
  },
  {
    id: 'history',
    name: 'Islamic History',
    arabicName: 'التاريخ الإسلامي',
    urduName: 'تاریخ اسلام',
    description: 'Chronicles of the Sahaba and Sunni milestones.',
    iconName: 'History',
    badgeColor: 'gray',
  },
  {
    id: 'scholars',
    name: 'Ulama & Biographies',
    arabicName: 'تراجم العلماء والصالحين',
    urduName: 'سوانح علماء و اولیاء',
    description: 'Biographies of prominent Ahl-e-Sunnat luminaries.',
    iconName: 'Users',
    badgeColor: 'blue',
  },
];

/**
 * ISLAMIC_BOOKS
 * Exclusively preserved for Kanzul Iman (کنز الایمان فی ترجمۃ القرآن)
 */
export const ISLAMIC_BOOKS: IslamicBook[] = [
  {
    id: 'kanzul-iman',
    title: 'Kanzul Iman',
    arabicTitle: 'كنز الإيمان في ترجمة القرآن',
    urduTitle: 'کنز الایمان فی ترجمۃ القرآن',
    transliteration: 'Kanzul Iman fi Tarjamatil Quran',
    author: 'Imam Ahmad Raza Khan Barelvi (Alahazrat)',
    authorArabic: 'الإمام أحمد رضا خان القادري الحنفي البريلوي (۱۲۷۲ - ۱۳۴۰ هـ)',
    authorTitle: 'Mujaddid of 14th Century AH, Imam of Ahl-e-Sunnat',
    category: 'alahazrat',
    subcategory: 'Noble Quran Translation',
    tradition: 'Hanafi / Ahl-e-Sunnat (Alahazrat Tradition)',
    primaryLanguage: 'Urdu',
    languagesAvailable: ['Urdu', 'Arabic'],
    volumeCount: 1,
    era: '1330 AH / 1911 CE',
    isFeatured: true,
    isAvailable: true,
    localPdfUrl: '/pdf/kanzul_iman_english.pdf',
    coverColor: '#065f46',
    accentColor: '#f59e0b',
    description:
      'The masterpiece Urdu translation of the Holy Quran by Alahazrat Imam Ahmad Raza Khan, universally celebrated throughout the Islamic world for its unparalleled precision, linguistic majesty, and strict adherence to the divine transcendence of Allah Ta’ala and supreme veneration of the Holy Prophet Muhammad ﷺ.',
    significance:
      'The benchmark and gold-standard Quran translation for hundreds of millions of Ahl-e-Sunnat wa Jama’at Muslims across the globe.',
    tags: ['Kanzul Iman', 'Quran Translation', 'Alahazrat', 'Urdu Quran', 'Imam Ahmad Raza', 'Tafseer'],
    source: 'Verified 1330 AH Canonical Standard Edition',
    volumes: [
      {
        id: 'kanzul-iman-vol-1',
        volumeNumber: 1,
        title: 'The Complete Holy Quran (114 Surahs / 30 Paras)',
        arabicTitle: 'القرآن الكريم كاملا مع ترجمة كنز الإيمان',
        urduTitle: 'مکمل قرآن کریم مع کنز الایمان',
        description: 'Complete 114 Surahs with authentic Arabic script and Imam Ahmad Raza Khan’s legendary Urdu translation.',
        chaptersCount: 114,
        isAvailable: true,
        coverImage: CLOUD_KANZUL_IMAN_ENGLISH_COVER_URL,
      },
    ],
  },
];

export const PINNED_LIBRARY_BOOK_IDS = ['kanzul-iman'] as const;

/**
 * Orders books so backend-pinned entries (such as Kanzul Iman) appear first
 * while preserving the existing order of all remaining books.
 */
export function sortLibraryBooksWithPinned<T extends { id?: string; bookId?: string; $id?: string }>(
  books: T[],
  pinnedIds: readonly string[] = PINNED_LIBRARY_BOOK_IDS
): T[] {
  if (!books || books.length <= 1) return [...(books || [])];

  const priorityMap = new Map<string, number>();
  pinnedIds.forEach((id, idx) => priorityMap.set(id, idx));

  const resolvePriority = (item: T) => {
    const key = item.id || item.bookId || item.$id || '';
    return priorityMap.has(key) ? priorityMap.get(key)! : Number.MAX_SAFE_INTEGER;
  };

  return [...books].sort((a, b) => resolvePriority(a) - resolvePriority(b));
}

export function getBookById(id: string): IslamicBook | undefined {
  return ISLAMIC_BOOKS.find((book) => book.id === id);
}

export function getBookVolumes(book: IslamicBook): BookVolume[] {
  if (book.volumes && book.volumes.length > 0) {
    return book.volumes;
  }
  return [
    {
      id: `${book.id}-vol-1`,
      volumeNumber: 1,
      title: `${book.title} (Volume 1)`,
      displayTitle: 'Jild 1',
      urduTitle: 'جلد ۱',
      arabicTitle: 'المجلد ۱',
      author: book.compiler || book.author,
      isAvailable: true,
      coverImage: book.coverImage || CLOUD_KANZUL_IMAN_ENGLISH_COVER_URL,
      chaptersCount: 1,
    },
  ];
}

export function getBooksByCategory(category: LibraryCategory): IslamicBook[] {
  if (category === 'all') return ISLAMIC_BOOKS;
  return ISLAMIC_BOOKS.filter((book) => book.category === category);
}

export function getFeaturedBooks(): IslamicBook[] {
  return ISLAMIC_BOOKS.filter((book) => book.isFeatured);
}

export function searchBooks(
  query: string,
  category: LibraryCategory = 'all',
  language: string = 'all'
): IslamicBook[] {
  const q = query.trim().toLowerCase();
  return ISLAMIC_BOOKS.filter((book) => {
    if (category !== 'all' && book.category !== category) {
      return false;
    }
    if (language !== 'all' && !book.languagesAvailable.includes(language)) {
      return false;
    }
    if (!q) return true;

    const matchTitle = book.title.toLowerCase().includes(q);
    const matchArabic = book.arabicTitle.includes(q);
    const matchUrdu = book.urduTitle ? book.urduTitle.includes(q) : false;
    const matchTranslit = book.transliteration ? book.transliteration.toLowerCase().includes(q) : false;
    const matchAuthor = book.author.toLowerCase().includes(q) || (book.authorArabic && book.authorArabic.includes(q));
    const matchDesc = book.description.toLowerCase().includes(q);
    const matchTradition = book.tradition.toLowerCase().includes(q);
    const matchTags = book.tags.some((t) => t.toLowerCase().includes(q));

    return (
      matchTitle ||
      matchArabic ||
      matchUrdu ||
      matchTranslit ||
      matchAuthor ||
      matchDesc ||
      matchTradition ||
      matchTags
    );
  });
}
