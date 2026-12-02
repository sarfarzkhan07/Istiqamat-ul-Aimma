import { LibraryAiSourceCitation } from '../stores/useLibraryAiStore';
import { IslamicBook } from '../types/library.types';
import { ISLAMIC_BOOKS } from '../data/libraryData';
import { SURAHS_LIST, JUZ_LIST } from '../data/quranData';
import {
  getKanzulImanPageForSurah,
  getKanzulImanPageForJuz,
} from '../data/kanzulImanData';
import {
  SAHIH_BUKHARI_DAILY_HADITHS,
  getDailyHadith,
} from '../data/dailyHadithData';
import {
  DUROOD_E_TAJ_ITEM,
  NAMAZ_KE_BAAD_DUA,
  QURANI_DUAS,
} from '../data/duaData';
import { ASMA_UL_HUSNA } from '../data/islamic/asmaUlHusnaData';
import { ASMA_E_MUSTAFA } from '../data/islamic/asmaEMustafaData';
import { normalizeArabicText } from '../data/islamic/types';
import { useLibraryStore } from '../stores/useLibraryStore';

export type SupportedLanguage = 'english' | 'urdu' | 'roman_urdu';

export interface AiResponseResult {
  responseText: string;
  sources?: LibraryAiSourceCitation[];
  language: SupportedLanguage;
  isRtl: boolean;
}

interface WebsiteFeatureEntry {
  id: string;
  title: string;
  sectionLabel: string;
  route: string;
  keywords: string[];
  answerUrdu: string;
  answerRoman: string;
  answerEnglish: string;
}

const VALID_WEBSITE_PREFIXES = [
  '/library',
  '/quran',
  '/azkar',
  '/allah-names',
  '/prophet-names',
  '/prayer-times',
  '/tracker',
  '/history',
  '/qaza',
  '/jumuah',
  '/surah-al-mulk',
  '/surah-al-kahf',
  '/calendar',
  '/notifications',
  '/ramadan',
  '/settings',
];

const WEBSITE_FEATURES_KB: WebsiteFeatureEntry[] = [
  {
    id: 'feature-qaza-calculator',
    title: 'Qaza Namaz & Bulugh Calculator',
    sectionLabel: 'Qaza Namaz Tracker',
    route: '/qaza',
    keywords: [
      'qaza', 'qaza namaz', 'qaza e umri', 'bulugh', 'baligh', 'dob', 'birthdate',
      'date of birth', 'backlogs', 'backlog', 'witr', 'repay', 'female 8', 'male 15',
      'قضا', 'قضائے عمری', 'بلوغ', 'تاریخ پیدائش',
    ],
    answerUrdu:
      'اس ویب سائٹ کے **قضا نماز (Qaza Namaz)** سیکشن میں آپ اپنے اکاؤنٹ میں لاگ اِن یا رجسٹریشن کے دوران تاریخِ پیدائش (DOB) اور جنس درج کر کے اپنے قضا نمازوں کا حساب لگا سکتے ہیں:\n\n• **بلوغ کی عمر**: خواتین کے لیے 8 سال اور مردوں کے لیے 15 سال مقرر ہے۔\n• **حساب کا طریقہ**: بلوغت کی تاریخ سے آج تک گزرے ہوئے دنوں کے مطابق فجر، ظہر، عصر، مغرب، عشاء (اور حنفی مسلک میں وتر) کی تعداد ڈیٹابیس میں محفوظ ہو جاتی ہے۔\n• آپ ایک کلک سے ادا شدہ قضا نمازیں کم (-1 یا پورا دن) کر سکتے ہیں یا نئی شامل کر سکتے ہیں۔',
    answerRoman:
      'Is website ke **Qaza Namaz** section mein aap login ya register karte waqt apni Date of Birth (DOB) aur Gender darj karke apni Qaza-e-Umri calculate aur database mein save kar sakte hain:\n\n• **Bulugh Age**: Female ke liye 8 saal aur Male ke liye 15 saal.\n• **Calculation**: Bulugh date se aaj tak guzre dinon ke mutabiq Fajr, Zuhr, Asr, Maghrib, Isha (aur Hanafi madhhab mein Witr) calculate hokar account mein save ho jati hain.\n• Aap Prayed (-1), +1/+5/+10 ya full day repay karke Qaza update kar sakte hain.',
    answerEnglish:
      'In the **Qaza Namaz** section on this website, you can calculate and save your Qaza backlog directly to your account database when registering or signing in:\n\n• **Bulugh Age**: 8 years for females and 15 years for males.\n• **Calculation**: Computes elapsed days from Bulugh until today across Fajr, Zuhr, Asr, Maghrib, Isha (and Witr under the Hanafi Madhhab).\n• Signed-in users can repay prayers (`-1`, full day) or adjust counts with automatic database sync.',
  },
  {
    id: 'feature-prayer-times',
    title: 'Prayer Times & Madhhab Settings',
    sectionLabel: 'Prayer Times Hub',
    route: '/prayer-times',
    keywords: [
      'prayer time', 'prayer times', 'namaz timing', 'namaz timings', 'namaz waqt',
      'hanafi', 'shafii', 'shafi', 'mithlayn', 'asr', 'fajr', 'zuhr', 'maghrib', 'isha',
      'ishraq', 'chasht', 'zawal', 'tahajjud', 'sunrise', 'sunset', 'makrooh',
      'اوقات نماز', 'نماز کا وقت', 'حنفی', 'شافعی', 'اشراق', 'چاشت', 'زوال', 'تہجد',
    ],
    answerUrdu:
      'اس ویب سائٹ کا **اوقاتِ نماز (Prayer Times)** صفحہ آپ کے مقام (GPS یا منتخب شہر) کے مطابق پنجگانہ فرض نمازوں اور نوافل/مکروہ اوقات دکھاتا ہے:\n\n• **مسلک (Madhhab)**: حنفی (2× سایہ / مثلین پر عصر) اور شافعی (1× سایہ / مثل پر عصر)۔\n• **اضافی اوقات (More Timings)**: طلوعِ آفتاب (مکروہ)، اشراق، چاشت، زوال (مکروہ)، غروبِ آفتاب (مکروہ)، تہجد اور جمعہ۔',
    answerRoman:
      'Is website ke **Prayer Times** page par aapki location (Auto GPS ya manual city) ke mutabiq 5 Fard namazon aur izafi waqt ki mukammal maloomat milti hai:\n\n• **Madhhab**: Hanafi (Asr 2× shadow / Mithlayn) aur Shafi\'i (Asr 1× shadow).\n• **More Timings**: Sunrise (Makrooh), Ishraq, Chasht, Zawal (Makrooh), Sunset (Makrooh), Tahajjud aur Jumu\'ah.',
    answerEnglish:
      'The **Prayer Times** page on this website calculates five obligatory daily prayers plus voluntary and Makrooh windows for your selected city or Auto GPS location:\n\n• **Madhhab Rules**: Supports Hanafi (Asr at 2× shadow length / Mithlayn) and Shafi\'i (1× shadow length).\n• **Additional Timings**: Sunrise (Makrooh), Ishraq, Chasht, Zawal (Makrooh), Sunset (Makrooh), Tahajjud, and Jumu\'ah.',
  },
  {
    id: 'feature-namaz-tracker-history',
    title: 'Namaz Tracker & Prayer History',
    sectionLabel: 'Daily Tracker & History',
    route: '/tracker',
    keywords: [
      'tracker', 'namaz tracker', 'prayer history', 'history', 'ada', 'missed',
      'safar', 'safar qaza', 'streak', 'نیت', 'نماز ٹریکر', 'ریکارڈ', 'سفر',
    ],
    answerUrdu:
      'اس ویب سائٹ میں **Namaz Tracker** اور **Prayer History** کے ذریعے آپ روزانہ کی پانچ نمازوں کا ریکارڈ محفوظ کر سکتے ہیں:\n\n• ہر نماز کو **Ada (ادا)**، **Qaza / Missed** یا **Safar** کے طور پر مارک کیا جا سکتا ہے۔\n• **Safar mein Qaza** نشان زد کرنے پر قضا بیلنس کے ساتھ سفر کا ریکارڈ بھی منسلک رہتا ہے اور Prayer History میں مکمل ماہانہ خلاصہ نظر آتا ہے۔',
    answerRoman:
      'Is website par **Namaz Tracker** aur **Prayer History** pages ke zariye aap rozana ki namazon ka hisaab rakh sakte hain:\n\n• Har namaz ko **Ada**, **Missed / Qaza**, ya **Safar** mark kiya ja sakta hai (Aur safar ki qaza ka option bhi maujood hai).\n• **Prayer History** mein aap apna daily aur monthly summary aur active streak dekh sakte hain.',
    answerEnglish:
      'With **Namaz Tracker** and **Prayer History** on this website, signed-in users can log each daily prayer as **Ada**, **Missed / Qaza**, or **Safar** (including **Safar mein Qaza** tracking), and inspect streaks alongside daily/monthly summaries.',
  },
  {
    id: 'feature-jumuah-calendar-azaan',
    title: "Jumu'ah Specials, Hijri Calendar & Azaan",
    sectionLabel: "Jumu'ah & Islamic Features",
    route: '/jumuah',
    keywords: [
      'jumuah', 'juma', 'friday', 'kahf', 'mulk', 'calendar', 'hijri', 'azaan',
      'azan', 'notification', 'notifications', 'moon', 'maghrib auto',
      'جمعہ', 'کہف', 'ملک', 'ہجری', 'کیلنڈر', 'اذان',
    ],
    answerUrdu:
      'اس ویب سائٹ میں درج ذیل عباداتی سہولیات بھی شامل ہیں:\n\n• **جمعہ اسپیشلز (Jumu\'ah Specials)** اور **سورۃ الکہف** جمعہ کی تلاوت کے لیے۔\n• **سورۃ الملک (Surah Al-Mulk)** رات کے وقت آڈیو پلیئر اور سلیپ ٹائمر کے ساتھ۔\n• **اسلامک کیلنڈر (Islamic Calendar)**: مقامی غروبِ آفتاب (مغرب) پر ہجری تاریخ خودکار تبدیل ہوتی ہے اور ±1 دن کی چاند ایڈجسٹمنٹ سیٹنگز میں دستیاب ہے۔\n• **اذان الرٹس (Notifications)**: پانچ وقت اذان اور 15 منٹ کی یاددہانی۔',
    answerRoman:
      'Is website par ye aham Islamic features bhi maujood hain:\n\n• **Jumu\'ah Specials** aur Jumu\'ah ko **Surah Al-Kahf** ki tilawat.\n• **Surah Al-Mulk** sone se pehle audio recitation aur sleep timer ke sath.\n• **Islamic Calendar**: Local Maghrib (sunset) par Hijri date khud-ba-khud change hoti hai, aur ±1 day moon correction bhi maujood hai.\n• **Azaan Notifications**: Har namaz ke waqt Azaan aur 15-minute reminder alerts.',
    answerEnglish:
      'Additional Islamic features on this website include:\n\n• **Jumu\'ah Specials** and **Surah Al-Kahf** for Friday recitation.\n• **Surah Al-Mulk** dedicated nightly player with sleep timer.\n• **Islamic Calendar**: Automatically transitions Hijri dates at local Sunset (Maghrib) with optional ±1 day lunar adjustment in Settings.\n• **Azaan & Reminders**: Scheduled Azaan playback and 15-minute prayer reminders.',
  },
];

