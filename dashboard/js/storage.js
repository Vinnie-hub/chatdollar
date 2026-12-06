/* ChatDollar – shared data layer (LocalStorage), seed data and earnings logic.
   Every page reads from and writes to the single state object kept here. */
(function (global) {
  'use strict';

  var KEY = 'chatdollar_state_v1';
  var MIN_WITHDRAW = 5;
  var DAY = 86400000;

  var CURRENCIES = {
    USD: { rate: 1, symbol: '$', name: 'US Dollar' },
    KES: { rate: 129, symbol: 'KSh ', name: 'Kenyan Shilling' },
    NGN: { rate: 1550, symbol: '₦', name: 'Nigerian Naira' },
    GHS: { rate: 15.5, symbol: 'GH₵', name: 'Ghanaian Cedi' },
    ZAR: { rate: 18.2, symbol: 'R', name: 'South African Rand' }
  };

  /* ------------------------------------------------------------------ */
  /* Foreign profiles                                      */
  /* ------------------------------------------------------------------ */
  var PROFILES = [
    {
      id: 'emily', name: 'Emily Johnson', country: 'United States', flag: '🇺🇸', city: 'Austin, Texas',
      bio: 'Marketing coordinator and keen traveller. I am planning my first trip to East Africa and want to speak Swahili with confidence.',
      why: 'Looking for a Kenyan who can teach me conversational Swahili and introduce me to Kenyan culture.',
      wants: 'Learning Swahili',
      activity: 'Wants to practice everyday Swahili conversations with a native speaker from Kenya.',
      category: 'Language Learning', langs: ['Swahili'], speaks: ['English', 'Spanish'],
      activities: ['Everyday Swahili conversation', 'Pronunciation practice', 'Travel phrases'],
      availability: 'Evenings, 6–10 pm CST', online: true, rate: 0.05,
      opening: 'Hi! I am Emily. I am so excited to practice Swahili with you. Can we start with greetings?',
      replies: [
        'Let me try: "Ninafurahi kukutana nawe" — did I say that right?',
        'That makes sense! What is the Swahili word for "friend"?',
        'I love how Swahili sounds. Could you teach me the numbers from one to ten?',
        'Asante! I am writing all of this down in my notebook.'
      ],
      look: { bg: ['#c4b5fd', '#0E7C7B'], skin: '#f2c9a5', hair: '#8b5a2b', style: 'long', shirt: '#4c1d95' }
    },
    {
      id: 'james', name: 'James Wilson', country: 'United Kingdom', flag: '🇬🇧', city: 'London',
      bio: 'History teacher and food lover who has never been to Africa but reads about it constantly.',
      why: 'Looking for an African who can explain everyday traditions, food and history so I can learn beyond what books tell me.',
      wants: 'African culture',
      activity: 'Wants to understand African traditions, food, history and lifestyle.',
      category: 'Culture & Traditions', langs: ['English', 'Swahili'], speaks: ['English', 'French'],
      activities: ['Traditions and festivals', 'Food and daily life', 'African history'],
      availability: 'Weekends and weekday mornings (GMT)', online: true, rate: 0.06,
      opening: 'Hello! James here from London. I would love to hear about the traditions you grew up with.',
      replies: [
        'That is fascinating, I had no idea. Is that tradition still common today?',
        'Could you tell me more about the food that goes with it?',
        'Thank you for explaining. How does your family celebrate holidays?',
        'I learn more from one chat with you than from a whole book!'
      ],
      look: { bg: ['#fbcfe8', '#c026d3'], skin: '#f6d5b8', hair: '#5b3a1e', style: 'short', shirt: '#1e3a8a' }
    },
    {
      id: 'sophie', name: 'Sophie Martin', country: 'France', flag: '🇫🇷', city: 'Lyon',
      bio: 'Project assistant preparing for a job abroad. Fluent English is my biggest goal this year.',
      why: 'Looking for a friendly African English speaker who can correct my mistakes and practise daily conversation with me.',
      wants: 'English conversation practice',
      activity: 'Wants to improve spoken English by chatting with native and fluent African English speakers.',
      category: 'English Practice', langs: ['English'], speaks: ['French', 'English (intermediate)'],
      activities: ['Daily conversation', 'Job interview practice', 'Pronunciation tips'],
      availability: 'Weekday evenings (CET)', online: false, rate: 0.05,
      opening: 'Bonjour! Sophie from Lyon. Please correct my English whenever you see a mistake.',
      replies: [
        'Merci! Let me try again: "Yesterday I went to the market and bought vegetables."',
        'Can we do a mock job interview next time?',
        'My pronunciation of "three" is difficult. Do you have any tips?',
        'You explain very clearly, thank you!'
      ],
      look: { bg: ['#fde68a', '#f97316'], skin: '#fdd9b5', hair: '#c9a227', style: 'bun', shirt: '#be123c' }
    },
    {
      id: 'michael', name: 'Michael Brown', country: 'Canada', flag: '🇨🇦', city: 'Toronto',
      bio: 'Co-founder of a logistics start-up looking at emerging markets.',
      why: 'Looking for an African entrepreneur or professional who can share how business really works on the ground.',
      wants: 'Business and entrepreneurship',
      activity: 'Wants to exchange business ideas and learn about entrepreneurship in Africa.',
      category: 'Business & Startups', langs: ['English', 'Swahili'], speaks: ['English', 'French'],
      activities: ['Start-up ideas', 'Market insights', 'Mobile payments'],
      availability: 'Weekdays, 9 am–5 pm EST', online: true, rate: 0.08,
      opening: 'Hi, Michael here. I am researching African markets and would value your honest perspective.',
      replies: [
        'Interesting. What are the biggest challenges a new business faces there?',
        'How do people usually find their first customers?',
        'That is a great insight. Are there industries you think are underserved?',
        'I will take notes. Could you share an example of a local business that succeeded?'
      ],
      look: { bg: ['#bae6fd', '#2563eb'], skin: '#e8b48a', hair: '#2d1b0e', style: 'short', shirt: '#0f172a' }
    },
    {
      id: 'lukas', name: 'Lukas Schneider', country: 'Germany', flag: '🇩🇪', city: 'Berlin',
      bio: 'Music producer who samples Afrobeats and wants to understand the culture behind the sound.',
      why: 'Looking for a Nigerian or Ghanaian who can teach me Pidgin English and the stories behind Afrobeats and highlife.',
      wants: 'Nigerian Pidgin and Afrobeats',
      activity: 'Wants to learn Nigerian Pidgin and talk about Afrobeats, highlife and music culture.',
      category: 'Music & Arts', langs: ['Nigerian Pidgin', 'English'], speaks: ['German', 'English'],
      activities: ['Pidgin phrases', 'Afrobeats and highlife', 'Music production chat'],
      availability: 'Late evenings (CET)', online: false, rate: 0.06,
      opening: 'Hey! Lukas from Berlin. Teach me some Pidgin and tell me your favourite Afrobeats artist!',
      replies: [
        'Haha I love it. Give me one more Pidgin phrase!',
        'Who should I listen to if I like Afrobeats with a lot of drums?',
        'What music do people play at weddings where you live?',
        'This is better than any language app, thank you!'
      ],
      look: { bg: ['#ddd6fe', '#0a5c5b'], skin: '#f6d5b8', hair: '#d6b25e', style: 'buzz', shirt: '#065f46' }
    },
    {
      id: 'olivia', name: 'Olivia Smith', country: 'Australia', flag: '🇦🇺', city: 'Melbourne',
      bio: 'Nurse planning a volunteer placement in KwaZulu-Natal next year.',
      why: 'Looking for a South African who can teach me basic isiZulu and explain local customs before my volunteer trip.',
      wants: 'isiZulu and local customs',
      activity: 'Wants to learn basic isiZulu greetings and customs ahead of a volunteer trip.',
      category: 'Travel & Tourism', langs: ['isiZulu', 'English'], speaks: ['English'],
      activities: ['isiZulu greetings', 'Respectful customs', 'Travel and safety tips'],
      availability: 'Mornings (AEDT)', online: true, rate: 0.07,
      opening: 'Sawubona! Olivia from Melbourne. I will volunteer in South Africa soon and need your help with isiZulu.',
      replies: [
        'Ngiyabonga! What is a polite way to ask for help?',
        'Is there anything I should avoid doing when I visit a rural home?',
        'That is really helpful for my trip. What food should I try first?',
        'I am practising out loud now, thank you!'
      ],
      look: { bg: ['#a7f3d0', '#0d9488'], skin: '#f2c9a5', hair: '#b45309', style: 'long', shirt: '#0E7C7B' }
    },
    {
      id: 'carlos', name: 'Carlos García', country: 'Spain', flag: '🇪🇸', city: 'Madrid',
      bio: 'Café owner who wants to source and understand Ethiopian coffee properly.',
      why: 'Looking for an Ethiopian who can teach me Amharic basics and explain the coffee ceremony and coffee trade.',
      wants: 'Amharic and Ethiopian coffee culture',
      activity: 'Wants to learn Amharic basics and discuss Ethiopian coffee culture and trade.',
      category: 'Business & Startups', langs: ['Amharic', 'English'], speaks: ['Spanish', 'English'],
      activities: ['Amharic basics', 'Coffee ceremony', 'Sourcing and trade'],
      availability: 'Afternoons (CET)', online: true, rate: 0.07,
      opening: 'Hola! Carlos from Madrid. I run a small café and I am fascinated by Ethiopian coffee. Can you tell me about the ceremony?',
      replies: [
        'Beautiful. What is the Amharic word for coffee?',
        'How long does a full coffee ceremony usually take?',
        'Do families still do this every day?',
        'Thank you, I will tell my customers this story!'
      ],
      look: { bg: ['#fed7aa', '#ea580c'], skin: '#e8b48a', hair: '#1c1917', style: 'short', shirt: '#334155' }
    },
    {
      id: 'giulia', name: 'Giulia Rossi', country: 'Italy', flag: '🇮🇹', city: 'Milan',
      bio: 'Home cook and food blogger who wants to master West and East African dishes.',
      why: 'Looking for an African home cook who can share authentic family recipes and the stories behind them.',
      wants: 'African cooking',
      activity: 'Wants to learn authentic African recipes and food traditions.',
      category: 'Food & Cooking', langs: ['English', 'Yoruba'], speaks: ['Italian', 'English'],
      activities: ['Family recipes', 'Spices and ingredients', 'Food traditions'],
      availability: 'Sunday afternoons and weekday evenings (CET)', online: true, rate: 0.06,
      opening: 'Ciao! Giulia from Milan. Tell me about your favourite dish and how you learned to cook it!',
      replies: [
        'Yum! Where can I find those ingredients in Europe?',
        'What dish would you serve at a big celebration?',
        'I made it last night and my family loved it. Thank you!',
        'What do you eat for breakfast at home?'
      ],
      look: { bg: ['#fecdd3', '#e11d48'], skin: '#f2c9a5', hair: '#3b2314', style: 'long', shirt: '#166534' }
    },
    {
      id: 'daan', name: 'Daan de Vries', country: 'Netherlands', flag: '🇳🇱', city: 'Amsterdam',
      bio: 'Fintech product manager studying how mobile money shapes everyday life.',
      why: 'Looking for an African who uses mobile money daily and can explain how it changes small business and family life.',
      wants: 'Mobile money and fintech in Africa',
      activity: 'Wants real-life insight into mobile money, fintech and start-ups in Africa.',
      category: 'Business & Startups', langs: ['English', 'Swahili'], speaks: ['Dutch', 'English', 'German'],
      activities: ['Mobile money habits', 'Fintech product feedback', 'Start-up ecosystems'],
      availability: 'Weekdays (CET)', online: false, rate: 0.09,
      opening: 'Hello, Daan here. I build payment products and want to hear how you use mobile money day to day.',
      replies: [
        'That is useful feedback. What frustrates you most about it?',
        'Do small shops prefer cash or mobile payments?',
        'How do people save money using their phones?',
        'Thank you, this is exactly the insight I need.'
      ],
      look: { bg: ['#bfdbfe', '#4f46e5'], skin: '#fdd9b5', hair: '#a16207', style: 'short', shirt: '#9a3412' }
    },
    {
      id: 'yuki', name: 'Yuki Tanaka', country: 'Japan', flag: '🇯🇵', city: 'Osaka',
      bio: 'University student dreaming of a safari in Kenya and fluent English.',
      why: 'Looking for an African who can practise English with me and tell me about wildlife, safaris and travelling in Africa.',
      wants: 'English practice and African travel',
      activity: 'Wants to practise English and learn about safaris and travel across Africa.',
      category: 'English Practice', langs: ['English', 'Swahili'], speaks: ['Japanese', 'English (basic)'],
      activities: ['English conversation', 'Safari and wildlife', 'Travel planning'],
      availability: 'Mornings (JST)', online: true, rate: 0.05,
      opening: 'Hello! I am Yuki from Japan. My English is not perfect but I want to learn about African wildlife!',
      replies: [
        'Wow, that sounds amazing! Which animals can I see?',
        'Thank you for speaking slowly. Can you give me a simple sentence to repeat?',
        'When is the best season to visit?',
        'I will save money and visit one day!'
      ],
      look: { bg: ['#fbcfe8', '#db2777'], skin: '#f6d5b8', hair: '#111827', style: 'bun', shirt: '#0e7490' }
    },
    {
      id: 'ana', name: 'Ana Souza', country: 'Brazil', flag: '🇧🇷', city: 'Salvador',
      bio: 'Designer exploring her Afro-Brazilian heritage.',
      why: 'Looking for a Nigerian who can teach me Yoruba and explain the traditions that shaped Afro-Brazilian culture.',
      wants: 'Yoruba language and heritage',
      activity: 'Wants to learn Yoruba and understand traditions connected to her family roots.',
      category: 'Language Learning', langs: ['Yoruba', 'English'], speaks: ['Portuguese', 'English', 'Spanish'],
      activities: ['Yoruba phrases', 'Names and meanings', 'Heritage and traditions'],
      availability: 'Evenings (BRT)', online: true, rate: 0.07,
      opening: 'Oi! Ana from Salvador. I want to reconnect with my Yoruba roots. Can you help me?',
      replies: [
        'Obrigada! How do I pronounce that tone correctly?',
        'What is the meaning of the name Adebayo?',
        'I would love to hear how festivals are celebrated.',
        'This means so much to me, thank you.'
      ],
      look: { bg: ['#fde68a', '#d97706'], skin: '#c68642', hair: '#1c1917', style: 'long', shirt: '#0a5c5b' }
    },
    {
      id: 'erik', name: 'Erik Lindqvist', country: 'Sweden', flag: '🇸🇪', city: 'Stockholm',
      bio: 'Master\'s student writing a thesis about African independence movements.',
      why: 'Looking for an African who can share personal perspectives on history and education to help me understand beyond textbooks.',
      wants: 'African history and education',
      activity: 'Wants personal perspectives on African history and education for a university thesis.',
      category: 'Education & History', langs: ['English', 'Swahili'], speaks: ['Swedish', 'English'],
      activities: ['Independence history', 'Education systems', 'Interview-style Q&A'],
      availability: 'Weekday afternoons (CET)', online: false, rate: 0.10,
      opening: 'Hej! Erik from Stockholm. I am writing a thesis on African history and would love your personal perspective.',
      replies: [
        'That is a perspective I could not find in books. How did your school teach it?',
        'Could you tell me how your grandparents remember that period?',
        'May I quote this in my thesis, anonymously?',
        'Thank you for your time, this is very valuable.'
      ],
      look: { bg: ['#c7d2fe', '#4338ca'], skin: '#fdd9b5', hair: '#e5c76b', style: 'short', shirt: '#1d4ed8' }
    }
  ];

  /* Seed conversations: [from, text, minutesAgo]  (t = partner, m = me) */
  var SEED_CHATS = {
    emily: { unread: 1, msgs: [
      ['t', 'Hi! I just started learning Swahili. Can you teach me how to greet someone in the morning?', 180],
      ['m', 'Karibu Emily! In the morning you say "Habari za asubuhi". The reply is "Nzuri" which means fine.', 175],
      ['t', 'Habari za asubuhi! Nzuri! That feels so good to say. What about "thank you very much"?', 170],
      ['m', '"Asante sana" — you already know the base word "asante". Try using it in a sentence.', 165],
      ['t', 'Asante sana for teaching me! Can we practice ordering food at a restaurant tomorrow?', 40]
    ] },
    james: { unread: 1, msgs: [
      ['t', 'Hello! I am fascinated by East African food traditions. What does a typical Kenyan family meal look like?', 1500],
      ['m', 'Hi James! A typical meal could be ugali with sukuma wiki and some beef or fish stew. Families often eat together in the evening.', 1490],
      ['t', 'That sounds wonderful. Is ugali eaten with the hands?', 1480],
      ['m', 'Yes, you wash your hands first, shape a small ball of ugali, press a dent in it and scoop the stew.', 1470],
      ['t', 'Love that. Next I would like to hear about how weddings are celebrated.', 1460]
    ] },
    sophie: { unread: 0, msgs: [
      ['t', 'Bonjour! My English is okay, but I get nervous speaking. Could we chat about daily life?', 3000],
      ['m', 'Hello Sophie! No need to be nervous. Tell me about your day so far.', 2990],
      ['t', 'I wake up at seven, then I take the metro to my office near Lyon.', 2980],
      ['m', 'Great sentence! One small tip: say "I take the metro to my office in Lyon".', 2970],
      ['t', 'Thank you, that is very helpful! I will practice again tomorrow.', 2960]
    ] },
    michael: { unread: 1, msgs: [
      ['t', 'Hi, I am planning to launch a small logistics start-up. How are young entrepreneurs in Nairobi getting funded?', 300],
      ['m', 'Hi Michael! Many start with savings, chamas (group savings) and small grants. Mobile money also makes collecting payments easy.', 290],
      ['t', 'Chamas are interesting. How do they work exactly?', 280],
      ['m', 'A group contributes monthly into a pool, and members take turns borrowing or receiving the pool.', 270],
      ['t', 'Brilliant. Could you also explain how customers usually pay for deliveries there?', 15]
    ] },
    lukas: { unread: 0, msgs: [
      ['t', 'Wagwan! I have been listening to Afrobeats nonstop. Can you teach me some Nigerian Pidgin phrases?', 5000],
      ['m', 'Ha ha, sure! "How you dey?" means "How are you?" and you can answer "I dey fine".', 4990],
      ['t', 'I dey fine! What does "wahala" mean?', 4980],
      ['m', '"Wahala" means trouble or a problem. "No wahala" means no problem.', 4970]
    ] },
    olivia: { unread: 1, msgs: [
      ['t', 'Hi! I am volunteering in South Africa next year and want to learn basic isiZulu. Where do I start?', 800],
      ['m', 'Start with greetings: "Sawubona" means hello to one person, "Sanibonani" to many people.', 790],
      ['t', 'Sawubona! How do I say how are you?', 780],
      ['m', '"Unjani?" is how are you, and you can answer "Ngiyaphila" which means I am fine.', 770],
      ['t', 'Ngiyaphila, ngiyabonga! Can you also tell me what customs I should know when meeting elders?', 100]
    ] },
    giulia: { unread: 0, msgs: [
      ['t', 'Ciao! I love cooking and want to learn how to make jollof rice properly. Do you have a family recipe?', 2200],
      ['m', 'Hello Giulia! The key is a rich tomato and pepper base, fried until the oil rises, then you cook the rice in it.', 2190],
      ['t', 'Which spices do you use?', 2180],
      ['m', 'Thyme, curry powder, bay leaf and stock. Many people let the bottom catch a little for the smoky flavour.', 2170],
      ['t', 'Perfect, I will try this Sunday and send you pictures!', 2160]
    ] },
    ana: { unread: 0, msgs: [
      ['t', 'Oi! My grandmother told me our family has Yoruba roots. I would love to learn some Yoruba.', 6000],
      ['m', 'That is beautiful, Ana! "Ẹ káàbọ̀" means welcome, and "Ẹ kú àárọ̀" means good morning.', 5990],
      ['t', 'Ẹ kú àárọ̀! Is it okay to use that with anyone?', 5980],
      ['m', 'Yes, it is polite and respectful, especially with elders.', 5970],
      ['t', 'Obrigada! Next time I want to ask about Yoruba names and their meanings.', 5960]
    ] }
  };

  var SEED_CONNECTIONS = ['emily', 'james', 'sophie', 'michael', 'lukas', 'olivia', 'giulia', 'ana', 'yuki'];

  var GENERIC_REPLIES = [
    'Thank you, that is really interesting!',
    'Could you tell me a bit more about that?',
    'I appreciate you sharing this with me.'
  ];

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function startOfDay(ts) { var d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function isToday(ts) { return startOfDay(ts) === startOfDay(Date.now()); }
  function startOfWeek(ts) { // Monday
    var d = new Date(startOfDay(ts)); var day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return d.getTime();
  }
  function startOfMonth(ts) { var d = new Date(ts); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); }
  function dayKey(ts) { var d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }


  /* Real profile photos (same portraits used on the ChatDollar landing page) */
  var PHOTOS = {
    emily: 'woman-14', james: 'man-24', sophie: 'woman-12', michael: 'man-39', lukas: 'man-37', olivia: 'woman-18',
    carlos: 'man-38', giulia: 'woman-5', daan: 'man-35', yuki: 'woman-10', ana: 'woman-3', erik: 'man-40'
  };
  PROFILES.forEach(function (p) { if (PHOTOS[p.id]) p.img = 'assets/images/foreigners/' + PHOTOS[p.id] + '.webp'; });

  /* Avatar illustration (SVG data URI) – used for every profile photo */
  function svgAvatar(look, initials) {
    var l = look || { bg: ['#c4b5fd', '#0E7C7B'], skin: '#e8b48a', hair: '#2d1b0e', style: 'short', shirt: '#4c1d95' };
    var id = 'g' + Math.abs(hash(JSON.stringify(l) + (initials || '')));
    var hairBack = '', hairFront = '';
    if (l.style === 'long') {
      hairBack = '<path d="M29 48C25 20 40 15 50 15s25 5 21 33l3 30H26z" fill="' + l.hair + '"/>';
      hairFront = '<path d="M32 42C30 26 40 22 50 22s20 4 18 20c-4-8-10-11-18-11s-14 3-18 11z" fill="' + l.hair + '"/>';
    } else if (l.style === 'bun') {
      hairBack = '<circle cx="50" cy="19" r="9" fill="' + l.hair + '"/>';
      hairFront = '<path d="M32 42C30 26 40 22 50 22s20 4 18 20c-4-8-10-11-18-11s-14 3-18 11z" fill="' + l.hair + '"/>';
    } else if (l.style === 'buzz') {
      hairFront = '<path d="M33 40C32 28 41 24 50 24s18 4 17 16c-4-6-9-8-17-8s-13 2-17 8z" fill="' + l.hair + '" opacity=".85"/>';
    } else {
      hairFront = '<path d="M31 43C28 24 40 19 50 19s23 5 19 24c-3-9-9-13-19-13s-16 4-19 13z" fill="' + l.hair + '"/>';
    }
    var body = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + l.bg[0] + '"/><stop offset="1" stop-color="' + l.bg[1] + '"/></linearGradient></defs>' +
      '<rect width="100" height="100" fill="url(#' + id + ')"/>' + hairBack +
      '<path d="M14 100c0-24 17-31 36-31s36 7 36 31z" fill="' + l.shirt + '"/>' +
      '<rect x="43" y="58" width="14" height="14" rx="6" fill="' + l.skin + '"/>' +
      '<ellipse cx="50" cy="44" rx="17" ry="20" fill="' + l.skin + '"/>' + hairFront +
      '<circle cx="43.5" cy="46" r="1.8" fill="#2b2118"/><circle cx="56.5" cy="46" r="1.8" fill="#2b2118"/>' +
      '<path d="M44 54c3 3 9 3 12 0" stroke="#7a3d2b" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    if (initials) {
      body = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0a5c5b"/></linearGradient></defs>' +
        '<rect width="100" height="100" fill="url(#' + id + ')"/><text x="50" y="62" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="700" font-size="40" fill="#fff">' + initials + '</text>';
    }
    return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + body + '</svg>');
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; } return h; }

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */
  var state = null;
  var CD = {
    PROFILES: PROFILES, MIN_WITHDRAW: MIN_WITHDRAW, CURRENCIES: CURRENCIES, GENERIC_REPLIES: GENERIC_REPLIES,
    activeChat: null, round2: round2, startOfDay: startOfDay, startOfWeek: startOfWeek, startOfMonth: startOfMonth,
    isToday: isToday, dayKey: dayKey, DAY: DAY
  };

  function defaultUser() {
    return { username: '', phone: '', email: '', country: 'Kenya', bio: '', languages: ['English', 'Swahili'], interests: ['Languages', 'Culture'], photo: '', status: 'available' };
  }
  function defaultSettings() {
    return { notifyMessages: true, notifyEarnings: true, notifyWithdrawals: true, visibility: 'public', alwaysAvailable: false, currency: 'USD', timeFormat: '12h' };
  }

  function nextId(prefix) {
    state.seq = (state.seq || 1000) + 1;
    return prefix + '-' + state.seq;
  }

  function buildSeed(keepUser, keepSettings) {
    var now = Date.now(), rnd = mulberry32(42);
    var s = {
      version: 1, onboarded: !!(keepUser && keepUser.username), seq: 1000,
      user: keepUser || defaultUser(), settings: keepSettings || defaultSettings(),
      connections: SEED_CONNECTIONS.slice(), conversations: {}, earnings: [], withdrawals: [], pending: []
    };
    state = s; // nextId() needs state

    var rateOf = {}; PROFILES.forEach(function (p) { rateOf[p.id] = p.rate; });

    Object.keys(SEED_CHATS).forEach(function (pid) {
      var c = SEED_CHATS[pid];
      s.conversations[pid] = {
        unread: c.unread, replyIdx: 0, started: now - c.msgs[0][2] * 60000,
        messages: c.msgs.map(function (m, i) {
          var mine = m[0] === 'm';
          return { id: 'm' + pid + i, from: mine ? 'me' : 'them', text: m[1], ts: now - m[2] * 60000, earned: mine ? rateOf[pid] : 0 };
        })
      };
    });

    var convoIds = Object.keys(SEED_CHATS);
    for (var d = 179; d >= 0; d--) {
      var n = rnd() < 0.78 ? 1 : 0; if (rnd() < 0.3) n++;
      if (d <= 1) n = Math.max(n, 1);
      for (var k = 0; k < n; k++) {
        var pid = convoIds[Math.floor(rnd() * convoIds.length)];
        var qty = 6 + Math.floor(rnd() * 19);
        var ts = now - d * DAY - Math.floor(rnd() * (d === 0 ? 4 : 11)) * 3600000 - Math.floor(rnd() * 3000000);
        if (ts > now) ts = now - 60000;
        s.earnings.push({ id: nextId('TX'), ts: ts, partnerId: pid, qty: qty, amount: round2(qty * rateOf[pid]), status: 'Completed' });
      }
    }
    s.earnings.push({ id: nextId('TX'), ts: now - 25 * 60000, partnerId: 'olivia', qty: 5, amount: round2(5 * rateOf.olivia), status: 'Pending' });
    s.earnings.push({ id: nextId('TX'), ts: now - 40 * 60000, partnerId: 'ana', qty: 4, amount: round2(4 * rateOf.ana), status: 'Pending' });
    s.earnings.sort(function (a, b) { return a.ts - b.ts; });

    s.withdrawals = [
      { id: nextId('WD'), ts: now - 70 * DAY, amount: 20, method: 'M-Pesa', account: '+254 7XX XXX 678', status: 'Completed', auto: false },
      { id: nextId('WD'), ts: now - 38 * DAY, amount: 15, method: 'PayPal', account: '.wenshiw@gmail.com', status: 'Completed', auto: false },
      { id: nextId('WD'), ts: now - 21 * DAY, amount: 20, method: 'Bank transfer', account: 'Equity Bank • ••••4521', status: 'Completed', auto: false },
      { id: nextId('WD'), ts: now - 6 * DAY, amount: 8, method: 'Bank transfer', account: 'Equity Bank • ••••4521', status: 'Rejected', auto: false },
      { id: nextId('WD'), ts: now - 2 * DAY, amount: 10, method: 'M-Pesa', account: '+254 7XX XXX 678', status: 'Processing', auto: false }
    ];
    return s;
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var parsed = JSON.parse(raw); if (parsed && parsed.version === 1) { state = parsed; return; } }
    } catch (e) { /* fall through to seed */ }
    state = buildSeed();
    persist();
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ } }
  function emit(name, detail) {
    if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
  }

  CD.save = function () { persist(); emit('cd:change'); };
  Object.defineProperty(CD, 'state', { get: function () { return state; } });

  CD.reset = function () { state = buildSeed(state.user, state.settings); state.onboarded = true; persist(); emit('cd:change'); };
  CD.clearAll = function () { try { localStorage.removeItem(KEY); sessionStorage.removeItem('cd_session'); } catch (e) { /* ignore */ } };

  /* ------------------------------------------------------------------ */
  /* Lookups & formatting                                                */
  /* ------------------------------------------------------------------ */
  CD.profile = function (id) { for (var i = 0; i < PROFILES.length; i++) if (PROFILES[i].id === id) return PROFILES[i]; return null; };
  CD.avatar = function (p) { return p.img || svgAvatar(p.look); };
  CD.userAvatar = function () {
    var u = state.user;
    if (u.photo) return u.photo;
    var ini = (u.username || 'U').trim().split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
    return svgAvatar(null, ini);
  };
  CD.cur = function () { return CURRENCIES[state.settings.currency] || CURRENCIES.USD; };
  CD.money = function (usd, opts) {
    opts = opts || {};
    var c = CD.cur(), v = Math.abs(usd) * c.rate;
    var txt = c.symbol + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (opts.sign) txt = (usd < 0 ? '−' : '+') + txt;
    return txt;
  };
  CD.time = function (ts) {
    var d = new Date(ts), now = Date.now();
    var hr12 = state.settings.timeFormat !== '24h';
    var t = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: hr12 });
    if (hr12) t = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return t;
  };
  CD.dayLabel = function (ts) {
    var diff = (startOfDay(Date.now()) - startOfDay(ts)) / DAY;
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return new Date(ts).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  };
  CD.listTime = function (ts) {
    var diff = (startOfDay(Date.now()) - startOfDay(ts)) / DAY;
    if (diff === 0) return CD.time(ts);
    if (diff === 1) return 'Yesterday';
    return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };
  CD.date = function (ts) { return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  CD.dateTime = function (ts) { return CD.date(ts) + ', ' + CD.time(ts); };

  /* ------------------------------------------------------------------ */
  /* Statistics (derived – never stored, so every page agrees)           */
  /* ------------------------------------------------------------------ */
  CD.stats = function () {
    var total = 0, pending = 0, today = 0, i;
    for (i = 0; i < state.earnings.length; i++) {
      var e = state.earnings[i]; total += e.amount;
      if (e.status === 'Pending') pending += e.amount;
      if (isToday(e.ts)) today += e.amount;
    }
    var wdActive = 0, wdDone = 0, wdPending = 0;
    state.withdrawals.forEach(function (w) {
      if (w.status === 'Rejected') return;
      wdActive += w.amount;
      if (w.status === 'Completed') wdDone += w.amount; else wdPending += w.amount;
    });
    var sent = 0, received = 0, convos = 0, unread = 0;
    Object.keys(state.conversations).forEach(function (pid) {
      var c = state.conversations[pid]; convos++; unread += c.unread || 0;
      c.messages.forEach(function (m) { if (m.from === 'me') sent++; else if (m.from === 'them') received++; });
    });
    return {
      total: round2(total), pending: round2(pending), today: round2(today),
      available: round2(total - pending - wdActive), withdrawn: round2(wdDone), pendingWithdrawals: round2(wdPending),
      conversations: convos, sent: sent, received: received, connected: state.connections.length, unread: unread
    };
  };
  CD.partnerStats = function (pid) {
    var qty = 0, amt = 0;
    state.earnings.forEach(function (e) { if (e.partnerId === pid) { qty += e.qty; amt += e.amount; } });
    return { qty: qty, earned: round2(amt) };
  };
  CD.lastMessage = function (pid) {
    var c = state.conversations[pid]; if (!c) return null;
    for (var i = c.messages.length - 1; i >= 0; i--) if (c.messages[i].from !== 'system') return c.messages[i];
    return null;
  };
  CD.sortedConversations = function () {
    return Object.keys(state.conversations).map(function (pid) {
      var last = CD.lastMessage(pid);
      return { pid: pid, p: CD.profile(pid), c: state.conversations[pid], last: last, ts: last ? last.ts : state.conversations[pid].started };
    }).filter(function (x) { return x.p; }).sort(function (a, b) { return b.ts - a.ts; });
  };

  /* Earnings grouped by day + partner, for the history table */
  CD.earningsRows = function (range) {
    var from = 0, now = Date.now();
    if (range === 'today') from = startOfDay(now);
    else if (range === 'week') from = startOfWeek(now);
    else if (range === 'month') from = startOfMonth(now);
    var map = {}, rows = [];
    state.earnings.forEach(function (e) {
      if (e.ts < from) return;
      var k = dayKey(e.ts) + '|' + e.partnerId;
      if (!map[k]) { map[k] = { ts: e.ts, pid: e.partnerId, qty: 0, amount: 0, status: 'Completed', ids: [] }; rows.push(map[k]); }
      var r = map[k]; r.qty += e.qty; r.amount = round2(r.amount + e.amount); r.ids.push(e.id);
      if (e.ts > r.ts) r.ts = e.ts;
      if (e.status === 'Pending') r.status = 'Pending';
    });
    return rows.sort(function (a, b) { return b.ts - a.ts; });
  };

  /* Chart series: 'daily' (7 days), 'weekly' (8 weeks), 'monthly' (6 months) */
  CD.series = function (view) {
    var labels = [], values = [], now = Date.now(), i;
    function sumBetween(a, b) { var t = 0; state.earnings.forEach(function (e) { if (e.ts >= a && e.ts < b) t += e.amount; }); return round2(t); }
    if (view === 'weekly') {
      var w0 = startOfWeek(now);
      for (i = 7; i >= 0; i--) {
        var a = w0 - i * 7 * DAY; labels.push(new Date(a).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })); values.push(sumBetween(a, a + 7 * DAY));
      }
    } else if (view === 'monthly') {
      var d0 = new Date(now);
      for (i = 5; i >= 0; i--) {
        var ms = new Date(d0.getFullYear(), d0.getMonth() - i, 1), me = new Date(d0.getFullYear(), d0.getMonth() - i + 1, 1);
        labels.push(ms.toLocaleDateString('en-GB', { month: 'short' })); values.push(sumBetween(ms.getTime(), me.getTime()));
      }
    } else {
      var t0 = startOfDay(now);
      for (i = 6; i >= 0; i--) {
        var da = t0 - i * DAY; labels.push(i === 0 ? 'Today' : new Date(da).toLocaleDateString('en-GB', { weekday: 'short' })); values.push(sumBetween(da, da + DAY));
      }
    }
    return { labels: labels, values: values };
  };

  /* Transactions = earnings + withdrawals merged */
  CD.transactions = function () {
    var list = [];
    state.earnings.forEach(function (e) {
      var p = CD.profile(e.partnerId);
      list.push({ id: e.id, ts: e.ts, type: 'earning', amount: e.amount, status: e.status,
        desc: 'Chat earnings – ' + (p ? p.name : 'Unknown') + (p ? ' (' + p.wants + ')' : '') + ' · ' + e.qty + (e.qty === 1 ? ' message' : ' messages') });
    });
    state.withdrawals.forEach(function (w) {
      list.push({ id: w.id, ts: w.ts, type: 'withdrawal', amount: -w.amount, status: w.status, desc: 'Withdrawal request to ' + w.method });
    });
    return list.sort(function (a, b) { return b.ts - a.ts; });
  };

  /* ------------------------------------------------------------------ */
  /* Connections & chats                                                 */
  /* ------------------------------------------------------------------ */
  CD.isConnected = function (id) { return state.connections.indexOf(id) !== -1; };
  CD.addConnection = function (id) { if (!CD.isConnected(id)) { state.connections.push(id); CD.save(); } };
  CD.removeConnection = function (id) { state.connections = state.connections.filter(function (x) { return x !== id; }); CD.save(); };

  CD.startChat = function (id) {
    var p = CD.profile(id); if (!p) return false;
    if (!state.conversations[id]) {
      var now = Date.now();
      state.conversations[id] = { unread: 0, replyIdx: 0, started: now, messages: [
        { id: nextId('S'), from: 'system', text: 'Chat started. You earn ' + CD.money(p.rate) + ' per qualifying message you send.', ts: now, earned: 0 },
        { id: nextId('M'), from: 'them', text: p.opening, ts: now + 1, earned: 0 }
      ] };
    }
    if (!CD.isConnected(id)) state.connections.push(id);
    CD.save();
    return true;
  };

  function qualifies(text) {
    var letters = text.match(/[\p{L}\p{N}]/gu) || [];
    if (letters.length < 3 || text.length < 5) return false;
    var uniq = {}; letters.forEach(function (ch) { uniq[ch.toLowerCase()] = 1; });
    return Object.keys(uniq).length >= 3;
  }

  /* Returns { ok, reason, message, earned } */
  CD.sendMessage = function (pid, raw) {
    var p = CD.profile(pid), c = state.conversations[pid];
    if (!p || !c) return { ok: false, reason: 'Conversation not found.' };
    var text = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!text) return { ok: false, reason: 'Type a message first.' };
    if (text.length > 500) return { ok: false, reason: 'Messages are limited to 500 characters.' };
    var now = Date.now(), lastMine = null;
    for (var i = c.messages.length - 1; i >= 0; i--) if (c.messages[i].from === 'me') { lastMine = c.messages[i]; break; }
    if (lastMine && lastMine.text.toLowerCase() === text.toLowerCase() && now - lastMine.ts < 120000) {
      return { ok: false, reason: 'Duplicate message – not sent and no earnings added.' };
    }
    var ok = qualifies(text);
    var msg = { id: nextId('M'), from: 'me', text: text, ts: now, earned: 0 };
    if (ok) {
      msg.earned = p.rate;
      state.earnings.push({ id: nextId('TX'), ts: now, partnerId: pid, qty: 1, amount: p.rate, status: 'Completed', msgId: msg.id });
    } else {
      msg.note = 'Not eligible – write a few more words to earn';
    }
    c.messages.push(msg);
    state.pending.push({ pid: pid, due: now + 1600 + Math.floor(Math.random() * 1800) });
    CD.save();
    return { ok: true, message: msg, earned: msg.earned };
  };

  CD.isTyping = function (pid) { return state.pending.some(function (x) { return x.pid === pid; }); };

  function deliverDue() {
    var now = Date.now(), due = state.pending.filter(function (x) { return x.due <= now; });
    if (!due.length) return;
    state.pending = state.pending.filter(function (x) { return x.due > now; });
    due.forEach(function (x) {
      var p = CD.profile(x.pid), c = state.conversations[x.pid]; if (!p || !c) return;
      var bank = p.replies.concat(GENERIC_REPLIES);
      var text = bank[c.replyIdx % bank.length]; c.replyIdx++;
      c.messages.push({ id: nextId('M'), from: 'them', text: text, ts: Date.now(), earned: 0 });
      var viewing = CD.activeChat === x.pid;
      if (!viewing) c.unread = (c.unread || 0) + 1;
      persist(); emit('cd:change'); emit('cd:reply', { pid: x.pid, viewing: viewing });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Withdrawals                                                         */
  /* ------------------------------------------------------------------ */
  CD.withdraw = function (req) {
    var amount = Number(req.amount), st = CD.stats();
    if (!req.amount || isNaN(amount) || amount <= 0) return { ok: false, field: 'amount', error: 'Enter a valid withdrawal amount.' };
    if (Math.round(amount * 100) !== amount * 100 && Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6) return { ok: false, field: 'amount', error: 'Use at most two decimal places.' };
    amount = round2(amount);
    if (amount < MIN_WITHDRAW) return { ok: false, field: 'amount', error: 'The minimum withdrawal is ' + CD.money(MIN_WITHDRAW) + '.' };
    if (amount > st.available) return { ok: false, field: 'amount', error: 'Amount is more than your available balance (' + CD.money(st.available) + ').' };
    if (['M-Pesa', 'Bank transfer', 'PayPal'].indexOf(req.method) === -1) return { ok: false, field: 'method', error: 'Choose a payment method.' };
    var acct = String(req.account || '').trim();
    if (req.method === 'M-Pesa') {
      if (!/^\+?\d{9,15}$/.test(acct.replace(/[\s\-()]/g, ''))) return { ok: false, field: 'account', error: 'Enter a valid M-Pesa phone number.' };
    } else if (req.method === 'PayPal') {
      if (!CD.validate.email(acct)) return { ok: false, field: 'account', error: 'Enter a valid PayPal email address.' };
    } else {
      var bank = String(req.bank || '').trim();
      if (bank.length < 2) return { ok: false, field: 'bank', error: 'Enter your bank name.' };
      if (!/^\d{6,20}$/.test(acct.replace(/[\s\-]/g, ''))) return { ok: false, field: 'account', error: 'Enter a valid account number (6–20 digits).' };
      acct = bank + ' • ' + acct.replace(/[\s\-]/g, '');
    }
    var w = { id: nextId('WD'), ts: Date.now(), amount: amount, method: req.method, account: acct, status: 'Pending', auto: true };
    state.withdrawals.unshift(w);
    CD.save();
    return { ok: true, withdrawal: w };
  };

  function advance() {
    var now = Date.now(), changed = false, completed = [];
    state.withdrawals.forEach(function (w) {
      if (!w.auto || w.status === 'Completed' || w.status === 'Rejected') return;
      var age = now - w.ts, next = age > 45000 ? 'Completed' : age > 15000 ? 'Processing' : 'Pending';
      if (next !== w.status) { w.status = next; changed = true; if (next === 'Completed') completed.push(w); }
    });
    state.earnings.forEach(function (e) { if (e.status === 'Pending' && now - e.ts > 2 * 3600000) { e.status = 'Completed'; changed = true; } });
    if (changed) { persist(); emit('cd:change'); completed.forEach(function (w) { emit('cd:withdrawal', { w: w }); }); }
  }

  /* ------------------------------------------------------------------ */
  /* Validation                                                          */
  /* ------------------------------------------------------------------ */
  /* Countries (ISO code + dial code) used by sign-up, profile and the top bar */
  CD.COUNTRIES = [
    ['Algeria','DZ','+213'],['Angola','AO','+244'],['Benin','BJ','+229'],['Botswana','BW','+267'],['Burkina Faso','BF','+226'],['Burundi','BI','+257'],
    ['Cameroon','CM','+237'],['Cape Verde','CV','+238'],['Central African Republic','CF','+236'],['Chad','TD','+235'],['Comoros','KM','+269'],['DR Congo','CD','+243'],
    ['Republic of the Congo','CG','+242'],['Djibouti','DJ','+253'],['Egypt','EG','+20'],['Equatorial Guinea','GQ','+240'],['Eritrea','ER','+291'],['Eswatini','SZ','+268'],
    ['Ethiopia','ET','+251'],['Gabon','GA','+241'],['Gambia','GM','+220'],['Ghana','GH','+233'],['Guinea','GN','+224'],['Guinea-Bissau','GW','+245'],['Ivory Coast','CI','+225'],
    ['Kenya','KE','+254'],['Lesotho','LS','+266'],['Liberia','LR','+231'],['Libya','LY','+218'],['Madagascar','MG','+261'],['Malawi','MW','+265'],['Mali','ML','+223'],
    ['Mauritania','MR','+222'],['Mauritius','MU','+230'],['Morocco','MA','+212'],['Mozambique','MZ','+258'],['Namibia','NA','+264'],['Niger','NE','+227'],['Nigeria','NG','+234'],
    ['Rwanda','RW','+250'],['Senegal','SN','+221'],['Seychelles','SC','+248'],['Sierra Leone','SL','+232'],['Somalia','SO','+252'],['South Africa','ZA','+27'],
    ['South Sudan','SS','+211'],['Sudan','SD','+249'],['Tanzania','TZ','+255'],['Togo','TG','+228'],['Tunisia','TN','+216'],['Uganda','UG','+256'],['Zambia','ZM','+260'],['Zimbabwe','ZW','+263']
  ].map(function (c) { return { name: c[0], code: c[1], dial: c[2] }; });
  CD.country = function (name) { return CD.COUNTRIES.filter(function (c) { return c.name === name; })[0] || null; };
  CD.flagEmoji = function (code) { return code ? String.fromCodePoint.apply(null, code.toUpperCase().split('').map(function (ch) { return 127397 + ch.charCodeAt(0); })) : '🌍'; };

  CD.validate = {
    country: function (v) { return CD.country(v) ? '' : 'Please select your country.'; },
    username: function (v) {
      v = String(v || '').trim();
      if (!v) return 'Username is required.';
      if (v.length < 3) return 'Username must be at least 3 characters.';
      if (v.length > 30) return 'Username must be 30 characters or fewer.';
      if (!/^[\p{L}\p{N} ._-]+$/u.test(v)) return 'Use only letters, numbers, spaces, dots, dashes or underscores.';
      return '';
    },
    phone: function (v) {
      v = String(v || '').trim();
      if (!v) return 'Phone number is required.';
      if (!/^\+?[\d\s\-()]+$/.test(v)) return 'Phone number can only contain digits, spaces, + and dashes.';
      var digits = v.replace(/\D/g, '');
      if (digits.length < 9 || digits.length > 15) return 'Enter a valid phone number (9–15 digits), e.g. +254 712 345 678.';
      return '';
    },
    email: function (v) {
      if (arguments.length && typeof v === 'string' && v.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return true;
      return false;
    },
    emailMsg: function (v) {
      v = String(v || '').trim();
      if (!v) return 'Email address is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email address, e.g. name@example.com.';
      return '';
    }
  };

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */
  CD.init = function () {
    load();
    try {
      if (state.settings.alwaysAvailable && !sessionStorage.getItem('cd_session')) { state.user.status = 'available'; persist(); }
      sessionStorage.setItem('cd_session', '1');
    } catch (e) { /* ignore */ }
    deliverDue(); advance();
    if (typeof window !== 'undefined') {
      setInterval(function () { deliverDue(); }, 800);
      setInterval(advance, 4000);
      window.addEventListener('storage', function (ev) {
        if (ev.key === KEY && ev.newValue) { try { state = JSON.parse(ev.newValue); emit('cd:change'); } catch (e) { /* ignore */ } }
      });
    }
  };

  global.CD = CD;
  if (typeof module !== 'undefined' && module.exports) module.exports = CD;
})(typeof window !== 'undefined' ? window : globalThis);
