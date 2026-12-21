// Curated daily Hindu slokas, daily reflective horoscopes, motivations, and life-structure defaults.

export const dayOfYear = (isoDate) => {
  const [y, m, d] = (isoDate || '').split('-').map(Number);
  const dt = y && m && d ? new Date(y, m - 1, d) : new Date();
  const start = new Date(dt.getFullYear(), 0, 0);
  const diff = dt - start;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

export const shiftISO = (isoDate, deltaDays) => {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
};

export const SLOKAS = [
  {
    source: 'Bhagavad Gita · 2.47',
    title: 'Sincere Action Without Anxiety',
    sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    transliteration: 'Karmanye vadhikaraste ma phaleshu kadachana,\nMa karma-phala-hetur bhur ma te sango ’stv akarmani.',
    meaning: 'You have a right to sincere effort alone, never to the fruits of action. Do not let outcomes dictate your worth, nor slip into inaction.',
    reflection: 'Which task today deserves your calm, wholehearted focus without worrying about the final result?'
  },
  {
    source: 'Bhagavad Gita · 6.5',
    title: 'Elevate Yourself by Yourself',
    sanskrit: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥',
    transliteration: 'Uddhared atmanatmanam natmanam avasadayet,\nAtmaiva hy atmano bandhur atmaiva ripur atmanah.',
    meaning: 'Lift yourself up through your own steady mind, and do not pull yourself down. The mind alone can be your closest friend or your sharpest adversary.',
    reflection: 'How can you speak to yourself like a loyal friend when something feels difficult today?'
  },
  {
    source: 'Brihadaranyaka Upanishad · 1.3.28',
    title: 'Prayer for Light',
    sanskrit: 'असतो मा सद्गमय।\nतमसो मा ज्योतिर्गमय।\nमृत्योर्मा अमृतं गमय॥',
    transliteration: 'Asato ma sad gamaya,\nTamaso ma jyotir gamaya,\nMrityor ma amritam gamaya.',
    meaning: 'Lead me from the unreal to the real. Lead me from darkness into light. Lead me from what fades to what endures.',
    reflection: 'Where are you choosing clarity over distraction today?'
  },
  {
    source: 'Bhagavad Gita · 2.48',
    title: 'Evenness of Mind is Yoga',
    sanskrit: 'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥',
    transliteration: 'Yoga-sthah kuru karmani sangam tyaktva dhananjaya,\nSiddhy-asiddhyoh samo bhutva samatvam yoga uchyate.',
    meaning: 'Act grounded in steadiness, letting go of anxious attachment. Remaining balanced through both success and setback is called yoga.',
    reflection: 'What small practice helps you return to center when your plans shift unexpectedly?'
  },
  {
    source: 'Isha Upanishad · 1',
    title: 'Enjoy With Gratitude',
    sanskrit: 'ईशावास्यमिदं सर्वं यत्किञ्च जगत्यां जगत्।\nतेन त्यक्तेन भुञ्जीथा मा गृधः कस्यस्विद्धनम्॥',
    transliteration: 'Ishavasyam idam sarvam yat kincha jagatyam jagat,\nTena tyaktena bhunjitha ma gridhah kasya svid dhanam.',
    meaning: 'All that moves in this world is pervaded by the Divine. Receive life with lightness and gratitude, without clinging to what belongs to another.',
    reflection: 'Name one blessing already in your hands that you can savor without comparison today.'
  },
  {
    source: 'Taittiriya Upanishad · 1.11.1',
    title: 'Speak Truth, Walk in Dharma',
    sanskrit: 'सत्यं वद। धर्मं चर।\nस्वाध्यायान्मा प्रमदः॥',
    transliteration: 'Satyam vada. Dharmam chara.\nSvadhyayan ma pramadah.',
    meaning: 'Speak what is true. Walk in alignment with your duty. Do not neglect quiet self-study and reflection.',
    reflection: 'What honest truth or study habit will keep you aligned with your highest self today?'
  },
  {
    source: 'Bhagavad Gita · 4.7',
    title: 'Renewal of Goodness',
    sanskrit: 'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥',
    transliteration: 'Yada yada hi dharmasya glanir bhavati bharata,\nAbhyutthanam adharmasya tadatmanam srijamy aham.',
    meaning: 'Whenever goodness falters and balance fades, sacred renewal arises to restore harmony.',
    reflection: 'In what small corner of your daily life can you restore kindness, order, or integrity?'
  },
  {
    source: 'Rigveda · 10.191.2',
    title: 'Harmony in Speech and Heart',
    sanskrit: 'संगच्छध्वं संवदध्वं सं वो मनांसि जानताम्॥',
    transliteration: 'Sam gacchadhvam sam vadadhvam sam vo manansi janatam.',
    meaning: 'Move forward together, speak in harmony, and let your hearts understand one another.',
    reflection: 'Is there a relationship where gentle listening could bring more harmony today?'
  },
  {
    source: 'Bhagavad Gita · 6.26',
    title: 'Gently Returning the Mind',
    sanskrit: 'यतो यतो निश्चरति मनश्चञ्चलमस्थिरम्।\nततस्ततो नियम्यैतदात्मन्येव वशं नयेत्॥',
    transliteration: 'Yato yato nishcharati manash chanchalam asthiram,\nTatas tato niyamyaitad atmany eva vasham nayet.',
    meaning: 'Whenever the restless, unsteady mind wanders away, gently gather it back and rest it within yourself.',
    reflection: 'Each time your focus drifts today, pause for one breath and begin again without guilt.'
  },
  {
    source: 'Shanti Mantra · Katha Upanishad',
    title: 'Peace in Shared Learning',
    sanskrit: 'सह नाववतु सह नौ भुनक्तु सह वीर्यं करवावहै।\nतेजस्वि नावधीतमस्तु मा विद्विषावहै॥',
    transliteration: 'Saha nav avatu saha nau bhunaktu saha viryam karavavahai,\nTejasvi nav adhitam astu ma vidvishavahai.',
    meaning: 'May we be protected together, nourished together, and work with vigor together. May our learning shine brightly, free of ill will.',
    reflection: 'How can you approach your classes, work, or team with warmth and shared purpose?'
  },
  {
    source: 'Bhagavad Gita · 9.22',
    title: 'Steady Devotion is Held',
    sanskrit: 'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥',
    transliteration: 'Ananyash chintayanto mam ye janah paryupasate,\nTesham nityabhiyuktanam yoga-kshemam vahamy aham.',
    meaning: 'For those who remain steadily devoted with an undivided heart, what is needed is carried and what is gained is protected.',
    reflection: 'What worry can you set down for the evening and entrust to patience and grace?'
  },
  {
    source: 'Mundaka Upanishad · 3.1.6',
    title: 'Truth Alone Triumphs',
    sanskrit: 'सत्यमेव जयते नानृतं सत्येन पन्था विततो देवयानः॥',
    transliteration: 'Satyam eva jayate nanritam satyena pantha vitato devayanah.',
    meaning: 'Truth alone endures, not falsehood. By truth, the path of clarity and higher purpose unfolds.',
    reflection: 'Where would choosing simplicity and honesty lift a burden off your shoulders?'
  },
  {
    source: 'Bhagavad Gita · 12.15',
    title: 'A Quiet, Undisturbed Spirit',
    sanskrit: 'यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः।\nहर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः॥',
    transliteration: 'Yasman nodvijate loko lokan nodvijate cha yah,\nHarshamarsha-bhayodvegair mukto yah sa cha me priyah.',
    meaning: 'One who neither troubles the world nor is shaken by it—steady through joy, envy, fear, and restlessness—is deeply dear.',
    reflection: 'What boundary or habit protects your peace without closing your heart?'
  },
  {
    source: 'Patanjali Yoga Sutras · 1.33',
    title: 'Four Keys to a Serene Heart',
    sanskrit: 'मैत्री करुणा मुदितोपेक्षाणां सुखदुःखपुण्यापुण्यविषयाणां\nभावनातश्चित्तप्रसादनम्॥',
    transliteration: 'Maitri karuna muditopekshanam sukha-duhkha-punyapunya-vishayanam\nbhavanatash chitta-prasadanam.',
    meaning: 'Friendliness toward the joyful, compassion toward the hurting, delight in goodness, and calm equanimity toward negativity clarify the heart.',
    reflection: 'Which of these four attitudes—friendliness, compassion, delight, or calm—is most needed today?'
  },
  {
    source: 'Bhagavad Gita · 3.19',
    title: 'Steady, Unattached Work',
    sanskrit: 'तस्मादसक्तः सततं कार्यं कर्म समाचर।\nअसक्तो ह्याचरन्कर्म परमाप्नोति पूरुषः॥',
    transliteration: 'Tasmad asaktah satatam karyam karma samachara,\nAsakto hy acharan karma param apnoti purushah.',
    meaning: 'Therefore, perform what needs to be done with steadiness and free from clinging. Through sincere, unattached action, one grows deeply.',
    reflection: 'What duty right in front of you becomes lighter when done purely as an offering?'
  },
  {
    source: 'Taittiriya Upanishad · 1.11.2',
    title: 'Honor Those Who Guide You',
    sanskrit: 'मातृदेवो भव। पितृदेवो भव।\nआचार्यदेवो भव। अतिथिदेवो भव॥',
    transliteration: 'Matri devo bhava. Pitri devo bhava.\nAcharya devo bhava. Atithi devo bhava.',
    meaning: 'Revere your mother, your father, your teachers, and every guest who crosses your threshold.',
    reflection: 'Send a quiet note of gratitude today to someone who helped shape your journey.'
  },
  {
    source: 'Subhashita · Vidya',
    title: 'True Learning Brings Humility',
    sanskrit: 'विद्या ददाति विनयं विनयाद्याति पात्रताम्।\nपात्रत्वाद्धनमाप्नोति धनाद्धर्मं ततः सुखम्॥',
    transliteration: 'Vidya dadati vinayam vinayad yati patratam,\nPatratvad dhanam apnoti dhanad dharmam tatah sukham.',
    meaning: 'Knowledge gives humility; humility brings worthiness; worthiness opens abundance, which guides right living and lasting peace.',
    reflection: 'As you learn new skills, how do you keep your spirit humble and generous?'
  },
  {
    source: 'Bhagavad Gita · 18.66',
    title: 'Release Unnecessary Fear',
    sanskrit: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।\nअहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥',
    transliteration: 'Sarva-dharman parityajya mam ekam sharanam vraja,\nAham tva sarva-papebhyo mokshayishyami ma shuchah.',
    meaning: 'Release heavy self-reproach and rest in trust and devotion; do not grieve over what cannot be undone.',
    reflection: 'What old mistake or perfectionist rule are you ready to forgive today?'
  },
  {
    source: 'Rigveda · 1.1.1 (Gayatri Sentiment — 3.62.10)',
    title: 'Illumination of the Intellect',
    sanskrit: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    transliteration: 'Om bhur bhuvah svah tat savitur varenyam,\nBhargo devasya dhimahi dhiyo yo nah prachodayat.',
    meaning: 'We meditate upon the radiant light of the Divine; may that brilliance gently illuminate and inspire our understanding.',
    reflection: 'Pause for three slow breaths and invite clear wisdom into the choices before you.'
  },
  {
    source: 'Bhagavad Gita · 17.15',
    title: 'Discipline of Kind Speech',
    sanskrit: 'अनुद्वेगकरं वाक्यं सत्यं प्रियहितं च यत्।\nस्वाध्यायाभ्यसनं चैव वाङ्मयं तप उच्यते॥',
    transliteration: 'Anudvega-karam vakyam satyam priya-hitam cha yat,\nSvadhyayabhyasanam chaiva vang-mayam tapa uchyate.',
    meaning: 'Words that do not wound, that are truthful, warm, and genuinely helpful—alongside thoughtful study—are the discipline of speech.',
    reflection: 'Before speaking or messaging today, ask: is it true, kind, and helpful?'
  },
  {
    source: 'Brihadaranyaka Upanishad · Shanti',
    title: 'Wholeness Remains Whole',
    sanskrit: 'ॐ पूर्णमदः पूर्णमिदं पूर्णात्पूर्णमुदच्यते।\nपूर्णस्य पूर्णमादाय पूर्णमेवावशिष्यते॥',
    transliteration: 'Om purnam adah purnam idam purnat purnam udachyate,\nPurnasya purnam adaya purnam evavashishyate.',
    meaning: 'That is whole; this is whole. From wholeness, wholeness emerges. Even when wholeness is drawn from wholeness, fullness remains.',
    reflection: 'Remember today: giving care and effort does not diminish your inherent wholeness.'
  }
];

export const getSlokaForDate = (isoDate) => {
  const index = Math.abs(dayOfYear(isoDate)) % SLOKAS.length;
  return { ...SLOKAS[index], index };
};

export const ZODIAC_SIGNS = [
  { name: 'Aries', glyph: '♈', element: 'Fire', ruler: 'Mars', dates: 'Mar 21 – Apr 19', essence: 'bold initiative and fresh courage' },
  { name: 'Taurus', glyph: '♉', element: 'Earth', ruler: 'Venus', dates: 'Apr 20 – May 20', essence: 'quiet luxury and grounded patience' },
  { name: 'Gemini', glyph: '♊', element: 'Air', ruler: 'Mercury', dates: 'May 21 – Jun 20', essence: 'curious dialogue and swift insight' },
  { name: 'Cancer', glyph: '♋', element: 'Water', ruler: 'Moon', dates: 'Jun 21 – Jul 22', essence: 'tender intuition and sanctuary' },
  { name: 'Leo', glyph: '♌', element: 'Fire', ruler: 'Sun', dates: 'Jul 23 – Aug 22', essence: 'warm creativity and radiant poise' },
  { name: 'Virgo', glyph: '♍', element: 'Earth', ruler: 'Mercury', dates: 'Aug 23 – Sep 22', essence: 'graceful precision and quiet devotion' },
  { name: 'Libra', glyph: '♎', element: 'Air', ruler: 'Venus', dates: 'Sep 23 – Oct 22', essence: 'harmony, aesthetics, and honest balance' },
  { name: 'Scorpio', glyph: '♏', element: 'Water', ruler: 'Pluto', dates: 'Oct 23 – Nov 21', essence: 'deep focus and fearless transformation' },
  { name: 'Sagittarius', glyph: '♐', element: 'Fire', ruler: 'Jupiter', dates: 'Nov 22 – Dec 21', essence: 'expansive horizons and candid wisdom' },
  { name: 'Capricorn', glyph: '♑', element: 'Earth', ruler: 'Saturn', dates: 'Dec 22 – Jan 19', essence: 'patient mastery and enduring craft' },
  { name: 'Aquarius', glyph: '♒', element: 'Air', ruler: 'Uranus', dates: 'Jan 20 – Feb 18', essence: 'original vision and principled freedom' },
  { name: 'Pisces', glyph: '♓', element: 'Water', ruler: 'Neptune', dates: 'Feb 19 – Mar 20', essence: 'poetic empathy and quiet imagination' }
];

const OPENING_THEMES = [
  'Today invites you to slow the rhythm just enough to notice what truly matters.',
  'A quiet current of clarity favors honest conversations and refined focus today.',
  'Rather than scattering your attention across ten fronts, choose one promise and honor it beautifully.',
  'Grace arrives through small rituals today—an unhurried morning, a clear desk, and a generous boundary.',
  'Curiosity opens doors that urgency keeps shut; follow the thread that feels genuinely alive to you.',
  'Your inner steadiness sets the tone for every room you enter today.',
  'Something you have been tending patiently is quietly gathering strength beneath the surface.'
];

const SECOND_PARAGRAPHS = [
  'Pay attention to the distinction between being busy and moving closer to the life you admire. One thoughtful email, one disciplined study block, or one honest reflection will carry farther than hours of rushed multitasking.',
  'Someone around you may appreciate warmth over efficiency today. Listen past the surface words, and trust that gentle clarity communicates more authority than tension ever could.',
  'Treat your energy like a treasured reserve. Protect an hour for deep, uninterrupted work, and leave room in the evening to let the mind exhale without guilt.',
  'Where hesitation has lingered, take the smallest reversible step. Confidence rarely arrives before action—it grows quietly once you begin.',
  'Elegance shows up in restraint today: fewer tabs open, simpler meals, kinder self-talk, and complete presence in whatever you choose to do next.',
  'Notice what restores you versus what merely distracts you. By sunset, you will feel proudest of the moments you stayed deliberate.'
];

const LOVE_NOTES = [
  'Favor honest warmth and unhurried presence over guessing what others think.',
  'A thoughtful check-in message can soften distance and deepen trust today.',
  'Let affection feel light and effortless; express appreciation without keeping score.',
  'Boundaries held kindly invite deeper respect from the people closest to you.',
  'Share something genuine rather than polished—sincerity draws the right energy.'
];

const CAREER_NOTES = [
  'Prioritize high-leverage learning or project work before checking passive feeds.',
  'Draft the outline, polish the bullet points, or send the application you have been refining.',
  'Ask one sharp, curious question in class or conversation—it will leave a lasting impression.',
  'Steady follow-through outperforms perfectionism today; ship the clean version first.',
  'Reconnect with your bigger academic or career arc before saying yes to minor requests.'
];

const ENERGY_NOTES = [
  'Ground your nervous system with hydration, natural light, and ten minutes away from screens.',
  'Choose movement that leaves you feeling taller and clearer rather than depleted.',
  'Honor an early wind-down tonight; rest is part of your ambition, not a detour from it.',
  'Check in with your heart meter mid-afternoon and adjust your pace with kindness.',
  'Gentle stretching, deep exhales, and warm food keep your focus steady.'
];

const GROWTH_NOTES = [
  'Write down one belief you are outgrowing and the calmer truth replacing it.',
  'Revisit a goal you set for yourself and identify the tiniest step that proves commitment today.',
  'Silence becomes a compass today—give yourself ten unhurried minutes with no input.',
  'Notice where comparison crept in and gently return to your own timeline.',
  'Celebrate one quiet promise you kept to yourself this week.'
];

const GUIDING_WORDS = ['Poise', 'Clarity', 'Devotion', 'Curiosity', 'Sovereignty', 'Stillness', 'Grace', 'Momentum', 'Warmth', 'Discernment'];
const MINDFUL_COLORS = ['Burgundy Wine', 'Antique Gold', 'Ivory Pearl', 'Deep Garnet', 'Rose Quartz', 'Champagne Mist', 'Crimson Velvet'];

const REFLECTION_PROMPTS = [
  'What deserves my full curiosity today, and what can gracefully wait until tomorrow?',
  'Where would a little quiet courage help me act instead of overthinking?',
  'If my future self looked back on today, which single habit would make her smile?',
  'What am I ready to release so my mind has more room for peace and ambition?',
  'How can I bring beauty, discipline, and warmth into the next three hours?'
];

const hashSeed = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
};

