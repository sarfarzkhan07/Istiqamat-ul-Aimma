// ============================================================================
// KANZUL IMAN ENGLISH EDITION: AUTHENTIC METADATA & LOCAL PDF CONFIGURATION
// The Holy Qur'an — English Translation of Kanz-ul-Iman
// by Alahazrat Imam Ahmad Raza Khan Barelvi (رحمه الله)
// Rendered into English by Prof. Shah Farid-ul-Haq
// ============================================================================

export interface KanzulImanEnglishMeta {
  id: string;
  title: string;
  displayTitle: string;
  arabicTitle: string;
  urduTitle: string;
  author: string;
  translator: string;
  totalPages: number; // Total PDF pages in local storage (842 pages)
  totalPrintedPages: number; // Total Printed / Displayed Book Pages (842 pages)
  localPdfUrl: string;
  coverImage: string;
}

export const LOCAL_KANZUL_IMAN_ENGLISH_PDF_PATH = '/pdf/kanzul_iman_english.pdf';
export const CLOUD_KANZUL_IMAN_ENGLISH_COVER_URL = 'https://cloud.appwrite.io/v1/storage/buckets/6ac4dcc1000cf2754514/files/cover_kanzul_iman_english/view?project=6ac4dc11002b87819755';
export const LOCAL_KANZUL_IMAN_ENGLISH_COVER_PATH = CLOUD_KANZUL_IMAN_ENGLISH_COVER_URL;
export const KANZUL_IMAN_ENGLISH_TOTAL_PAGES = 842; // Total PDF scans (including front/back matter)
export const KANZUL_IMAN_ENGLISH_PRINTED_TOTAL_PAGES = 832; // Total Printed Book Pages (1..832)
export const KANZUL_IMAN_ENGLISH_MIN_PAGE = 1;
export const KANZUL_IMAN_ENGLISH_MAX_PAGE = 842;

export const KANZUL_IMAN_ENGLISH_META: KanzulImanEnglishMeta = {
  id: 'kanzul-iman-english',
  title: 'The Holy Qur’an — Kanzul Iman (English Translation)',
  displayTitle: 'Kanzul Iman English Translation (کنز الایمان انگلش)',
  arabicTitle: 'القرآن الكريم — ترجمة كنز الإيمان (باللغة الإنجليزية)',
  urduTitle: 'کنز الایمان (انگریزی ترجمہ)',
  author: 'Alahazrat Imam Ahmad Raza Khan Barelvi',
  translator: 'Prof. Shah Farid-ul-Haq',
  totalPages: KANZUL_IMAN_ENGLISH_TOTAL_PAGES,
  totalPrintedPages: KANZUL_IMAN_ENGLISH_PRINTED_TOTAL_PAGES,
  localPdfUrl: LOCAL_KANZUL_IMAN_ENGLISH_PDF_PATH,
  coverImage: LOCAL_KANZUL_IMAN_ENGLISH_COVER_PATH,
};

/**
 * Maps printed book page number (1..832) to the exact scanned PDF page index (1..842).
 * - PDF Pages 1..6: Front matter (Cover, Title, Preface, Surah Index)
 * - Printed Page 1 (Surah Al-Fatihah) -> PDF Page 7
 * - Printed Page 50 (Surah Al-Baqarah) -> PDF Page 56
 * - Printed Page 100 (Surah An-Nisa) -> PDF Page 106
 * - Printed Page 832 (Concluding Surah Index) -> PDF Page 838
 */
export function getKanzulImanEnglishPdfPage(printedPage: number): number {
  const validPrinted = Math.max(1, Math.min(KANZUL_IMAN_ENGLISH_PRINTED_TOTAL_PAGES, Math.floor(printedPage || 1)));
  return validPrinted + 6;
}

/**
 * Maps scanned PDF page index (1..842) to the physical printed book page number (1..832).
 */
export function getKanzulImanEnglishPrintedPage(pdfPage: number): number {
  const validPdf = Math.max(1, Math.min(KANZUL_IMAN_ENGLISH_TOTAL_PAGES, Math.floor(pdfPage || 1)));
  if (validPdf <= 6) return 1;
  if (validPdf <= 838) return validPdf - 6;
  return KANZUL_IMAN_ENGLISH_PRINTED_TOTAL_PAGES;
}
