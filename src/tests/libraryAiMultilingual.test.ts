import { describe, it, expect } from 'vitest';
import {
  detectLanguage,
  identifyIntent,
  generateMultilingualAiResponse,
  resolveBookReaderUrl,
  isUrduScript,
  searchLibraryPassages,
} from '../services/libraryAiLanguageService';

describe('Library AI Multilingual & Citation Flow Engine', () => {
  describe('1. Language Detection', () => {
    it('detects Urdu script correctly', () => {
      expect(detectLanguage('وضو کے فرائض کیا ہیں؟')).toBe('urdu');
      expect(detectLanguage('السلام علیکم')).toBe('urdu');
      expect(detectLanguage('نماز کا طریقہ بتائیں')).toBe('urdu');
      expect(isUrduScript('اردو')).toBe(true);
      expect(isUrduScript('Hello World')).toBe(false);
    });

    it('detects Roman Urdu / Hinglish correctly', () => {
      expect(detectLanguage('wudu ke kitne faraiz hain?')).toBe('roman_urdu');
      expect(detectLanguage('namaz ka tarika batao')).toBe('roman_urdu');
      expect(detectLanguage('aap kaise hain?')).toBe('roman_urdu');
      expect(detectLanguage('kya haal hai')).toBe('roman_urdu');
      expect(detectLanguage('shukriya')).toBe('roman_urdu');
    });

    it('detects English correctly', () => {
      expect(detectLanguage('What are the obligations of prayer?')).toBe('english');
      expect(detectLanguage('How does this digital library work?')).toBe('english');
      expect(detectLanguage('Can you find Sahih Bukhari volume 1?')).toBe('english');
    });
  });

  describe('2. Exact Islamic Salam & Greeting Responses (Zero Library Citations)', () => {
    it('responds to Roman Urdu Salam with exact complete Islamic greeting without fake citations', () => {
      const result = generateMultilingualAiResponse('Assalamu Alaikum');
      expect(result.responseText).toBe(
        "Wa Alaikum Assalam Wa Rahmatullahi Wa Barakatuh. Allah Ta'ala aapko khush rakhe. Batayein, main aapki kis tarah madad kar sakta hoon?"
      );
      expect(result.sources).toBeUndefined(); // Strictly no library citations for greeting
    });

    it('responds to Urdu Salam with exact Arabic/Urdu greeting without fake citations', () => {
      const result = generateMultilingualAiResponse('السلام علیکم');
      expect(result.language).toBe('urdu');
      expect(result.responseText).toBe(
        'وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ۔ اللہ تعالیٰ آپ کو خوش رکھے۔ میں آپ کی کس طرح مدد کر سکتا ہوں؟'
      );
      expect(result.isRtl).toBe(true);
      expect(result.sources).toBeUndefined();
    });

    it('responds to English Salam with exact English greeting without fake citations', () => {
      const result = generateMultilingualAiResponse('Assalam o Alaikum, hello');
      expect(result.sources).toBeUndefined();
      expect(result.responseText).toContain('Wa Alaikum Assalam Wa Rahmatullahi Wa Barakatuh');
    });
  });

  describe('3. Islamic Questions (Complete Answer First, Sources Below)', () => {
    it('provides complete Wudu answer first and Bahar-e-Shariat source below in Roman Urdu', () => {
      const result = generateMultilingualAiResponse('Wudu ke kitne faraiz hain?');
      expect(result.responseText).toContain('Wuzu ke 4 faraiz hain');
      expect(result.responseText).toContain('1. Chehra dhona');
      expect(result.responseText).toContain('2. Dono haathon ko kohniyon samet dhona');
      expect(result.sources).toBeDefined();
      expect(result.sources!.length).toBeGreaterThanOrEqual(1);
      expect(result.sources![0].bookTitle).toBe('Bahar-e-Shariat');
      expect(result.sources![0].printedPage).toBe(115);
      expect(result.sources![0].readerUrl).toBe('/library/bahar-e-shariat/read?vol=1&page=115');
    });

    it('provides complete Wudu answer in Urdu script with verified citations', () => {
      const result = generateMultilingualAiResponse('وضو کے فرائض بتائیں');
      expect(result.language).toBe('urdu');
      expect(result.isRtl).toBe(true);
      expect(result.responseText).toContain('وضو کے ۴ فرائض ہیں');
      expect(result.sources).toBeDefined();
      expect(result.sources![0].readerUrl).toBe('/library/bahar-e-shariat/read?vol=1&page=115');
    });

    it('provides complete English answer with verified clickable source', () => {
      const result = generateMultilingualAiResponse('What are the conditions of Namaz?');
      expect(result.language).toBe('english');
      expect(result.responseText).toContain('conditions (Shurut)');
      expect(result.sources).toBeDefined();
      expect(result.sources![0].bookTitle).toBe('Bahar-e-Shariat');
      expect(result.sources![0].printedPage).toBe(230);
      expect(result.sources![0].readerUrl).toBe('/library/bahar-e-shariat/read?vol=1&page=230');
    });

    it('reads and synthesizes Sahih Bukhari Hadith 1 on Intentions with exact page', () => {
      const result = generateMultilingualAiResponse('Hadith on intentions in Bukhari');
      expect(result.responseText).toContain('intentions');
      expect(result.sources).toBeDefined();
      expect(result.sources![0].bookTitle).toBe('Sahih al-Bukhari');
      expect(result.sources![0].printedPage).toBe(2);
      expect(result.sources![0].readerUrl).toBe('/library/sahih-al-bukhari/read?vol=1&page=2');
    });

    it('reads and synthesizes Fasting (Roza) obligations with exact page', () => {
      const result = generateMultilingualAiResponse('Roza ke faraiz aur ahkam');
      expect(result.responseText).toContain('Subh Sadiq');
      expect(result.sources).toBeDefined();
      expect(result.sources![0].bookTitle).toBe('Bahar-e-Shariat');
      expect(result.sources![0].printedPage).toBe(15);
      expect(result.sources![0].readerUrl).toBe('/library/bahar-e-shariat/read?vol=2&page=15');
    });

    it('reads and synthesizes Zakat nisab with exact page', () => {
      const result = generateMultilingualAiResponse('Zakat ka nisab kitna hai?');
      expect(result.responseText).toContain('7.5');
      expect(result.responseText).toContain('52.5');
      expect(result.sources).toBeDefined();
      expect(result.sources![0].bookTitle).toBe('Bahar-e-Shariat');
      expect(result.sources![0].printedPage).toBe(1040);
      expect(result.sources![0].readerUrl).toBe('/library/bahar-e-shariat/read?vol=1&page=1040');
    });

    it('reads and synthesizes Musafir Qasr prayer rulings from Bahar-e-Shariat', () => {
      const result = generateMultilingualAiResponse('Musafir ki namaz aur qasr ka tarika');
      expect(result.responseText).toContain('Qasr');
      expect(result.sources).toBeDefined();
      expect(result.sources![0].bookTitle).toBe('Bahar-e-Shariat');
      expect(result.sources![0].volume).toBe('1');
      expect(result.sources![0].printedPage).toBe(355);
      expect(result.sources![0].readerUrl).toBe('/library/bahar-e-shariat/read?vol=1&page=355');
    });

    it('reads and synthesizes Taraweeh 20 Rakaat rulings from Bahar-e-Shariat', () => {
      const result = generateMultilingualAiResponse('Taraweeh kitni rakat hai?');
      expect(result.responseText).toContain('20');
      expect(result.sources).toBeDefined();
      expect(result.sources![0].bookTitle).toBe('Bahar-e-Shariat');
      expect(result.sources![0].printedPage).toBe(420);
    });

    it('reads and synthesizes Qurbani animal rules from Bahar-e-Shariat', () => {
      const result = generateMultilingualAiResponse('Qurbani ke janwar ki umar kitni honi chahiye?');
      expect(result.responseText).toContain('Bakra');
      expect(result.sources).toBeDefined();
      expect(result.sources![0].bookTitle).toBe('Bahar-e-Shariat');
      expect(result.sources![0].printedPage).toBe(720);
      expect(result.sources![0].readerUrl).toBe('/library/bahar-e-shariat/read?vol=3&page=720');
    });
  });

  describe('4. Unindexed / Unknown Questions (Zero Fake Citations)', () => {
    it('returns honest fallback when topic is not in library without inventing references in Roman Urdu', () => {
      const result = generateMultilingualAiResponse('Quantum physics relativity black holes');
      expect(result.responseText).toBe(
        'Mujhe Library ki available kitaabon mein is sawal ka mustanad jawab nahi mila. Barah-e-karam kisi mustanad Sunni Mufti ya Aalim-e-Deen se ruju karein.'
      );
      expect(result.sources).toBeUndefined(); // Zero fake citations
    });

    it('returns honest fallback in Urdu script without inventing references', () => {
      const result = generateMultilingualAiResponse('کمپیوٹر پروگرامنگ اور مصنوعی ذہانت کا الگورتھم');
      expect(result.language).toBe('urdu');
      expect(result.responseText).toContain('مجھے لائبریری کی دستیاب کتب میں اس سوال کا مستند جواب نہیں ملا۔');
      expect(result.sources).toBeUndefined();
    });
  });

  describe('5. Clickable Direct Reader URL Resolution', () => {
    it('resolves Bahar-e-Shariat volume and printed page URL', () => {
      const url = resolveBookReaderUrl({
        bookTitle: 'Bahar-e-Shariat',
        volume: 1,
        printedPage: 115,
      });
      expect(url).toBe('/library/bahar-e-shariat/read?vol=1&page=115');
    });

    it('resolves Fatawa-e-Razviya Jild 4 printed page URL', () => {
      const url = resolveBookReaderUrl({
        bookTitle: 'Fatawa-e-Razviya',
        volume: '4',
        printedPage: 45,
      });
      expect(url).toBe('/library/fatawa-razawiyya/read?vol=4&page=45');
    });

    it('resolves Kanzul Iman printed page URL', () => {
      const url = resolveBookReaderUrl({
        bookTitle: 'Kanzul Iman',
        printedPage: 1,
      });
      expect(url).toBe('/library/kanzul-iman/read?page=1');
    });
  });

  describe('6. Multiple Sources Support', () => {
    it('supports multiple independent sources with distinct reader URLs', () => {
      const result = generateMultilingualAiResponse('Wudu masail and references');
      expect(result.sources).toBeDefined();
      expect(result.sources!.length).toBeGreaterThanOrEqual(2);

      const url1 = resolveBookReaderUrl(result.sources![0]);
      const url2 = resolveBookReaderUrl(result.sources![1]);
      expect(url1).not.toBe(url2);
      expect(url1).toContain('/read');
      expect(url2).toContain('/read');
    });
  });
});