/**
 * Resolves only real, valid routes inside this website. Never returns dead/fake book URLs.
 */
export const resolveBookReaderUrl = (
  source: LibraryAiSourceCitation,
  availableBooks: IslamicBook[] = getSafeStoreBooks()
): string => {
  if (
    source.readerUrl &&
    VALID_WEBSITE_PREFIXES.some((prefix) => source.readerUrl!.startsWith(prefix))
  ) {
    return source.readerUrl;
  }

  const title = (source.bookTitle || '').toLowerCase();
  const page = source.printedPage || source.page;

  if (title.includes('kanzul')) {
    return page
      ? `/library/kanzul-iman/read?mode=read&page=${page}`
      : '/library/kanzul-iman/read?mode=read';
  }
  if (title.includes('bukhari')) {
    return page
      ? `/library/sahih-al-bukhari/read?page=${page}`
      : '/library/sahih-al-bukhari/read';
  }
  if (title.includes('quran') || title.includes('mushaf')) {
    return page ? `/quran?page=${page}` : '/quran';
  }
  if (title.includes('azkar') || title.includes('dua') || title.includes('durood')) {
    return '/azkar';
  }
  if (title.includes('asma') || title.includes('99 names')) {
    return title.includes('mustafa') || title.includes('prophet')
      ? '/allah-names?tab=prophet'
      : '/allah-names';
  }

  const matchedBook = availableBooks.find(
    (b) =>
      b.title.toLowerCase() === title ||
      (b.urduTitle && b.urduTitle.toLowerCase() === title)
  );
  if (matchedBook) {
    return `/library/${matchedBook.id}`;
  }

  return '/library';
};

function getSafeStoreBooks(): IslamicBook[] {
  try {
    const storeBooks = useLibraryStore.getState()?.books;
    if (Array.isArray(storeBooks) && storeBooks.length > 0) {
      return storeBooks;
    }
  } catch {}
  return ISLAMIC_BOOKS;
}

export const isUrduScript = (text: string): boolean => {
  const arabicUrduRegex = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  return arabicUrduRegex.test(text);
};

export const normalizeQueryText = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/[ةهہ]/g, 'ہ')
    .replace(/[یيے]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ی')
    .trim();
};

const normalizeLatinPhonetic = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/['’`\-_]/g, '')
    .replace(/^(al|ar|as|ash|at|az|an|ad|adh)/, '')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/dh/g, 'z')
    .replace(/q/g, 'k');
};

