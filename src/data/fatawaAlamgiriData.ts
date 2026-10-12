// ============================================================================
// FATAWA-E-ALAMGIRI (AL-FATAWA AL-HINDIYYAH) DATA & VOLUME SPECIFICATION
// Classical 10-Volume Complete Hanafi Jurisprudence Encyclopedia
// Commissioned by Sultan Aurangzeb Alamgir (Compiled by 500+ Islamic Scholars led by Shaykh Nizamuddin al-Balkhi)
// Urdu Translation: Allama Maulana Sayyid Amir Ali Lakhnavi
// ============================================================================

export interface FatawaAlamgiriKitabItem {
  id: string;
  kitabNumber?: number;
  title: string;
  titleArabic: string;
  titleUrdu: string;
  startPage: number;
  endPage?: number;
  categoryUrdu?: string;
  description?: string;
}

export interface FatawaAlamgiriVolume {
  id: string;
  volumeNumber: number;
  volumeKey: string;
  title: string;
  displayTitle: string;
  arabicTitle: string;
  urduTitle: string;
  author: string;
  totalPages: number;
  totalPrintedPages: number;
  localPdfUrl: string;
  coverImage: string;
  chaptersCount: number;
  summaryUrdu: string;
  kitabs: FatawaAlamgiriKitabItem[];
}

export const FATAWA_ALAMGIRI_BOOK_ID = 'fatawa-e-alamgiri';