export const THEMES = [
  {
    id: 'wine',
    name: 'Maroon & Gold',
    description: 'Deep burgundy wine, maroon velvet, and antique gold',
    swatches: ['#120509', '#6f172b', '#d8b268']
  },
  {
    id: 'plum',
    name: 'Midnight Plum',
    description: 'Original dark plum with rose-pink and soft violet',
    swatches: ['#100b15', '#39213d', '#f18dbd']
  },
  {
    id: 'emerald',
    name: 'Emerald Velvet',
    description: 'Deep botanical emerald with warm champagne gold',
    swatches: ['#06120e', '#134436', '#d8bf7a']
  },
  {
    id: 'pearl',
    name: 'Obsidian Pearl',
    description: 'Sleek midnight obsidian with luminous silver and pearl',
    swatches: ['#0d0e12', '#262934', '#dce2ee']
  }
];

export const NOTE_CATEGORIES = ['All', 'Personal', 'Classes', 'Journal', 'Spirituality', 'Career'];

export const getSunSignFromDate = (isoDate) => {
  if (!isoDate) return null;
  const [, m, d] = isoDate.split('-').map(Number);
  if (!m || !d) return null;
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return 'Aries';
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return 'Taurus';
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return 'Gemini';
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return 'Cancer';
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return 'Leo';
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return 'Virgo';
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return 'Libra';
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return 'Scorpio';
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return 'Sagittarius';
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return 'Capricorn';
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return 'Aquarius';
  return 'Pisces';
};

