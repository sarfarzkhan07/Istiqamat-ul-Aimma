import type { BlogPost } from './types';

export const AUTHOR = {
  name: 'Istiqamat ul Aimma Team',
  bio: 'The team behind Istiqamat ul Aimma, a web app for prayer times, Quran recitation, Azkar and a Hadith library.',
};

export const posts: BlogPost[] = [
  {
    slug: 'surah-mulk-benefits',
    title: 'Surah Mulk Benefits and Hadith',
    headline: 'Benefits of Surah Mulk: What the Hadith Say',
    description: 'Learn the benefits of Surah Mulk with hadith sources, how to recite it at night, and how to build the habit. Read and listen to it on our Surah Mulk page.',
    primaryKeyword: 'surah mulk benefits',
    status: 'published',
    datePublished: '2026-12-22',
    dateModified: '2026-12-22',
    author: AUTHOR,
    directAnswer: 'According to a hadith recorded by Imam Tirmidhi, who described it as hasan, Surah Mulk is a surah of thirty verses that intercedes for its reciter until he is forgiven. This guide gives the narration with its source, explains how Muslims make the surah part of their evening routine, and shows how to build a steady habit.',
    blocks: [
      { type: 'h2', id: 'what-is-surah-mulk', text: 'What is Surah Mulk?' },
      { type: 'p', text: 'Surah Mulk is the 67th chapter of the Qur’an and has thirty verses. It is a Makki surah, which means it was revealed before the Prophet’s ﷺ migration to Madinah. It opens with the words Tabarak alladhi bi-yadihi al-mulk, “Blessed is He in whose hand is dominion”, which is why it is also called Surah Tabarak. The word mulk means sovereignty or dominion.' },

      { type: 'h2', id: 'benefits', text: 'What are the main benefits of Surah Mulk?' },
      { type: 'p', text: 'The clearest benefit reported in the hadith is intercession. A narration from Abu Hurairah (may Allah be pleased with him) says that a surah of thirty verses interceded for a man until he was forgiven, and that this surah is Tabarak alladhi bi-yadihi al-mulk. A second narration, from Jabir (may Allah be pleased with him), describes the Prophet’s ﷺ habit of reciting it before sleep.' },
      { type: 'p', text: 'We only list virtues that we can attribute to a named hadith book. You may see other claims about this surah online without any source, and we do not repeat them here.' },
      { type: 'ul', items: [
        'It intercedes for its reciter until he is forgiven (Jami‘ at-Tirmidhi 2891, Sunan Abi Dawud 1400).',
        'The Prophet ﷺ would not sleep until he had recited it together with Surah As-Sajdah (Jami‘ at-Tirmidhi 3404).',
      ] },

      { type: 'h2', id: 'hadith', text: 'What does the hadith say?' },
      { type: 'h3', text: 'Intercession until forgiveness' },
      { type: 'p', text: 'Abu Hurairah (may Allah be pleased with him) narrated that the Prophet ﷺ said:' },
      { type: 'quote',
        arabic: 'إِنَّ سُورَةً مِنَ الْقُرْآنِ ثَلاَثُونَ آيَةً شَفَعَتْ لِرَجُلٍ حَتَّى غُفِرَ لَهُ وَهِيَ سُورَةُ تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ',
        translation: 'Indeed, there is a surah in the Qur’an of thirty verses that interceded for a man until he was forgiven. It is Tabarak alladhi bi-yadihi al-mulk.',
        source: 'Jami‘ at-Tirmidhi 2891, Chapters on the Virtues of the Qur’an, chapter on Surat Al-Mulk' },
      { type: 'p', text: 'Imam Tirmidhi said about this narration that it is a hasan hadith. It is also recorded in Sunan Abi Dawud, in the chapter on the number of verses in a surah:' },
      { type: 'quote',
        arabic: 'سُورَةٌ مِنَ الْقُرْآنِ ثَلاَثُونَ آيَةً تَشْفَعُ لِصَاحِبِهَا حَتَّى يُغْفَرَ لَهُ ﴿تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ﴾',
        translation: 'A surah of the Qur’an of thirty verses will intercede for its companion until he is forgiven: Tabarak alladhi bi-yadihi al-mulk.',
        source: 'Sunan Abi Dawud 1400, chapter on the number of verses in a surah' },
      { type: 'p', text: 'The word used in the wording of Abu Dawud is sahibiha, literally “its companion”, meaning the person who keeps company with the surah by reciting it.' },
      { type: 'h3', text: 'Reciting before sleep' },
      { type: 'p', text: 'Jabir (may Allah be pleased with him) said:' },
      { type: 'quote',
        arabic: 'كَانَ النَّبِيُّ صلى الله عليه وسلم لاَ يَنَامُ حَتَّى يَقْرَأَ بِتَنْزِيلَ السَّجْدَةِ وَبِتَبَارَكَ',
        translation: 'The Prophet ﷺ would not sleep until he had recited Tanzil as-Sajdah and Tabarak.',
        source: 'Jami‘ at-Tirmidhi 3404, Chapters on Supplication' },
      { type: 'p', text: 'After this narration, Imam Tirmidhi notes that it is reported through more than one chain. He also mentions that one narrator asked Abu az-Zubayr whether he had heard it from Jabir, and Abu az-Zubayr replied that he had heard it from Safwan or Ibn Safwan. We mention this so that you know the narration as it is recorded. It describes a practice of the Prophet ﷺ and names two surahs, As-Sajdah and Al-Mulk.' },

      { type: 'h2', id: 'at-night', text: 'Should you recite Surah Mulk at night?' },
      { type: 'p', text: 'The narration about intercession does not name a time of day. The narration of Jabir connects Surah Mulk with the Prophet’s ﷺ routine before sleep. That is why many Muslims recite it in the evening or just before bed.' },
      { type: 'p', text: 'If you have a question about a ruling, for example about missing a night, please ask a qualified scholar you trust.' },

      { type: 'h2', id: 'habit', text: 'How can you build a nightly habit?' },
      { type: 'p', text: 'A habit lasts when it is small and fixed to something you already do. These steps work for most people:' },
      { type: 'ul', items: [
        'Choose a fixed point in your evening, for example right after Isha or just before you switch off the light.',
        'Keep the Qur’an or the app open at Surah Mulk, so that starting takes no effort.',
        'For the first nights, read it with a translation so that you understand what you recite.',
        'Thirty verses take only a few minutes. A short habit that you keep is better than a long plan that you drop.',
      ] },
      { type: 'link', href: '/surah-al-mulk', label: 'Open the Surah Al-Mulk page', text: 'On our Surah Al-Mulk page you can listen to the recitation with a sleep timer.' },

      { type: 'h2', id: 'listening', text: 'Can you listen to Surah Mulk instead of reciting?' },
      { type: 'p', text: 'The narrations above speak of reciting. If you are still learning the surah, listening while you follow the text is a good way to learn it, and many people use it as a step towards reciting it themselves.' },
      { type: 'link', href: '/quran', label: 'Read the Qur’an online', text: 'You can also read the Qur’an with translation and audio recitation.' },

      { type: 'h2', id: 'faq', text: 'Frequently asked questions' },
      { type: 'faq', question: 'How many verses does Surah Mulk have?', answer: 'Surah Mulk has thirty verses. It is the 67th chapter of the Qur’an.' },
      { type: 'faq', question: 'Why is Surah Mulk also called Tabarak?', answer: 'It begins with the words Tabarak alladhi bi-yadihi al-mulk, and the narrations of the Prophet ﷺ refer to it by these opening words.' },
      { type: 'faq', question: 'Is there a hadith about reciting Surah Mulk before sleeping?', answer: 'Yes. Jabir (may Allah be pleased with him) reported that the Prophet ﷺ would not sleep until he had recited Tanzil as-Sajdah and Tabarak. It is recorded in Jami‘ at-Tirmidhi 3404, where Imam Tirmidhi also notes differences in how it was transmitted.' },
      { type: 'faq', question: 'Does the hadith about intercession mention a time for reciting?', answer: 'No. The narrations in Jami‘ at-Tirmidhi 2891 and Sunan Abi Dawud 1400 mention the surah and its intercession without naming a time of day.' },

      { type: 'h2', id: 'sources', text: 'Sources' },
      { type: 'ul', items: [
        'Jami‘ at-Tirmidhi 2891, Chapters on the Virtues of the Qur’an, chapter on Surat Al-Mulk.',
        'Sunan Abi Dawud 1400, chapter on the number of verses in a surah.',
        'Jami‘ at-Tirmidhi 3404, Chapters on Supplication.',
      ] },
      { type: 'p', text: 'This page was last reviewed on 22 December 2026.' },
    ],
  },
];
