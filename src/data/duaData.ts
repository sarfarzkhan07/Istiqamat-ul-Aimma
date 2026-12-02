export interface DuaItem {
  id: string;
  section: 'namaz-ke-baad' | 'qurani-duain' | 'durood-e-taj';
  number?: number;
  title: string;
  arabic: string;
  arabicParagraphs?: string[];
  transliteration?: string;
  transliterationParagraphs?: string[];
  reference: string;
  surahName?: string;
  ayahReference?: string;
  urduTranslation?: string;
  urduParagraphs?: string[];
  englishTranslation?: string;
  englishParagraphs?: string[];
  audioUrl?: string;
}

export interface DuaSectionMeta {
  id: 'all' | 'namaz-ke-baad' | 'qurani-duain' | 'durood-e-taj';
  title: string;
  arabicTitle: string;
  count: number;
}

// SECTION: DUROOD-E-TAJ (درود تاج شریف)
export const DUROOD_E_TAJ_ITEM: DuaItem = {
  id: 'durood-e-taj',
  section: 'durood-e-taj',
  title: 'Durood-e-Taj (درود تاج شریف)',
  arabic:
    'اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا وَمَوْلَانَا مُحَمَّدٍ ❁ صَاحِبِ التَّاجِ وَالْمِعْرَاجِ وَالْبُرَاقِ وَالْعَلَمِ ❁ دَافِعِ الْبَلَاءِ وَالْوَبَاءِ وَالْقَحْطِ وَالْمَرَضِ وَالْأَلَمِ ❁ اِسْمُهُ مَكْتُوبٌ مَرْفُوعٌ مَشْفُوعٌ مَنْقُوشٌ فِي اللَّوْحِ وَالْقَلَمِ ❁ سَيِّدِ الْعَرَبِ وَالْعَجَمِ ❁ جِسْمُهُ مُقَدَّسٌ مُعَطَّرٌ مُطَهَّرٌ مُنَوَّرٌ فِي الْبَيْتِ وَالْحَرَمِ ❁ شَمْسِ الضُّحَى ❁ بَدْرِ الدُّجَى ❁ صَدْرِ الْعُلَى ❁ نُورِ الْهُدَى ❁ كَهْفِ الْوَرَى ❁ مِصْبَاحِ الظُّلَمِ ❁ جَمِيلِ الشِّيَمِ ❁ شَفِيعِ الْأُمَمِ ❁ صَاحِبِ الْجُودِ وَالْكَرَمِ ❁ وَاللَّهُ عَاصِمُهُ ❁ وَجِبْرِيلُ خَادِمُهُ ❁ وَالْبُرَاقُ مَرْكَبُهُ ❁ وَالْمِعْرَاجُ سَفَرُهُ ❁ وَسِدْرَتُ الْمُنْتَهَى مَقَامُهُ ❁ وَقَابَ قَوْسَيْنِ مَطْلُوبُهُ ❁ وَالْمَطْلُوبُ مَقْصُودُهُ ❁ وَالْمَقْصُودُ مَوْجُودُهُ ❁ سَيِّدِ الْمُرْسَلِينَ ❁ خَاتِمِ النَّبِيِّينَ ❁ شَفِيعِ الْمُذْنِبِينَ ❁ أَنِيسِ الْغَرِيبِينَ ❁ رَحْمَةٍ لِلْعَالَمِينَ ❁ رَاحَةِ الْعَاشِقِينَ ❁ مُرَادِ الْمُشْتَاقِينَ ❁ شَمْسِ الْعَارِفِينَ ❁ سِرَاجِ السَّالِكِينَ ❁ مِصْبَاحِ الْمُقَرَّبِينَ ❁ مُحِبِّ الْفُقَرَاءِ وَالْغُرَبَاءِ وَالْمَسَاكِينِ ❁ سَيِّدِ الثَّقَلَيْنِ ❁ نَبِيِّ الْحَرَمَيْنِ ❁ إِمَامِ الْقِبْلَتَيْنِ ❁ وَسِيلَتِنَا فِي الدَّارَيْنِ ❁ صَاحِبِ قَابَ قَوْسَيْنِ ❁ مَحْبُوبِ رَبِّ الْمَشْرِقَيْنِ وَالْمَغْرِبَيْنِ ❁ جَدِّ الْحَسَنِ وَالْحُسَيْنِ ❁ مَوْلَانَا وَمَوْلَى الثَّقَلَيْنِ ❁ أَبِي الْقَاسِمِ مُحَمَّدِ بْنِ عَبْدِ اللَّهِ ❁ نُورٍ مِنْ نُورِ اللَّهِ ❁ يَا أَيُّهَا الْمُشْتَاقُونَ بِنُورِ جَمَالِهِ ❁ صَلُّوا عَلَيْهِ وَآلِهِ وَأَصْحَابِهِ وَسَلِّمُوا تَسْلِيمًا ❁',
  arabicParagraphs: [
    'اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا وَمَوْلَانَا مُحَمَّدٍ ❁ صَاحِبِ التَّاجِ وَالْمِعْرَاجِ وَالْبُرَاقِ وَالْعَلَمِ ❁ دَافِعِ الْبَلَاءِ وَالْوَبَاءِ وَالْقَحْطِ وَالْمَرَضِ وَالْأَلَمِ ❁ اِسْمُهُ مَكْتُوبٌ مَرْفُوعٌ مَشْفُوعٌ مَنْقُوشٌ فِي اللَّوْحِ وَالْقَلَمِ ❁ سَيِّدِ الْعَرَبِ وَالْعَجَمِ ❁ جِسْمُهُ مُقَدَّسٌ مُعَطَّرٌ مُطَهَّرٌ مُنَوَّرٌ فِي الْبَيْتِ وَالْحَرَمِ ❁',
    'شَمْسِ الضُّحَى ❁ بَدْرِ الدُّجَى ❁ صَدْرِ الْعُلَى ❁ نُورِ الْهُدَى ❁ كَهْفِ الْوَرَى ❁ مِصْبَاحِ الظُّلَمِ ❁ جَمِيلِ الشِّيَمِ ❁ شَفِيعِ الْأُمَمِ ❁ صَاحِبِ الْجُودِ وَالْكَرَمِ ❁ وَاللَّهُ عَاصِمُهُ ❁ وَجِبْرِيلُ خَادِمُهُ ❁ وَالْبُرَاقُ مَرْكَبُهُ ❁ وَالْمِعْرَاجُ سَفَرُهُ ❁ وَسِدْرَتُ الْمُنْتَهَى مَقَامُهُ ❁ وَقَابَ قَوْسَيْنِ مَطْلُوبُهُ ❁ وَالْمَطْلُوبُ مَقْصُودُهُ ❁ وَالْمَقْصُودُ مَوْجُودُهُ ❁',
    'سَيِّدِ الْمُرْسَلِينَ ❁ خَاتِمِ النَّبِيِّينَ ❁ شَفِيعِ الْمُذْنِبِينَ ❁ أَنِيسِ الْغَرِيبِينَ ❁ رَحْمَةٍ لِلْعَالَمِينَ ❁ رَاحَةِ الْعَاشِقِينَ ❁ مُرَادِ الْمُشْتَاقِينَ ❁ شَمْسِ الْعَارِفِينَ ❁ سِرَاجِ السَّالِكِينَ ❁ مِصْبَاحِ الْمُقَرَّبِينَ ❁ مُحِبِّ الْفُقَرَاءِ وَالْغُرَبَاءِ وَالْمَسَاكِينِ ❁',
    'سَيِّدِ الثَّقَلَيْنِ ❁ نَبِيِّ الْحَرَمَيْنِ ❁ إِمَامِ الْقِبْلَتَيْنِ ❁ وَسِيلَتِنَا فِي الدَّارَيْنِ ❁ صَاحِبِ قَابَ قَوْسَيْنِ ❁ مَحْبُوبِ رَبِّ الْمَشْرِقَيْنِ وَالْمَغْرِبَيْنِ ❁ جَدِّ الْحَسَنِ وَالْحُسَيْنِ ❁ مَوْلَانَا وَمَوْلَى الثَّقَلَيْنِ ❁ أَبِي الْقَاسِمِ مُحَمَّدِ بْنِ عَبْدِ اللَّهِ ❁ نُورٍ مِنْ نُورِ اللَّهِ ❁ يَا أَيُّهَا الْمُشْتَاقُونَ بِنُورِ جَمَالِهِ ❁ صَلُّوا عَلَيْهِ وَآلِهِ وَأَصْحَابِهِ وَسَلِّمُوا تَسْلِيمًا ❁',
  ],
  transliteration:
    'Allāhumma ṣalli ʿalā sayyidinā wa-mawlānā Muḥammadin, ṣāḥibi t-tāji wa-l-Miʿrāji wa-l-Burāqi wa-l-ʿalami, dāfiʿi l-balā’i wa-l-wabā’i wa-l-qaḥṭi wa-l-maraḍi wa-l-alami, smuhu maktūbun marfūʿun mashfūʿun manqūshun fī l-lawḥi wa-l-qalami, sayyidi l-ʿarabi wa-l-ʿajami, jismuhu muqaddasun muʿaṭṭarun muṭahharun munawwarun fī l-bayti wa-l-ḥarami, shamsi ḍ-ḍuḥā, badri d-dujā, ṣadri l-ʿulā, nūri l-hudā, kahfi l-warā, miṣbāḥi ẓ-ẓulami, jamīli sh-shiyami, shafīʿi l-umami, ṣāḥibi l-jūdi wa-l-karami, wa-Llāhu ʿĀṣimuhu, wa-Jibrīlu khādimuhu, wa-l-Burāqu markabuhu, wa-l-Miʿrāju safaruhu, wa-Sidratu l-Muntahā maqāmuhu, wa-qāba qawsayni maṭlūbuhu, wa-l-maṭlūbu maqṣūduhu, wa-l-maqṣūdu mawjūduhu, sayyidi l-mursalīna, khātimi n-nabiyyīna, shafīʿi l-mudhnibīna, anīsi l-gharībīna, raḥmatin li-l-ʿālamīna, rāḥati l-ʿāshiqīna, murādi l-mushtāqīna, shamsi l-ʿārifīna, sirāji s-sālikīna, miṣbāḥi l-muqarrabīna, muḥibbi l-fuqarā’i wa-l-ghurabā’i wa-l-masākīni, sayyidi th-thaqalayni, nabiyyi l-ḥaramayni, imāmi l-qiblatayni, wasīlatinā fī d-dārayni, ṣāḥibi qāba qawsayni, maḥbūbi Rabbi l-mashriqayni wa-l-maghribayni, jaddi l-Ḥasani wa-l-Ḥusayni, mawlānā wa-mawlā th-thaqalayni, Abī l-Qāsimi Muḥammadi bni ʿAbdi Llāhi, nūrin min nūri Llāhi, yā ayyuhā l-mushtāqūna bi-nūri jamālihi, ṣallū ʿalayhi wa-ālihi wa-aṣḥābihi wa-sallimū taslīmā.',
  transliterationParagraphs: [
    'Allāhumma ṣalli ʿalā sayyidinā wa-mawlānā Muḥammadin, ṣāḥibi t-tāji wa-l-Miʿrāji wa-l-Burāqi wa-l-ʿalami, dāfiʿi l-balā’i wa-l-wabā’i wa-l-qaḥṭi wa-l-maraḍi wa-l-alami, smuhu maktūbun marfūʿun mashfūʿun manqūshun fī l-lawḥi wa-l-qalami, sayyidi l-ʿarabi wa-l-ʿajami, jismuhu muqaddasun muʿaṭṭarun muṭahharun munawwarun fī l-bayti wa-l-ḥarami,',
    'shamsi ḍ-ḍuḥā, badri d-dujā, ṣadri l-ʿulā, nūri l-hudā, kahfi l-warā, miṣbāḥi ẓ-ẓulami, jamīli sh-shiyami, shafīʿi l-umami, ṣāḥibi l-jūdi wa-l-karami, wa-Llāhu ʿĀṣimuhu, wa-Jibrīlu khādimuhu, wa-l-Burāqu markabuhu, wa-l-Miʿrāju safaruhu, wa-Sidratu l-Muntahā maqāmuhu, wa-qāba qawsayni maṭlūbuhu, wa-l-maṭlūbu maqṣūduhu, wa-l-maqṣūdu mawjūduhu,',
    'sayyidi l-mursalīna, khātimi n-nabiyyīna, shafīʿi l-mudhnibīna, anīsi l-gharībīna, raḥmatin li-l-ʿālamīna, rāḥati l-ʿāshiqīna, murādi l-mushtāqīna, shamsi l-ʿārifīna, sirāji s-sālikīna, miṣbāḥi l-muqarrabīna, muḥibbi l-fuqarā’i wa-l-ghurabā’i wa-l-masākīni,',
    'sayyidi th-thaqalayni, nabiyyi l-ḥaramayni, imāmi l-qiblatayni, wasīlatinā fī d-dārayni, ṣāḥibi qāba qawsayni, maḥbūbi Rabbi l-mashriqayni wa-l-maghribayni, jaddi l-Ḥasani wa-l-Ḥusayni, mawlānā wa-mawlā th-thaqalayni, Abī l-Qāsimi Muḥammadi bni ʿAbdi Llāhi, nūrin min nūri Llāhi, yā ayyuhā l-mushtāqūna bi-nūri jamālihi, ṣallū ʿalayhi wa-ālihi wa-aṣḥābihi wa-sallimū taslīmā.',
  ],
  reference: 'Authentic Salawat - Durood-e-Taj Shareef',
  urduTranslation:
    'اے اللہ! درود بھیج ہمارے سردار اور آقا حضرت محمد مصطفیٰ ﷺ پر، جو تاج، معراج، براق اور پرچم کے مالک ہیں، جو بلا، وبا، قحط، بیماری اور درد کو دور کرنے والے ہیں۔ آپ کا مبارک نام لوح و قلم میں لکھا ہوا، بلند، شفاعت کرنے والا اور منقوش ہے۔ آپ عرب و عجم کے سردار ہیں۔ آپ کا مبارک جسم بیت اللہ اور حرم میں مقدس، معطر، پاکیزہ اور روشن ہے۔ آپ چاشت کے سورج، تاریکیوں کے چودھویں کے چاند، بلندیوں کے صدر، ہدایت کے نور، مخلوق کی پناہ گاہ، اندھیروں کے چراغ، خوبصورت خصلتوں والے، امتوں کے شفیع اور جود و کرم کے مالک ہیں۔ اللہ تعالیٰ آپ کا نگہبان، حضرت جبرائیل علیہ السلام آپ کے خادم، براق آپ کی سواری، معراج آپ کا سفر، سدرۃ المنتہیٰ آپ کا مقام، قاب قوسین آپ کا مطلوب، مطلوب ہی آپ کا مقصد، اور مقصد ہی آپ کا حاصل ہے۔ آپ تمام رسولوں کے سردار، خاتم النبیین، گنہگاروں کے شفیع، پردیسیوں کے مونس و غمخوار، تمام جہانوں کے لیے رحمت، عاشقوں کے دل کا سکون، مشتاقوں کی مراد، عارفوں کے سورج، سالکوں کے چراغ، مقربین کی شمع، اور فقراء، غرباء اور مساکین سے محبت فرمانے والے ہیں۔ آپ دونوں جہانوں کے سردار، حرمین شریفین کے نبی، دونوں قبلوں کے امام، دونوں جہانوں میں ہمارے وسیلہ، قاب قوسین کے مالک، دونوں مشرقوں اور دونوں مغربوں کے رب کے محبوب، امام حسن اور امام حسین رضی اللہ عنہما کے نانا جان، ہمارے اور جن و انس کے آقا، ابو القاسم حضرت محمد بن عبداللہ ﷺ ہیں جو اللہ کے نور سے نور ہیں۔ اے آپ کے حسن و جمال کے نور کے مشتاقو! آپ پر اور آپ کی آل و اصحاب پر خوب درود و سلام بھیجو۔',
  urduParagraphs: [
    'اے اللہ! درود بھیج ہمارے سردار اور آقا حضرت محمد مصطفیٰ ﷺ پر، جو تاج، معراج، براق اور پرچم کے مالک ہیں، جو بلا، وبا، قحط، بیماری اور درد کو دور کرنے والے ہیں۔ آپ کا مبارک نام لوح و قلم میں لکھا ہوا، بلند، شفاعت کرنے والا اور منقوش ہے۔ آپ عرب و عجم کے سردار ہیں۔ آپ کا مبارک جسم بیت اللہ اور حرم میں مقدس، معطر، پاکیزہ اور روشن ہے۔',
    'آپ چاشت کے سورج، تاریکیوں کے چودھویں کے چاند، بلندیوں کے صدر، ہدایت کے نور، مخلوق کی پناہ گاہ، اندھیروں کے چراغ، خوبصورت خصلتوں والے، امتوں کے شفیع اور جود و کرم کے مالک ہیں۔ اللہ تعالیٰ آپ کا نگہبان، حضرت جبرائیل علیہ السلام آپ کے خادم، براق آپ کی سواری، معراج آپ کا سفر، سدرۃ المنتہیٰ آپ کا مقام، قاب قوسین آپ کا مطلوب، مطلوب ہی آپ کا مقصد، اور مقصد ہی آپ کا حاصل ہے۔',
    'آپ تمام رسولوں کے سردار، خاتم النبیین، گنہگاروں کے شفیع، پردیسیوں کے مونس و غمخوار، تمام جہانوں کے لیے رحمت، عاشقوں کے دل کا سکون، مشتاقوں کی مراد، عارفوں کے سورج، سالکوں کے چراغ، مقربین کی شمع، اور فقراء، غرباء اور مساکین سے محبت فرمانے والے ہیں۔',
    'آپ دونوں جہانوں کے سردار، حرمین شریفین کے نبی، دونوں قبلوں کے امام، دونوں جہانوں میں ہمارے وسیلہ، قاب قوسین کے مالک، دونوں مشرقوں اور دونوں مغربوں کے رب کے محبوب، امام حسن اور امام حسین رضی اللہ عنہما کے نانا جان، ہمارے اور جن و انس کے آقا، ابو القاسم حضرت محمد بن عبداللہ ﷺ ہیں جو اللہ کے نور سے نور ہیں۔ اے آپ کے حسن و جمال کے نور کے مشتاقو! آپ پر اور آپ کی آل و اصحاب پر خوب درود و سلام بھیجو۔',
  ],
  englishTranslation:
    'O Allah, send prayers upon our master and patron Muhammad, the bearer of the crown, the Mi’raj, the Buraq and the banner, the repeller of affliction, epidemics, drought, illness and pain. His name is inscribed, exalted, paired [with Allah’s name], and engraved upon the Preserved Tablet and the Pen. The master of the Arabs and the non-Arabs, whose body is sanctified, perfumed, purified and illumined in the Sacred House and the Sacred Sanctuary. He is the sun of the morning brightness, the full moon of the dark night, the foremost in exalted rank, the light of guidance, the refuge of creation, the lamp amid the darkness. He is of beautiful character, the intercessor for all nations, the possessor of munificence and generosity. Allah is his Protector, Jibril his servant, the Buraq his mount, the Mi’raj his voyage, the Lote Tree of the Uttermost Boundary his station, and two bows’ length is what he seeks. What he seeks is his aim, and what he aims for, he finds. He is the master of the Messengers, the Seal of the Prophets, the intercessor for sinners, the companion of strangers, a mercy to the worlds, the comfort of those who love, the cherished desire of those who long for him, the sun of those who truly know Allah, the lamp of those who tread the spiritual path, the lantern of those brought near to Allah, the lover of the poor, the strangers and the destitute. He is the master of the two weighty communities, humankind and jinn, the Prophet of the Two Sanctuaries, the imam of the Two Qiblas, our means in both abodes, the one who reached two bows’ length, the beloved of the Lord of the two Easts and the two Wests, the grandfather of Hasan and Husayn, our master and the master of humankind and jinn, Abu al-Qasim, Muhammad ibn Abdullah, a light from the Light of Allah. O you who long for the light of his beauty, send abundant prayers and peace upon him, his Family and his Companions.',
  englishParagraphs: [
    'O Allah, send prayers upon our master and patron Muhammad, the bearer of the crown, the Mi’raj, the Buraq and the banner, the repeller of affliction, epidemics, drought, illness and pain. His name is inscribed, exalted, paired [with Allah’s name], and engraved upon the Preserved Tablet and the Pen. The master of the Arabs and the non-Arabs, whose body is sanctified, perfumed, purified and illumined in the Sacred House and the Sacred Sanctuary.',
    'He is the sun of the morning brightness, the full moon of the dark night, the foremost in exalted rank, the light of guidance, the refuge of creation, the lamp amid the darkness. He is of beautiful character, the intercessor for all nations, the possessor of munificence and generosity. Allah is his Protector, Jibril his servant, the Buraq his mount, the Mi’raj his voyage, the Lote Tree of the Uttermost Boundary his station, and two bows’ length is what he seeks. What he seeks is his aim, and what he aims for, he finds.',
    'He is the master of the Messengers, the Seal of the Prophets, the intercessor for sinners, the companion of strangers, a mercy to the worlds, the comfort of those who love, the cherished desire of those who long for him, the sun of those who truly know Allah, the lamp of those who tread the spiritual path, the lantern of those brought near to Allah, the lover of the poor, the strangers and the destitute.',
    'He is the master of the two weighty communities, humankind and jinn, the Prophet of the Two Sanctuaries, the imam of the Two Qiblas, our means in both abodes, the one who reached two bows’ length, the beloved of the Lord of the two Easts and the two Wests, the grandfather of Hasan and Husayn, our master and the master of humankind and jinn, Abu al-Qasim, Muhammad ibn Abdullah, a light from the Light of Allah. O you who long for the light of his beauty, send abundant prayers and peace upon him, his Family and his Companions.',
  ],
  audioUrl: '/audio/durood/durood_e_taj.mp3',
};

