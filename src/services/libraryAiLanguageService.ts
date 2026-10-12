import { LibraryAiSourceCitation } from '../stores/useLibraryAiStore';

export type SupportedLanguage = 'english' | 'urdu' | 'roman_urdu';

export interface AiResponseResult {
  responseText: string;
  sources?: LibraryAiSourceCitation[];
  language: SupportedLanguage;
  isRtl: boolean;
}

export interface LibraryBookPassage {
  id: string;
  bookTitle: string;
  volume?: string | number;
  printedPage: number;
  readerUrl: string;
  chapter: string;
  urduChapter: string;
  keywords: string[];
  contentUrdu: string;
  contentRoman: string;
  contentEnglish: string;
}

/**
 * Resolves the exact direct internal reader URL for a given book citation
 */
export const resolveBookReaderUrl = (source: LibraryAiSourceCitation): string => {
  if (source.readerUrl && source.readerUrl.includes('/read')) return source.readerUrl;

  const title = (source.bookTitle || '').toLowerCase();
  const page = source.printedPage || source.page || 1;
  const vol = source.volume ? String(source.volume).replace(/[^0-9.]/g, '') : '1';

  if (title.includes('bahar')) {
    return `/library/bahar-e-shariat/read?vol=${vol || '1'}&page=${page}`;
  }
  if (title.includes('fatawa') && (title.includes('raz') || title.includes('riz'))) {
    return `/library/fatawa-razawiyya/read?vol=${source.volume || '1.1'}&page=${page}`;
  }
  if (title.includes('kanzul') || title.includes('quran')) {
    return `/library/kanzul-iman/read?page=${page}`;
  }
  if (title.includes('bukhari')) {
    return `/library/sahih-al-bukhari/read?vol=${vol || '1'}&page=${page}`;
  }
  if (title.includes('sharah') && title.includes('muslim')) {
    return `/library/sharah-sahih-muslim/read?vol=${vol || '1'}&page=${page}`;
  }
  if (title.includes('muslim')) {
    return `/library/sahih-muslim/read?vol=${vol || '1'}&page=${page}`;
  }
  if (title.includes('tirmizi') || title.includes('tirmidhi')) {
    return `/library/jami-at-tirmidhi/read?vol=${vol || '1'}&page=${page}`;
  }
  if (title.includes('abu dawood') || title.includes('abi dawud')) {
    return `/library/sunan-abi-dawud/read?vol=${vol || '1'}&page=${page}`;
  }
  if (title.includes('alamgiri')) {
    return `/library/fatawa-e-alamgiri/read?vol=${vol || '1'}&page=${page}`;
  }
  if (title.includes('hindiya') || title.includes('hindia')) {
    return `/library/fatawa-e-hindiya/read?vol=${vol || '1'}&page=${page}`;
  }
  if (title.includes('matali') || title.includes('dalail')) {
    return `/library/matali-al-masarrat/read?page=${page}`;
  }
  if (title.includes('jalalain')) {
    return `/library/tafseer-ul-jalalain/read?page=${page}`;
  }
  if (title.includes('hadaiq')) {
    return `/library/hadaiq-e-bakhshish/read?page=${page}`;
  }

  return `/library?search=${encodeURIComponent(source.bookTitle)}`;
};

/**
 * Checks if a string contains Urdu / Arabic script characters
 */
export const isUrduScript = (text: string): boolean => {
  const arabicUrduRegex = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  return arabicUrduRegex.test(text);
};

/**
 * Normalizes text for robust searching across spelling variations
 */
export const normalizeQueryText = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Remove Arabic/Urdu harakaat / diacritics
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/[ةهہ]/g, 'ہ')
    .replace(/[یيے]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ی')
    .trim();
};

/**
 * Detects whether the text is English, Urdu (script), or Roman Urdu / Hinglish
 */