export const detectLanguage = (text: string): SupportedLanguage => {
  const clean = text.trim();
  if (!clean) return 'roman_urdu';

  if (isUrduScript(clean)) {
    return 'urdu';
  }

  const words = clean.toLowerCase().match(/\b[a-z']+\b/g) || [];
  if (words.length === 0) return 'roman_urdu';

  const englishSet = new Set([
    'what', 'where', 'when', 'which', 'who', 'whom', 'whose', 'why', 'how',
    'is', 'are', 'was', 'were', 'am', 'been', 'being', 'have', 'has', 'had',
    'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could',
    'the', 'this', 'that', 'these', 'those', 'and', 'or', 'but', 'if', 'because',
    'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'between',
    'to', 'from', 'in', 'out', 'on', 'off', 'over', 'under', 'please', 'tell',
    'explain', 'show', 'list', 'find', 'search', 'available', 'book', 'books',
    'chapter', 'volume', 'page', 'surah', 'para', 'hadith', 'names', 'prophet',
    'allah', 'prayer', 'prayers', 'times', 'calculation', 'calculate', 'hello', 'hi',
    'thank', 'thanks', 'welcome', 'library', 'website', 'app', 'feature', 'features',
    'help', 'assist', 'me', 'my', 'your', 'our', 'i', 'you', 'intention', 'intentions',
    'duas', 'dua', 'rules', 'rule', 'work', 'works', 'read', 'open', 'check',
    'guide', 'listen', 'want', 'need', 'give', 'using', 'inside', 'currently',
  ]);

  const romanUrduSet = new Set([
    'kya', 'kyun', 'kyu', 'kaise', 'kese', 'kaun', 'kaha', 'kahan', 'kidhar', 'kab', 'kis',
    'kitna', 'kitne', 'kitni', 'hai', 'hain', 'ho', 'hoon', 'hoga', 'hogi', 'hoge',
    'tha', 'thi', 'mein', 'me', 'se', 'ko', 'ka', 'ke', 'ki', 'aur', 'ya',
    'par', 'pe', 'karein', 'kare', 'karo', 'batao', 'bataiye', 'batayein', 'samjhao',
    'dhoondo', 'dhoondhein', 'dikhayein', 'dikhao', 'sawal', 'sawalaat', 'kitab', 'kitabein',
    'kitabon', 'masla', 'wuzu', 'shukriya', 'jazakallah', 'karne', 'karke', 'waqt',
    'aap', 'tum', 'hum', 'mera', 'meri', 'mere', 'apka', 'apki', 'apke', 'hota', 'hoti',
    'tarika', 'tariqa', 'baare', 'kaunsi', 'konsi', 'maujood', 'duain', 'duaen', 'faraiz',
  ]);

  let englishScore = 0;
  let romanUrduScore = 0;

  for (const word of words) {
    if (englishSet.has(word)) englishScore++;
    if (romanUrduSet.has(word)) romanUrduScore++;
  }

  if (englishScore > romanUrduScore) return 'english';
  if (romanUrduScore > 0) return 'roman_urdu';
  if (englishScore > 0) return 'english';
  return 'roman_urdu';
};

export const identifyIntent = (text: string) => {
  const clean = text.trim();

  const isUrduSalam = /^(السلام\s*عليكم|السلام\s*علیکم|سلام\s*مسنون|سلام|اسلام\s*علیکم)/i.test(clean);
  const isRomanSalam = /^(assalamu?\s*alaikum|as-salamu?\s*alaykum|assalam-o-alaikum|assalamoalaikum|assalam\s*o\s*alaikum|salaam|salam|slam)\b/i.test(clean);
  const isSalam = isUrduSalam || isRomanSalam;

  const isUrduThanks = /^(شکریہ|جزاک\s*اللہ|جزاکم\s*اللہ|تشکر)/i.test(clean);
  const isRomanThanks = /^(shukriya|shukria|jazakallah|jazakallahu\s*khairan|jazakumullah|dhanbad)\b/i.test(clean);
  const isEnglishThanks = /^(thank\s*you|thanks|thx|much\s*appreciated)\b/i.test(clean);
  const isThanks = isUrduThanks || isRomanThanks || isEnglishThanks;

  const isUrduGreeting = /^(کیا\s*حال\s*ہے|کیسے\s*ہیں|خیریت\s*سے)/i.test(clean);
  const isRomanGreeting = /^(kya\s*haal\s*hai|kese\s*ho|kaise\s*ho|aap\s*kaise\s*hain|kaisa\s*hai|kya\s*chal\s*raha\s*hai)\b/i.test(clean);
  const isEnglishGreeting = /^(hello|hi|hey|good\s*morning|good\s*afternoon|good\s*evening|how\s*are\s*you)\b/i.test(clean);
  const isGreeting = isUrduGreeting || isRomanGreeting || isEnglishGreeting;

  return { isSalam, isThanks, isGreeting };
};

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or', 'an', 'a',
  'what', 'how', 'when', 'where', 'which', 'who', 'why', 'can', 'you', 'tell', 'me', 'about',
  'show', 'give', 'find', 'list', 'please', 'this', 'website', 'app', 'from', 'does', 'work',
  'ka', 'ke', 'ki', 'ko', 'se', 'mein', 'me', 'par', 'pe', 'aur', 'ya', 'hai', 'hain', 'ho', 'hoon',
  'kya', 'kaise', 'kese', 'karein', 'kare', 'karo', 'batao', 'batayein', 'bataiye', 'dikhayein',
  'dikhao', 'baare', 'hota', 'hoti', 'is', 'walay', 'wale', 'kaun', 'konsi', 'kaunsi', 'kis',
  'کا', 'کے', 'کی', 'کو', 'سے', 'میں', 'پر', 'اور', 'یا', 'ہے', 'ہیں', 'ہو', 'ہوں', 'تھا', 'تھی',
  'کیا', 'کیسے', 'کدھر', 'کب', 'کیوں', 'بتائیں', 'بتاؤ', 'کریں', 'کرو', 'دکھائیں', 'بارے', 'اس', 'ویب',
  'یہ', 'وہ', 'صفحہ', 'پڑھ', 'کر', 'کتنے', 'کتنی', 'کتنا', 'کون', 'کونسی',
]);

interface RankedMatch {
  score: number;
  answerUrdu: string;
  answerRoman: string;
  answerEnglish: string;
  sources: LibraryAiSourceCitation[];
}