const reduceNumber = (num) => {
  let n = Math.abs(num);
  while (n > 9 && n !== 11 && n !== 22) {
    n = String(n).split('').reduce((s, ch) => s + Number(ch), 0);
  }
  return n;
};

const LIFE_PATH_THEMES = {
  1: 'leadership, originality, and brave first steps',
  2: 'empathy, gentle diplomacy, and harmony in partnerships',
  3: 'expressive creativity, communication, and lightness of spirit',
  4: 'grounded discipline, craft, and building lasting foundations',
  5: 'adaptability, freedom, and courageous curiosity',
  6: 'warmth, devotion, beauty, and nurturing what matters',
  7: 'quiet reflection, deep study, and inner wisdom',
  8: 'ambition, stewardship, and turning vision into tangible results',
  9: 'compassion, big-picture perspective, and graceful completion',
  11: 'heightened intuition, inspiration, and luminous clarity',
  22: 'turning long-range dreams into enduring structures'
};

const PERSONAL_DAY_NOTES = {
  1: 'A Day 1 favors fresh starts: initiate the task or message you have postponed.',
  2: 'A Day 2 favors patience and collaboration: listen closely before deciding.',
  3: 'A Day 3 favors expression: write, brainstorm, share an idea, or connect warmly.',
  4: 'A Day 4 favors structure: tidy your workspace, organize deadlines, and build momentum.',
  5: 'A Day 5 favors flexibility: adapt gracefully if plans shift and welcome new perspectives.',
  6: 'A Day 6 favors care: tend to relationships, your environment, and your own comfort.',
  7: 'A Day 7 favors stillness: step back, read deeply, and let intuition catch up.',
  8: 'A Day 8 favors execution: handle finances, applications, or high-impact work decisively.',
  9: 'A Day 9 favors release: finish loose ends and clear room for what comes next.',
  11: 'A Master 11 day highlights insight: capture sudden ideas before they slip past.',
  22: 'A Master 22 day favors practical vision: break one big dream into concrete steps.'
};