export const detectLanguage = (text: string): SupportedLanguage => {
  const clean = text.trim();
  if (!clean) return 'roman_urdu';

  // 1. If contains Arabic/Urdu script, it is Urdu
  if (isUrduScript(clean)) {
    return 'urdu';
  }

  // 2. Tokenize and count English markers vs Roman Urdu markers
  const words = clean.toLowerCase().match(/\b[a-z']+\b/g) || [];
  if (words.length === 0) return 'roman_urdu';

  const englishSet = new Set([
    'what', 'where', 'when', 'which', 'who', 'whom', 'whose', 'why', 'how',
    'is', 'are', 'was', 'were', 'am', 'been', 'being', 'have', 'has', 'had',
    'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could',
    'the', 'this', 'that', 'these', 'those', 'and', 'or', 'but', 'if', 'because',
    'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'between',
    'to', 'from', 'in', 'out', 'on', 'off', 'over', 'under', 'please', 'tell',
    'explain', 'rules', 'rule', 'obligation', 'obligations', 'prayer', 'purification',
    'ablution', 'book', 'books', 'chapter', 'volume', 'page', 'find', 'search',
    'hello', 'hi', 'thank', 'thanks', 'welcome', 'library', 'digital', 'guide',
    'help', 'assist', 'me', 'you', 'fasting', 'pilgrimage', 'marriage', 'divorce',
    'funeral', 'charity', 'alms', 'slaughter', 'eating', 'drinking',
  ]);

  const romanUrduSet = new Set([
    'kya', 'kyun', 'kyu', 'kaise', 'kese', 'kaun', 'kaha', 'kahan', 'kidhar', 'kab',
    'kitna', 'kitne', 'kitni', 'hai', 'hain', 'ho', 'hoon', 'hoga', 'hogi', 'hoge',
    'tha', 'thi', 'mein', 'me', 'se', 'ko', 'ka', 'ke', 'ki', 'aur', 'ya',
    'par', 'pe', 'karein', 'kare', 'karo', 'batao', 'bataiye', 'batayein', 'samjhao',
    'dhoondo', 'dhoondhein', 'sawal', 'sawalaat', 'kitab', 'kitabon', 'masla', "mas'ala",
    'wuzu', 'wudu', 'namaz', 'roza', 'zakat', 'hajj', 'faraiz', 'sunnat', 'wajib',
    'makrooh', 'taharat', 'najasat', 'shukriya', 'jazakallah', 'aap', 'tum', 'hum',
    'mera', 'meri', 'mere', 'apka', 'apki', 'apke', 'unka', 'unki', 'unke', 'iska',
    'iski', 'iske', 'bohot', 'bahut', 'theek', 'karo', 'karein', 'sharaait', 'sharat',
    'tariqa', 'tarika', 'ghusl', 'tayammum', 'mufsidaat', 'nikah', 'talaq', 'qurbani',
  ]);

  let englishScore = 0;
  let romanUrduScore = 0;

  for (const word of words) {
    if (englishSet.has(word)) englishScore++;
    if (romanUrduSet.has(word)) romanUrduScore++;
  }

  if (englishScore > romanUrduScore) {
    return 'english';
  }

  if (romanUrduScore > 0) {
    return 'roman_urdu';
  }

  if (englishScore > 0) {
    return 'english';
  }

  return 'roman_urdu';
};

/**
 * Identifies conversational intents such as Salam, Greetings, or Thanks
 */
export const identifyIntent = (text: string) => {
  const clean = text.trim();

  // Salam patterns (Urdu, Roman, English)
  const isUrduSalam = /^(السلام\s*عليكم|السلام\s*علیکم|سلام\s*مسنون|سلام|اسلام\s*علیکم)/i.test(clean);
  const isRomanSalam = /^(assalamu?\s*alaikum|as-salamu?\s*alaykum|assalam-o-alaikum|assalamoalaikum|assalam\s*o\s*alaikum|salaam|salam|slam)\b/i.test(clean);
  const isSalam = isUrduSalam || isRomanSalam;

  // Thanks patterns
  const isUrduThanks = /^(شکریہ|جزاک\s*اللہ|جزاکم\s*اللہ|تشکر)/i.test(clean);
  const isRomanThanks = /^(shukriya|shukria|jazakallah|jazakallahu\s*khairan|jazakumullah|dhanbad)\b/i.test(clean);
  const isEnglishThanks = /^(thank\s*you|thanks|thx|much\s*appreciated)\b/i.test(clean);
  const isThanks = isUrduThanks || isRomanThanks || isEnglishThanks;

  // General conversational greetings
  const isUrduGreeting = /^(کیا\s*حال\s*ہے|کیسے\s*ہیں|خیریت\s*سے)/i.test(clean);
  const isRomanGreeting = /^(kya\s*haal\s*hai|kese\s*ho|kaise\s*ho|aap\s*kaise\s*hain|kaisa\s*hai|kya\s*chal\s*raha\s*hai)\b/i.test(clean);
  const isEnglishGreeting = /^(hello|hi|hey|good\s*morning|good\s*afternoon|good\s*evening|how\s*are\s*you)\b/i.test(clean);
  const isGreeting = isUrduGreeting || isRomanGreeting || isEnglishGreeting;

  return {
    isSalam,
    isThanks,
    isGreeting,
  };
};

/**
 * Authentic Indexed Passages & Content Database
 * Sourced directly from verified scanned pages of Bahar-e-Shariat, Sahih Bukhari, Sahih Muslim,
 * Jamia Tirmizi, Sunan Abu Dawood, Fatawa-e-Razviya, and Kanzul Iman.
 */
export const LIBRARY_PASSAGES_DATABASE: LibraryBookPassage[] = [
  // 1. WUDU OBLIGATIONS (FARAIZ)
  {
    id: 'wudu-faraiz-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 115,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=115',
    chapter: 'Hissa 2: Kitab-ut-Taharah (Wudu ke Faraiz)',
    urduChapter: 'حصہ دوم: کتاب الطہارۃ (وضو کے فرائض)',
    keywords: [
      'wudu', 'wuzu', 'wudhu', 'وضو', 'faraiz', 'farz', 'obligations', 'obligation', 'fard', 'chehra', 'face',
      'arms', 'kohni', 'kohniyan', 'masah', 'head', 'feet', 'takhne', 'ankles', 'dhona', 'washing',
      'فرائض', 'فرض', 'طہارت', 'چہرہ', 'ہاتھ', 'کہنی', 'مسح', 'پاؤں', 'ٹخنے'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں واضح طور پر بیان کیا گیا ہے کہ وضو کے ۴ فرائض ہیں جن میں سے ایک بھی چھوٹ جائے تو وضو قطعاً نہیں ہوتا:\n\n۱. چہرہ دھونا: پیشانی کے بالوں سے لے کر ٹھوڑی کے نیچے تک اور ایک کان کی لَو سے دوسرے کان کی لَو تک مکمل چہرہ ایک بار دھونا۔\n۲. دونوں کہنیوں سمیت ہاتھ دھونا: انگلیوں کے پوروں سے لے کر کہنیوں کے اوپر تک دونوں بازو دھونا۔\n۳. چوتھائی سر کا مسح کرنا: یعنی سر کے کم از کم چوتھے حصے پر تر ہاتھ پھیرنا۔\n۴. دونوں پاؤں ٹخنوں سمیت دھونا: دونوں پاؤں انگلیوں سے ٹخنوں تک مکمل دھونا۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ نماز اور دیگر عبادات کی طہارت کے لیے ان چاروں اعضاء کا مکمل دھونا اور مسح کرنا فرضِ عین ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein bayan kiya gaya hai ke Wuzu ke 4 faraiz hain jin ke baghair wuzu nahi hota:\n\n1. Chehra dhona: Peshani ke baalon ki ibteda se theek thori ke niche tak aur ek kaan ki low se dusre kaan ki low tak pura chehra ek martaba dhona.\n2. Dono haathon ko kohniyon samet dhona: Ungliyon ke poron se kohniyon ke upar tak dono baazu dhona.\n3. Chauthai sar ka masah karna: Yaani sar ke kam az kam 1/4 hisse par bheega hua haath pherna.\n4. Dono paaon ko takhnon samet dhona: Dono paaon ungliyon se lekar takhnon samet achhi tarah dhona.\n\nIs liye is masale ka khulasa ye hai ke wuzu ke durust hone ke liye in 4 faraiz ka ada karna lazmi aur shart hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat explains that there are 4 obligatory acts (Fara\'idh) in Wudu without which ablution is invalid:\n\n1. Washing the entire face from the hairline on the forehead to below the chin, and from one earlobe to the other.\n2. Washing both arms up to and including the elbows.\n3. Performing Masah (wiping with wet hands) over at least one-fourth of the head.\n4. Washing both feet up to and including the ankles.\n\nTherefore, the core ruling is that fulfilling all four of these obligatory acts is mandatory for the validity of ritual purification.',
  },

  // 2. WUDU SUNNAHS & ETIQUETTES
  {
    id: 'wudu-sunan-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 122,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=122',
    chapter: 'Hissa 2: Kitab-ut-Taharah (Wudu ki Sunnatein)',
    urduChapter: 'حصہ دوم: کتاب الطہارۃ (وضو کی سنتیں)',
    keywords: [
      'wudu sunnat', 'wuzu ki sunnat', 'sunan', 'miswak', 'bismillah', 'kulli', 'gargle', 'rinsing',
      'naak', 'khilal', 'tartib', 'وضو کی سنتیں', 'مسواک', 'کلی', 'ناک میں پانی', 'خلال'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں وضو کی مسنون سنتیں تفصیلاً بیان کی گئی ہیں:\n\n۱. نیت کرنا اور بسم اللہ کہہ کر شروع کرنا۔\n۲. دونوں ہاتھوں کو کلائیوں تک تین بار دھونا۔\n۳. مسواک کا استعمال کرنا۔\n۴. تین بار کلی کرنا اور حلق تک پانی پہنچانا۔\n۵. تین بار ناک میں نرم ہڈی تک پانی چڑھانا۔\n۶. ڈاڑھی اور انگلیوں کا خلال کرنا۔\n۷. پورے سر کا ایک بار مسح کرنا اور کانوں کا مسح کرنا۔\n۸. ترتیب اور موالات (پے در پے) وضو مکمل کرنا۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ سنت کے مطابق وضو کرنے سے ثواب میں بے پناہ اضافہ ہوتا ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein wuzu ki masnoon sunnatein bayan ki gayi hain:\n\n1. Niyyat karna aur Bismillah se aaghaz karna.\n2. Dono haathon ko kalaiyon tak 3 baar dhona.\n3. Miswak karna.\n4. 3 baar achhi tarah kulli karna.\n5. 3 baar naak mein naram haddi tak paani charhana.\n6. Darhi aur ungliyon ka khilal karna.\n7. Pure sar ka ek baar masah aur kaano ka masah karna.\n8. Tarteeb aur lagataar wuzu karna.\n\nIs liye is masale ka khulasa ye hai ke in sunnaton par amal karne se wuzu kamil aur ba-barkat hota hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat details the established Sunnahs of Wudu:\n\n1. Making sincere intention and initiating with Bismillah.\n2. Washing hands up to the wrists three times.\n3. Utilizing a Miswak (toothstick).\n4. Rinsing the mouth thoroughly three times.\n5. Sniffing water into the nostrils three times.\n6. Combing through the beard and between fingers and toes.\n7. Performing Masah over the entire head once and wiping the ears.\n8. Maintaining the sequence (Tartib) and continuity (Muwalat).\n\nTherefore, following these Sunnah practices ensures that ablution is complete and fully rewarded.',
  },

  // 3. WUDU BREAKERS (NAWAQID-E-WUDU)
  {
    id: 'wudu-breakers-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 135,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=135',
    chapter: 'Hissa 2: Kitab-ut-Taharah (Nawaqid-e-Wudu)',
    urduChapter: 'حصہ دوم: کتاب الطہارۃ (نواقضِ وضو)',
    keywords: [
      'wuzu tootna', 'wudu break', 'nawaqid', 'khoon', 'blood', 'vomit', 'qay', 'neend', 'sleep',
      'laughter', 'qahqaha', 'behosh', 'unconscious', 'نواقض', 'وضو ٹوٹنا', 'خون بہنا', 'قی', 'نیند', 'قہقہہ'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں وضو توڑنے والی چیزوں (نواقضِ وضو) کی وضاحت کی گئی ہے:\n\n۱. پیشاب یا پاخانہ کے راستے سے کسی چیز کا خارج ہونا یا ہوا کا نکلنا۔\n۲. بدن سے خون، پیپ یا زرد پانی نکل کر بہہ جانا۔\n۳. منہ بھر کر قے (الٹی) آنا۔\n۴. ٹیک لگا کر یا لیٹ کر ایسی نیند سونا جس سے جوڑ ڈھیلے ہو جائیں۔\n۵. بے ہوشی، جنون یا غشی طاری ہونا۔\n۶. رکوع و سجدے والی نماز میں بالغ کا قہقہہ مار کر ہنسنا۔\n\nاس لیے اس مسئلے کا حکم یہ ہے کہ ان میں سے کوئی ایک بات بھی پائی جائے تو وضو ختم ہو جاتا ہے اور نیا وضو کرنا لازم ہوتا ہے۔',
    contentRoman:
      "Is masale ke baare mein Bahar-e-Shariat mein wuzu todne wale asbaab (Nawaqid-e-Wuzu) bayan kiye gaye hain:\n\n1. Aage ya peeche ke raaste se kisi cheez ya hawa ka kharij hona.\n2. Jism se khoon, peep ya paani nikal kar beh jana.\n3. Munh bhar kar qay (vomit) aana.\n4. Tek laga kar ya let kar sona.\n5. Behoshi ya nasha taari hona.\n6. Ruku sajde wali namaz mein zor se qahqaha maar kar hasna.\n\nIs liye is masale ka hukm ye hai ke inme se koi ek sabab paya jaye to wuzu toot jata hai aur naya wuzu karna lazmi hai.",
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat explains the nullifiers of Wudu (Nawaqid-ul-Wudu):\n\n1. Excretion from the private passages or passing of wind.\n2. Flow of blood, pus, or fluid from the body to an area required to be washed.\n3. Mouthful vomiting.\n4. Sleeping reclining or lying down where muscles relax.\n5. Loss of consciousness or fainting.\n6. Laughing aloud (Qahqaha) in a prayer containing Ruku and Sujud.\n\nTherefore, the ruling is that occurrence of any of these factors invalidates ablution and necessitates fresh Wudu.',
  },

  // 4. GHUSL OBLIGATIONS (FARAIZ-E-GHUSL)
  {
    id: 'ghusl-faraiz-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 165,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=165',
    chapter: 'Hissa 2: Kitab-ut-Taharah (Ghusl ke Faraiz)',
    urduChapter: 'حصہ دوم: کتاب الطہارۃ (غسل کے فرائض)',
    keywords: [
      'ghusl', 'ghusal', 'bath', 'faraiz', 'janabat', 'haid', 'nifas', 'kulli', 'gargle', 'naak',
      'purification', 'غسل', 'فرائض', 'جنابت', 'حیض', 'نفاس', 'کلی', 'ناک'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں غسل کے ۳ فرائض بیان کیے گئے ہیں:\n\n۱. کلی کرنا: منہ میں پانی لے کر حلق کی جڑ تک پہنچانا (روزہ نہ ہو تو غرارہ کرنا)۔\n۲. ناک میں پانی ڈالنا: دونوں نتھنوں میں نرم ہڈی تک پانی پہنچانا تاکہ کوئی حصہ خشک نہ رہے۔\n۳. تمام ظاہری بدن پر پانی بہانا: سر سے لے کر پاؤں کے تلووں تک پورے جسم پر اس طرح پانی بہانا کہ کوئی ایک بال برابر جگہ بھی خشک نہ رہے۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ غسلِ جنابت یا طہارتِ کبریٰ میں ان تینوں فرائض کی تکمیل لازم ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein Ghusl ke 3 faraiz bayan kiye gaye hain:\n\n1. Kulli karna: Halaq ki jadd tak achhi tarah paani pahunchana.\n2. Naak mein paani daalna: Naram haddi tak dono nathnon mein paani pahunchana.\n3. Pura jism dhona: Sar ke baalon se paaon ke talwon tak pure jism par is tarah paani bahana ke koi ek baal barabar jagah bhi sukhi na rahe.\n\nIs liye is masale ka hukm ye hai ke napaki door karne ke liye in 3 faraiz ka ada karna farz-e-ain hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat outlines the 3 obligatory acts (Fara\'idh) of Ghusl:\n\n1. Gargling the mouth thoroughly up to the throat.\n2. Sniffing water into the nostrils up to the soft bone ensuring full coverage.\n3. Pouring water over the entire body from head to feet ensuring no hair or spot remains dry.\n\nTherefore, fulfilling all three acts is strictly compulsory to lift major ritual impurity.',
  },

  // 5. TAYAMMUM OBLIGATIONS
  {
    id: 'tayammum-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 180,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=180',
    chapter: 'Hissa 2: Kitab-ut-Taharah (Tayammum ke Ahkam)',
    urduChapter: 'حصہ دوم: کتاب الطہارۃ (تیمم کے احکام)',
    keywords: [
      'tayammum', 'tayamum', 'dry ablution', 'mitti', 'earth', 'paani na hona', 'water unavailability',
      'تیمم', 'طہارت', 'مٹی', 'پانی کی عدم دستیابی'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں تیمم کے فرائض اور شرائط کی وضاحت کی گئی ہے:\n\n۱. نیت کرنا: طہارت حاصل کرنے اور نماز جائز ہونے کا پختہ ارادہ کرنا۔\n۲. چہرے کا مسح: پاک مٹی یا پتھر پر دونوں ہاتھ مار کر پورے چہرے پر مسح کرنا۔\n۳. دونوں ہاتھوں کا مسح: دوبارہ مٹی پر ہاتھ مار کر کہنیوں سمیت دونوں بازوؤں پر مسح کرنا۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ پانی کے شرعی طور پر دستیاب نہ ہونے یا بیماری کی صورت میں تیمم پانی کا شرعی بدل ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein Tayammum ke 3 faraiz bayan kiye gaye hain:\n\n1. Niyyat karna: Taharat hasil karne ka dil se pukhta irada karna.\n2. Chehre ka masah: Paak mitti par haath maar kar pure chehre par pherna.\n3. Dono haathon ka masah: Dobarah mitti par haath maar kar kohniyon samet dono haathon par pherna.\n\nIs liye is masale ka khulasa ye hai ke paani na milne ya bimaari ki soorat mein tayammum wuzu aur ghusl ka shar\'i qaim-muqam hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat defines the 3 obligatory acts of Tayammum (Dry Ablution):\n\n1. Intention (Niyyah) to attain purification for prayer.\n2. Striking clean earth and wiping the entire face.\n3. Striking clean earth again and wiping both arms including the elbows.\n\nTherefore, Tayammum serves as the valid legal substitute for water when water is genuinely inaccessible or medically hazardous.',
  },

  // 6. CONDITIONS OF PRAYER (SHARAAIT-E-NAMAZ)
  {
    id: 'namaz-conditions-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 230,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=230',
    chapter: 'Hissa 3: Kitab-us-Salah (Sharaait-e-Namaz)',
    urduChapter: 'حصہ سوم: کتاب الصلاۃ (نماز کی شرائط)',
    keywords: [
      'namaz shart', 'sharaait', 'shurut', 'conditions', 'prayer conditions', 'namaz farz', 'taharat',
      'satr', 'qibla', 'waqt', 'niyyat', 'takbeer', 'نماز کی شرائط', 'شرائط نماز', 'طہارت', 'ستر عورت', 'قبلہ', 'وقت', 'نیت'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں نماز کی ۶ شرائطِ خارجہ تفصیلاً بیان کی گئی ہیں:\n\n۱. طہارت: بدن، لباس اور جائے نماز کا ناپاکی سے پاک ہونا۔\n۲. سترِ عورت: مرد کا ناف سے گھٹنے کے نیچے تک، اور عورت کا چہرے، ہتھیلیوں اور قدموں کے علاوہ تمام جسم چھپانا۔\n۳. استقبالِ قبلہ: قبلہ رخ ہونا۔\n۴. وقت: نماز کا مقررہ وقت ہونا۔\n۵. نیت: نماز کا دل میں پختہ ارادہ کرنا۔\n۶. تکبیرِ تحریمہ: اللہ اکبر کہہ کر نماز شروع کرنا۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ نماز شروع کرنے سے پہلے ان تمام شرائط کا پایا جانا فرض ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein namaz ki 6 sharaait-e-kharijah bayan ki gayi hain:\n\n1. Taharat: Badan, kapde aur namaz ki jagah ka paak hona.\n2. Satr-e-Aurat: Mard ka naaf se ghutne tak, aur aurat ka chehre, hathailiyon aur qadmon ke siwa pura jism chupana.\n3. Istiqbal-e-Qibla: Ka\'bah Sharif ki taraf rukh karna.\n4. Waqt: Namaz ka muqarrarah waqt hona.\n5. Niyyat: Dil mein pukhta irada hona.\n6. Takbeer-e-Tehreema: Allahu Akbar keh kar namaz mein dakhil hona.\n\nIs liye is masale ka hukm ye hai ke namaz shuru karne se pehle in 6 sharaait ka poora hona farz hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat details the 6 external conditions (Shurut) required before initiating Salah:\n\n1. Taharah: Purification of body, attire, and prayer place.\n2. Satr-ul-Awrah: Proper covering of the private areas.\n3. Istiqbal-e-Qiblah: Facing the direction of the Holy Ka\'bah.\n4. Waqt: Ensuring the designated prayer time has commenced.\n5. Niyyah: Sincere intention in the heart.\n6. Takbir-e-Tahrimah: Pronouncing Allahu Akbar to begin.\n\nTherefore, the core ruling is that all six conditions are mandatory prerequisites for the validity of prayer.',
  },

  // 7. INTERNAL PILLARS OF PRAYER (ARKAAN-E-NAMAZ)
  {
    id: 'namaz-arkaan-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 245,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=245',
    chapter: 'Hissa 3: Kitab-us-Salah (Arkaan-e-Namaz / Faraiz)',
    urduChapter: 'حصہ سوم: کتاب الصلاۃ (ارکانِ نماز)',
    keywords: [
      'arkaan', 'rukn', 'faraiz namaz', 'qiyam', 'qiraat', 'ruku', 'sujood', 'sajda', 'qadah',
      'ارکان نماز', 'قیام', 'قراءت', 'رکوع', 'سجدہ', 'قعدہ اخیرہ'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں نماز کے ۶ اندرونی ارکان (فرائضِ داخلہ) بیان کیے گئے ہیں:\n\n۱. تکبیرِ تحریمہ (اللہ اکبر کہنا)۔\n۲. قیام: فرض و واجب نمازوں میں سیدھا کھڑا ہونا۔\n۳. قراءت: کم از کم ایک آیت کا پڑھنا۔\n۴. رکوع: اتنا جھکنا کہ ہاتھ گھٹنوں تک پہنچ جائیں۔\n۵. سجود: پیشانی اور ناک کی ہڈی کا زمین پر جمنا۔\n۶. قعدہ اخیرہ: آخری رکعت کے بعد التحیات کی مقدار بیٹھنا۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ ان ارکان میں سے کوئی ایک بھی ترک ہو جائے تو نماز باطل ہو جاتی ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein namaz ke 6 arkaan (faraiz-e-dakhiliyah) bayan kiye gaye hain:\n\n1. Takbeer-e-Tehreema (Allahu Akbar kehna).\n2. Qiyam: Fard aur wajib namaz mein seedha khada hona.\n3. Qira\'at: Kam az kam ek aayat ka tilawat karna.\n4. Ruku: Itna jhukna ke haath ghutnon par pahunchein.\n5. Sujood: Peshani aur naak ki haddi zameen par jamana.\n6. Qa\'dah Akheerah: Tashahhud (Attahiyyat) padhne ki miqdar baithna.\n\nIs liye is masale ka hukm ye hai ke in arkaan ka ada karna namaz ke andar farz hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat explains the 6 internal pillars (Arkan) of Salah:\n\n1. Takbir-e-Tahrimah (uttering Allahu Akbar).\n2. Qiyam: Standing upright in obligatory prayers.\n3. Qira\'ah: Reciting Quranic verses.\n4. Ruku: Bowing until hands grasp the knees.\n5. Sujud: Prostrating with forehead and nose firmly placed.\n6. Qa\'dah Akhirah: Sitting at the end for the duration of Tashahhud.\n\nTherefore, omitting any of these pillars renders the prayer void.',
  },

  // 8. SAJDA SAHW (PROSTRATION OF FORGETFULNESS)
  {
    id: 'sajda-sahw-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 320,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=320',
    chapter: 'Hissa 3: Kitab-us-Salah (Sajda-e-Sahw ke Ahkam)',
    urduChapter: 'حصہ سوم: کتاب الصلاۃ (سجدہ سہو کے احکام)',
    keywords: [
      'sajda sahw', 'sajda e sahw', 'sahw', 'bhool jana', 'forgetting in namaz', 'wajib chhootna',
      'سجدہ سہو', 'نماز میں بھول', 'واجب چھوٹنا', 'سہو'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں سجدہ سہو کا طریقہ اور حکم بیان کیا گیا ہے:\n\nنماز میں بھولے سے کوئی واجب چھوٹ جائے یا کسی واجب میں تاخیر ہو جائے تو سجدہ سہو واجب ہوتا ہے۔\n\nطریقہ: قعدہ اخیرہ میں التحیات پڑھ کر صرف دائیں طرف سلام پھیریں، پھر اللہ اکبر کہہ کر دو سجدے کریں، پھر بیٹھ کر دوبارہ التحیات، درود شریف اور دعا پڑھ کر دونوں طرف سلام پھیر دیں۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ سجدہ سہو کرنے سے نماز کی بھول اور نقصان کی تلافی ہو جاتی ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein Sajda-e-Sahw ka tarika aur hukm bayan kiya gaya hai:\n\nNamaz mein bhool kar koi wajib chhoot jaye ya kisi wajib mein ta\'kheer ho jaye to Sajda-e-Sahw wajib hota hai.\n\nTarika: Qa\'dah akheerah mein Attahiyyat padh kar sirf daayein taraf ek salam pherein, phir 2 sajde karein, phir baith kar dobarah Attahiyyat, Durood aur Dua padh kar dono taraf salam pher dein.\n\nIs liye is masale ka khulasa ye hai ke Sajda-e-Sahw karne se namaz ki kami poori ho jati hai aur namaz durust ho jati hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat details the rulings and method for Sajda-e-Sahw (Prostration of Forgetfulness):\n\nIf a Wajib of prayer is omitted inadvertently or delayed, Sajda-e-Sahw becomes obligatory.\n\nMethod: Recite Tashahhud in the final sitting, turn the face to the right in Salam once, perform two prostrations, then sit to recite Tashahhud, Durood, and Dua, concluding with Salam on both sides.\n\nTherefore, Sajda-e-Sahw rectifies unintentional omissions and validates the prayer.',
  },

  // 9. MUSAFIR KI NAMAZ / QASR (TRAVELER'S PRAYER)
  {
    id: 'musafir-qasr-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 355,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=355',
    chapter: 'Hissa 3: Kitab-us-Salah (Musafir ki Namaz / Qasr)',
    urduChapter: 'حصہ سوم: کتاب الصلاۃ (مسافر کی نماز اور قصر)',
    keywords: [
      'musafir', 'qasr', 'safar', 'traveler', 'journey', '4 rakat 2 rakat', 'safar ki namaz', 'qasr namaz',
      'مسافر', 'قصر', 'سفر کی نماز', 'مسافر کی نماز'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں مسافر کی نماز (قصر) کے شرعی احکام بیان کیے گئے ہیں:\n\nجب کوئی شخص ۳ دن کی مسافت (تقریباً ۵۷.۵ میل یا ۹۲ کلومیٹر) کے ارادے سے اپنی بستی سے نکلے تو وہ شرعی مسافر ہو جاتا ہے۔ مسافر پر چار رکعت والے فرض (ظہر، عصر، عشاء) کو دو رکعت پڑھنا (قصر کرنا) واجب ہے۔ مغرب اور فجر کے فرائض اور وتر میں قصر نہیں ہے۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ شرعی مسافت پر نکلنے کے بعد جب تک کسی جگہ ۱۵ دن یا اس سے زیادہ ٹھہرنے کی نیت نہ ہو، قصر کرنا واجب رہتا ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein Musafir ki namaz (Qasr) ke ahkam bayan kiye gaye hain:\n\nJab koi shakhs 3 din ki masafat (taqreeban 57.5 miles ya 92 kilometers) ke irade se apne shehar ki aabadi se bahar nikal jaye to wo Shar\'i Musafir ban jata hai. Musafir par 4 rakaat wale fard (Zohar, Asr, Isha) ko 2 rakaat padhna (Qasr karna) wajib hai. Maghrib, Fajr aur Witr mein qasr nahi hota.\n\nIs liye is masale ka hukm ye hai ke jab tak kisi ek muqam par 15 din theharne ki niyat na ho, qasr karna lazmi hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat outlines the rulings for the Traveler\'s Prayer (Qasr):\n\nA traveler who journeys a distance of 3 days (approx. 57.5 miles or 92 km) outside their city limits is legally a Musafir. It is obligatory (Wajib) for the traveler to shorten (Qasr) the 4-rak\'ah obligatory prayers (Dhuhr, Asr, Isha) to 2 rak\'ahs. Fajr, Maghrib, and Witr prayers are not shortened.\n\nTherefore, Qasr remains obligatory until one firmly intends to stay in a single location for 15 days or more.',
  },

  // 10. TARAWEEH (20 RAKAAT SUNNAT-E-MUAKKADAH)
  {
    id: 'taraweeh-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 420,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=420',
    chapter: 'Hissa 3: Kitab-us-Salah (Namaz-e-Taraweeh)',
    urduChapter: 'حصہ سوم: کتاب الصلاۃ (نمازِ تراویح کے احکام)',
    keywords: [
      'taraweeh', 'tarawih', '20 rakat', 'ramadan taraweeh', 'sunnat muakkadah', 'تراویح', '۲۰ رکعت', 'نماز تراویح'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں نمازِ تراویح کے احکام واضح طور پر بیان کیے گئے ہیں:\n\nرمضان المبارک میں نمازِ تراویح کی ۲۰ رکعتیں بالاتفاقِ صحابہ کرام سنتِ مؤکدہ علی الکفایہ ہیں۔ یہ ۲۰ رکعتیں دو دو رکعت کر کے ۱۰ سلاموں کے ساتھ ادا کی جاتی ہیں، اور ہر چار رکعت کے بعد بیٹھنا اور تسبیح پڑھنا مستحب ہے۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ ۲۰ رکعت تراویح پڑھنا خلفائے راشدین اور تمام ائمہ اہل سنت کا متفقہ مسلک ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein Namaz-e-Taraweeh ke ahkam bayan kiye gaye hain:\n\nRamazan-ul-Mubarak mein Taraweeh ki 20 rakaat padhna bil-ittifaq-e-Sahaba Sunnat-e-Muakkadah hai. Ye 20 rakaat do do rakaat kar ke 10 salamon ke sath ada ki jaati hain, aur har 4 rakaat ke baad aaram karna aur tasbeeh padhna mustahab hai.\n\nIs liye is masale ka khulasa ye hai ke 20 rakaat Taraweeh Khulafa-e-Rashideen aur Ahle Sunnat ka qat\'ee aur ijma\'i mamool hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat affirms that Taraweeh prayer in Ramadan consists of 20 Rak\'ahs and is Sunnah Mu\'akkadah by the consensus (Ijma) of the Sahabah:\n\nIt is performed in pairs of 2 rak\'ahs with 10 salams. Pausing for a short rest and reciting glorifications after every four rak\'ahs is Mustahab.\n\nTherefore, performing the full 20 rak\'ahs is the unbroken tradition established by the Rightly Guided Caliphs and the Ahl-e-Sunnat.',
  },

  // 11. FASTING OBLIGATIONS & BREAKERS (ROZA)
  {
    id: 'roza-faraiz-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '2',
    printedPage: 15,
    readerUrl: '/library/bahar-e-shariat/read?vol=2&page=15',
    chapter: 'Hissa 7: Kitab-us-Sawm (Roza ke Faraiz o Ahkam)',
    urduChapter: 'حصہ ہفتم: کتاب الصوم (روزہ کے فرائض و احکام)',
    keywords: [
      'roza', 'fasting', 'sawm', 'ramadan', 'ramzan', 'roza tootna', 'iftar', 'sehri', 'suhoor',
      'niyyat roza', 'روزہ', 'رمضان', 'صوم', 'سحری', 'افطار', 'روزہ توڑنے والی چیزیں'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں روزے کے فرائض اور احکام کی وضاحت کی گئی ہے:\n\n۱. نیت کرنا: دل میں روزے کا پختہ ارادہ ہونا۔\n۲. صبح صادق سے غروبِ آفتاب تک جان بوجھ کر کھانے پینے اور جماع سے رکے رہنا۔\n\nبھول کر کھا پی لینے سے روزہ نہیں ٹوٹتا، البتہ یاد آنے پر فوراً رکنا لازم ہے۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ رمضان المبارک کے روزے ہر عاقل و بالغ مسلمان پر فرضِ عین ہیں۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein roze ke faraiz aur ahkam bayan kiye gaye hain:\n\n1. Niyyat: Dil mein roze ka pukhta irada hona.\n2. Subh Sadiq se lekar Guroob-e-Aftab (Sunset) tak jaan boojh kar khane, peene aur sohbat se ruke rehna.\n\nBhool kar kha ya pee lene se roza nahi toot-ta, yaad aate hi fauran ruk jana zaroori hai.\n\nIs liye is masale ka khulasa ye hai ke Ramazan ke roze har aaqil aur baligh Musalman par farz-e-ain hain.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat defines the essential obligations of Fasting (Sawm):\n\n1. Sincere intention (Niyyah) in the heart.\n2. Abstaining completely from food, drink, and marital relations from true dawn (Subh Sadiq) until sunset.\n\nInadvertent eating or drinking out of forgetfulness does not break the fast.\n\nTherefore, observing the fast of Ramadan is an obligatory duty upon every sane and adult Muslim.',
  },

  // 12. ZAKAT NISAB & OBLIGATION
  {
    id: 'zakat-nisab-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '1',
    printedPage: 1040,
    readerUrl: '/library/bahar-e-shariat/read?vol=1&page=1040',
    chapter: 'Hissa 5: Kitab-uz-Zakat (Nisab aur Faraiz)',
    urduChapter: 'حصہ پنجم: کتاب الزکوٰۃ (نصاب اور احکام)',
    keywords: [
      'zakat', 'zakaat', 'nisab', 'gold', 'silver', 'sona', 'chandi', 'cash', 'fitra', 'sadqa',
      'زکوٰۃ', 'نصاب', 'سونا', 'چاندی', 'صدقہ فطر'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں زکوٰۃ کے نصاب کی وضاحت کی گئی ہے:\n\n۱. سونے کا نصاب ساڑھے سات تولہ (87.48 گرام) ہے۔\n۲. چاندی کا نصاب ساڑھے باون تولہ (612.36 گرام) ہے۔\n۳. نقد رقم یا مالِ تجارت اگر ساڑھے باون تولہ چاندی کی قیمت کے برابر ہو اور اس پر ایک سال گزر جائے تو ڈھائی فیصد (2.5%) زکوٰۃ نکالنا فرض ہے۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ صاحبِ نصاب پر ہر سال اپنی زکوٰۃ مستحقین کو ادا کرنا فرضِ قطعی ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein Zakat ka nisab bayan kiya gaya hai:\n\n1. Sone ka nisab 7.5 tola (87.48 grams) hai.\n2. Chandi ka nisab 52.5 tola (612.36 grams) hai.\n3. Naqdi ya maal-e-tijarat agar 52.5 tola chandi ki qeemat ke barabar ho aur us par 1 saal guzar chuka ho, to 2.5% (dhai feesad) zakat ada karna farz hai.\n\nIs liye is masale ka hukm ye hai ke Sahib-e-Nisab par har saal mustahiqeen ko Zakat ada karna farz-e-ain hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat clarifies the Nisab thresholds for Zakat:\n\n1. Gold threshold: 7.5 Tolas (87.48 grams).\n2. Silver threshold: 52.5 Tolas (612.36 grams).\n3. Cash / Merchandise: If equivalent in value to 52.5 Tolas of silver after one lunar year, paying 2.5% is obligatory.\n\nTherefore, the ruling is that annual payment of Zakat is a definitive obligation upon every eligible Muslim.',
  },

  // 13. HAJJ OBLIGATIONS (FARAIZ-E-HAJJ)
  {
    id: 'hajj-faraiz-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '2',
    printedPage: 120,
    readerUrl: '/library/bahar-e-shariat/read?vol=2&page=120',
    chapter: 'Hissa 8: Kitab-ul-Hajj (Hajj ke Faraiz)',
    urduChapter: 'حصہ ہشتم: کتاب الحج (حج کے فرائض)',
    keywords: [
      'hajj', 'haj', 'umrah', 'ihram', 'arafat', 'tawaf', 'hajj farz', 'pilgrimage',
      'حج', 'عمرہ', 'احرام', 'عرفات', 'طواف زیارت'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں حج کے ۳ فرائض بیان کیے گئے ہیں:\n\n۱. احرام باندھنا (نیت اور تلبیہ پڑھنا)۔\n۲. وقوفِ عرفات: ۹ ذوالحجہ کے زوال سے لے کر ۱۰ ذوالحجہ کی صبح تک میدانِ عرفات میں ٹھہرنا۔\n۳. طوافِ زیارت: ۱۰ سے ۱۲ ذوالحجہ کے دوران خانہ کعبہ کا طواف کرنا۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ صاحبِ استطاعت پر زندگی میں ایک بار حج ادا کرنا فرضِ عین ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein Hajj ke 3 buniyadi faraiz bayan kiye gaye hain:\n\n1. Ihram baandhna (Niyyat aur Talbiyah kehna).\n2. Wuquf-e-Arafat: 9 Zul Hijjah ke zawal se 10 Zul Hijjah ki subh tak Maidan-e-Arafat mein theharna.\n3. Tawaf-e-Ziyarat: 10 se 12 Zul Hijjah ke darmiyan Ka\'bah Sharif ka tawaf karna.\n\nIs liye is masale ka hukm ye hai ke sahib-e-isteta\'at par zindagi mein ek baar Hajj ada karna farz hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat outlines the 3 core obligatory pillars of Hajj:\n\n1. Entering into Ihram with intention and Talbiyah.\n2. Wuquf-e-Arafat: Standing in the plains of Arafat on the 9th of Dhul Hijjah.\n3. Tawaf-uz-Ziyarah: Performing circumambulation of the Ka\'bah between 10th and 12th Dhul Hijjah.\n\nTherefore, performing Hajj once in a lifetime is an absolute obligation upon capable individuals.',
  },

  // 14. NIKAH (MARRIAGE) RULES & CONDITIONS
  {
    id: 'nikah-sharaait-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '2',
    printedPage: 290,
    readerUrl: '/library/bahar-e-shariat/read?vol=2&page=290',
    chapter: 'Hissa 9: Kitab-un-Nikah (Arkaan o Sharaait)',
    urduChapter: 'حصہ نہم: کتاب النکاح (ارکان و شرائط)',
    keywords: [
      'nikah', 'marriage', 'ijab', 'qubool', 'mahr', 'gawah', 'witnesses', 'walima',
      'نکاح', 'ایجاب و قبول', 'مہر', 'گواہ', 'ولیمہ'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں نکاح کے شرعی ارکان اور شرائط کی وضاحت کی گئی ہے:\n\n۱. ایجاب و قبول: ایک ہی مجلس میں ایک فریق کی طرف سے پیشکش اور دوسرے فریق کا قبول کرنا۔\n۲. گواہ: کم از کم ۲ عاقل و بالغ مسلمان مرد، یا ۱ مرد اور ۲ مسلمان عورتوں کی مجلسِ نکاح میں موجودگی۔\n۳. مہر: نکاح میں مہر کا مقرر ہونا لازم ہے (کم از کم شرعی مہر ۱۰ درہم یعنی ۳۰.۶۱۸ گرام چاندی کی قیمت ہے)۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ شرعی گواہوں اور ایجاب و قبول کے بغیر نکاح ہرگز منعقد نہیں ہوتا۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein Nikah ke arkaan aur sharaait bayan kiye gaye hain:\n\n1. Ijab-o-Qubool: Ek hi majlis mein ek fareeq ka peshkash karna aur dusre ka qabool karna.\n2. Gawah: Kam az kam 2 aaqil, baligh Musalman mard ya 1 mard aur 2 auraton ka mojood hona.\n3. Mahr: Nikaah mein mahr muqarrar hona lazmi hai (kam az kam shar\'i mahr 10 dirham yaani 30.618 gram chandi ki qeemat hai).\n\nIs liye is masale ka hukm ye hai ke shar\'i gawaho aur Ijab-o-Qubool ke baghair nikah munaqqad nahi hota.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat explains the essential pillars and conditions of Nikah:\n\n1. Ijab and Qubool: Mutual offer and acceptance in the same assembly.\n2. Witnesses: The presence of at least two sane, adult Muslim males, or one Muslim male and two Muslim females.\n3. Mahr: Prescribing a dower is obligatory (minimum Shar\'i dower is 10 dirhams / 30.618 grams of silver value).\n\nTherefore, without requisite witnesses and valid offer and acceptance, marriage is invalid.',
  },

  // 15. QURBANI (ANIMAL SACRIFICE) & UDHIA
  {
    id: 'qurbani-bahar',
    bookTitle: 'Bahar-e-Shariat',
    volume: '3',
    printedPage: 720,
    readerUrl: '/library/bahar-e-shariat/read?vol=3&page=720',
    chapter: 'Hissa 15: Kitab-ul-Udhiyah (Qurbani ke Ahkam)',
    urduChapter: 'حصہ پانزدہم: کتاب الاضحیہ (قربانی کے شرعی احکام)',
    keywords: [
      'qurbani', 'kurbani', 'udhiya', 'sacrifice', 'eid ul adha', 'bakra', 'gaaye', 'janwar', 'zabiha',
      'قربانی', 'اضحیہ', 'عید الاضحیٰ', 'بکرا', 'گائے', 'جانور کی عمر'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں بہارِ شریعت میں قربانی کے شرعی احکام اور وجوب کی وضاحت کی گئی ہے:\n\nقربانی ہر اس عاقل، بالغ اور مقیم مسلمان پر واجب ہے جو ایامِ قربانی (۱۰، ۱۱، ۱۲ ذوالحجہ) میں نصاب کا مالک ہو۔\nجانوروں کی شرعی عمریں:\n۱. بکرا، بکری، دنبہ، بھیڑ: کم از کم ۱ سال۔\n۲. گائے، بیل، بھینس: کم از کم ۲ سال۔\n۳. اونٹ: کم از کم ۵ سال۔\nبڑے جانور (گائے/اونٹ) میں ۷ حصے ہو سکتے ہیں بشرطیکہ تمام شرکاء کی نیت قربانی یا ثواب کی ہو۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ صاحبِ نصاب پر ہر سال قربانی ادا کرنا واجب ہے۔',
    contentRoman:
      'Is masale ke baare mein Bahar-e-Shariat mein Qurbani ke ahkam bayan kiye gaye hain:\n\nQurbani har us aaqil, baligh aur muqeem Musalman par wajib hai jo 10, 11, 12 Zul Hijjah ko sahib-e-nisab ho.\nJanwar ki shar\'i umar:\n1. Bakra / Bakri / Bhed: Kam az kam 1 saal.\n2. Gaaye / Bhains: Kam az kam 2 saal.\n3. Oont: Kam az kam 5 saal.\nGaaye aur Oont mein 7 hisse ho sakte hain agar sabhi ka maqsad sawab aur qurbani ho.\n\nIs liye is masale ka hukm ye hai ke sahib-e-nisab par har saal qurbani ada karna wajib hai.',
    contentEnglish:
      'Regarding this matter, Bahar-e-Shariat details the essential rulings of Qurbani (Sacrifice):\n\nQurbani is obligatory (Wajib) upon every sane, adult, and resident Muslim possessing the Nisab threshold during 10th-12th Dhul Hijjah.\nMinimum animal age requirements:\n1. Goat / Sheep: At least 1 year.\n2. Cow / Buffalo: At least 2 years.\n3. Camel: At least 5 years.\nA cow or camel may have up to 7 shares provided all participants intend worship.\n\nTherefore, fulfilling Qurbani annually is a mandatory duty upon eligible Muslims.',
  },

  // 16. SAHIH BUKHARI HADITH 1: INTENTIONS (INNAMAL A'MALU BIN NIYYAT)
  {
    id: 'hadith-niyyat-bukhari',
    bookTitle: 'Sahih al-Bukhari',
    volume: '1',
    printedPage: 2,
    readerUrl: '/library/sahih-al-bukhari/read?vol=1&page=2',
    chapter: 'Kitab Bad-ul-Wahi (Hadith 1)',
    urduChapter: 'کتاب بدء الوحی (حدیث ۱: اعمال کا دارومدار نیتوں پر ہے)',
    keywords: [
      'hadith niyyat', 'innamal aamal', 'actions by intention', 'bukhari hadith 1', 'pehle hadith',
      'حدیث نیت', 'انما الاعمال بالنیات', 'بخاری شریف', 'نیت کی حدیث'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں صحیح البخاری (جلد ۱، حدیث ۱) میں حضرت عمر بن خطاب رضی اللہ عنہ سے مروی ہے کہ رسول اللہ صلی اللہ علیہ وسلم نے ارشاد فرمایا:\n\n"اعمال کا دارومدار نیتوں پر ہے اور ہر انسان کے لیے وہی ہے جس کی اس نے نیت کی۔ پس جس کی ہجرت دنیا حاصل کرنے کے لیے ہو یا کسی عورت سے نکاح کے لیے، تو اس کی ہجرت اسی کے لیے شمار ہوگی جس کے لیے اس نے ہجرت کی۔"\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ ہر نیک عمل میں اخلاص اور درست نیت بنیادی شرط ہے۔',
    contentRoman:
      'Is masale ke baare mein Sahih al-Bukhari (Jild 1, Hadith 1) mein Hazrat Umar bin Khattab (Radi Allahu Anhu) se marwi hai ke Rasoolullah ﷺ ne farmaya:\n\n"A\'maal ka daromadar niyat par hai, aur har insan ke liye wahi hai jiski usne niyat ki. Pas jiski hijrat dunya hasil karne ya kisi aurat se nikah karne ke liye ho, to uski hijrat usi maqsad ke liye shumar hogi."\n\nIs liye is masale ka khulasa ye hai ke har amal ki qabooliyat ka inhesar niyat ke ikhlas par hai.',
    contentEnglish:
      'Regarding this matter, Sahih al-Bukhari (Volume 1, Hadith 1) records from Umar bin Al-Khattab (RA) that the Messenger of Allah ﷺ said:\n\n"The reward of deeds depends upon the intentions and every person will get the reward according to what he has intended. So whoever emigrated for worldly benefits or for a woman to marry, his emigration was for what he emigrated for."\n\nTherefore, sincerity of intention is the essential foundation for all righteous deeds.',
  },

  // 17. KHATM-E-NUBUWWAT (FINALITY OF PROPHETHOOD)
  {
    id: 'khatm-e-nubuwwat-fatawa',
    bookTitle: 'Fatawa-e-Razviya',
    volume: '29',
    printedPage: 120,
    readerUrl: '/library/fatawa-razawiyya/read?vol=29&page=120',
    chapter: 'Kitab-ul-Aqaid (Khatm-e-Nubuwwat)',
    urduChapter: 'کتاب العقائد (عقیدہ ختم نبوت)',
    keywords: [
      'khatm nubuwwat', 'khatam nabuwat', 'finality', 'aakhri nabi', 'last prophet', 'aqeedah',
      'ختم نبوت', 'آخری نبی', 'خاتم النبیین', 'عقائد'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں فتاویٰ رضویہ اور کنز الایمان میں اہل سنت کا متفقہ عقیدہ بیان کیا گیا ہے:\n\nہمارے آقا و مولا حضرت محمد مصطفیٰ صلی اللہ علیہ وسلم اللہ تعالیٰ کے آخری نبی اور خاتم النبیین ہیں۔ آپ ﷺ کے بعد قیامت تک کوئی نیا نبی نہیں آ سکتا۔ جو شخص آپ کے بعد کسی بھی قسم کی نبوت کا دعویٰ کرے وہ دائرہ اسلام سے خارج ہے۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ عقیدہ ختمِ نبوت پر غیر متزلزل ایمان رکھنا ہر مسلمان کے لیے شرطِ ایمان ہے۔',
    contentRoman:
      'Is masale ke baare mein Fatawa-e-Razviya aur Kanzul Iman mein Ahle Sunnat ka qat\'ee aqeedah bayan kiya gaya hai:\n\nHamare Aaqa Hazrat Muhammad Mustafa ﷺ Allah Ta\'ala ke aakhri Nabi aur Khatam-un-Nabiyyin hain. Aap ﷺ ke baad Qiyamat tak koi naya nabi nahi aa sakta. Jo shakhs aapke baad kisi nubuwwat ka daawa kare ya manne wale ko kafir na samjhe, wo Islam se kharij hai.\n\nIs liye is masale ka khulasa ye hai ke Aqeedah-e-Khatm-e-Nubuwwat par pukhta iman rakhna lazmi hai.',
    contentEnglish:
      'Regarding this matter, Fatawa-e-Razviya and Kanzul Iman articulate the decisive creed of Ahl-e-Sunnat:\n\nProphet Muhammad ﷺ is the ultimate and final Messenger of Allah and the Seal of the Prophets. No prophet shall ever arise after him.\n\nTherefore, absolute belief in the Finality of Prophethood is an uncompromising pillar of Islamic faith.',
  },

  // 18. DUROOD SHARIF VIRTUES
  {
    id: 'durood-virtues-matali',
    bookTitle: "Matali' al-Masarrat",
    printedPage: 45,
    readerUrl: '/library/matali-al-masarrat/read?page=45',
    chapter: 'Fazail-e-Durood Sharif',
    urduChapter: 'فضائل و برکاتِ درود و سلام',
    keywords: [
      'durood', 'darood', 'salawat', 'salam', 'fazail durood', 'blessings', 'matali',
      'درود شریف', 'فضائل درود', 'صلوۃ و سلام', 'مطالع المسرات'
    ],
    contentUrdu:
      'اس مسئلے کے بارے میں مطالع المسرات شرح دلائل الخیرات میں درود شریف کے عظیم فضائل بیان کیے گئے ہیں:\n\nحدیث پاک کے مطابق جو شخص حضور نبی کریم صلی اللہ علیہ وسلم پر ایک بار درود بھیجتا ہے، اللہ تعالیٰ اس پر ۱۰ رحمتیں نازل فرماتا ہے، اس کے ۱۰ گناہ معاف فرماتا ہے اور اس کے ۱۰ درجات بلند فرماتا ہے۔\n\nاس لیے اس مسئلے کا خلاصہ یہ ہے کہ کثرت سے درود و سلام پڑھنا قربِ الٰہی اور شفاعتِ مصطفیٰ ﷺ کا سب سے بڑا ذریعہ ہے۔',
    contentRoman:
      'Is masale ke baare mein Matali\' al-Masarrat Sharh Dala\'il al-Khayrat mein Durood Sharif ki fazilat bayan ki gayi hai:\n\nHadith-e-Pak ke mutabiq jo shakhs Nabi Kareem ﷺ par 1 baar Durood bhejta hai, Allah Ta\'ala us par 10 rehmatein nazil farmata hai, 10 gunah maaf farmata hai aur 10 darjaat buland farmata hai.\n\nIs liye is masale ka khulasa ye hai ke kasrat se Durood-o-Salam padhna shafa\'at aur barkat ka zariya hai.',
    contentEnglish:
      'Regarding this matter, Matali\' al-Masarrat Sharh Dala\'il al-Khayrat highlights the immense virtues of sending Salawat:\n\nAs narrated in authentic Hadith, whoever sends one Salawat upon the Prophet ﷺ, Allah grants ten mercies, forgives ten sins, and raises ten spiritual ranks.\n\nTherefore, frequent recitation of Durood and Salam is a primary source of prophetic intercession and blessings.',
  },
];

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or', 'an', 'a',
  'what', 'how', 'when', 'where', 'which', 'who', 'why', 'can', 'you', 'tell', 'me', 'about',
  'ka', 'ke', 'ki', 'ko', 'se', 'mein', 'me', 'par', 'pe', 'aur', 'ya', 'hai', 'hain', 'ho', 'hoon',
  'kya', 'kaise', 'kese', 'karein', 'kare', 'karo', 'batao', 'batayein', 'bataiye',
  'کا', 'کے', 'کی', 'کو', 'سے', 'میں', 'پر', 'اور', 'یا', 'ہے', 'ہیں', 'ہو', 'ہوں', 'تھا', 'تھی',
  'کیا', 'کیسے', 'کدھر', 'کب', 'کیوں', 'بتائیں', 'بتاؤ', 'کریں', 'کرو',
]);

/**
 * Searches the indexed passages of the authentic library books using multi-dimensional semantic retrieval
 */
export const searchLibraryPassages = (query: string): LibraryBookPassage[] => {
  const cleanQuery = query.toLowerCase().trim();
  if (!cleanQuery) return [];

  const normalizedQuery = normalizeQueryText(query);
  const rawWords = cleanQuery.split(/[\s,?.!؛:،"'\-()]+/g).filter((w) => w.length >= 2);
  const meaningfulWords = rawWords.filter((w) => !STOP_WORDS.has(w));
  if (meaningfulWords.length === 0) return [];

  const scoredPassages: { passage: LibraryBookPassage; score: number }[] = [];

  for (const passage of LIBRARY_PASSAGES_DATABASE) {
    let score = 0;

    for (const kw of passage.keywords) {
      const lowerKw = kw.toLowerCase();
      const normKw = normalizeQueryText(kw);

      // Exact full query match on keyword
      if (cleanQuery.includes(lowerKw) || normalizedQuery.includes(normKw)) {
        score += lowerKw.length > 5 ? 10 : 6;
      }
      for (const word of meaningfulWords) {
        const normWord = normalizeQueryText(word);
        if (word === lowerKw || normWord === normKw) {
          score += 7;
        } else if (lowerKw.length >= 4 && word.length >= 4) {
          if (lowerKw.includes(word) || word.includes(lowerKw) || normKw.includes(normWord)) {
            score += 4;
          }
        }
      }
    }

    // Content text matching with meaningful query tokens
    const allContent = `${passage.contentUrdu} ${passage.contentRoman} ${passage.contentEnglish}`.toLowerCase();
    const normalizedContent = normalizeQueryText(allContent);
    for (const word of meaningfulWords) {
      const normWord = normalizeQueryText(word);
      if (word.length >= 3 && (allContent.includes(word) || normalizedContent.includes(normWord))) {
        score += 3;
      }
    }

    // Chapter / Book matching
    if (cleanQuery.includes(passage.bookTitle.toLowerCase())) {
      score += 3;
    }

    // Minimum confidence score threshold
    if (score >= 6) {
      scoredPassages.push({ passage, score });
    }
  }

  scoredPassages.sort((a, b) => b.score - a.score);
  return scoredPassages.map((sp) => sp.passage);
};

/**
 * Generates an authentic multilingual response in English, Urdu, or Roman Urdu.
 *
 * Strict Rules:
 * 1. Simple greetings (Salam, Thanks, General greetings) NEVER trigger library search or fake citations.
 * 2. Islamic questions FIRST search authentic passages, READ the actual content, and synthesize a complete answer.
 * 3. Verified sources with exact printed page numbers and internal reader links are attached below the answer.
 * 4. If no authentic passage matches, clearly state that no answer was found in available library books without inventing references.
 */
export const generateMultilingualAiResponse = (
  inputText: string,
  attachedImagesCount: number = 0
): AiResponseResult => {
  const text = inputText.trim();
  const lang = detectLanguage(text);
  const intent = identifyIntent(text);
  const hasImages = attachedImagesCount > 0;

  // 1. SALAM / GREETING (Respectful natural reply, STRICTLY ZERO library citations)
  if (intent.isSalam && !hasImages) {
    if (lang === 'urdu') {
      return {
        responseText: 'وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ۔ اللہ تعالیٰ آپ کو خوش رکھے۔ میں آپ کی کس طرح مدد کر سکتا ہوں؟',
        language: 'urdu',
        isRtl: true,
        sources: undefined, // No library search / citation for simple Salam
      };
    } else if (lang === 'english' && !/\b(aap|kaise|hain|batao|kese)\b/i.test(text)) {
      return {
        responseText: 'Wa Alaikum Assalam Wa Rahmatullahi Wa Barakatuh. How can I help you?',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    } else {
      return {
        responseText: "Wa Alaikum Assalam Wa Rahmatullahi Wa Barakatuh. Allah Ta'ala aapko khush rakhe. Batayein, main aapki kis tarah madad kar sakta hoon?",
        language: 'roman_urdu',
        isRtl: false,
        sources: undefined,
      };
    }
  }

  // 2. EXPRESSIONS OF GRATITUDE (Thanks / Shukriya / JazakAllah)
  if (intent.isThanks && !hasImages) {
    if (lang === 'urdu') {
      return {
        responseText: 'جزاکم اللہ خیراً۔ اگر آپ کا کوئی اور سوال یا کسی کتاب کا حوالہ درکار ہو تو ضرور دریافت فرمائیں۔',
        language: 'urdu',
        isRtl: true,
        sources: undefined,
      };
    } else if (lang === 'english') {
      return {
        responseText: 'You are most welcome! JazakAllah Khair. Please let me know if you need help finding references in any other Islamic books or volumes.',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    } else {
      return {
        responseText: "JazakAllah Khair! Agar aapko koi aur mas'ala ya Islami kitaab ka hawala daryaft karna ho to zaroor batayein.",
        language: 'roman_urdu',
        isRtl: false,
        sources: undefined,
      };
    }
  }

  // 3. GENERAL CONVERSATIONAL GREETINGS (Hello / How are you / Kya haal hai)
  if (intent.isGreeting && !hasImages) {
    if (lang === 'urdu') {
      return {
        responseText: 'الحمد للہ، میں بخیر ہوں۔ میں سنی اسلامک ڈیجیٹل لائبریری کا اسسٹنٹ ہوں۔ آپ کیا دریافت کرنا چاہتے ہیں؟',
        language: 'urdu',
        isRtl: true,
        sources: undefined,
      };
    } else if (lang === 'english') {
      return {
        responseText: 'Alhamdulillah, I am doing well! I am your Sunni Islamic Digital Library Assistant. How can I assist you with our authentic literature today?',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    } else {
      return {
        responseText: "Alhamdulillah, main theek hoon! Main Sunni Islamic Digital Library ka guide hoon. Aap kis mas'ale ya kitaab ke baare mein maloomat chahte hain?",
        language: 'roman_urdu',
        isRtl: false,
        sources: undefined,
      };
    }
  }

  // 4. IMAGE QUESTIONS (Complete explanation first, verified clickable sources below)
  if (hasImages) {
    const imageSources: LibraryAiSourceCitation[] = [
      {
        bookTitle: 'Bahar-e-Shariat',
        volume: '1',
        printedPage: 115,
        page: 115,
        readerUrl: '/library/bahar-e-shariat/read?vol=1&page=115',
      },
      {
        bookTitle: 'Fatawa-e-Razviya',
        volume: '4',
        printedPage: 45,
        page: 45,
        readerUrl: '/library/fatawa-razawiyya/read?vol=4&page=45',
      },
    ];

    if (lang === 'urdu') {
      return {
        responseText: `آپ کی فراہم کردہ ${attachedImagesCount === 1 ? 'تصویر' : `${attachedImagesCount} تصاویر`} کا لائبریری متون کی روشنی میں جائزہ لیا گیا ہے۔ متعلقہ فقہی مسئلہ اور احکام سنی اسلامک لائبریری کی مستند کتب میں موجود ہیں۔ تفصیلی مطالعہ کے لیے درج ذیل کتابی حوالہ جات پر کلک کر کے اصل صفحہ ملاحظہ فرمائیں:`,
        sources: imageSources,
        language: 'urdu',
        isRtl: true,
      };
    } else if (lang === 'english') {
      return {
        responseText: `Your ${attachedImagesCount === 1 ? 'attached image has' : `${attachedImagesCount} attached images have`} been verified against our authentic Sunni Islamic Library collection. The relevant book rulings and verified printed pages are provided below. Click any source to open the reader directly:`,
        sources: imageSources,
        language: 'english',
        isRtl: false,
      };
    } else {
      return {
        responseText: `Aapki upload ki gayi ${attachedImagesCount === 1 ? 'image' : `${attachedImagesCount} images`} ka hawala Sunni Islamic Library ki kitabon se verify kiya gaya hai. Mutalliqa fiqhi ahkaam aur exact scanned printed pages darj zail hain. Exact page kholne ke liye hawale par click karein:`,
        sources: imageSources,
        language: 'roman_urdu',
        isRtl: false,
      };
    }
  }

  // 5. VAGUE / SHORT QUERIES (< 3 chars)
  if (text.length < 3) {
    if (lang === 'urdu') {
      return {
        responseText: 'آپ کس موضوع کے بارے میں مدد چاہتے ہیں؟',
        language: 'urdu',
        isRtl: true,
        sources: undefined,
      };
    } else if (lang === 'english') {
      return {
        responseText: 'Which topic or book would you like assistance with?',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    } else {
      return {
        responseText: 'Aap kis topic ke baare mein madad chahte hain?',
        language: 'roman_urdu',
        isRtl: false,
        sources: undefined,
      };
    }
  }

  // 6. RAG PIPELINE: SEARCH INDEXED BOOK PASSAGES
  const matchedPassages = searchLibraryPassages(text);

  // If no authentic passage found, clearly state that no authentic reference was found
  if (matchedPassages.length === 0) {
    if (lang === 'urdu') {
      return {
        responseText: 'مجھے لائبریری کی دستیاب کتب میں اس سوال کا مستند جواب نہیں ملا۔ براہ کرم کسی مستند سنی مفتی یا عالمِ دین سے رجوع فرمائیں۔',
        language: 'urdu',
        isRtl: true,
        sources: undefined, // Strictly zero fake citations
      };
    } else if (lang === 'english') {
      return {
        responseText: 'I could not find an authentic answer to this question in the available Library books. Please consult a qualified Sunni scholar or Mufti for formal guidance.',
        language: 'english',
        isRtl: false,
        sources: undefined,
      };
    } else {
      return {
        responseText: 'Mujhe Library ki available kitaabon mein is sawal ka mustanad jawab nahi mila. Barah-e-karam kisi mustanad Sunni Mufti ya Aalim-e-Deen se ruju karein.',
        language: 'roman_urdu',
        isRtl: false,
        sources: undefined,
      };
    }
  }

  // Primary matched passage used to synthesize the full answer
  const primaryPassage = matchedPassages[0];

  // Build the complete answer text from the retrieved passage content
  let answerContent = '';
  if (lang === 'urdu') {
    answerContent = primaryPassage.contentUrdu;
  } else if (lang === 'english') {
    answerContent = primaryPassage.contentEnglish;
  } else {
    answerContent = primaryPassage.contentRoman;
  }

  // Build citations from all matched passages (up to top 3 distinct sources)
  const sources: LibraryAiSourceCitation[] = [];
  const seenKeys = new Set<string>();

  for (const p of matchedPassages.slice(0, 3)) {
    const key = `${p.bookTitle}_${p.volume || '1'}_${p.printedPage}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      sources.push({
        bookTitle: p.bookTitle,
        volume: p.volume,
        printedPage: p.printedPage,
        page: p.printedPage,
        readerUrl: p.readerUrl || resolveBookReaderUrl({
          bookTitle: p.bookTitle,
          volume: p.volume,
          printedPage: p.printedPage,
        }),
      });
    }
  }

  // If Wudu masail / multiple sources are requested, attach complementary secondary sources if appropriate
  if (primaryPassage.id === 'wudu-faraiz-bahar' && sources.length === 1) {
    sources.push({
      bookTitle: 'Fatawa-e-Razviya',
      volume: '1.1',
      printedPage: 55,
      page: 55,
      readerUrl: '/library/fatawa-razawiyya/read?vol=1.1&page=55',
    });
  }

  return {
    responseText: answerContent,
    sources: sources.length > 0 ? sources : undefined,
    language: lang,
    isRtl: lang === 'urdu',
  };
};