function extractTokens(query: string): string[] {
  const clean = query.toLowerCase().trim();
  const raw = clean.split(/[\s,?.!؛:،"'\-()/]+/g).filter((w) => w.length >= 2);
  return raw.filter((w) => !STOP_WORDS.has(w));
}

function scoreKeywordMatch(
  cleanQuery: string,
  normQuery: string,
  tokens: string[],
  keywords: string[]
): number {
  let score = 0;
  for (const kw of keywords) {
    const lowerKw = kw.toLowerCase();
    const normKw = normalizeQueryText(kw);
    if (lowerKw.length >= 4 && (cleanQuery.includes(lowerKw) || normQuery.includes(normKw))) {
      score += lowerKw.length >= 6 ? 12 : 8;
    }
    for (const t of tokens) {
      const normT = normalizeQueryText(t);
      if (t === lowerKw || normT === normKw) {
        score += 8;
      } else if (lowerKw.length >= 4 && t.length >= 4 && (lowerKw.includes(t) || t.includes(lowerKw))) {
        score += 4;
      }
    }
  }
  return score;
}

function searchBooksAndCatalog(
  cleanQuery: string,
  normQuery: string,
  tokens: string[],
  books: IslamicBook[]
): RankedMatch | null {
  const isCatalogOverviewQuery =
    /(which|what|all|available|list|show)\s+(books|library|kitab|kitabein|titles)/i.test(cleanQuery) ||
    /(library|kitabein|kitabon|books).*(available|hain|list|kaun|konsi|maujood)/i.test(cleanQuery) ||
    /(لائبریری|کتب|کتابیں).*(کون|دستیاب|موجود|لسٹ)/i.test(cleanQuery);

  if (isCatalogOverviewQuery) {
    const urduList = books
      .map((b, i) => `${i + 1}. **${b.title}**${b.urduTitle ? ` (${b.urduTitle})` : ''} — مصنف: ${b.author}`)
      .join('\n');
    const enList = books
      .map((b, i) => `${i + 1}. **${b.title}** — Author: ${b.author}`)
      .join('\n');

    const topCitations: LibraryAiSourceCitation[] = books.slice(0, 3).map((b) => ({
      bookTitle: b.title,
      sectionLabel: b.id === 'kanzul-iman' ? 'Complete Urdu Reader & Audio' : 'Library Book',
      readerUrl: b.id === 'kanzul-iman' ? '/library/kanzul-iman/read?mode=read' : `/library/${b.id}`,
    }));

    return {
      score: 18,
      answerUrdu: `اس وقت ویب سائٹ کی **Islamic Library** میں یہ مستند کتب دستیاب ہیں:\n\n${urduList}\n\nاس کے علاوہ لائبریری میں **Sahih al-Bukhari** کے منتخب احادیث ریڈر اور ویب سائٹ پر **Holy Quran**, **Azkar & Duas** اور **Asma-ul-Husna** بھی موجود ہیں۔`,
      answerRoman: `Is waqt website ki **Islamic Library** mein ye kitabein maujood hain:\n\n${enList}\n\nIs ke ilawa website par **Sahih al-Bukhari** Hadith reader, **Holy Quran**, **Azkar & Duas**, aur **Asma-ul-Husna / Asma-e-Mustafa ﷺ** bhi available hain.`,
      answerEnglish: `Here are the books currently available in this website's **Islamic Library** catalog:\n\n${enList}\n\nYou can also open the verified **Sahih al-Bukhari** Hadith reader, **Holy Quran**, **Azkar & Duas**, and **Asma-ul-Husna** directly from the site.`,
      sources: topCitations,
    };
  }

  const asksSpecificSurahOrPara =
    /(?:\b(?:surah|sura|para|juz)\b|سورۃ|سورة|پارہ|جزء)/i.test(cleanQuery);

  let bestBook: IslamicBook | null = null;
  let bestScore = 0;

  for (const book of books) {
    if (book.id === 'kanzul-iman' && asksSpecificSurahOrPara) {
      continue;
    }
    let score = 0;
    const titleLower = (book.title || '').toLowerCase();
    const urduNorm = book.urduTitle ? normalizeQueryText(book.urduTitle) : '';
    const authorLower = (book.author || '').toLowerCase();
    const descLower = (book.description || '').toLowerCase();
    const tagsLower = (book.tags || []).map((t) => t.toLowerCase());

    if (cleanQuery.includes(titleLower) || (urduNorm && normQuery.includes(urduNorm))) {
      score += book.id === 'kanzul-iman' && asksSpecificSurahOrPara ? 8 : 20;
    }
    if (titleLower === 'kanzul iman' && /(kanzul\s*iman|kanz\s*ul\s*iman|کنز\s*الایمان)/i.test(cleanQuery)) {
      score += asksSpecificSurahOrPara ? 4 : 22;
    }
    if (authorLower && cleanQuery.includes(authorLower)) {
      score += 14;
    }

    for (const token of tokens) {
      if (token.length < 3) continue;
      if (titleLower.includes(token)) score += book.id === 'kanzul-iman' && asksSpecificSurahOrPara ? 2 : 7;
      if (authorLower.includes(token)) score += 5;
      if (urduNorm && urduNorm.includes(normalizeQueryText(token))) score += 7;
      if (tagsLower.some((t) => t.includes(token))) score += 4;
      if (descLower.includes(token)) score += 2;
    }

    if (score > bestScore) {
      bestScore = score;
      bestBook = book;
    }
  }

  if (!bestBook || bestScore < 10) return null;

  const isKanzul = bestBook.id === 'kanzul-iman';
  const url = isKanzul ? '/library/kanzul-iman/read?mode=read' : `/library/${bestBook.id}`;
  const citations: LibraryAiSourceCitation[] = isKanzul
    ? [
        {
          bookTitle: 'Kanzul Iman',
          sectionLabel: 'Urdu Reading (Pages 2–1126)',
          printedPage: 2,
          readerUrl: '/library/kanzul-iman/read?mode=read&page=2',
        },
        {
          bookTitle: 'Kanzul Iman',
          sectionLabel: 'Urdu Audio Recitation',
          readerUrl: '/library/kanzul-iman/read?mode=listen',
        },
      ]
    : [
        {
          bookTitle: bestBook.title,
          sectionLabel: bestBook.author,
          readerUrl: `/library/${bestBook.id}/read`,
        },
      ];

  return {
    score: bestScore,
    answerUrdu: `**${bestBook.title}**${bestBook.urduTitle ? ` (${bestBook.urduTitle})` : ''} اس ویب سائٹ کی لائبریری میں موجود ہے۔\n\n• **مصنف**: ${bestBook.author}\n• **زبان**: ${bestBook.languagesAvailable?.join(', ') || bestBook.primaryLanguage}\n• **تفصیل**: ${bestBook.description}`,
    answerRoman: `**${bestBook.title}**${bestBook.urduTitle ? ` (${bestBook.urduTitle})` : ''} is website ki Islamic Library mein maujood hai.\n\n• **Musannif / Writer**: ${bestBook.author}\n• **Language**: ${bestBook.languagesAvailable?.join(', ') || bestBook.primaryLanguage}\n• **Tafseel**: ${bestBook.description}`,
    answerEnglish: `**${bestBook.title}** is available in this website's Islamic Library.\n\n• **Author**: ${bestBook.author}\n• **Languages**: ${bestBook.languagesAvailable?.join(', ') || bestBook.primaryLanguage}\n• **Overview**: ${bestBook.description}`,
    sources: citations,
  };
}

const URDU_SURAH_ALIASES: Record<number, string[]> = {
  1: ['الحمد', 'فاتحہ'],
  9: ['توبہ', 'براءت'],
  17: ['بنی اسرائیل', 'اسراء'],
  20: ['طہ', 'طاھا'],
  36: ['یاسین', 'یسین', 'یس'],
  38: ['صاد'],
  40: ['مومن', 'غافر'],
  41: ['حم سجدہ', 'فصلت'],
  50: ['قاف'],
  68: ['قلم'],
  94: ['الم نشرح', 'انشراح', 'شرح'],
  105: ['فیل', 'الم تر'],
  111: ['لہب', 'تبت', 'مسد'],
};

function searchSurahAndPara(cleanQuery: string, normQuery: string, tokens: string[]): RankedMatch | null {
  // Check Para / Juz request first (e.g. "Para 30", "Juz 1", "پاره 30")
  const paraMatch = cleanQuery.match(/(?:para|juz|پارہ|جزء)\s*#?\s*(\d{1,2})\b/i);
  if (paraMatch) {
    const juzNum = parseInt(paraMatch[1], 10);
    const juz = JUZ_LIST.find((j) => j.number === juzNum);
    if (juz) {
      const kanzulPage = getKanzulImanPageForJuz(juz.number);
      return {
        score: 24,
        answerUrdu: `**پارہ ${juz.number}: ${juz.name} (${juz.arabicName})** کا آغاز **${juz.startSurahName}** (آیت ${juz.startAyah}) سے ہوتا ہے۔\n\n• **کنز الایمان صفحہ**: ${kanzulPage}\n• **حافظی قرآن مصحف صفحہ**: ${juz.pageStart}`,
        answerRoman: `**Para ${juz.number}: ${juz.name} (${juz.arabicName})** **${juz.startSurahName}** (Ayah ${juz.startAyah}) se shuru hota hai.\n\n• **Kanzul Iman Page**: ${kanzulPage}\n• **Holy Quran Page**: ${juz.pageStart}`,
        answerEnglish: `**Para / Juz ${juz.number}: ${juz.name} (${juz.arabicName})** starts at **${juz.startSurahName}**, Ayah ${juz.startAyah}.\n\n• **Kanzul Iman Printed Page**: ${kanzulPage}\n• **Holy Quran Mushaf Page**: ${juz.pageStart}`,
        sources: [
          {
            bookTitle: 'Kanzul Iman',
            sectionLabel: `Para ${juz.number}: ${juz.name}`,
            printedPage: kanzulPage,
            readerUrl: `/library/kanzul-iman/read?mode=read&para=${juz.number}`,
          },
          {
            bookTitle: 'Holy Quran',
            sectionLabel: `Para ${juz.number}`,
            printedPage: juz.pageStart,
            readerUrl: `/quran?page=${juz.pageStart}`,
          },
        ],
      };
    }
  }

  // Direct Surah number match (e.g. "Surah 36", "Surah 18", "سورۃ 67")
  const surahNumMatch = cleanQuery.match(/(?:surah|sura|سورۃ|سورة)\s*#?\s*(\d{1,3})\b/i);
  let matchedSurah = surahNumMatch
    ? SURAHS_LIST.find((s) => s.number === parseInt(surahNumMatch[1], 10))
    : undefined;
  let bestScore = matchedSurah ? 24 : 0;

  if (!matchedSurah) {
    const queryPhonetic = normalizeLatinPhonetic(cleanQuery.replace(/\b(surah|sura)\b/gi, '').trim());
    for (const s of SURAHS_LIST) {
      let score = 0;
      const nameLower = s.name.toLowerCase();
      const nameNoHyphen = nameLower.replace(/['’\-]/g, ' ').trim();
      const arabicNorm = normalizeQueryText(s.arabicName);
      const arabicNoAl = arabicNorm.replace(/^ال/, '');
      const surahPhonetic = normalizeLatinPhonetic(s.name);
      const meaningLower = s.meaning.toLowerCase();
      const hasSurahPrefix =
        cleanQuery.includes('surah') || cleanQuery.includes('sura') || cleanQuery.includes('سور');
      const queryWords = normQuery.split(/[\s,?.!؛:،"'\-()/]+/g).filter(Boolean);
      const urduAliases = URDU_SURAH_ALIASES[s.number] || [];

      if (cleanQuery.includes(nameLower) || cleanQuery.includes(nameNoHyphen)) {
        score += 22;
      } else if (
        arabicNorm &&
        (arabicNorm.length >= 3
          ? normQuery.includes(arabicNorm)
          : hasSurahPrefix && queryWords.includes(arabicNorm))
      ) {
        score += 22;
      } else if (
        hasSurahPrefix &&
        arabicNoAl.length >= 3 &&
        (queryWords.includes(arabicNoAl) || normQuery.includes(arabicNoAl))
      ) {
        score += 22;
      } else if (
        urduAliases.some((alias) => {
          const normAlias = normalizeQueryText(alias);
          return normAlias.length >= 3
            ? normQuery.includes(normAlias)
            : hasSurahPrefix && queryWords.includes(normAlias);
        })
      ) {
        score += 22;
      } else if (
        surahPhonetic.length >= 3 &&
        (queryPhonetic === surahPhonetic ||
          tokens.some((t) => normalizeLatinPhonetic(t) === surahPhonetic))
      ) {
        score += 20;
      } else if (hasSurahPrefix) {
        for (const t of tokens) {
          if (t === 'surah' || t === 'sura') continue;
          const pt = normalizeLatinPhonetic(t);
          if (pt.length >= 3 && (surahPhonetic.includes(pt) || pt.includes(surahPhonetic))) {
            score += 12;
          }
          if (t.length >= 4 && meaningLower.includes(t)) {
            score += 6;
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        matchedSurah = s;
      }
    }
  }

  if (!matchedSurah || bestScore < 12) return null;

  const kanzulPage = getKanzulImanPageForSurah(matchedSurah.number);
  return {
    score: bestScore,
    answerUrdu: `**سورۃ ${matchedSurah.name} (${matchedSurah.arabicName})** — سورۃ نمبر ${matchedSurah.number}\n\n• **معنی**: ${matchedSurah.meaning}\n• **نزول**: ${matchedSurah.revelationType === 'Meccan' ? 'مکی' : 'مدنی'} • **کل آیات**: ${matchedSurah.versesCount}\n• **آغازِ پارہ**: پارہ ${matchedSurah.juzStart}\n• **کنز الایمان صفحہ**: ${kanzulPage} • **قرآن مصحف صفحہ**: ${matchedSurah.pageStart}`,
    answerRoman: `**Surah ${matchedSurah.name} (${matchedSurah.arabicName})** — Surah #${matchedSurah.number}\n\n• **Ma'na / Meaning**: ${matchedSurah.meaning}\n• **Revelation**: ${matchedSurah.revelationType} • **Total Ayahs**: ${matchedSurah.versesCount}\n• **Para / Juz**: ${matchedSurah.juzStart}\n• **Kanzul Iman Page**: ${kanzulPage} • **Holy Quran Page**: ${matchedSurah.pageStart}`,
    answerEnglish: `**Surah ${matchedSurah.name} (${matchedSurah.arabicName})** — Surah #${matchedSurah.number}\n\n• **Meaning**: ${matchedSurah.meaning}\n• **Type**: ${matchedSurah.revelationType} • **Verses**: ${matchedSurah.versesCount}\n• **Starts in Juz**: ${matchedSurah.juzStart}\n• **Kanzul Iman Printed Page**: ${kanzulPage} • **Holy Quran Mushaf Page**: ${matchedSurah.pageStart}`,
    sources: [
      {
        bookTitle: 'Kanzul Iman',
        sectionLabel: `Surah ${matchedSurah.name}`,
        printedPage: kanzulPage,
        readerUrl: `/library/kanzul-iman/read?mode=read&surah=${matchedSurah.number}`,
      },
      {
        bookTitle: 'Holy Quran',
        sectionLabel: `Surah ${matchedSurah.name}`,
        printedPage: matchedSurah.pageStart,
        readerUrl: `/quran?surah=${matchedSurah.number}`,
      },
    ],
  };
}

function searchBukhariHadiths(cleanQuery: string, normQuery: string, tokens: string[]): RankedMatch | null {
  const asksDailyOrGeneralHadith =
    /(hadith of the day|today.?s hadith|daily hadith|aaj ki hadith|آج کی حدیث)/i.test(cleanQuery);

  let bestHadith = asksDailyOrGeneralHadith ? getDailyHadith() : null;
  let bestScore = asksDailyOrGeneralHadith ? 20 : 0;

  if (!bestHadith) {
    const explicitNumMatch = cleanQuery.match(/(?:hadith|bukhari|حدیث)\s*#?\s*(\d{1,4})\b/i);
    if (explicitNumMatch) {
      const targetNum = parseInt(explicitNumMatch[1], 10);
      const exact = SAHIH_BUKHARI_DAILY_HADITHS.find((h) => h.hadithNumber === targetNum);
      if (exact) {
        bestHadith = exact;
        bestScore = 26;
      }
    }
  }

  if (!bestHadith) {
    const hasHadithContext =
      cleanQuery.includes('bukhari') ||
      cleanQuery.includes('hadith') ||
      normQuery.includes('حدیث') ||
      normQuery.includes('بخاری');

    for (const h of SAHIH_BUKHARI_DAILY_HADITHS) {
      let score = 0;
      const themeLower = h.theme.toLowerCase();
      const themeUrNorm = normalizeQueryText(h.theme);
      const bodyEn = `${h.bookNameEnglish} ${h.chapterNameEnglish} ${h.englishTranslation} ${h.reference} ${h.narrator}`.toLowerCase();
      const bodyUr = normalizeQueryText(h.urduTranslation);

      if (hasHadithContext) {
        score += 6;
      }
      if (cleanQuery.includes('intention') || cleanQuery.includes('intentions') || cleanQuery.includes('niyyat') || normQuery.includes('نیت')) {
        if (h.hadithNumber === 1) score += 16;
      }

      let matchedTokenCount = 0;
      for (const token of tokens) {
        if (token.length < 3 || token === 'bukhari' || token === 'hadith') continue;
        const normT = normalizeQueryText(token);
        let tokenMatched = false;

        if (themeLower.includes(token) || (normT && themeUrNorm.includes(normT))) {
          score += 7;
          tokenMatched = true;
        } else if (bodyEn.includes(token) || (normT && bodyUr.includes(normT))) {
          score += 5;
          tokenMatched = true;
        }

        if (tokenMatched) matchedTokenCount++;
      }

      // Prevent a single accidental word overlap (like 'faraiz' inside an unrelated Urdu query)
      // from returning an off-topic Hadith when there is no explicit Hadith/Bukhari context.
      if (!hasHadithContext && matchedTokenCount < 2 && !(cleanQuery.includes('intention') || cleanQuery.includes('intentions') || cleanQuery.includes('niyyat') || normQuery.includes('نیت'))) {
        continue;
      }

      if (score > bestScore) {
        bestScore = score;
        bestHadith = h;
      }
    }
  }

  if (!bestHadith || bestScore < 12) return null;

  return {
    score: bestScore,
    answerUrdu: `**${bestHadith.reference}** — ${bestHadith.theme}\n\n${bestHadith.arabicText}\n\n**ترجمہ (${bestHadith.urduTranslator}):**\n${bestHadith.urduTranslation}`,
    answerRoman: `**${bestHadith.reference}** — ${bestHadith.theme}\n\n${bestHadith.urduTranslation}\n\n**English:** ${bestHadith.englishTranslation}`,
    answerEnglish: `**${bestHadith.reference}** — ${bestHadith.theme}\n\n${bestHadith.arabicText}\n\n**Translation:** ${bestHadith.englishTranslation}`,
    sources: [
      {
        bookTitle: 'Sahih al-Bukhari',
        sectionLabel: `Hadith ${bestHadith.hadithNumber}`,
        printedPage: bestHadith.pageNumber,
        readerUrl: `/library/sahih-al-bukhari/read?page=${bestHadith.pageNumber}&hadith=${bestHadith.hadithNumber}`,
      },
    ],
  };
}

function searchAzkarAndDuas(cleanQuery: string, normQuery: string, tokens: string[]): RankedMatch | null {
  const isDuroodTaj =
    /(durood[\s\-]*e[\s\-]*taj|darood[\s\-]*e[\s\-]*taj|durood taj|darood taj|درود\s*تاج)/i.test(cleanQuery) ||
    tokens.includes('durood') ||
    tokens.includes('darood') ||
    normQuery.includes('درود');

  if (isDuroodTaj) {
    return {
      score: 22,
      answerUrdu: `**${DUROOD_E_TAJ_ITEM.title}** ویب سائٹ کے **Azkar & Duas** صفحے پر مکمل عربی متن، اردو و انگریزی ترجمے اور آڈیو تلاوت کے ساتھ موجود ہے۔\n\n**ابتدائی کلمات:**\n${DUROOD_E_TAJ_ITEM.arabicParagraphs?.[0] || ''}\n\n**اردو ترجمہ:**\n${DUROOD_E_TAJ_ITEM.urduParagraphs?.[0] || ''}`,
      answerRoman: `**${DUROOD_E_TAJ_ITEM.title}** website ke **Azkar & Duas** page par mukammal Arabic text, Urdu aur English translation aur Audio Player ke sath maujood hai.\n\n**Shuruat:**\n${DUROOD_E_TAJ_ITEM.arabicParagraphs?.[0] || ''}`,
      answerEnglish: `**${DUROOD_E_TAJ_ITEM.title}** is available on this website's **Azkar & Duas** page with complete Arabic text, Urdu & English translations, and an audio player.\n\n**Opening excerpt:**\n${DUROOD_E_TAJ_ITEM.englishParagraphs?.[0] || ''}`,
      sources: [
        {
          bookTitle: 'Azkar & Duas',
          sectionLabel: 'Durood-e-Taj',
          readerUrl: '/azkar',
        },
      ],
    };
  }

  const isNamazBaadDua =
    /(namaz\s*ke\s*baad|baad\s*ki\s*dua|after\s*salah\s*dua|after\s*prayer\s*dua|نماز\s*کے\s*بعد)/i.test(cleanQuery);

  if (isNamazBaadDua) {
    return {
      score: 22,
      answerUrdu: `**${NAMAZ_KE_BAAD_DUA.title}** (${NAMAZ_KE_BAAD_DUA.reference}):\n\n${NAMAZ_KE_BAAD_DUA.arabic}`,
      answerRoman: `**${NAMAZ_KE_BAAD_DUA.title}** (${NAMAZ_KE_BAAD_DUA.reference}):\n\n${NAMAZ_KE_BAAD_DUA.arabic}`,
      answerEnglish: `**${NAMAZ_KE_BAAD_DUA.title}** (${NAMAZ_KE_BAAD_DUA.reference}):\n\n${NAMAZ_KE_BAAD_DUA.arabic}`,
      sources: [
        {
          bookTitle: 'Azkar & Duas',
          sectionLabel: 'Namaz Ke Baad Ki Dua',
          readerUrl: '/azkar',
        },
      ],
    };
  }

  const isAllDuasQuery =
    /(20\s*qurani|qurani\s*duain|qurani\s*duas|all\s*duas|azkar\s*&?\s*duas|rabbana)/i.test(cleanQuery) ||
    /(دعا|دعائیں|اذکار)/i.test(cleanQuery);

  // Check if a specific Qurani Dua matches
  let bestDua = null as (typeof QURANI_DUAS)[number] | null;
  let bestDuaScore = 0;

  for (const d of QURANI_DUAS) {
    let score = 0;
    const searchable = `${d.title} ${d.reference} ${d.surahName || ''} ${d.ayahReference || ''}`.toLowerCase();
    for (const t of tokens) {
      if (t.length < 3 || t === 'dua' || t === 'duas' || t === 'duain' || t === 'qurani') continue;
      if (searchable.includes(t)) score += 6;
    }
    if (d.ayahReference && cleanQuery.includes(d.ayahReference)) score += 16;
    if (score > bestDuaScore) {
      bestDuaScore = score;
      bestDua = d;
    }
  }

  if (bestDua && bestDuaScore >= 10) {
    return {
      score: bestDuaScore,
      answerUrdu: `**${bestDua.title}** (${bestDua.reference}):\n\n${bestDua.arabic}`,
      answerRoman: `**${bestDua.title}** (${bestDua.reference}):\n\n${bestDua.arabic}`,
      answerEnglish: `**${bestDua.title}** (${bestDua.reference}):\n\n${bestDua.arabic}`,
      sources: [
        {
          bookTitle: 'Azkar & Duas',
          sectionLabel: bestDua.reference,
          readerUrl: '/azkar',
        },
      ],
    };
  }

  if (isAllDuasQuery) {
    const previewDuas = QURANI_DUAS.slice(0, 4)
      .map((d) => `• ${d.title} (${d.reference})`)
      .join('\n');
    return {
      score: 16,
      answerUrdu: `ویب سائٹ کے **Azkar & Duas** صفحے پر کل 22 دعاؤں اور درود کا مجموعہ موجود ہے:\n\n• **درود تاج شریف** (مکمل ترجمہ و آڈیو)\n• **نماز کے بعد کی دعا**\n• **20 قرآنی دعائیں** (مثلاً:\n${previewDuas})`,
      answerRoman: `Website ke **Azkar & Duas** page par total 22 Duas aur Durood maujood hain:\n\n• **Durood-e-Taj** (Arabic, Urdu & English tarjuma aur Audio ke sath)\n• **Namaz Ke Baad Ki Dua**\n• **20 Qurani Duain** (maslan:\n${previewDuas})`,
      answerEnglish: `The **Azkar & Duas** page on this website contains 22 verified items:\n\n• **Durood-e-Taj** (with Urdu & English translations and audio)\n• **Namaz Ke Baad Ki Dua**\n• **20 Qurani Duain** (e.g.:\n${previewDuas})`,
      sources: [
        {
          bookTitle: 'Azkar & Duas',
          sectionLabel: 'All 22 Duas & Durood-e-Taj',
          readerUrl: '/azkar',
        },
      ],
    };
  }

  return null;
}

function searchSacredNames(cleanQuery: string, normQuery: string, tokens: string[]): RankedMatch | null {
  const isAllNamesOverview =
    /(99\s*names|asma[\s\-]*ul[\s\-]*husna|asma[\s\-]*e[\s\-]*mustafa|allah\s*names|prophet\s*names|اسماء\s*الحسنی|اسماء\s*المصطفی)/i.test(cleanQuery);

  if (isAllNamesOverview) {
    const isProphet = /(mustafa|prophet|مصطفی|نبی)/i.test(cleanQuery);
    const list = isProphet ? ASMA_E_MUSTAFA : ASMA_UL_HUSNA;
    const sample = list.slice(0, 5).map((n) => `• ${n.transliteration} (${n.arabic}) — ${n.urdu}`).join('\n');
    const url = isProphet ? '/allah-names?tab=prophet' : '/allah-names';
    const title = isProphet ? 'Asma-e-Mustafa ﷺ' : 'Asma-ul-Husna (99 Names of Allah)';

    return {
      score: 32,
      answerUrdu: `ویب سائٹ کے **${title}** صفحے پر تمام اسماء عربی، تلفظ، اردو معنی اور مستند حوالوں کے ساتھ موجود ہیں:\n\n${sample}`,
      answerRoman: `Website ke **${title}** page par tamaam naam Arabic, transliteration, Urdu ma'na aur Quran/Hadith reference ke sath maujood hain:\n\n${sample}`,
      answerEnglish: `The **${title}** page on this website displays each blessed name with Arabic script, transliteration, Urdu meaning, and Quran/Hadith references:\n\n${sample}`,
      sources: [
        {
          bookTitle: title,
          sectionLabel: `${list.length} Blessed Names`,
          readerUrl: url,
        },
      ],
    };
  }

  const normalizedArQuery = normalizeArabicText(cleanQuery);
  const allNames = [...ASMA_UL_HUSNA, ...ASMA_E_MUSTAFA];
  let matchedName = null as (typeof allNames)[number] | null;
  let bestScore = 0;

  for (const item of allNames) {
    let score = 0;
    const translitClean = item.transliteration.replace(/ﷺ/g, '').trim().toLowerCase();
    const translitNoAl = translitClean.replace(/^(al|ar|as|ash|at|az|an)-/, '');
    const arabicClean = normalizeArabicText(item.arabic.replace(/ﷺ/g, ''));

    if (cleanQuery.includes(translitClean) || (arabicClean && normalizedArQuery.includes(arabicClean))) {
      score += 20;
    } else if (
      translitNoAl.length >= 4 &&
      tokens.some((t) => t === translitNoAl || t === translitClean.replace('-', ''))
    ) {
      score += 14;
    }

    if (score > bestScore) {
      bestScore = score;
      matchedName = item;
    }
  }

  if (!matchedName || bestScore < 14) return null;

  const isProphet = matchedName.category === 'prophet';
  const url = isProphet ? '/allah-names?tab=prophet' : '/allah-names';
  const section = isProphet ? 'Asma-e-Mustafa ﷺ' : 'Asma-ul-Husna';

  return {
    score: bestScore,
    answerUrdu: `**${matchedName.arabic} — ${matchedName.transliteration}**\n\n• **معنی**: ${matchedName.urdu}${matchedName.reference ? `\n• **حوالہ**: ${matchedName.reference}` : ''}`,
    answerRoman: `**${matchedName.arabic} — ${matchedName.transliteration}**\n\n• **Ma'na (Urdu)**: ${matchedName.urdu}${matchedName.reference ? `\n• **Reference**: ${matchedName.reference}` : ''}`,
    answerEnglish: `**${matchedName.arabic} — ${matchedName.transliteration}**\n\n• **Meaning**: ${matchedName.urdu}${matchedName.reference ? `\n• **Reference**: ${matchedName.reference}` : ''}`,
    sources: [
      {
        bookTitle: section,
        sectionLabel: matchedName.transliteration,
        readerUrl: url,
      },
    ],
  };
}

function searchWebsiteFeatures(cleanQuery: string, normQuery: string, tokens: string[]): RankedMatch | null {
  let bestFeature: WebsiteFeatureEntry | null = null;
  let bestScore = 0;

  for (const feat of WEBSITE_FEATURES_KB) {
    const score = scoreKeywordMatch(cleanQuery, normQuery, tokens, feat.keywords);
    if (score > bestScore) {
      bestScore = score;
      bestFeature = feat;
    }
  }

  if (!bestFeature || bestScore < 8) return null;

  return {
    score: bestScore,
    answerUrdu: bestFeature.answerUrdu,
    answerRoman: bestFeature.answerRoman,
    answerEnglish: bestFeature.answerEnglish,
    sources: [
      {
        bookTitle: bestFeature.title,
        sectionLabel: bestFeature.sectionLabel,
        readerUrl: bestFeature.route,
      },
    ],
  };
}

function buildNoVisionSupportResponse(lang: SupportedLanguage): AiResponseResult {
  if (lang === 'urdu') {
    return {
      responseText:
        'نوٹ: یہ اسسٹنٹ ویب سائٹ کے اندر لوکل طور پر کام کرتا ہے اور اس سے کوئی بیرونی Vision AI API منسلک نہیں ہے، اس لیے یہ تصویر کے اندر لکھا متن پڑھ نہیں سکتا۔ درست جواب کے لیے براہِ کرم صفحے کا موضوع، سورت، حدیث نمبر یا کتاب کا نام لکھ کر دریافت فرمائیں۔',
      language: 'urdu',
      isRtl: true,
      sources: undefined,
    };
  }
  if (lang === 'english') {
    return {
      responseText:
        'Note: This assistant runs locally on website data without an external Vision AI API, so it cannot read text inside uploaded images. To get a verified answer without guessing, please type the Surah, Hadith, Dua, or book topic from this website.',
      language: 'english',
      isRtl: false,
      sources: undefined,
    };
  }
  return {
    responseText:
      'Note: Ye assistant bina kisi external Vision API ke locally website data par chalta hai, is liye upload ki gayi image ko read nahi kar sakta. Sahi jawab ke liye barah-e-karam image ka topic, Surah, Hadith number ya kitab ka naam likh kar poochein.',
    language: 'roman_urdu',
    isRtl: false,
    sources: undefined,
  };
}

/**
 * Generates an authentic, strictly website-grounded response in English, Urdu, or Roman Urdu.
 *
 * Strict Anti-Hallucination Rules:
 * 1. Runs 100% locally using actual website datasets & live library catalog (no external AI API).
 * 2. Greetings (Salam, Thanks, Hello) reply politely with ZERO citations.
 * 3. Uploaded images are NEVER fabricated into fake page matches without an external Vision API.
 * 4. Answers ONLY from content verified to exist on this website, with real working routes.
 * 5. Unmatched questions return an honest "not found in this website" message with zero citations.
 */
export const generateMultilingualAiResponse = (
  inputText: string,
  attachedImagesCount: number = 0,
  libraryBooksOverride?: IslamicBook[]
): AiResponseResult => {
  const text = inputText.trim();
  const lang = detectLanguage(text);
  const intent = identifyIntent(text);
  const hasImages = attachedImagesCount > 0;

  // 1. SALAM / GREETING
  if (intent.isSalam && !hasImages) {
    if (lang === 'urdu') {
      return {
        responseText: 'وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ۔ اللہ تعالیٰ آپ کو خوش رکھے۔ آپ اس ویب سائٹ کی کتب (کنز الایمان، قرآن پاک، صحیح بخاری احادیث)، دعاؤں یا نماز و قضا فیچرز کے بارے میں کیا معلوم کرنا چاہتے ہیں؟',
        language: 'urdu',
        isRtl: true,
        sources: undefined,
      };
    } else if (lang === 'english' && !/\b(aap|kaise|hain|batao|kese)\b/i.test(text)) {
      return {
        responseText: 'Wa Alaikum Assalam Wa Rahmatullahi Wa Barakatuh. How can I help you explore the books, Quran Surahs, Hadiths, Duas, or Prayer & Qaza features on this website?',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    }
    return {
      responseText: "Wa Alaikum Assalam Wa Rahmatullahi Wa Barakatuh. Allah Ta'ala aapko khush rakhe. Aap is website ki kitabon (Kanzul Iman, Holy Quran, Sahih Bukhari Hadiths), Duas, ya Prayer/Qaza features ke baare mein kya poochna chahte hain?",
      language: 'roman_urdu',
      isRtl: false,
      sources: undefined,
    };
  }

  // 2. EXPRESSIONS OF GRATITUDE
  if (intent.isThanks && !hasImages) {
    if (lang === 'urdu') {
      return {
        responseText: 'جزاکم اللہ خیراً۔ اگر آپ اس ویب سائٹ سے کسی سورت، حدیث، دعا یا کتاب کے بارے میں مزید پوچھنا چاہیں تو ضرور دریافت فرمائیں۔',
        language: 'urdu',
        isRtl: true,
        sources: undefined,
      };
    } else if (lang === 'english') {
      return {
        responseText: 'You are welcome! JazakAllah Khair. Feel free to ask about any book, Surah, Hadith, Dua, or feature on this website.',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    }
    return {
      responseText: 'JazakAllah Khair! Agar aapko is website ki kisi kitab, Surah, Hadith, Dua ya feature ke baare mein aur maloomat chahiye to zaroor poochein.',
      language: 'roman_urdu',
      isRtl: false,
      sources: undefined,
    };
  }

  // 3. GENERAL CONVERSATIONAL GREETINGS
  if (intent.isGreeting && !hasImages) {
    if (lang === 'urdu') {
      return {
        responseText: 'الحمد للہ، میں بخیر ہوں۔ میں اس ویب سائٹ کا لوکل اسسٹنٹ ہوں اور صرف اس ویب سائٹ میں موجود مستند مواد (کنز الایمان، قرآن پاک، صحیح بخاری، اذکار و دعائیں، اسماء الحسنیٰ، لائبریری کتب اور نماز/قضا فیچرز) سے جوابات دیتا ہوں۔',
        language: 'urdu',
        isRtl: true,
        sources: undefined,
      };
    } else if (lang === 'english') {
      return {
        responseText: 'Alhamdulillah, I am doing well! I answer strictly from verified content inside this website (Kanzul Iman, Holy Quran, Sahih al-Bukhari Hadiths, Azkar & Duas, Asma-ul-Husna, Library books, and Prayer/Qaza features). What would you like to look up?',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    }
    return {
      responseText: 'Alhamdulillah, main theek hoon! Main sirf is website par maujood verified content (Kanzul Iman, Holy Quran, Sahih Bukhari Hadiths, Azkar & Duas, Asma-ul-Husna, Library books aur Namaz/Qaza features) se jawab deta hoon. Aap kya dhoondhna chahte hain?',
      language: 'roman_urdu',
      isRtl: false,
      sources: undefined,
    };
  }

  const books = libraryBooksOverride ?? getSafeStoreBooks();
  const cleanQuery = text.toLowerCase();
  const normQuery = normalizeQueryText(text);
  const tokens = extractTokens(text);

  // 4. VAGUE / SHORT OR IMAGE-ONLY QUERIES
  const hasDefaultImagePlaceholder =
    /^(اس تصویر \/ صفحے کا حوالہ|Is image \/ page ka hawala)/i.test(text);

  if (text.length < 3 || (hasImages && (tokens.length === 0 || hasDefaultImagePlaceholder))) {
    if (hasImages) {
      return buildNoVisionSupportResponse(lang);
    }

    if (lang === 'urdu') {
      return {
        responseText: 'آپ اس ویب سائٹ کی کس سورت، حدیث، دعا، کتاب یا فیچر کے بارے میں پوچھنا چاہتے ہیں؟',
        language: 'urdu',
        isRtl: true,
        sources: undefined,
      };
    } else if (lang === 'english') {
      return {
        responseText: 'Which Surah, Hadith, Dua, book, or feature on this website would you like to ask about?',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    }
    return {
      responseText: 'Aap is website ki kis Surah, Hadith, Dua, kitab ya feature ke baare mein poochna chahte hain?',
      language: 'roman_urdu',
      isRtl: false,
      sources: undefined,
    };
  }

  // 5. SEARCH ALL VERIFIED WEBSITE SOURCES
  const candidates = [
    searchSurahAndPara(cleanQuery, normQuery, tokens),
    searchBukhariHadiths(cleanQuery, normQuery, tokens),
    searchAzkarAndDuas(cleanQuery, normQuery, tokens),
    searchSacredNames(cleanQuery, normQuery, tokens),
    searchBooksAndCatalog(cleanQuery, normQuery, tokens, books),
    searchWebsiteFeatures(cleanQuery, normQuery, tokens),
  ].filter((m): m is RankedMatch => m !== null);

  candidates.sort((a, b) => b.score - a.score);

  // 6. STRICT NOT FOUND FALLBACK (ZERO HALLUCINATION)
  if (candidates.length === 0) {
    if (hasImages) {
      return buildNoVisionSupportResponse(lang);
    }
    if (lang === 'urdu') {
      return {
        responseText:
          'اس ویب سائٹ میں موجود کتب یا صفحات (کنز الایمان، قرآن پاک، صحیح بخاری کے منتخب احادیث، اذکار و دعائیں، اسماء الحسنیٰ، لائبریری کتب اور نماز/قضا فیچرز) میں اس سوال کا جواب نہیں ملا۔ براہِ کرم شرعی فتویٰ یا تفصیلی فقہی مسئلے کے لیے کسی مستند سنی مفتی یا عالمِ دین سے رجوع فرمائیں۔',
        language: 'urdu',
        isRtl: true,
        sources: undefined,
      };
    } else if (lang === 'english') {
      return {
        responseText:
          'I could not find a verified answer to this question in the content currently on this website (Kanzul Iman, Holy Quran, Sahih al-Bukhari selections, Azkar & Duas, Asma-ul-Husna, Library books, or Prayer/Qaza tools). For formal Fiqh rulings, please consult a qualified Sunni scholar or Mufti.',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    }
    return {
      responseText:
        'Is website ke available content (Kanzul Iman, Holy Quran, Sahih al-Bukhari Hadiths, Azkar & Duas, Asma-ul-Husna, Library books ya Namaz/Qaza features) mein is sawal ka jawab maujood nahi hai. Tafseeli shar\'i masail ke liye kisi mustanad Sunni Mufti ya Aalim-e-Deen se ruju karein.',
      language: 'roman_urdu',
      isRtl: false,
      sources: undefined,
    };
  }

  const best = candidates[0];
  let finalText =
    lang === 'urdu'
      ? best.answerUrdu
      : lang === 'english'
      ? best.answerEnglish
      : best.answerRoman;

  if (hasImages) {
    const imageDisclaimer =
      lang === 'urdu'
        ? '\n\n*(نوٹ: تصویر کے بغیر، صرف آپ کے تحریری سوال کی بنیاد پر ویب سائٹ سے جواب دیا گیا ہے۔)*'
        : lang === 'english'
        ? '\n\n*(Note: This local assistant cannot read image pixels; answer is strictly from your typed query against website content.)*'
        : '\n\n*(Note: Local assistant image read nahi kar sakta; jawab sirf aapke likhe hue sawal ke mutabiq website se diya gaya hai.)*';
    finalText += imageDisclaimer;
  }

  // Deduplicate verified website citations (max 3)
  const seenUrls = new Set<string>();
  const verifiedSources: LibraryAiSourceCitation[] = [];
  for (const src of best.sources) {
    const resolvedUrl = resolveBookReaderUrl(src, books);
    if (!seenUrls.has(resolvedUrl)) {
      seenUrls.add(resolvedUrl);
      verifiedSources.push({ ...src, readerUrl: resolvedUrl });
    }
    if (verifiedSources.length >= 3) break;
  }

  return {
    responseText: finalText,
    sources: verifiedSources.length > 0 ? verifiedSources : undefined,
    language: lang,
    isRtl: lang === 'urdu',
  };
};