const birthTimeTone = (timeStr) => {
  if (!timeStr) return '';
  const hour = Number(timeStr.split(':')[0]);
  if (Number.isNaN(hour)) return '';
  if (hour < 6) return 'Pre-dawn natal energy amplifies quiet intuition and behind-the-scenes reflection.';
  if (hour < 12) return 'Morning natal energy leans toward initiative, clear thinking, and early momentum.';
  if (hour < 17) return 'Afternoon natal energy supports collaboration, communication, and visible progress.';
  if (hour < 21) return 'Evening natal energy deepens aesthetic sensitivity, relationships, and reflective focus.';
  return 'Late-night natal energy strengthens inner stillness, creativity, and deep observation.';
};

export const getDailyHoroscope = (isoDate, birthChart = {}, overrideSun = '') => {
  const autoSun = getSunSignFromDate(birthChart.birthDate);
  const sunName = overrideSun || birthChart.sun || autoSun || 'Gemini';
  const sun = ZODIAC_SIGNS.find((s) => s.name === sunName) || ZODIAC_SIGNS[2];
  const moon = ZODIAC_SIGNS.find((s) => s.name === birthChart.moon) || null;
  const rising = ZODIAC_SIGNS.find((s) => s.name === birthChart.rising) || null;

  const personalKey = [
    isoDate,
    sun.name,
    moon?.name || '',
    rising?.name || '',
    birthChart.birthDate || '',
    birthChart.birthTime || '',
    birthChart.birthPlace || '',
    birthChart.intention || ''
  ].join(':');
  const seed = hashSeed(personalKey);
  const pick = (arr, offset) => arr[(seed + offset) % arr.length];
  const score = (offset) => 3 + ((seed + offset) % 3);

  let lifePath = null;
  let personalDay = null;
  if (birthChart.birthDate) {
    const digits = birthChart.birthDate.replace(/\D/g, '').split('').reduce((s, ch) => s + Number(ch), 0);
    lifePath = reduceNumber(digits);
    const [, bm, bd] = birthChart.birthDate.split('-').map(Number);
    const [ty, tm, td] = isoDate.split('-').map(Number);
    if (bm && bd && ty && tm && td) {
      personalDay = reduceNumber(reduceNumber(bm) + reduceNumber(bd) + reduceNumber(ty) + reduceNumber(tm) + reduceNumber(td));
    }
  }

  const intentionLine = birthChart.intention
    ? `With your current focus on ${birthChart.intention.toLowerCase()}, channel today’s steadiness toward one visible action in that lane.`
    : '';

  return {
    sun,
    moon,
    rising,
    autoSun,
    lifePath,
    lifePathTheme: lifePath ? LIFE_PATH_THEMES[lifePath] || '' : '',
    personalDay,
    personalDayNote: personalDay ? PERSONAL_DAY_NOTES[personalDay] || '' : '',
    timeTone: birthTimeTone(birthChart.birthTime),
    overview: `Guided by ${sun.name}'s ${sun.essence}, ${pick(OPENING_THEMES, 1).toLowerCase()} ${pick(SECOND_PARAGRAPHS, 5)} ${intentionLine}`.trim(),
    focusAreas: [
      { label: 'Love & Relationships', rating: score(2), note: pick(LOVE_NOTES, 3) },
      { label: 'Career & Study', rating: score(7), note: pick(CAREER_NOTES, 11) },
      { label: 'Energy & Rest', rating: score(13), note: pick(ENERGY_NOTES, 17) },
      { label: 'Inner Growth', rating: score(19), note: pick(GROWTH_NOTES, 23) }
    ],
    guidingWord: pick(GUIDING_WORDS, 29),
    mindfulColor: pick(MINDFUL_COLORS, 31),
    elementTone: `${sun.element} · Ruled by ${sun.ruler}`,
    reflectionPrompt: pick(REFLECTION_PROMPTS, 37),
    moonNote: moon
      ? `Your ${moon.name} Moon softens the day with ${moon.essence}—listen to what settles your chest rather than what spikes urgency.`
      : '',
    risingNote: rising
      ? `With ${rising.name} Rising, the presence you carry into conversations naturally radiates ${rising.essence}.`
      : ''
  };
};