// SECTION 1 - NAMAZ KE BAAD KI DUA
export const NAMAZ_KE_BAAD_DUA: DuaItem = {
  id: 'dua-namaz-baad-1',
  section: 'namaz-ke-baad',
  title: 'Namaz Ke Baad Ki Dua',
  arabic:
    'اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، وَإِلَيْكَ يَرْجِعُ السَّلَامُ، أَدْخِلْنَا دَارَ السَّلَامِ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ، يَا ذَا الْجَلَالِ وَالْإِكْرَامِ، اللَّهُمَّ رَبَّنَا سَمِعْنَا وَأَطَعْنَا، غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ، بِرَحْمَتِكَ يَا أَرْحَمَ الرَّاحِمِينَ.',
  reference: 'Namaz ke baad ki Masnoon Dua',
};

// SECTION 2 - 20 QURANI DUAIN (Verified from Authoritative Tanzil Uthmani Text)
export const QURANI_DUAS: DuaItem[] = [
  {
    id: 'qurani-dua-1',
    section: 'qurani-duain',
    number: 1,
    title: 'Rabbana Atina Fid-Dunya',
    arabic:
      'رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةًۭ وَفِى ٱلْءَاخِرَةِ حَسَنَةًۭ وَقِنَا عَذَابَ ٱلنَّارِ',
    reference: 'Surah Al-Baqarah - 2:201',
    surahName: 'Surah Al-Baqarah',
    ayahReference: '2:201',
  },
  {
    id: 'qurani-dua-2',
    section: 'qurani-duain',
    number: 2,
    title: 'Rabbana Afrigh Alayna Sabran',
    arabic:
      'رَبَّنَآ أَفْرِغْ عَلَيْنَا صَبْرًۭا وَثَبِّتْ أَقْدَامَنَا وَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ',
    reference: 'Surah Al-Baqarah - 2:250',
    surahName: 'Surah Al-Baqarah',
    ayahReference: '2:250',
  },
  {
    id: 'qurani-dua-3',
    section: 'qurani-duain',
    number: 3,
    title: "Rabbana La Tu'akhidhna",
    arabic:
      'رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًۭا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ',
    reference: 'Surah Al-Baqarah - 2:286',
    surahName: 'Surah Al-Baqarah',
    ayahReference: '2:286',
  },
  {
    id: 'qurani-dua-4',
    section: 'qurani-duain',
    number: 4,
    title: 'Rabbana La Tuzigh Qulubana',
    arabic:
      'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ ٱلْوَهَّابُ',
    reference: 'Surah Aal-e-Imran - 3:8',
    surahName: 'Surah Aal-e-Imran',
    ayahReference: '3:8',
  },
  {
    id: 'qurani-dua-5',
    section: 'qurani-duain',
    number: 5,
    title: 'Rabbana Innana Amanna',
    arabic:
      'رَبَّنَآ إِنَّنَآ ءَامَنَّا فَٱغْفِرْ لَنَا ذُنُوبَنَا وَقِنَا عَذَابَ ٱلنَّارِ',
    reference: 'Surah Aal-e-Imran - 3:16',
    surahName: 'Surah Aal-e-Imran',
    ayahReference: '3:16',
  },
  {
    id: 'qurani-dua-6',
    section: 'qurani-duain',
    number: 6,
    title: 'Rabbana Amanna Bima Anzalta',
    arabic:
      'رَبَّنَآ ءَامَنَّا بِمَآ أَنزَلْتَ وَٱتَّبَعْنَا ٱلرَّسُولَ فَٱكْتُبْنَا مَعَ ٱلشَّٰهِدِينَ',
    reference: 'Surah Aal-e-Imran - 3:53',
    surahName: 'Surah Aal-e-Imran',
    ayahReference: '3:53',
  },
  {
    id: 'qurani-dua-7',
    section: 'qurani-duain',
    number: 7,
    title: 'Rabbana Ighfir Lana',
    arabic:
      'رَبَّنَا ٱغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِىٓ أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ',
    reference: 'Surah Aal-e-Imran - 3:147',
    surahName: 'Surah Aal-e-Imran',
    ayahReference: '3:147',
  },
  {
    id: 'qurani-dua-8',
    section: 'qurani-duain',
    number: 8,
    title: 'Rabbana Ma Khalaqta',
    arabic:
      'رَبَّنَا مَا خَلَقْتَ هَٰذَا بَٰطِلًۭا سُبْحَٰنَكَ فَقِنَا عَذَابَ ٱلنَّارِ',
    reference: 'Surah Aal-e-Imran - 3:191',
    surahName: 'Surah Aal-e-Imran',
    ayahReference: '3:191',
  },
  {
    id: 'qurani-dua-9',
    section: 'qurani-duain',
    number: 9,
    title: "Rabbana Innana Sami'na",
    arabic:
      'رَّبَّنَآ إِنَّنَا سَمِعْنَا مُنَادِيًۭا يُنَادِى لِلْإِيمَٰنِ أَنْ ءَامِنُوا۟ بِرَبِّكُمْ فَـَٔامَنَّا ۚ رَبَّنَا فَٱغْفِرْ لَنَا ذُنُوبَنَا وَكَفِّرْ عَنَّا سَيِّـَٔاتِنَا وَتَوَفَّنَا مَعَ ٱلْأَبْرَارِ ۦ رَبَّنَا وَءَاتِنَا مَا وَعَدتَّنَا عَلَىٰ رُسُلِكَ وَلَا تُخْزِنَا يَوْمَ ٱلْقِيَٰمَةِ ۗ إِنَّكَ لَا تُخْلِفُ ٱلْمِيعَادَ',
    reference: 'Surah Aal-e-Imran - 3:193–194',
    surahName: 'Surah Aal-e-Imran',
    ayahReference: '3:193–194',
  },
  {
    id: 'qurani-dua-10',
    section: 'qurani-duain',
    number: 10,
    title: "Rabbana La Taj'alna",
    arabic:
      'رَبَّنَا لَا تَجْعَلْنَا مَعَ ٱلْقَوْمِ ٱلظَّٰلِمِينَ',
    reference: "Surah Al-A'raf - 7:47",
    surahName: "Surah Al-A'raf",
    ayahReference: '7:47',
  },
  {
    id: 'qurani-dua-11',
    section: 'qurani-duain',
    number: 11,
    title: 'Rabbana Zalamna Anfusana',
    arabic:
      'رَبَّنَا ظَلَمْنَآ أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ ٱلْخَٰسِرِينَ',
    reference: "Surah Al-A'raf - 7:23",
    surahName: "Surah Al-A'raf",
    ayahReference: '7:23',
  },
  {
    id: 'qurani-dua-12',
    section: 'qurani-duain',
    number: 12,
    title: 'Rabbana Afrigh Alayna Sabran',
    arabic:
      'رَبَّنَآ أَفْرِغْ عَلَيْنَا صَبْرًۭا وَتَوَفَّنَا مُسْلِمِينَ',
    reference: "Surah Al-A'raf - 7:126",
    surahName: "Surah Al-A'raf",
    ayahReference: '7:126',
  },
  {
    id: 'qurani-dua-13',
    section: 'qurani-duain',
    number: 13,
    title: 'Rabbana Alayka Tawakkalna',
    arabic:
      'رَّبَّنَا عَلَيْكَ تَوَكَّلْنَا وَإِلَيْكَ أَنَبْنَا وَإِلَيْكَ ٱلْمَصِيرُ',
    reference: 'Surah Al-Mumtahanah - 60:4',
    surahName: 'Surah Al-Mumtahanah',
    ayahReference: '60:4',
  },
  {
    id: 'qurani-dua-14',
    section: 'qurani-duain',
    number: 14,
    title: "Rabbana La Taj'alna Fitnatan",
    arabic:
      'رَبَّنَا لَا تَجْعَلْنَا فِتْنَةًۭ لِّلَّذِينَ كَفَرُوا۟ وَٱغْفِرْ لَنَا رَبَّنَآ ۖ إِنَّكَ أَنتَ ٱلْعَزِيزُ ٱلْحَكِيمُ',
    reference: 'Surah Al-Mumtahanah - 60:5',
    surahName: 'Surah Al-Mumtahanah',
    ayahReference: '60:5',
  },
  {
    id: 'qurani-dua-15',
    section: 'qurani-duain',
    number: 15,
    title: 'Rabbana Hab Lana Min Azwajina',
    arabic:
      'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَٰجِنَا وَذُرِّيَّٰتِنَا قُرَّةَ أَعْيُنٍۢ وَٱجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    reference: 'Surah Al-Furqan - 25:74',
    surahName: 'Surah Al-Furqan',
    ayahReference: '25:74',
  },
  {
    id: 'qurani-dua-16',
    section: 'qurani-duain',
    number: 16,
    title: 'Rabbana Isrif Anna Adhaba Jahannam',
    arabic:
      'رَبَّنَا ٱصْرِفْ عَنَّا عَذَابَ جَهَنَّمَ ۖ إِنَّ عَذَابَهَا كَانَ غَرَامًا ۦ إِنَّهَا سَآءَتْ مُسْتَقَرًّۭا وَمُقَامًۭا',
    reference: 'Surah Al-Furqan - 25:65–66',
    surahName: 'Surah Al-Furqan',
    ayahReference: '25:65–66',
  },
  {
    id: 'qurani-dua-17',
    section: 'qurani-duain',
    number: 17,
    title: 'Rabbana Atina Min Ladunka',
    arabic:
      'رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةًۭ وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًۭا',
    reference: 'Surah Al-Kahf - 18:10',
    surahName: 'Surah Al-Kahf',
    ayahReference: '18:10',
  },
  {
    id: 'qurani-dua-18',
    section: 'qurani-duain',
    number: 18,
    title: 'Rabbana Ighfir Lana Wa Li Ikhwanina',
    arabic:
      'رَبَّنَا ٱغْفِرْ لَنَا وَلِإِخْوَٰنِنَا ٱلَّذِينَ سَبَقُونَا بِٱلْإِيمَٰنِ وَلَا تَجْعَلْ فِى قُلُوبِنَا غِلًّۭا لِّلَّذِينَ ءَامَنُوا۟ رَبَّنَآ إِنَّكَ رَءُوفٌۭ رَّحِيمٌ',
    reference: 'Surah Al-Hashr - 59:10',
    surahName: 'Surah Al-Hashr',
    ayahReference: '59:10',
  },
  {
    id: 'qurani-dua-19',
    section: 'qurani-duain',
    number: 19,
    title: 'Rabbana Waghfir Li Walidayya',
    arabic:
      'رَبَّنَا ٱغْفِرْ لِى وَلِوَٰلِدَىَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ ٱلْحِسَابُ',
    reference: 'Surah Ibrahim - 14:41',
    surahName: 'Surah Ibrahim',
    ayahReference: '14:41',
  },
  {
    id: 'qurani-dua-20',
    section: 'qurani-duain',
    number: 20,
    title: 'Rabbana Wa Adkhilhum Jannati Adn',
    arabic:
      'رَبَّنَا وَأَدْخِلْهُمْ جَنَّٰتِ عَدْنٍ ٱلَّتِى وَعَدتَّهُمْ وَمَن صَلَحَ مِنْ ءَابَآئِهِمْ وَأَزْوَٰجِهِمْ وَذُرِّيَّٰتِهِمْ ۚ إِنَّكَ أَنتَ ٱلْعَزِيزُ ٱلْحَكِيمُ ۦ وَقِهِمُ ٱلسَّيِّـَٔاتِ ۚ وَمَن تَقِ ٱلسَّيِّـَٔاتِ يَوْمَئِذٍۢ فَقَدْ رَحِمْتَهُۥ ۚ وَذَٰلِكَ هُوَ ٱلْفَوْزُ ٱلْعَظِيمُ',
    reference: 'Surah Ghafir - 40:8–9',
    surahName: 'Surah Ghafir',
    ayahReference: '40:8–9',
  },
];

// All verified Duas in total (22 Duas: 1 Masnoon + 1 Durood-e-Taj + 20 Qurani)
export const ALL_DUAS: DuaItem[] = [NAMAZ_KE_BAAD_DUA, DUROOD_E_TAJ_ITEM, ...QURANI_DUAS];

export const DUA_SECTIONS: DuaSectionMeta[] = [
  {
    id: 'all',
    title: 'All Duas',
    arabicTitle: 'جميع الأدعية',
    count: ALL_DUAS.length,
  },
  {
    id: 'durood-e-taj',
    title: 'Durood-e-Taj',
    arabicTitle: 'درود تاج شریف',
    count: 1,
  },
  {
    id: 'namaz-ke-baad',
    title: 'Namaz Ke Baad Ki Dua',
    arabicTitle: 'دعاء ما بعد الصلاة',
    count: 1,
  },
  {
    id: 'qurani-duain',
    title: '20 Qurani Duain',
    arabicTitle: '٢٠ دعاء قرآني',
    count: QURANI_DUAS.length,
  },
];
