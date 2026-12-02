import { describe, it, expect } from 'vitest';
import {
  detectLanguage,
  generateMultilingualAiResponse,
  resolveBookReaderUrl,
  isUrduScript,
} from '../services/libraryAiLanguageService';
import type { IslamicBook } from '../types/library.types';
import type { LibraryAiSourceCitation } from '../stores/useLibraryAiStore';

describe('Library AI Chatbot — Local Website-Grounded Retrieval & Anti-Hallucination', () => {
  describe('1. Language Detection (Urdu, Roman Urdu, English)', () => {
    it('detects Urdu script accurately', () => {
      expect(isUrduScript('سورۃ یٰسین کنز الایمان میں کس صفحے پر ہے؟')).toBe(true);
      expect(detectLanguage('السلام علیکم')).toBe('urdu');
    });

    it('detects Roman Urdu accurately', () => {
      expect(detectLanguage('Durood-e-Taj aur 20 Qurani Duain dikhayein')).toBe('roman_urdu');
      expect(detectLanguage('Surah Yaseen kis page par hai')).toBe('roman_urdu');
    });

    it('detects English accurately', () => {
      expect(detectLanguage('Show Sahih Bukhari Hadith on intentions')).toBe('english');
      expect(detectLanguage('Where can I calculate my Qaza namaz?')).toBe('english');
    });
  });

  describe('2. Exact Islamic Salam & Greeting Responses (Zero Citations)', () => {
    it('responds to Roman Urdu Salam with exact greeting and zero sources', () => {
      const result = generateMultilingualAiResponse('Assalamu Alaikum');
      expect(result.language).toBe('roman_urdu');
      expect(result.responseText).toContain(
        "Wa Alaikum Assalam Wa Rahmatullahi Wa Barakatuh. Allah Ta'ala aapko khush rakhe."
      );
      expect(result.sources).toBeUndefined();
    });

    it('responds to Urdu Salam with exact greeting and zero sources', () => {
      const result = generateMultilingualAiResponse('السلام علیکم');
      expect(result.language).toBe('urdu');
      expect(result.responseText).toContain('وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ');
      expect(result.sources).toBeUndefined();
    });

    it('responds to English Salam with exact greeting and zero sources', () => {
      const result = generateMultilingualAiResponse('Assalamu Alaikum, please tell me how to search books?');
      expect(result.language).toBe('english');
      expect(
        result.responseText.startsWith('Wa Alaikum Assalam Wa Rahmatullahi Wa Barakatuh.')
      ).toBe(true);
      expect(result.sources).toBeUndefined();
    });
  });

  describe('3. Strictly Website-Grounded Content Retrieval', () => {
    it('answers Kanzul Iman / Quran Surah queries with real Kanzul Iman & Quran routes', () => {
      const result = generateMultilingualAiResponse('Where is Surah Ya-Sin in Kanzul Iman?');
      expect(result.sources).toBeDefined();
      expect(result.sources!.length).toBeGreaterThan(0);

      const urls = result.sources!.map((src) => resolveBookReaderUrl(src));
      expect(urls.some((u) => u.startsWith('/library/kanzul-iman/read'))).toBe(true);
      expect(urls.some((u) => u.startsWith('/quran'))).toBe(true);
      expect(result.responseText).toMatch(/Ya-?Sin/i);
    });

    it('answers Para / Juz queries with Kanzul Iman & Quran Para citations', () => {
      const result = generateMultilingualAiResponse('Para 30 Kanzul Iman mein kis page par hai?');
      expect(result.language).toBe('roman_urdu');
      expect(result.sources).toBeDefined();
      expect(result.sources!.length).toBeGreaterThan(0);

      const urls = result.sources!.map((src) => resolveBookReaderUrl(src));
      expect(urls.some((u) => u.includes('/library/kanzul-iman/read') && u.includes('para=30'))).toBe(true);
    });

    it('answers Urdu Surah queries accurately in Urdu with verified citations', () => {
      const result = generateMultilingualAiResponse('سورۃ یٰسین کنز الایمان میں کس صفحے پر ہے؟');
      expect(result.language).toBe('urdu');
      expect(result.sources).toBeDefined();
      expect(result.sources!.length).toBeGreaterThan(0);
      expect(resolveBookReaderUrl(result.sources![0])).toContain('/library/kanzul-iman/read');
    });

    it('answers Sahih Bukhari Hadith on intentions using website dailyHadithData', () => {
      const result = generateMultilingualAiResponse('Show Sahih Bukhari Hadith on intentions');
      expect(result.language).toBe('english');
      expect(result.sources).toBeDefined();
      expect(result.sources!.length).toBeGreaterThan(0);

      const url = resolveBookReaderUrl(result.sources![0]);
      expect(url).toBe('/library/sahih-al-bukhari/read?page=2&hadith=1');
      expect(result.responseText).toMatch(/intentions|niyyat|Actions/i);
    });

    it('answers Azkar & Duas queries (Durood-e-Taj, Namaz Ke Baad Ki Dua, 20 Qurani Duain)', () => {
      const result = generateMultilingualAiResponse('Durood-e-Taj aur 20 Qurani Duain dikhayein');
      expect(result.language).toBe('roman_urdu');
      expect(result.sources).toBeDefined();
      expect(result.sources!.length).toBeGreaterThan(0);

      const urls = result.sources!.map((src) => resolveBookReaderUrl(src));
      expect(urls.some((u) => u === '/azkar')).toBe(true);
    });

    it('answers Asma-ul-Husna and Asma-e-Mustafa queries with /allah-names links', () => {
      const allahRes = generateMultilingualAiResponse('Tell me about 99 names of Allah Ar-Rahman');
      expect(allahRes.sources).toBeDefined();
      expect(allahRes.sources!.some((s) => resolveBookReaderUrl(s) === '/allah-names')).toBe(true);

      const prophetRes = generateMultilingualAiResponse('Show Asma-e-Mustafa names');
      expect(prophetRes.sources).toBeDefined();
      expect(
        prophetRes.sources!.some((s) => resolveBookReaderUrl(s) === '/allah-names?tab=prophet')
      ).toBe(true);
    });

    it('answers website feature queries (Qaza Namaz & Hanafi Prayer Times)', () => {
      const qazaRes = generateMultilingualAiResponse('How does the Qaza namaz calculator work?');
      expect(qazaRes.sources).toBeDefined();
      expect(qazaRes.sources!.some((s) => resolveBookReaderUrl(s) === '/qaza')).toBe(true);

      const prayerRes = generateMultilingualAiResponse('Show Hanafi prayer times page');
      expect(prayerRes.sources).toBeDefined();
      expect(prayerRes.sources!.some((s) => resolveBookReaderUrl(s) === '/prayer-times')).toBe(true);
    });

    it('searches custom library books injected via libraryBooksOverride', () => {
      const customBooks: IslamicBook[] = [
        {
          id: 'custom-book-123',
          title: 'Seerat-e-Mustafa',
          arabicTitle: 'سیرتِ مصطفیٰ',
          author: 'Allama Abdul Mustafa Azami',
          category: 'seerat',
          tradition: 'Ahl-e-Sunnat',
          primaryLanguage: 'Urdu',
          languagesAvailable: ['Urdu'],
          volumeCount: 1,
          description: 'Authentic biography of the Beloved Prophet Muhammad.',
          significance: 'Classical Sunni Seerat work.',
          era: 'Modern Classical',
          isAvailable: true,
          tags: ['seerat', 'mustafa'],
          source: 'User Upload',
        },
      ];

      const result = generateMultilingualAiResponse(
        'Do you have Seerat-e-Mustafa book in the library?',
        0,
        customBooks
      );
      expect(result.sources).toBeDefined();
      expect(
        result.sources!.some((s) => resolveBookReaderUrl(s, customBooks) === '/library/custom-book-123/read')
      ).toBe(true);
      expect(result.responseText).toContain('Seerat-e-Mustafa');
    });
  });

  describe('4. Anti-Hallucination Guarantees (Zero Fabricated Books or Image Claims)', () => {
    it('does NOT hallucinate Bahar-e-Shariat or Fatawa-e-Razviya for fiqh topics absent from this website', () => {
      for (const query of ['Wudu ke faraiz kya hain?', 'What are the rules of Zakat?', 'Explain quantum physics']) {
        const res = generateMultilingualAiResponse(query);
        expect(res.responseText).not.toMatch(/Bahar-e-Shariat|Fatawa-e-Razviya|Matali/i);
        expect(res.sources).toBeUndefined();
      }
    });

    it('returns explicit honest not-found wording in each language when unindexed', () => {
      const roman = generateMultilingualAiResponse('Wudu ke faraiz aur sunnatein batayein');
      expect(roman.language).toBe('roman_urdu');
      expect(roman.responseText).toContain('is sawal ka jawab maujood nahi hai');
      expect(roman.sources).toBeUndefined();

      const urdu = generateMultilingualAiResponse('وضو کے فرائض کتنے ہیں؟');
      expect(urdu.language).toBe('urdu');
      expect(urdu.responseText).toContain('اس سوال کا جواب نہیں ملا');
      expect(urdu.sources).toBeUndefined();

      const english = generateMultilingualAiResponse('What are the rules of fasting and fidyah?');
      expect(english.language).toBe('english');
      expect(english.responseText).toContain(
        'I could not find a verified answer to this question in the content currently on this website'
      );
      expect(english.sources).toBeUndefined();
    });

    it('never fabricates image OCR/vision matches when images are attached without text', () => {
      const romanImg = generateMultilingualAiResponse('', 1);
      expect(romanImg.responseText).toContain('image ko read nahi kar sakta');
      expect(romanImg.sources).toBeUndefined();

      const urduImg = generateMultilingualAiResponse('یہ صفحہ پڑھ کر بتائیں', 1);
      expect(urduImg.responseText).toContain('تصویر کے اندر لکھا متن پڑھ نہیں سکتا');
      expect(urduImg.sources).toBeUndefined();

      const engImg = generateMultilingualAiResponse('Read this attached page image', 1);
      expect(engImg.responseText).toContain('cannot read text inside uploaded images');
      expect(engImg.sources).toBeUndefined();
    });

    it('resolveBookReaderUrl never returns broken legacy routes like /library/bahar-e-shariat/read', () => {
      const fakeLegacyCitation: LibraryAiSourceCitation = {
        bookId: 'bahar-e-shariat',
        bookTitle: 'Bahar-e-Shariat',
        volume: 'Jild 1',
        page: 115,
        printedPage: 115,
        snippet: 'Legacy test citation',
      };
      const resolved = resolveBookReaderUrl(fakeLegacyCitation);
      expect(resolved).toBe('/library');
      expect(resolved).not.toContain('bahar-e-shariat');
      expect(resolved).not.toContain('fatawa-e-razviya');
    });
  });
});