export const generateGoalIdeas = (goal, seedOffset = 0) => {
  const name = (goal?.name || '').trim();
  const lower = name.toLowerCase();
  const area = goal?.area || 'Personal';

  const banks = {
    Academics: [
      `Spend 25 focused minutes reviewing notes for “${name}” with active recall`,
      'Summarize today’s key concepts into 5 bullet takeaways from memory',
      'Break the next assignment into 3 small checkpoints on your calendar',
      'Test yourself with 5 practice questions instead of passively re-reading',
      'Organize upcoming exam and homework due dates for the next 2 weeks',
      'Write down one unclear question to ask in class or office hours'
    ],
    Career: [
      `Spend 20 minutes advancing “${name}” with one concrete deliverable`,
      'Tailor 2 bullet points on your resume with measurable outcomes',
      'Send one thoughtful networking or coffee-chat message today',
      'Apply to or bookmark 2 aligned opportunities with deadlines noted',
      'Practice one behavioral or product-thinking answer aloud for 10 minutes',
      'Document one project win or skill you strengthened this week'
    ],
    Money: [
      `Log every expense from today to stay honest about “${name}”`,
      'Skip one small impulse purchase and redirect it toward savings',
      'Audit one recurring subscription or membership you rarely use',
      'Compare your current spend against your remaining monthly allowance',
      'Plan your next 3 meals to reduce unplanned takeout spending',
      'Review your savings target and celebrate the smallest deposit forward'
    ],
    Fitness: [
      `Dedicate 25 minutes of intentional movement toward “${name}”`,
      'Lay out your workout clothes and water bottle the night before',
      'Take a brisk 15-minute walk between study or work blocks',
      'Spend 8 minutes on hip, shoulder, and spine mobility after sitting',
      'Prioritize one protein-rich, balanced meal after training today',
      'Aim to wind down 30 minutes earlier to support muscle recovery'
    ],
    Spirituality: [
      `Read today’s sloka slowly and sit with one line for “${name}”`,
      'Complete 18 or 27 slow japa beads with steady breathing',
      'Sit in quiet gratitude for 5 minutes with no phone in reach',
      'Write 3 lines in your journal reflecting on dharma and patience',
      'Practice speaking gently and truthfully in every conversation today',
      'Notice one blessing already present in your home or routine'
    ],
    Personal: [
      `Protect a 25-minute distraction-free block purely for “${name}”`,
      'Tidy one small surface (desk, bag, or nightstand) to reset your mind',
      'Write 3 honest sentences about what you need most today',
      'Set a calm digital sunset 30 minutes before sleep tonight',
      'Say no to one low-priority distraction so your real goal breathes',
      'Review your progress and pick one tiny win for tomorrow morning'
    ]
  };

  let pool = [...(banks[area] || banks.Personal)];
  if (lower.includes('intern') || lower.includes('job') || lower.includes('pm') || lower.includes('product')) {
    pool.unshift(
      'Review 1 target company’s product and note one improvement you would make',
      'Draft a concise cold message to a PM alum or recruiter'
    );
  }
  if (lower.includes('gpa') || lower.includes('grade') || lower.includes('exam') || lower.includes('class')) {
    pool.unshift(
      'Check which assignment carries the highest grade weight next week',
      'Build a 2-day spaced-repetition plan before the next quiz'
    );
  }
  if (lower.includes('read') || lower.includes('book')) {
    pool.unshift('Read 10 calm pages before checking any social feed');
  }
  if (lower.includes('save') || lower.includes('budget') || lower.includes('debt')) {
    pool.unshift('Check your weekly spending total and trim one non-essential line');
  }
  if (lower.includes('run') || lower.includes('gym') || lower.includes('lift') || lower.includes('dance')) {
    pool.unshift('Warm up for 5 minutes and log your session right after finishing');
  }

  const start = Math.abs(seedOffset + hashSeed(name)) % pool.length;
  const out = [];
  for (let i = 0; i < 3 && i < pool.length; i++) {
    out.push(pool[(start + i) % pool.length]);
  }
  return out;
};