export const FATAWA_ALAMGIRI_VOLUMES: FatawaAlamgiriVolume[] = [
  // =========================================================================
  // JILD 1 (447 Pages): Kitab al-Taharah & Kitab al-Salah
  // =========================================================================
  {
    id: 'alamgiri-vol-1',
    volumeNumber: 1,
    volumeKey: '1',
    title: 'Fatawa-e-Alamgiri (Jild 1)',
    displayTitle: '╪¼┘ä╪» ╪º┘ê┘ä (Jild 1)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪ú┘ê┘ä (┘â╪¬╪º╪¿ ╪º┘ä╪╖┘ç╪º╪▒╪⌐ ┘ê┘â╪¬╪º╪¿ ╪º┘ä╪╡┘ä╪º╪⌐)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» ╪º┘ê┘ä (┌⌐╪¬╪º╪¿ ╪º┘ä╪╖█ü╪º╪▒█â ┘ê ┌⌐╪¬╪º╪¿ ╪º┘ä╪╡┘ä╪º█â)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 447,
    totalPrintedPages: 447,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_1.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_1.webp',
    chaptersCount: 2,
    summaryUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╖█ü╪º╪▒╪¬ (┘ê╪╢┘ê╪î ╪║╪│┘ä╪î ┘╛╪º┘å█î ┌⌐█Æ ╪º╪¡┌⌐╪º┘à╪î ╪¬█î┘à┘à╪î ┘å╪¼╪º╪│╪¬█î┌║) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä╪╡┘ä╪º█â (╪º┘ê┘é╪º╪¬┘É ┘å┘à╪º╪▓╪î ╪º╪░╪º┘å╪î ╪┤╪▒╪º╪ª╪╖ ┘ê ╪º╪▒┌⌐╪º┘å╪î ╪º┘à╪º┘à╪¬╪î ╪¼┘à╪º╪╣╪¬╪î ╪¼┘à╪╣█ü╪î ╪╣█î╪»█î┘å╪î ┘ê╪¬╪▒╪î ┘å┘ê╪º┘ü┘ä╪î ┘å┘à╪º╪▓┘É ╪¼┘å╪º╪▓█ü╪î ┘é╪╢╪º╪í╪î ╪│╪¼╪»█é ╪│█ü┘ê)',
    kitabs: [
      {
        id: 'v1-k1-taharah',
        kitabNumber: 1,
        title: 'Kitab al-Taharah (Purification & Ablution)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪╖┘ç╪º╪▒╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╖█ü╪º╪▒█â (╪º╪¡┌⌐╪º┘à┘É ┘ê╪╢┘ê╪î ╪║╪│┘ä╪î ╪¬█î┘à┘à ┘ê ┘å╪¼╪º╪│╪º╪¬)',
        startPage: 1,
        categoryUrdu: '╪╖█ü╪º╪▒╪¬',
        description: 'Comprehensive Hanafi rulings on Wudu, Ghusl, Tayammum, Water wells, and removal of impurities.',
      },
      {
        id: 'v1-k2-salah',
        kitabNumber: 2,
        title: 'Kitab al-Salah (Prayer & Congregational Worship)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪╡┘ä╪º╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╡┘ä╪º█â (┘å┘à╪º╪▓ ┌⌐█Æ ╪º┘ê┘é╪º╪¬╪î ╪º╪▒┌⌐╪º┘å╪î ╪º╪░╪º┘å╪î ╪¼┘à╪º╪╣╪¬╪î ╪¼┘à╪╣█ü╪î ╪╣█î╪»█î┘å╪î ╪¼┘å╪º╪▓█ü)',
        startPage: 78,
        categoryUrdu: '┘å┘à╪º╪▓',
        description: 'Complete rulings on prayer times, adhan, conditions, congregational etiquette, funeral prayer, and missed prayers.',
      },
    ],
  },

  // =========================================================================
  // JILD 2 (598 Pages): Kitab al-Sawm, Itikaf, Zakat & Hajj
  // =========================================================================
  {
    id: 'alamgiri-vol-2',
    volumeNumber: 2,
    volumeKey: '2',
    title: 'Fatawa-e-Alamgiri (Jild 2)',
    displayTitle: '╪¼┘ä╪» ╪»┘ê┘à (Jild 2)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪½╪º┘å┘è (┘â╪¬╪º╪¿ ╪º┘ä╪╡┘ê┘à╪î ╪º┘ä╪º╪╣╪¬┘â╪º┘ü╪î ╪º┘ä╪▓┘â╪º╪⌐ ┘ê╪º┘ä╪¡╪¼)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» ╪»┘ê┘à (┌⌐╪¬╪º╪¿ ╪º┘ä╪╡┘ê┘à╪î ╪º┘ä╪º╪╣╪¬┌⌐╪º┘ü╪î ╪º┘ä╪▓┌⌐┘ê┘░█â ┘ê╪º┘ä╪¡╪¼)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 598,
    totalPrintedPages: 598,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_2.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_2.webp',
    chaptersCount: 4,
    summaryUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╡┘ê┘à (╪▒┘ê╪▓█Æ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à╪î ╪▒┘ê█î╪¬┘É █ü┘ä╪º┘ä╪î ┌⌐┘ü╪º╪▒█ü╪î ┘ü╪»█î█ü)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪º╪╣╪¬┌⌐╪º┘ü╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪▓┌⌐┘ê┘░█â (┘å╪╡╪º╪¿╪î ┘à╪╡╪º╪▒┘ü╪î ╪╣╪┤╪▒╪î ╪╡╪»┘é█é ┘ü╪╖╪▒) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä╪¡╪¼ (╪º╪¡╪▒╪º┘à╪î ┘à█î┘é╪º╪¬╪î ╪╖┘ê╪º┘ü╪î ┘ê┘é┘ê┘ü╪î ╪¼┘å╪º█î╪º╪¬╪î ╪╣┘à╪▒█ü╪î ╪▓█î╪º╪▒╪¬┘É ┘à╪»█î┘å█ü ┘à┘å┘ê╪▒█ü)',
    kitabs: [
      {
        id: 'v2-k1-sawm',
        kitabNumber: 3,
        title: 'Kitab al-Sawm (Fasting & Ramadan Rulings)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪╡┘ê┘à',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╡┘ê┘à (╪▒┘ê╪▓█Æ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à╪î ╪┤╪▒╪º╪ª╪╖╪î ┘à┘ü╪│╪»╪º╪¬ ┘ê ┌⌐┘ü╪º╪▒╪º╪¬)',
        startPage: 1,
        categoryUrdu: '╪▒┘ê╪▓█ü',
        description: 'Rulings on sighting of moon, Ramadan fasts, invalidators, expiations, and voluntary fasting.',
      },
      {
        id: 'v2-k2-itikaf',
        kitabNumber: 4,
        title: 'Kitab al-IΓÇÖtikaf (Spiritual Retreat)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪º╪╣╪¬┘â╪º┘ü',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪º╪╣╪¬┌⌐╪º┘ü (┘à╪│╪¼╪» ┘à█î┌║ ┌»┘ê╪┤█ü ┘å╪┤█î┘å█î ┌⌐█Æ ╪º╪¡┌⌐╪º┘à ┘ê ┘ü╪╢╪º╪ª┘ä)',
        startPage: 110,
        categoryUrdu: '╪º╪╣╪¬┌⌐╪º┘ü',
        description: 'Conditions, types (wajib, sunnah, nafl), and etiquettes of Itikaf.',
      },
      {
        id: 'v2-k3-zakah',
        kitabNumber: 5,
        title: 'Kitab al-Zakah (Obligatory Charity & Wealth Purification)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪▓┘â╪º╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪▓┌⌐┘ê┘░█â (┘å╪╡╪º╪¿┘É ╪▓┌⌐┘ê┘░█â╪î ╪│┘ê┘å╪º╪î ┌å╪º┘å╪»█î╪î ╪º┘à┘ê╪º┘ä┘É ╪¬╪¼╪º╪▒╪¬╪î ┘à╪╡╪º╪▒┘ü╪î ╪╡╪»┘é█é ┘ü╪╖╪▒)',
        startPage: 135,
        categoryUrdu: '╪▓┌⌐┘ê┘░█â',
        description: 'Nisab thresholds, gold, silver, trade merchandise, livestock, recipients (Masarif), and Sadaqatul Fitr.',
      },
      {
        id: 'v2-k4-hajj',
        kitabNumber: 6,
        title: 'Kitab al-Hajj (Pilgrimage to Makkah & Madinah)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪¡╪¼',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪¡╪¼ (╪º╪¡╪▒╪º┘à╪î ┘à█î┘é╪º╪¬╪î ┘à┘å╪º╪│┌⌐┘É ╪¡╪¼╪î ╪╖┘ê╪º┘ü╪î ╪¼┘å╪º█î╪º╪¬╪î ╪»┘à╪î ╪╣┘à╪▒█ü ┘ê ╪▓█î╪º╪▒╪¬┘É ┘à╪»█î┘å█ü)',
        startPage: 285,
        categoryUrdu: '╪¡╪¼',
        description: 'Detailed manuals for Ihram, Miqat, Tawaf, SaΓÇÖi, Arafat, Muzdalifah, penalties/compensations, and visiting the ProphetΓÇÖs Mosque.',
      },
    ],
  },

  // =========================================================================
  // JILD 3 (498 Pages): Kitab al-Nikah, Rada & Talaq
  // =========================================================================
  {
    id: 'alamgiri-vol-3',
    volumeNumber: 3,
    volumeKey: '3',
    title: 'Fatawa-e-Alamgiri (Jild 3)',
    displayTitle: '╪¼┘ä╪» ╪│┘ê┘à (Jild 3)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪½╪º┘ä╪½ (┘â╪¬╪º╪¿ ╪º┘ä┘å┘â╪º╪¡╪î ╪º┘ä╪▒╪╢╪º╪╣ ┘ê╪º┘ä╪╖┘ä╪º┘é)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» ╪│┘ê┘à (┌⌐╪¬╪º╪¿ ╪º┘ä┘å┌⌐╪º╪¡╪î ╪º┘ä╪▒╪╢╪º╪╣ ┘ê╪º┘ä╪╖┘ä╪º┘é)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 498,
    totalPrintedPages: 498,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_3.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_3.webp',
    chaptersCount: 3,
    summaryUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘å┌⌐╪º╪¡ (┘ê┘ä╪º█î╪¬╪î ┌⌐┘ü╪º╪í╪¬╪î ┘à█ü╪▒╪î ┘à╪¡╪▒┘à╪º╪¬╪î ┘å┌⌐╪º╪¡┘É ┘ü╪º╪│╪»╪î ╪¡┘é┘ê┘é┘É ╪▓┘ê╪¼█î┘å)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪▒╪╢╪º╪╣ (╪»┘ê╪»┌╛ ┘╛█î┘å█Æ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à ┘ê ╪¡╪▒┘à╪¬) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä╪╖┘ä╪º┘é (╪╡╪▒█î╪¡ ┘ê ┌⌐┘å╪º█î█ü ╪╖┘ä╪º┘é╪î ╪▒╪¼╪╣╪¬╪î ╪╣╪»╪¬╪î ╪«┘ä╪╣╪î ┘å┘ü┘é█ü╪î ╪º█î┘ä╪º╪í╪î ╪╕█ü╪º╪▒╪î ┘ä╪╣╪º┘å)',
    kitabs: [
      {
        id: 'v3-k1-nikah',
        kitabNumber: 7,
        title: 'Kitab al-Nikah (Marriage & Matrimonial Law)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘å┘â╪º╪¡',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘å┌⌐╪º╪¡ (┘ê┘ä╪º█î╪¬╪î ┌⌐┘ü╪º╪í╪¬╪î ┘à█ü╪▒╪î ┘ê┘ä█î┘à█ü╪î ╪¡┘é┘ê┘é┘É ╪▓┘ê╪¼█î┘å)',
        startPage: 1,
        categoryUrdu: '┘å┌⌐╪º╪¡',
        description: 'Comprehensive matrimonial jurisprudence: guardians, suitability, dowry (Mahr), forbidden relations, and marital duties.',
      },
      {
        id: 'v3-k2-rada',
        kitabNumber: 8,
        title: 'Kitab al-Rada (Fosterage & Nursing Relationships)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪▒╪╢╪º╪╣',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪▒╪╢╪º╪╣ (╪▒╪╢╪º╪╣╪¬ ┘ê ╪»┘ê╪»┌╛ ┘╛█î┘å█Æ ╪│█Æ ╪½╪º╪¿╪¬ █ü┘ê┘å█Æ ┘ê╪º┘ä█î ╪¡╪▒┘à╪¬)',
        startPage: 185,
        categoryUrdu: '╪▒╪╢╪º╪╣╪¬',
        description: 'Rulings regarding fosterage milk, age limits, and resultant prohibitions in marriage.',
      },
      {
        id: 'v3-k3-talaq',
        kitabNumber: 9,
        title: 'Kitab al-Talaq (Divorce, Dissolution & Maintenance)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪╖┘ä╪º┘é',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╖┘ä╪º┘é (╪º┘é╪│╪º┘à┘É ╪╖┘ä╪º┘é╪î ╪▒╪¼╪╣╪¬╪î ╪╣╪»╪¬╪î ╪«┘ä╪╣╪î ┘å┘ü┘é█ü╪î ╪º█î┘ä╪º╪í╪î ╪╕█ü╪º╪▒╪î ┘ä╪╣╪º┘å)',
        startPage: 232,
        categoryUrdu: '╪╖┘ä╪º┘é',
        description: 'Detailed Hanafi decrees on explicit/metaphorical divorce, revocation, waiting period (Iddah), separation (KhulΓÇÖa), and maintenance.',
      },
    ],
  },

  // =========================================================================
  // JILD 4 (487 Pages): Itaq, Aiman/Nuzur, Hudud, Sariqah & Siyar
  // =========================================================================
  {
    id: 'alamgiri-vol-4',
    volumeNumber: 4,
    volumeKey: '4',
    title: 'Fatawa-e-Alamgiri (Jild 4)',
    displayTitle: '╪¼┘ä╪» ┌å█ü╪º╪▒┘à (Jild 4)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪▒╪º╪¿╪╣ (┘â╪¬╪º╪¿ ╪º┘ä╪╣╪¬╪º┘é╪î ╪º┘ä╪ú┘è┘à╪º┘å ┘ê╪º┘ä┘å╪░┘ê╪▒╪î ╪º┘ä╪¡╪»┘ê╪» ┘ê╪º┘ä╪│╪▒┘é╪⌐ ┘ê╪º┘ä╪│┘è╪▒)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» ┌å█ü╪º╪▒┘à (┌⌐╪¬╪º╪¿ ╪º┘ä╪╣╪¬╪º┘é╪î ╪º┘ä╪º█î┘à╪º┘å ┘ê╪º┘ä┘å╪░┘ê╪▒╪î ╪º┘ä╪¡╪»┘ê╪» ┘ê╪º┘ä╪│╪▒┘é█â ┘ê╪º┘ä╪│█î╪▒)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 487,
    totalPrintedPages: 487,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_4.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_4.webp',
    chaptersCount: 5,
    summaryUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╣╪¬╪º┘é (╪║┘ä╪º┘à█î ╪│█Æ ╪ó╪▓╪º╪»█î╪î ╪¬╪»╪¿█î╪▒╪î ╪º╪│╪¬█î┘ä╪º╪»)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪º█î┘à╪º┘å ┘ê╪º┘ä┘å╪░┘ê╪▒ (┘é╪│┘à┘ê┌║ ╪º┘ê╪▒ ┘å╪░╪▒┘ê┌║ ┌⌐█Æ ╪┤╪▒╪╣█î ╪º╪¡┌⌐╪º┘à ┘ê ┌⌐┘ü╪º╪▒█Æ)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪¡╪»┘ê╪» (╪▓┘å╪º╪î ┘é╪░┘ü╪î ╪┤╪▒╪¿┘É ╪«┘à╪▒ ┌⌐█î ╪│╪▓╪º╪ª█î┌║)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪│╪▒┘é█â (┌å┘ê╪▒█î ┘ê ┌ê╪º┌⌐█Æ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä╪│█î╪▒ (╪¼█ü╪º╪»╪î ╪║┘å█î┘à╪¬╪î ╪¼╪▓█î█ü╪î ╪º┘à╪º┘å╪î ┘à╪╣╪º█ü╪»╪º╪¬)',
    kitabs: [
      {
        id: 'v4-k1-itaq',
        kitabNumber: 10,
        title: 'Kitab al-Itaq (Manumission & Freedom)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪╣╪¬╪º┘é',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╣╪¬╪º┘é (╪ó╪▓╪º╪»█î╪î ╪¬╪»╪¿█î╪▒ ┘ê ┘à┌⌐╪º╪¬╪¿╪¬ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)',
        startPage: 1,
        categoryUrdu: '╪╣╪¬╪º┘é',
        description: 'Classical legal frameworks governing emancipation, contractual freedom, and master-servant rights.',
      },
      {
        id: 'v4-k2-aiman',
        kitabNumber: 11,
        title: 'Kitab al-Aiman wal-Nuzur (Oaths & Solemn Vows)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪ú┘è┘à╪º┘å ┘ê╪º┘ä┘å╪░┘ê╪▒',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪º█î┘à╪º┘å ┘ê╪º┘ä┘å╪░┘ê╪▒ (┘é╪│┘à┘ê┌║ ┌⌐█î ╪º┘é╪│╪º┘à╪î ╪┤╪▒╪º╪ª╪╖╪î ╪º┘å╪╣┘é╪º╪» ┘ê ┌⌐┘ü╪º╪▒╪º╪¬)',
        startPage: 120,
        categoryUrdu: '┘é╪│┘à█î┌║ ┘ê ┘å╪░╪▒',
        description: 'Hanafi legal classifications of vows, valid vs invalid oaths, expiations (Kaffarah), and intentions.',
      },
      {
        id: 'v4-k3-hudud',
        kitabNumber: 12,
        title: 'Kitab al-Hudud (Fixed Legal Penalties)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪¡╪»┘ê╪»',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪¡╪»┘ê╪» (╪┤╪▒╪╣█î ╪│╪▓╪º╪ª█î┌║╪î ╪▓┘å╪º╪î ┘é╪░┘ü╪î ╪┤╪▒╪¿┘É ╪«┘à╪▒)',
        startPage: 230,
        categoryUrdu: '╪¡╪»┘ê╪»',
        description: 'Juristic definitions and judicial standards for prescribed penal sanctions.',
      },
      {
        id: 'v4-k4-sariqah',
        kitabNumber: 13,
        title: 'Kitab al-Sariqah (Theft & Highway Robbery)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪│╪▒┘é╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪│╪▒┘é█â (┌å┘ê╪▒█î╪î ┘é╪╖╪╣ █î╪»╪î ┌ê╪º┌⌐█ü ╪▓┘å█î ┘ê ╪¡╪▒╪º╪¿█ü ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)',
        startPage: 320,
        categoryUrdu: '╪│╪▒┘é█ü',
        description: 'Criteria for theft, custody requirements (Hirz), stolen property restitution, and banditry.',
      },
      {
        id: 'v4-k5-siyar',
        kitabNumber: 14,
        title: 'Kitab al-Siyar (International Relations & State Treaties)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪│┘è╪▒',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪│█î╪▒ (╪│█î╪▒ ┘ê ╪¼█ü╪º╪»╪î ╪º┘à╪º┘å╪î ╪¼╪▓█î█ü╪î ╪«╪▒╪º╪¼╪î ┘à╪╣╪º█ü╪»╪º╪¬┘É ╪¿█î┘å ╪º┘ä╪º┘é┘ê╪º┘à█î)',
        startPage: 375,
        categoryUrdu: '╪│█î╪▒ ┘ê ╪¼█ü╪º╪»',
        description: 'Classical Islamic international law, diplomatic treaties, protection covenants (Aman), and tributes.',
      },
    ],
  },

  // =========================================================================
  // JILD 5 (463 Pages): Laqit, Luqtah, Missing Persons, Waqf & Buyu'
  // =========================================================================
  {
    id: 'alamgiri-vol-5',
    volumeNumber: 5,
    volumeKey: '5',
    title: 'Fatawa-e-Alamgiri (Jild 5)',
    displayTitle: '╪¼┘ä╪» ┘╛┘å╪¼┘à (Jild 5)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪«╪º┘à╪│ (╪º┘ä┘ä┘é┘è╪╖╪î ╪º┘ä┘ä┘é╪╖╪⌐╪î ╪º┘ä┘à┘ü┘é┘ê╪»╪î ╪º┘ä╪┤╪▒┘â╪⌐╪î ╪º┘ä┘ê┘é┘ü ┘ê╪º┘ä╪¿┘è┘ê╪╣)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» ┘╛┘å╪¼┘à (╪º┘ä┘ä┘é█î╪╖╪î ╪º┘ä┘ä┘é╪╖█â╪î ╪º┘ä┘à┘ü┘é┘ê╪»╪î ╪º┘ä╪┤╪▒┌⌐█â╪î ╪º┘ä┘ê┘é┘ü ┘ê╪º┘ä╪¿█î┘ê╪╣)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 463,
    totalPrintedPages: 463,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_5.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_5.webp',
    chaptersCount: 6,
    summaryUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘ä┘é█î╪╖ (┘ä╪º┘ê╪º╪▒╪½ ╪¿┌å█Æ ┌⌐█î ┌⌐┘ü╪º┘ä╪¬)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä┘ä┘é╪╖█â (┌»╪▒█î ┘╛┌æ█î ╪º╪┤█î╪º╪í ┌⌐█î ╪¡┘ü╪º╪╕╪¬ ┘ê ╪¬╪┤█ü█î╪▒)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪ó╪¿┘é ┘ê ╪º┘ä┘à┘ü┘é┘ê╪» (┌»┘à╪┤╪»█ü ╪┤╪«╪╡ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪┤╪▒┌⌐█â (╪┤╪▒╪º┌⌐╪¬ ╪»╪º╪▒█î╪î ╪¬╪¼╪º╪▒╪¬█î ┌⌐┘à┘╛┘å█î╪º┌║)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä┘ê┘é┘ü (╪º┘ê┘é╪º┘ü╪î ┘à╪│╪º╪¼╪»╪î ┘à╪»╪º╪▒╪│╪î ┘à╪¬┘ê┘ä█î ┌⌐█Æ ╪º╪«╪¬█î╪º╪▒╪º╪¬) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä╪¿█î┘ê╪╣ (╪«╪▒█î╪» ┘ê ┘ü╪▒┘ê╪«╪¬ ┌⌐█Æ ╪º╪╡┘ê┘ä ┘ê ╪«█î╪º╪▒╪º╪¬)',
    kitabs: [
      {
        id: 'v5-k1-laqit',
        kitabNumber: 15,
        title: 'Kitab al-Laqit wal-Luqtah (Foundlings & Lost Property)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘ä┘é┘è╪╖ ┘ê╪º┘ä┘ä┘é╪╖╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘ä┘é█î╪╖ ┘ê╪º┘ä┘ä┘é╪╖█â (┘ä╪º┘ê╪º╪▒╪½ ╪¿┌å█Æ ╪º┘ê╪▒ ┌»┘à ╪┤╪»█ü ┘à╪º┘ä ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)',
        startPage: 1,
        categoryUrdu: '┘ä┘é╪╖█ü',
        description: 'Care of foundlings, advertising lost property, custody, and return procedures.',
      },
      {
        id: 'v5-k2-mafqud',
        kitabNumber: 16,
        title: 'Kitab al-Mafqud (Missing Persons & Legal Status)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘à┘ü┘é┘ê╪» ┘ê╪º┘ä╪ó╪¿┘é',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘à┘ü┘é┘ê╪» (┌»┘à ╪┤╪»█ü ╪┤╪«╪╡ ┌⌐█Æ ┘à╪º┘ä ┘ê ┘å┌⌐╪º╪¡ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)',
        startPage: 55,
        categoryUrdu: '┘à┘ü┘é┘ê╪»',
        description: 'Judicial declarations, estate preservation, and marital status of missing persons.',
      },
      {
        id: 'v5-k3-shirkah',
        kitabNumber: 17,
        title: 'Kitab al-Shirkah (Partnership & Joint Ventures)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪┤╪▒┘â╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪┤╪▒┌⌐█â (╪¬╪¼╪º╪▒╪¬█î ╪┤╪▒╪º┌⌐╪¬╪î ╪┤╪▒┌⌐╪¬┘É ╪╣┘å╪º┘å╪î ╪┤╪▒┌⌐╪¬┘É ┘à┘ü╪º┘ê╪╢█ü╪î ┘à┘å╪º┘ü╪╣ ┘ê ┘å┘é╪╡╪º┘å╪º╪¬)',
        startPage: 85,
        categoryUrdu: '╪┤╪▒┌⌐╪¬',
        description: 'Commercial partnerships, capital contribution, profit sharing, and dissolution of business entities.',
      },
      {
        id: 'v5-k4-waqf',
        kitabNumber: 18,
        title: 'Kitab al-Waqf (Charitable Endowments & Trusts)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘ê┘é┘ü',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘ê┘é┘ü (╪º┘ê┘é╪º┘ü┘É ┘à╪│╪º╪¼╪»╪î ┘à╪»╪º╪▒╪│╪î ╪┤╪▒╪º╪ª╪╖┘É ┘ê╪º┘é┘ü ┘ê ┘à╪¬┘ê┘ä█î)',
        startPage: 160,
        categoryUrdu: '┘ê┘é┘ü',
        description: 'Creation of perpetual trusts, mosque endowments, trustee duties (Mutawalli), and beneficiary rights.',
      },
      {
        id: 'v5-k5-buyu',
        kitabNumber: 19,
        title: 'Kitab al-BuyuΓÇÖ (Commercial Transactions & Sales)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪¿┘è┘ê╪╣',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪¿█î┘ê╪╣ (╪«╪▒█î╪» ┘ê ┘ü╪▒┘ê╪«╪¬ ┌⌐█Æ ╪¿┘å█î╪º╪»█î ╪º╪▒┌⌐╪º┘å╪î ╪┤╪▒╪º╪ª╪╖ ┘ê ╪«█î╪º╪▒╪º╪¬┘É ╪¿█î╪╣)',
        startPage: 280,
        categoryUrdu: '╪¿█î┘ê╪╣',
        description: 'Core contract law: offer and acceptance (Ijab/Qubul), possession (Qabdah), and contractual options (Khiyar).',
      },
    ],
  },

  // =========================================================================
  // JILD 6 (492 Pages): Buyu' Fasid, Kafalah, Hawalah & Kitab al-Qada
  // =========================================================================
  {
    id: 'alamgiri-vol-6',
    volumeNumber: 6,
    volumeKey: '6',
    title: 'Fatawa-e-Alamgiri (Jild 6)',
    displayTitle: '╪¼┘ä╪» ╪┤╪┤┘à (Jild 6)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪│╪º╪»╪│ (╪¬┘â┘à┘ä╪⌐ ╪º┘ä╪¿┘è┘ê╪╣╪î ╪º┘ä┘â┘ü╪º┘ä╪⌐╪î ╪º┘ä╪¡┘ê╪º┘ä╪⌐ ┘ê┘â╪¬╪º╪¿ ╪º┘ä┘é╪╢╪º╪í)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» ╪┤╪┤┘à (╪¬┌⌐┘à┘ä█é ╪¿█î┘ê╪╣╪î ╪º┘ä┌⌐┘ü╪º┘ä█â╪î ╪º┘ä╪¡┘ê╪º┘ä█â ┘ê ┌⌐╪¬╪º╪¿ ╪º┘ä┘é╪╢╪º╪í)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 492,
    totalPrintedPages: 492,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_6.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_6.webp',
    chaptersCount: 4,
    summaryUrdu: '╪¬┌⌐┘à┘ä█é ╪¿█î┘ê╪╣ (╪¿█î╪╣┘É ┘ü╪º╪│╪»╪î ╪º┘é╪º┘ä█ü╪î ┘à╪▒╪º╪¿╪¡█ü╪î ╪¬┘ê┘ä█î█ü╪î ╪│┘ä┘à╪î ╪╡╪▒┘ü╪î ╪│┘ê╪» ┘ê ╪▒╪¿╪º ┌⌐█î ┘à┘à╪º┘å╪╣╪¬)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä┌⌐┘ü╪º┘ä█â (╪╢┘à╪º┘å╪¬ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪¡┘ê╪º┘ä█â (┘é╪▒╪╢ ┌⌐█î ┘à┘å╪¬┘é┘ä█î) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä┘é╪╢╪º╪í (┘é╪º╪╢█î ┌⌐█Æ ┘ü╪▒╪º╪ª╪╢╪î ╪╣╪»╪º┘ä╪¬█î ┌⌐╪º╪▒╪▒┘ê╪º╪ª█î╪î ╪ó╪»╪º╪¿┘É ┘é╪╢╪º╪í╪î ┘ü█î╪╡┘ä█Æ ┘å╪º┘ü╪░ ┌⌐╪▒┘å╪º)',
    kitabs: [
      {
        id: 'v6-k1-buyu-fasid',
        kitabNumber: 20,
        title: 'Kitab al-BuyuΓÇÖ al-Fasidah (Void & Defective Sales / Riba)',
        titleArabic: '╪¿╪º╪¿ ╪º┘ä╪¿┘è╪╣ ╪º┘ä┘ü╪º╪│╪» ┘ê╪º┘ä┘à┘â╪▒┘ê┘ç ┘ê╪º┘ä╪▒╪¿╪º',
        titleUrdu: '╪¿█î╪╣┘É ┘ü╪º╪│╪»╪î ╪¿█î╪╣┘É ┘à┌⌐╪▒┘ê█ü╪î ╪º┘é╪º┘ä█ü╪î ┘à╪▒╪º╪¿╪¡█ü╪î ╪│┘ä┘à╪î ╪╡╪▒┘ü ┘ê ╪¡╪▒┘à╪¬┘É ╪▒╪¿╪º',
        startPage: 1,
        categoryUrdu: '╪¿█î╪╣ ┘ü╪º╪│╪»',
        description: 'Defective commercial contracts, rescission (Iqalah), currency exchange (Sarf), forward contracts (Salam), and prohibition of interest.',
      },
      {
        id: 'v6-k2-kafalah',
        kitabNumber: 21,
        title: 'Kitab al-Kafalah (Suretyship & Guarantees)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘â┘ü╪º┘ä╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┌⌐┘ü╪º┘ä█â (╪╢┘à╪º┘å╪¬ ╪¿╪º┘ä┘å┘ü╪│ ┘ê ╪╢┘à╪º┘å╪¬ ╪¿╪º┘ä┘à╪º┘ä ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)',
        startPage: 165,
        categoryUrdu: '┌⌐┘ü╪º┘ä╪¬',
        description: 'Legal guarantees for debt payment and person production in court.',
      },
      {
        id: 'v6-k3-hawalah',
        kitabNumber: 22,
        title: 'Kitab al-Hawalah (Transfer of Debt & Assignment)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪¡┘ê╪º┘ä╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪¡┘ê╪º┘ä█â (╪¡┘ê╪º┘ä█é ┘é╪▒╪╢╪î ╪┤╪▒╪º╪ª╪╖ ┘ê ╪¿╪▒█î ╪º┘ä╪░┘à█ü █ü┘ê┘å╪º)',
        startPage: 235,
        categoryUrdu: '╪¡┘ê╪º┘ä█ü',
        description: 'Novation, assignment of liabilities, debtor and creditor rights.',
      },
      {
        id: 'v6-k4-qada',
        kitabNumber: 23,
        title: 'Kitab al-Qada (Judiciary, Court Procedure & Justice)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘é╪╢╪º╪í',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘é╪╢╪º╪í (┘é╪º╪╢█î ┌⌐█Æ ╪º┘ê╪╡╪º┘ü╪î ╪╣╪»╪º┘ä╪¬█î ┘ü█î╪╡┘ä█Æ╪î ┌»┘ê╪º█ü█î ┘ê ╪ó╪»╪º╪¿┘É ╪╣╪»╪º┘ä╪¬)',
        startPage: 275,
        categoryUrdu: '┘é╪╢╪º╪í',
        description: 'Judicial appointment, impartiality, evidentiary procedures, rendering verdicts, and enforcement.',
      },
    ],
  },

  // =========================================================================
  // JILD 7 (448 Pages): Shahadat, Wakalah, Da'wa, Iqrar & Sulh
  // =========================================================================
  {
    id: 'alamgiri-vol-7',
    volumeNumber: 7,
    volumeKey: '7',
    title: 'Fatawa-e-Alamgiri (Jild 7)',
    displayTitle: '╪¼┘ä╪» █ü┘ü╪¬┘à (Jild 7)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪│╪º╪¿╪╣ (╪º┘ä╪┤┘ç╪º╪»╪º╪¬╪î ╪º┘ä┘ê┘â╪º┘ä╪⌐╪î ╪º┘ä╪»╪╣┘ê┘ë╪î ╪º┘ä╪Ñ┘é╪▒╪º╪▒╪î ╪º┘ä╪╡┘ä╪¡ ┘ê╪º┘ä┘à╪╢╪º╪▒╪¿╪⌐)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» █ü┘ü╪¬┘à (╪º┘ä╪┤█ü╪º╪»╪º╪¬╪î ╪º┘ä┘ê┌⌐╪º┘ä█â╪î ╪º┘ä╪»╪╣┘ê█î┘░╪î ╪º┘ä╪º┘é╪▒╪º╪▒╪î ╪º┘ä╪╡┘ä╪¡ ┘ê╪º┘ä┘à╪╢╪º╪▒╪¿█â)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 448,
    totalPrintedPages: 448,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_7.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_7.webp',
    chaptersCount: 6,
    summaryUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪┤█ü╪º╪»╪º╪¬ (┌»┘ê╪º█ü█î ┌⌐█î ╪┤╪▒╪º╪ª╪╖╪î ╪¬╪▓┌⌐█î█é ╪┤█ü┘ê╪»╪î ┌»┘ê╪º█ü█î ╪│█Æ ╪▒╪¼┘ê╪╣)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä┘ê┌⌐╪º┘ä█â (┘ê┌⌐╪º┘ä╪¬╪î ┘ê┌⌐█î┘ä ╪¿╪▒╪º╪ª█Æ ╪¿█î╪╣ ┘ê ╪┤╪▒╪º╪í╪î ┘ê┌⌐█î┘ä ╪¿╪º┘ä╪«╪╡┘ê┘à█â)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪»╪╣┘ê█î┘░ (╪»╪╣┘ê█î┘░ ╪»╪º╪ª╪▒ ┌⌐╪▒┘å╪º╪î ╪¼┘ê╪º╪¿┘É ╪»╪╣┘ê█î┘░)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪º┘é╪▒╪º╪▒ (╪º┘é╪▒╪º╪▒ ┘ê ╪º╪╣╪¬╪▒╪º┘ü ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪╡┘ä╪¡ (╪¿╪º█ü┘à█î ╪▒╪º╪╢█î ┘å╪º┘à█ü) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä┘à╪╢╪º╪▒╪¿█â (┘à╪╢╪º╪▒╪¿╪¬ ┌⌐█Æ ╪º╪╡┘ê┘ä)',
    kitabs: [
      {
        id: 'v7-k1-shahadat',
        kitabNumber: 24,
        title: 'Kitab al-Shahadat (Testimony & Evidence in Court)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪┤┘ç╪º╪»╪º╪¬',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪┤█ü╪º╪»╪º╪¬ (┌»┘ê╪º█ü█î ┌⌐█Æ ╪º╪▒┌⌐╪º┘å╪î ╪┤╪▒╪º╪ª╪╖╪î ╪¬╪▓┌⌐█î█é ╪┤█ü┘ê╪» ┘ê ╪▒╪¼┘ê╪╣)',
        startPage: 1,
        categoryUrdu: '╪┤█ü╪º╪»╪º╪¬',
        description: 'Standards of testimony, witness integrity (Tazkiyah), disqualifications, and retraction of evidence.',
      },
      {
        id: 'v7-k2-wakalah',
        kitabNumber: 25,
        title: 'Kitab al-Wakalah (Agency & Power of Attorney)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘ê┘â╪º┘ä╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘ê┌⌐╪º┘ä█â (┘ê┌⌐╪º┘ä╪¬ ╪¿╪▒╪º╪ª█Æ ╪¬╪¼╪º╪▒╪¬╪î ┘å┌⌐╪º╪¡ ┘ê ┘à┘é╪»┘à█ü ╪¿╪º╪▓█î)',
        startPage: 90,
        categoryUrdu: '┘ê┌⌐╪º┘ä╪¬',
        description: 'Authority of agents (Wakil), commercial representation, litigation agency, and principal liabilities.',
      },
      {
        id: 'v7-k3-dawa',
        kitabNumber: 26,
        title: 'Kitab al-DaΓÇÖwa (Lawsuits, Pleadings & Defense)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪»╪╣┘ê┘ë',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪»╪╣┘ê█î┘░ (╪»╪╣┘ê█î┘░ ┘╛█î╪┤ ┌⌐╪▒┘å█Æ ┌⌐█Æ ╪╢┘ê╪º╪¿╪╖ ┘ê ┘à╪»╪╣█î ┘ê ┘à╪»╪╣╪º ╪╣┘ä█î█ü ┌⌐█Æ ╪¿█î╪º┘å╪º╪¬)',
        startPage: 175,
        categoryUrdu: '╪»╪╣┘ê█î┘░',
        description: 'Civil claims, burden of proof (Bayyinah), administration of oaths to defendant, and judicial admissions.',
      },
      {
        id: 'v7-k4-iqrar',
        kitabNumber: 27,
        title: 'Kitab al-Iqrar (Confession & Acknowledgement of Debt)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪Ñ┘é╪▒╪º╪▒',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪º┘é╪▒╪º╪▒ (╪º┘é╪▒╪º╪▒┘É ╪»█î┘å╪î ╪º╪╣╪¬╪▒╪º┘ü┘É ╪¡┘é┘ê┘é ┘ê ╪╡╪¡╪¬┘É ╪º┘é╪▒╪º╪▒)',
        startPage: 260,
        categoryUrdu: '╪º┘é╪▒╪º╪▒',
        description: 'Binding nature of confessions, deathbed acknowledgments (Marad al-Mawt), and qualifications.',
      },
      {
        id: 'v7-k5-sulh',
        kitabNumber: 28,
        title: 'Kitab al-Sulh (Settlement & Dispute Resolution)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪╡┘ä╪¡',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╡┘ä╪¡ (╪¿╪º█ü┘à█î ┘à╪╡╪º┘ä╪¡╪¬╪î ╪▒╪º╪╢█î ┘å╪º┘à█ü ┘ê ╪¬╪╡┘ü█î█é ╪¬┘å╪º╪▓╪╣╪º╪¬)',
        startPage: 330,
        categoryUrdu: '╪╡┘ä╪¡',
        description: 'Amicable settlements, compromise agreements, and out-of-court dispute resolution.',
      },
      {
        id: 'v7-k6-mudarabah',
        kitabNumber: 29,
        title: 'Kitab al-Mudarabah (Profit-Sharing Partnerships)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘à╪╢╪º╪▒╪¿╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘à╪╢╪º╪▒╪¿█â (╪│╪▒┘à╪º█î█ü ┌⌐╪º╪▒█î╪î ┘à╪╢╪º╪▒╪¿╪¬ ┌⌐█Æ ╪º╪╡┘ê┘ä╪î ┘à┘å╪º┘ü╪╣ ┘ê ┘å┘é╪╡╪º┘å╪º╪¬)',
        startPage: 385,
        categoryUrdu: '┘à╪╢╪º╪▒╪¿╪¬',
        description: 'Financing arrangements where capital provider (Rabb al-Mal) partners with working manager (Mudarib).',
      },
    ],
  },

  // =========================================================================
  // JILD 8 (408 Pages): Wadi'ah, Ariyah, Hibah, Ijarah & Mukatab
  // =========================================================================
  {
    id: 'alamgiri-vol-8',
    volumeNumber: 8,
    volumeKey: '8',
    title: 'Fatawa-e-Alamgiri (Jild 8)',
    displayTitle: '╪¼┘ä╪» █ü╪┤╪¬┘à (Jild 8)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪½╪º┘à┘å (╪º┘ä┘ê╪»┘è╪╣╪⌐╪î ╪º┘ä╪╣╪º╪▒┘è╪⌐╪î ╪º┘ä┘ç╪¿╪⌐╪î ╪º┘ä╪Ñ╪¼╪º╪▒╪⌐╪î ╪º┘ä┘à┘â╪º╪¬╪¿ ┘ê╪º┘ä┘ê┘ä╪º╪í)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» █ü╪┤╪¬┘à (╪º┘ä┘ê╪»█î╪╣█â╪î ╪º┘ä╪╣╪º╪▒█î█â╪î ╪º┘ä█ü╪¿█â╪î ╪º┘ä╪º╪¼╪º╪▒█â╪î ╪º┘ä┘à┌⌐╪º╪¬╪¿ ┘ê╪º┘ä┘ê┘ä╪º╪í)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 408,
    totalPrintedPages: 408,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_8.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_8.webp',
    chaptersCount: 5,
    summaryUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘ê╪»█î╪╣█â (╪º┘à╪º┘å╪¬ ╪▒┌⌐┌╛┘å█Æ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à ┘ê ╪¡┘ü╪º╪╕╪¬)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪╣╪º╪▒█î█â (┌å█î╪▓ ╪╣╪º╪▒█î╪¬╪º┘ï ┘à╪º┘å┌» ┌⌐╪▒ ╪º╪│╪¬╪╣┘à╪º┘ä ┌⌐╪▒┘å╪º)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä█ü╪¿█â (╪¬╪¡┘ü█ü╪î █ü╪¿█ü╪î █ü╪¿█ü ╪│█Æ ╪▒╪¼┘ê╪╣)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪º╪¼╪º╪▒█â (┘à┘ä╪º╪▓┘à╪¬╪î ┌⌐╪▒╪º█î█ü ╪»╪º╪▒█î╪î ┘à╪▓╪»┘ê╪▒█î╪î ╪º╪¼╪º╪▒█ü ┌⌐█Æ ┘╣┌╛█î┌⌐█Æ) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä┘à┌⌐╪º╪¬╪¿ ┘ê╪º┘ä┘ê┘ä╪º╪í',
    kitabs: [
      {
        id: 'v8-k1-wadiah',
        kitabNumber: 30,
        title: 'Kitab al-WadiΓÇÖah (Deposits & Safekeeping / Amanah)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘ê╪»┘è╪╣╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘ê╪»█î╪╣█â (╪º┘à╪º┘å╪¬╪î ╪¬╪¡┘ê█î┘ä╪î ╪¡┘ü╪º╪╕╪¬ ┘ê ╪╢█î╪º╪╣ ┌⌐█î ╪╡┘ê╪▒╪¬ ┘à█î┌║ ╪╢┘à╪º┘å)',
        startPage: 1,
        categoryUrdu: '┘ê╪»█î╪╣╪¬',
        description: 'Custody contracts, trustee liability (Amanah vs Daman), and safe return of items.',
      },
      {
        id: 'v8-k2-ariyah',
        kitabNumber: 31,
        title: 'Kitab al-Ariyah (Gratuitous Loans & Borrowing)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪╣╪º╪▒┘è╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪╣╪º╪▒█î█â (┌å█î╪▓█î┌║ ┘à╪º┘å┌» ┌⌐╪▒ ╪º╪│╪¬╪╣┘à╪º┘ä ┌⌐╪▒┘å█Æ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)',
        startPage: 45,
        categoryUrdu: '╪╣╪º╪▒█î╪¬',
        description: 'Rules for borrowing property for use without compensation.',
      },
      {
        id: 'v8-k3-hibah',
        kitabNumber: 32,
        title: 'Kitab al-Hibah (Gifts, Donations & Lifetime Grants)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘ç╪¿╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä█ü╪¿█â (█ü╪¿█ü╪î ╪¬╪¡┘ü█ü╪î ╪┤╪▒╪º╪ª╪╖┘É ┘é╪¿╪╢█ü╪î █ü╪¿█ü ╪│█Æ ╪▒╪¼┘ê╪╣ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)',
        startPage: 75,
        categoryUrdu: '█ü╪¿█ü',
        description: 'Voluntary gifts, taking possession (Qabdah), irrevocable gifts, and revocation exceptions.',
      },
      {
        id: 'v8-k4-ijarah',
        kitabNumber: 33,
        title: 'Kitab al-Ijarah (Leasing, Tenancy & Employment Contracts)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪Ñ╪¼╪º╪▒╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪º╪¼╪º╪▒█â (┌⌐╪▒╪º█î█ü ╪»╪º╪▒█î╪î ╪º╪¼█î╪▒┘É ╪«╪º╪╡ ┘ê ┘à╪┤╪¬╪▒┌⌐╪î ┘à┘ä╪º╪▓┘à╪¬ ┘ê ┘╣┌╛█î┌⌐█ü ╪»╪º╪▒█î)',
        startPage: 145,
        categoryUrdu: '╪º╪¼╪º╪▒█ü',
        description: 'Property leases, equipment rentals, employee wages, service contracts, and cancellation grounds.',
      },
      {
        id: 'v8-k5-mukatab',
        kitabNumber: 34,
        title: 'Kitab al-Mukatab wal-Wala (Contractual Freedom & Patronage)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘à┘â╪º╪¬╪¿ ┘ê╪º┘ä┘ê┘ä╪º╪í',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘à┌⌐╪º╪¬╪¿ ┘ê╪º┘ä┘ê┘ä╪º╪í (╪╣┘é╪»┘É ┌⌐╪¬╪º╪¿╪¬ ┘ê ╪º╪¡┌⌐╪º┘à┘É ┘ê┘ä╪º╪í)',
        startPage: 320,
        categoryUrdu: '┘à┌⌐╪º╪¬╪¿',
        description: 'Emancipation installment contracts and legal patronage ties.',
      },
    ],
  },

  // =========================================================================
  // JILD 9 (528 Pages): Ikrah, Hijr, Mazun, Ghasb, Shuf'ah, Qismah & Muzara'ah
  // =========================================================================
  {
    id: 'alamgiri-vol-9',
    volumeNumber: 9,
    volumeKey: '9',
    title: 'Fatawa-e-Alamgiri (Jild 9)',
    displayTitle: '╪¼┘ä╪» ┘å█ü┘à (Jild 9)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪¬╪º╪│╪╣ (╪º┘ä╪Ñ┘â╪▒╪º┘ç╪î ╪º┘ä╪¡╪¼╪▒╪î ╪º┘ä┘à╪ú╪░┘ê┘å╪î ╪º┘ä╪║╪╡╪¿╪î ╪º┘ä╪┤┘ü╪╣╪⌐╪î ╪º┘ä┘é╪│┘à╪⌐ ┘ê╪º┘ä┘à╪▓╪º╪▒╪╣╪⌐)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» ┘å█ü┘à (╪º┘ä╪º┌⌐╪▒╪º█ü╪î ╪º┘ä╪¡╪¼╪▒╪î ╪º┘ä┘à╪ú╪░┘ê┘å╪î ╪º┘ä╪║╪╡╪¿╪î ╪º┘ä╪┤┘ü╪╣█â╪î ╪º┘ä┘é╪│┘à█â ┘ê╪º┘ä┘à╪▓╪º╪▒╪╣█â)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 528,
    totalPrintedPages: 528,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_9.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_9.webp',
    chaptersCount: 7,
    summaryUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪º┌⌐╪▒╪º█ü (╪¼╪¿╪▒ ┘ê ╪»╪¿╪º╪ñ ┌⌐█Æ ╪¬╪¡╪¬ ┘à╪╣╪º█ü╪»╪º╪¬)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪¡╪¼╪▒ (┘å╪º╪│┘à╪¼┌╛ ┘ê ┘à┘é╪▒┘ê╪╢ ┘╛╪▒ ┘╛╪º╪¿┘å╪»█î)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä┘à╪ú╪░┘ê┘å╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪║╪╡╪¿ (╪║╪╡╪¿ ╪┤╪»█ü ┘à╪º┘ä╪î ╪¬╪º┘ê╪º┘å╪î █ü┘ä╪º┌⌐╪¬)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪┤┘ü╪╣█â (╪¡┘é┘É ╪┤┘ü╪╣█ü╪î █ü┘à╪│╪º╪ª█Æ ┌⌐█Æ ╪¡┘é┘ê┘é)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä┘é╪│┘à█â (╪¼╪º╪ª█î╪»╪º╪» ┘ê ┘ê╪▒╪º╪½╪¬ ┌⌐█î ╪¬┘é╪│█î┘à) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä┘à╪▓╪º╪▒╪╣█â ┘ê╪º┘ä┘à╪│╪º┘é╪º╪¬ (┌⌐╪º╪┤╪¬┌⌐╪º╪▒█î╪î ┘à╪▓╪º╪▒╪╣╪¬ ┘ê ╪¿╪º╪║╪º╪¬ ┌⌐█Æ ┘╣┌╛█î┌⌐█Æ)',
    kitabs: [
      {
        id: 'v9-k1-ikrah',
        kitabNumber: 35,
        title: 'Kitab al-Ikrah (Duress, Coercion & Compulsion)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪Ñ┘â╪▒╪º┘ç',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪º┌⌐╪▒╪º█ü (╪▓╪¿╪▒╪»╪│╪¬█î ┘ê ╪»╪¿╪º╪ñ ┘à█î┌║ ┌⌐█î█Æ ┌»╪ª█Æ ╪º┘é╪▒╪º╪▒ ┘ê ┘à╪╣╪º█ü╪»╪º╪¬ ┌⌐╪º ╪¡┌⌐┘à)',
        startPage: 1,
        categoryUrdu: '╪º┌⌐╪▒╪º█ü',
        description: 'Validity of contracts, confessions, and declarations made under coercion or life threat.',
      },
      {
        id: 'v9-k2-hijr',
        kitabNumber: 36,
        title: 'Kitab al-Hijr (Interdiction & Incapacity of Spendthrifts)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪¡╪¼╪▒ ┘ê╪º┘ä┘à╪ú╪░┘ê┘å',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪¡╪¼╪▒ (┘å╪º╪¿╪º┘ä╪║╪î ┘╛╪º┌»┘ä ┘ê ┘ü╪╢┘ê┘ä ╪«╪▒┌å ┘╛╪▒ ┘à╪º┘ä█î ┘╛╪º╪¿┘å╪»█î)',
        startPage: 45,
        categoryUrdu: '╪¡╪¼╪▒',
        description: 'Restraints on legal capacity of minors, bankrupts, and mentally deficient individuals.',
      },
      {
        id: 'v9-k3-ghasb',
        kitabNumber: 37,
        title: 'Kitab al-Ghasb (Usurpation, Misappropriation & Torts)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪║╪╡╪¿',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪║╪╡╪¿ (┘å╪º╪¼╪º╪ª╪▓ ┘é╪¿╪╢█ü╪î ╪║╪╡╪¿ ╪┤╪»█ü ┘à╪º┘ä ┌⌐█î ┘ê╪º┘╛╪│█î╪î ┘å┘é╪╡╪º┘å ┌⌐╪º ╪¬╪º┘ê╪º┘å)',
        startPage: 110,
        categoryUrdu: '╪║╪╡╪¿',
        description: 'Unlawful seizure of property, damage compensation, restitution, and appreciation of usurped assets.',
      },
      {
        id: 'v9-k4-shufah',
        kitabNumber: 38,
        title: 'Kitab al-ShufΓÇÖah (Pre-emption Rights in Real Estate)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪┤┘ü╪╣╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪┤┘ü╪╣█â (╪¡┘é┘É ╪┤┘ü╪╣█ü ┌⌐█Æ ╪»╪▒╪¼╪º╪¬╪î █ü┘à╪│╪º╪ª█Æ ┘ê ╪┤╪▒█î┌⌐ ╪»╪º╪▒ ┌⌐█Æ ╪¡┘é┘ê┘é)',
        startPage: 215,
        categoryUrdu: '╪┤┘ü╪╣█ü',
        description: 'Pre-emptive purchase rights of co-owners, easement holders, and adjacent property neighbors.',
      },
      {
        id: 'v9-k5-qismah',
        kitabNumber: 39,
        title: 'Kitab al-Qismah (Partition & Division of Co-owned Property)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘é╪│┘à╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘é╪│┘à█â (┘à╪┤╪¬╪▒┌⌐█ü ╪¼╪º╪ª█î╪»╪º╪» ┘ê ┘ê╪▒╪º╪½╪¬ ┌⌐█î ╪¿╪º█ü┘à█î ╪¬┘é╪│█î┘à ┌⌐█Æ ╪º╪╡┘ê┘ä)',
        startPage: 320,
        categoryUrdu: '┘é╪│┘à╪¬',
        description: 'Judicial partition of land, commercial buildings, and joint inherited estates.',
      },
      {
        id: 'v9-k6-muzaraah',
        kitabNumber: 40,
        title: 'Kitab al-MuzaraΓÇÖah wal-Musaqat (Agricultural Sharecropping)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘à╪▓╪º╪▒╪╣╪⌐ ┘ê╪º┘ä┘à╪│╪º┘é╪º╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘à╪▓╪º╪▒╪╣█â ┘ê╪º┘ä┘à╪│╪º┘é╪º╪¬ (╪¿┘╣╪º╪ª█î ┘╛╪▒ ┌⌐╪º╪┤╪¬┌⌐╪º╪▒█î╪î ╪¿╪º╪║╪º╪¬ ┌⌐█î ╪»█î┌⌐┌╛ ╪¿┌╛╪º┘ä ┘ê ┘à╪¡┘å╪¬)',
        startPage: 420,
        categoryUrdu: '┘à╪▓╪º╪▒╪╣╪¬',
        description: 'Sharecropping contracts, harvest distribution, seed provision, and orchard irrigation agreements.',
      },
    ],
  },

  // =========================================================================
  // JILD 10 (434 Pages): Zabaih, Udhiyah, Karahiyah, Jinayat, Wasaya & Faraiz
  // =========================================================================
  {
    id: 'alamgiri-vol-10',
    volumeNumber: 10,
    volumeKey: '10',
    title: 'Fatawa-e-Alamgiri (Jild 10)',
    displayTitle: '╪¼┘ä╪» ╪»█ü┘à (Jild 10)',
    arabicTitle: '╪º┘ä┘ü╪¬╪º┘ê┘ë ╪º┘ä┘ç┘å╪»┘è╪⌐ ΓÇö ╪º┘ä┘à╪¼┘ä╪» ╪º┘ä╪╣╪º╪┤╪▒ (╪º┘ä╪░╪¿╪º╪ª╪¡╪î ╪º┘ä╪ú╪╢╪¡┘è╪⌐╪î ╪º┘ä┘â╪▒╪º┘ç┘è╪⌐╪î ╪º┘ä╪▒┘ç┘å╪î ╪º┘ä╪¼┘å╪º┘è╪º╪¬╪î ╪º┘ä┘ê╪╡╪º┘è╪º ┘ê╪º┘ä┘ü╪▒╪º╪ª╪╢)',
    urduTitle: '┘ü╪¬╪º┘ê█î┘░ ╪╣╪º┘ä┘à┌»█î╪▒█î ΓÇö ╪¼┘ä╪» ╪»█ü┘à (╪º┘ä╪░╪¿╪º╪ª╪¡╪î ╪º┘ä╪º╪╢╪¡█î█â╪î ╪º┘ä┌⌐╪▒╪º█ü█î█â╪î ╪º┘ä╪▒█ü┘å╪î ╪º┘ä╪¼┘å╪º█î╪º╪¬╪î ╪º┘ä┘ê╪╡╪º█î╪º ┘ê╪º┘ä┘ü╪▒╪º╪ª╪╢)',
    author: 'Shaykh Nizamuddin al-Balkhi & Board of 500 Islamic Jurists',
    totalPages: 434,
    totalPrintedPages: 434,
    localPdfUrl: '/pdf/fatawa_alamgiri_vol_10.pdf',
    coverImage: '/library/fatawa-alamgiri/covers/cover_10.webp',
    chaptersCount: 7,
    summaryUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪░╪¿╪º╪ª╪¡ (╪░╪¿╪¡ ┌⌐█Æ ╪┤╪▒╪╣█î ╪º╪╡┘ê┘ä)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪º╪╢╪¡█î█â (┘é╪▒╪¿╪º┘å█î╪î ╪┤╪▒╪º╪ª╪╖╪î ╪╣█î┘ê╪¿)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä┌⌐╪▒╪º█ü█î█â ┘ê╪º┘ä╪º╪│╪¬╪¡╪│╪º┘å (╪¡┘ä╪º┘ä ┘ê ╪¡╪▒╪º┘à╪î ┘ä╪¿╪º╪│╪î ╪ó╪»╪º╪¿┘É ┘à╪╣╪º╪┤╪▒╪¬)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪▒█ü┘å (┌»╪▒┘ê█î ╪▒┌⌐┌╛┘å█Æ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä╪¼┘å╪º█î╪º╪¬ ┘ê╪º┘ä╪»█î╪º╪¬ (┘é╪¬┘ä╪î ╪▓╪«┘à╪î ┘é╪╡╪º╪╡ ┘ê ╪»█î╪¬)╪î ┌⌐╪¬╪º╪¿ ╪º┘ä┘ê╪╡╪º█î╪º (┘ê╪╡█î╪¬ ┌⌐█Æ ╪º╪╡┘ê┘ä) ╪º┘ê╪▒ ┌⌐╪¬╪º╪¿ ╪º┘ä┘ü╪▒╪º╪ª╪╢ (╪╣┘ä┘à┘É ┘à█î╪▒╪º╪½╪î ╪¬╪▒┌⌐█ü ┌⌐█î ╪¬┘é╪│█î┘à)',
    kitabs: [
      {
        id: 'v10-k1-zabaih-udhiyah',
        kitabNumber: 41,
        title: 'Kitab al-ZabaΓÇÖih wal-Udhiyah (Halal Slaughter & Qurbani)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪░╪¿╪º╪ª╪¡ ┘ê╪º┘ä╪ú╪╢╪¡┘è╪⌐',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪░╪¿╪º╪ª╪¡ ┘ê╪º┘ä╪º╪╢╪¡█î█â (╪░╪¿╪¡ ┌⌐█Æ ╪º╪¡┌⌐╪º┘à╪î ╪¡┘ä╪º┘ä ╪¼╪º┘å┘ê╪▒╪î ┘é╪▒╪¿╪º┘å█î ┌⌐█î ╪┤╪▒╪º╪ª╪╖)',
        startPage: 1,
        categoryUrdu: '┘é╪▒╪¿╪º┘å█î ┘ê ╪░╪¿█î╪¡█ü',
        description: 'Rules for Islamic slaughtering, animal criteria, Qurbani sacrifice regulations, and partnership in sacrificial animals.',
      },
      {
        id: 'v10-k2-karahiyah',
        kitabNumber: 42,
        title: 'Kitab al-Karahiyah wal-Istihsan (Permissibility, Ethics & Conduct)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘â╪▒╪º┘ç┘è╪⌐ ┘ê╪º┘ä╪º╪│╪¬╪¡╪│╪º┘å',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┌⌐╪▒╪º█ü█î█â ┘ê╪º┘ä╪º╪│╪¬╪¡╪│╪º┘å (╪¡┘ä╪º┘ä ┘ê ╪¡╪▒╪º┘à╪î ┌⌐┌╛╪º┘å╪º ┘╛█î┘å╪º╪î ┘ä╪¿╪º╪│╪î ┘╛╪▒╪»█ü╪î ╪º╪«┘ä╪º┘é ┘ê ╪ó╪»╪º╪¿┘É ┘à╪╣╪º╪┤╪▒╪¬)',
        startPage: 75,
        categoryUrdu: '┌⌐╪▒╪º█ü█î█ü ┘ê ╪º╪«┘ä╪º┘é',
        description: 'Hanafi compendium on dietary laws, dress code, modesty (Hijab), social etiquettes, and prohibited practices.',
      },
      {
        id: 'v10-k3-rahn',
        kitabNumber: 43,
        title: 'Kitab al-Rahn (Pledges, Mortgages & Collateral)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪▒┘ç┘å',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪▒█ü┘å (┌»╪▒┘ê█î ╪▒┌⌐┌╛┘å█Æ ┌⌐█Æ ╪º╪╡┘ê┘ä╪î ╪▒█ü┘å ╪┤╪»█ü ╪┤█Æ ┌⌐█î ╪¡┘ü╪º╪╕╪¬ ┘ê ┘ü╪▒┘ê╪«╪¬)',
        startPage: 175,
        categoryUrdu: '╪▒█ü┘å',
        description: 'Securing debts with collateral, possession of pledge, and settlement of debts through mortgage assets.',
      },
      {
        id: 'v10-k4-jinayat',
        kitabNumber: 44,
        title: 'Kitab al-Jinayat wal-Diyat (Torts, Homicide, Qisas & Blood Money)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä╪¼┘å╪º┘è╪º╪¬ ┘ê╪º┘ä╪»┘è╪º╪¬',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä╪¼┘å╪º█î╪º╪¬ ┘ê╪º┘ä╪»█î╪º╪¬ (┘é╪╡╪º╪╡╪î ┘é╪¬┘ä┘É ╪«╪╖╪º╪î ╪º╪╣╪╢╪º╪í ┌⌐█Æ ╪▓╪«┘à╪î ╪»█î╪¬ ┘ê ┌⌐┘ü╪º╪▒█ü)',
        startPage: 235,
        categoryUrdu: '╪¼┘å╪º█î╪º╪¬ ┘ê ╪»█î╪¬',
        description: 'Homicide classifications, bodily injuries, retaliatory justice (Qisas), blood-money compensation schedules (Diyah), and atonement.',
      },
      {
        id: 'v10-k5-wasaya',
        kitabNumber: 45,
        title: 'Kitab al-Wasaya (Wills, Bequests & Testaments)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘ê╪╡╪º┘è╪º',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘ê╪╡╪º█î╪º (┘ê╪╡█î╪¬ ┌⌐█Æ ╪º╪▒┌⌐╪º┘å╪î ╪º█î┌⌐ ╪¬█ü╪º╪ª█î ┌⌐█î ╪¡╪»╪î ┘ê╪╡█î ┌⌐█Æ ╪º╪«╪¬█î╪º╪▒╪º╪¬)',
        startPage: 320,
        categoryUrdu: '┘ê╪╡╪º█î╪º',
        description: 'Bequests, one-third estate limit (Thuluth), executor responsibilities, and invalid testamentary dispositions.',
      },
      {
        id: 'v10-k6-faraiz',
        kitabNumber: 46,
        title: 'Kitab al-FaraΓÇÖid (Islamic Inheritance & Estate Distribution)',
        titleArabic: '┘â╪¬╪º╪¿ ╪º┘ä┘ü╪▒╪º╪ª╪╢',
        titleUrdu: '┌⌐╪¬╪º╪¿ ╪º┘ä┘ü╪▒╪º╪ª╪╢ (╪╣┘ä┘à┘É ┘à█î╪▒╪º╪½╪î ╪░┘ê█î ╪º┘ä┘ü╪▒┘ê╪╢╪î ╪╣╪╡╪¿╪º╪¬╪î ╪░┘ê█î ╪º┘ä╪º╪▒╪¡╪º┘à╪î ╪¡╪│╪º╪¿┘É ╪¬╪▒┌⌐█ü)',
        startPage: 375,
        categoryUrdu: '┘à█î╪▒╪º╪½ ┘ê ┘ü╪▒╪º╪ª╪╢',
        description: 'Mathematical allocation of shares: primary heirs (Zawil Furood), agnates (Asabah), distant kindred, and estate settlement.',
      },
    ],
  },
];

/**
 * Get volume metadata by volume number (1 to 10)
 */
export function getFatawaAlamgiriVolume(volNum: number): FatawaAlamgiriVolume {
  const found = FATAWA_ALAMGIRI_VOLUMES.find((v) => v.volumeNumber === volNum);
  return found || FATAWA_ALAMGIRI_VOLUMES[0];
}

/**
 * Get all 10 volumes list
 */
export function getAllFatawaAlamgiriVolumes(): FatawaAlamgiriVolume[] {
  return FATAWA_ALAMGIRI_VOLUMES;
}

/**
 * Get Kitab / Table of Contents items for a specific volume
 */
export function getFatawaAlamgiriKitabs(volNum: number): FatawaAlamgiriKitabItem[] {
  const vol = getFatawaAlamgiriVolume(volNum);
  return vol.kitabs;
}