export const DAILY_MOTIVATIONS = [
  'You do not need a louder dream—only quiet, daily fidelity to the one you already chose.',
  'Small promises kept in private build an unshakable reputation with yourself.',
  'Discipline is not harshness; it is the most elegant form of self-respect.',
  'Move slowly if you must, rest when you need to, and keep your compass pointed toward the life you are building.',
  'One focused hour today reshapes next month more than a weekend of anxious planning.',
  'Let your standards stay high and your tone toward yourself stay gentle.',
  'Future you is already grateful for the pages read, the emails sent, and the peace protected today.'
];

export const getDailyMotivation = (isoDate) =>
  DAILY_MOTIVATIONS[Math.abs(dayOfYear(isoDate)) % DAILY_MOTIVATIONS.length];

export const MIND_LEVELS = [
  { value: 1, label: 'Heavy', note: 'Slow down, hydrate, and release non-essential pressure today.' },
  { value: 2, label: 'Tender', note: 'Offer yourself extra warmth and smaller, kinder milestones.' },
  { value: 3, label: 'Steady', note: 'A calm baseline—protect your focus with one anchor habit.' },
  { value: 4, label: 'Grounded', note: 'Clear and capable—channel this energy into what matters most.' },
  { value: 5, label: 'Flourishing', note: 'Radiant clarity—savor the moment and share a little warmth.' }
];

export const DEFAULT_RHYTHM = [
  { id: 'r1', period: 'Morning', title: 'Hydrate & read today’s sloka', done: false },
  { id: 'r2', period: 'Morning', title: 'Review calendar & top 3 priorities', done: false },
  { id: 'r3', period: 'Midday', title: 'Focused study or deep work block', done: false },
  { id: 'r4', period: 'Midday', title: 'Proper lunch away from screens', done: false },
  { id: 'r5', period: 'Evening', title: 'Movement, walk, or stretching', done: false },
  { id: 'r6', period: 'Evening', title: 'Heart check-in & tomorrow’s plan', done: false }
];
