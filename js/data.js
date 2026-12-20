/* ==========================================================================
   REKHTA LEARNING — STRUCTURED CONTENT & BESPOKE SVG ARTWORK
   ========================================================================== */

(function (global) {
  function makeArtSVG({ title, urdu, accent = '#C9A465', bg1 = '#4A1516', bg2 = '#1E1412', badge = '' }) {
    const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const safeBadge = badge.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${bg1}"/>
            <stop offset="100%" stop-color="${bg2}"/>
          </linearGradient>
          <radialGradient id="glow" cx="50%" cy="42%" r="50%">
            <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="640" height="400" fill="url(#g)"/>
        <rect width="640" height="400" fill="url(#glow)"/>
        <path d="M120 400 L120 175 Q120 75 320 45 Q520 75 520 175 L520 400" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
        <path d="M145 400 L145 182 Q145 96 320 68 Q495 96 495 182 L495 400" fill="none" stroke="${accent}" stroke-opacity="0.18" stroke-width="1"/>
        <circle cx="320" cy="45" r="5" fill="${accent}" opacity="0.8"/>
        <text x="320" y="195" text-anchor="middle" fill="${accent}" font-family="Georgia, serif" font-size="58" opacity="0.92">${urdu}</text>
        <text x="320" y="268" text-anchor="middle" fill="#FFFCF5" font-family="Georgia, serif" font-size="25" font-weight="bold">${safeTitle}</text>
        ${safeBadge ? `<text x="320" y="305" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="13" letter-spacing="3" opacity="0.85">${safeBadge.toUpperCase()}</text>` : ''}
      </svg>
    `.trim();
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function makePortraitFallback(name, initials) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <defs>
          <linearGradient id="p" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#6B1D1E"/>
            <stop offset="100%" stop-color="#221915"/>
          </linearGradient>
        </defs>
        <rect width="240" height="240" fill="url(#p)"/>
        <circle cx="120" cy="120" r="102" fill="none" stroke="#C9A465" stroke-width="2" stroke-opacity="0.6"/>
        <text x="120" y="136" text-anchor="middle" fill="#EFE2C4" font-family="Georgia, serif" font-size="64" font-weight="bold">${initials}</text>
      </svg>
    `.trim();
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const allCourses = [
    {
      id: 1,
      title: 'Urdu Script Mastery',
      duration: '6 weeks',
      price: '₹2,499',
      originalPrice: '₹3,999',
      level: 'Beginner',
      category: 'Language',
      image: makeArtSVG({ title: 'Urdu Script Mastery', urdu: 'اُردو رسمِ خط', badge: 'Beginner • 6 Weeks' }),
      instructor: 'Ustad Altaf Hussain',
      rating: 4.9,
      students: 2340,
      description: 'Master the flowing Nastaliq script, letter joinings, and diacritics to read classical manuscripts and modern Urdu with effortless grace.',
      curriculum: [
        'Introduction to the 38-letter Urdu Alphabet',
        'Initial, Medial & Final Letter Forms',
        'Zabar, Zer, Pesh & Nuqta Precision',
        'Reading Guided Classical Couplets',
        'Qalam Strokes & Pen Angle Practice',
        'Final Manuscript Reading Capstone'
      ],
      badge: 'Best Seller'
    },
    {
      id: 2,
      title: 'Urdu Poetry: Ghazal & Nazm',
      duration: '8 weeks',
      price: '₹3,499',
      originalPrice: '₹4,999',
      level: 'Intermediate',
      category: 'Poetry',
      image: makeArtSVG({ title: 'Ghazal & Nazm', urdu: 'غزل اور نظم', bg1: '#2D211B', bg2: '#120D0B', badge: 'Intermediate • 8 Weeks' }),
      instructor: 'Dr. Fatima Hasan',
      rating: 4.8,
      students: 1850,
      description: 'Journey through the soul of the Ghazal from Mir and Ghalib to Faiz. Learn radif, qafiya, matla, maqta, and emotional imagery.',
      curriculum: [
        'Anatomy of a Ghazal: Matla, Maqta & Sher',
        'Radif, Qafiya & Musicality of Meter (Behr)',
        'Symbolism: Ishq, Maikhana, Gul-o-Bulbul',
        'Mirza Ghalib & Mir Taqi Mir Close Readings',
        'Modern Nazm & Progressive Writers',
        'Composing & Reciting Your Own Couplet'
      ],
      badge: 'Popular'
    },
    {
      id: 3,
      title: 'Advanced Urdu Literature',
      duration: '12 weeks',
      price: '₹4,999',
      originalPrice: '₹7,499',
      level: 'Advanced',
      category: 'Poetry',
      image: makeArtSVG({ title: 'Classical Literature', urdu: 'ادبِ عالیہ', bg1: '#3D1924', bg2: '#160A0E', badge: 'Advanced • 12 Weeks' }),
      instructor: 'Prof. Imran Ali',
      rating: 4.9,
      students: 920,
      description: 'Dive deep into Dastan, Manto, Premchand, Ismat Chughtai, and Iqbal’s philosophical prose and poetry.',
      curriculum: [
        'Dastan-goi & Oral Storytelling Traditions',
        'Premchand & Early Social Realism',
        'Saadat Hasan Manto: Partition Short Fiction',
        'Allama Iqbal: Khudi & Metaphysical Verse',
        'Literary Criticism & Poetics',
        'Capstone Research Essay'
      ],
      badge: 'Advanced'
    },
    {
      id: 4,
      title: 'Conversational Urdu & Tehzeeb',
      duration: '4 weeks',
      price: '₹1,999',
      originalPrice: '₹2,999',
      level: 'Beginner',
      category: 'Language',
      image: makeArtSVG({ title: 'Conversational Urdu', urdu: 'گفتگو اور تہذیب', bg1: '#233329', bg2: '#101813', badge: 'Beginner • 4 Weeks' }),
      instructor: 'Baji Sara',
      rating: 4.8,
      students: 3100,
      description: 'Speak Urdu with warmth, etiquette (Tehzeeb), and authentic pronunciation—from everyday dialogues to literary idioms.',
      curriculum: [
        'Aadaab, Pronouns & Politeness Registers (Aap/Tum)',
        'Authentic Pronunciation: Qaaf, Khay, Ghayn, Zay',
        'Everyday & Cultural Conversations',
        'Proverbs (Muhavare) in Daily Speech',
        'Live Guided Mushaira Roleplay'
      ],
      badge: 'New'
    },
    {
      id: 5,
      title: 'Nastaliq Calligraphy Atelier',
      duration: '6 weeks',
      price: '₹2,999',
      originalPrice: '₹4,499',
      level: 'Intermediate',
      category: 'Culture',
      image: makeArtSVG({ title: 'Nastaliq Calligraphy', urdu: 'خوش نویسی', bg1: '#422B14', bg2: '#191008', badge: 'Art & Culture • 6 Weeks' }),
      instructor: 'Ustad Zafar',
      rating: 4.8,
      students: 1250,
      description: 'Experience the meditative geometry of Nastaliq calligraphy using traditional bamboo qalam proportions and modern digital ink.',
      curriculum: [
        'Nuqta Proportions & Reed Qalam Angles',
        'Curves, Kashish & Hanging Baselines',
        'Composing Classical Couplets Visually',
        'Gold Illumination & Manuscript Borders',
        'Digital Nastaliq Art Portfolio'
      ],
      badge: 'Art & Culture'
    },
    {
      id: 6,
      title: 'Classical Urdu Prose & Dastan',
      duration: '10 weeks',
      price: '₹3,999',
      originalPrice: '₹5,999',
      level: 'Advanced',
      category: 'Culture',
      image: makeArtSVG({ title: 'Classical Prose', urdu: 'داستان گوئی', bg1: '#262134', bg2: '#110F18', badge: 'Advanced • 10 Weeks' }),
      instructor: 'Dr. Khalid Mir',
      rating: 4.9,
      students: 680,
      description: 'Read Fort William College classics, Ghalib’s intimate letters (Khutoot-e-Ghalib), and master eloquent Urdu prose.',
      curriculum: [
        'Sab Ras & Early Deccani Prose',
        'Mir Amman & Bagh-o-Bahar',
        'Ghalib’s Letters: Making Prose Conversational',
        'Qurratulain Hyder & Modernist Narratives',
        'Expressive Prose Workshop'
      ],
      badge: 'Heritage'
    }
  ];

  const blogPosts = [
    {
      id: 1,
      title: "The Magic of Ghalib: A Beginner's Guide",
      category: 'Poetry',
      excerpt: 'Explore the timeless couplets of Mirza Ghalib—where wit, heartbreak, and cosmic philosophy meet in two luminous lines.',
      fullContent: `Mirza Asadullah Khan Ghalib (1797–1869) transformed Urdu poetry from conventional romance into an inquiry about human existence. In just two lines (a sher), he holds sorrow and irony side by side.\n\nTake his immortal opening:\n"ہزاروں خواہشیں ایسی کہ ہر خواہش پہ دم نکلے"\n("Thousands of desires, each worth dying for — many were fulfilled, yet too few.")\n\nWhat makes Ghalib resonate across centuries is his refusal to preach. He invites the reader into doubt, longing, and quiet laughter even in pain.`,
      date: 'March 15, 2026',
      author: 'Dr. Fatima Hasan',
      readTime: '6 min',
      image: makeArtSVG({ title: 'Mirza Ghalib', urdu: 'مرزا غالب', bg1: '#4E1A1B', bg2: '#1A0B0C' })
    },
    {
      id: 2,
      title: '10 Urdu Words That Carry an Entire World',
      category: 'Language',
      excerpt: 'From Nazakat to Sukoon and Justaju—discover untranslatable Urdu expressions that enrich everyday thought.',
      fullContent: `Some languages name objects; Urdu names states of the heart.\n\n1. نزاکت (Nazakat) — Delicate grace in gesture or speech.\n2. سکون (Sukoon) — Deep inner stillness.\n3. جستجو (Justaju) — Restless, soulful quest.\n4. محفل (Mehfil) — An intimate gathering illuminated by poetry or music.\n5. تہذیب (Tehzeeb) — Refined etiquette rooted in empathy.\n\nUsing even a handful of these words invites a slower, more attentive way of speaking.`,
      date: 'March 10, 2026',
      author: 'Sana Khan',
      readTime: '5 min',
      image: makeArtSVG({ title: 'Luminous Vocabulary', urdu: 'الفاظ کا جہاں', bg1: '#2B2418', bg2: '#120F0A' })
    },
    {
      id: 3,
      title: 'How to Read Nastaliq Calligraphy',
      category: 'Art',
      excerpt: 'Unlock the diagonal flow of Nastaliq—why letters cascade downward like water and how your eye learns to follow.',
      fullContent: `Developed in 14th–15th century Persia and perfected in South Asia, Nastaliq combines Naskh and Taliq into a script that floats diagonally from upper-right to lower-left.\n\nEvery letter is measured by the diamond-shaped dot (nuqta) left by a beveled reed pen. When you notice the cascading rhythm and the sweeping kashish extensions, reading Nastaliq feels less like decoding text and more like following music on a page.`,
      date: 'March 5, 2026',
      author: 'Ustad Zafar',
      readTime: '8 min',
      image: makeArtSVG({ title: 'Nastaliq Script', urdu: 'نستعلیق', bg1: '#3D2714', bg2: '#170E07' })
    },
    {
      id: 4,
      title: 'The Silk Road Roots of Urdu',
      category: 'History',
      excerpt: 'How Prakrit grammar embraced Persian, Arabic, and Turkic vocabulary along trade routes and courts to create Urdu.',
      fullContent: `Urdu’s grammatical skeleton—its verbs, postpositions, and everyday heartbeat—grew organically from North Indian Khari Boli. Onto this living frame, centuries of cultural exchange layered Persian imagery, Arabic precision, and Deccani warmth.\n\nThe result is a language that feels simultaneously rooted in South Asian soil and connected to a vast cosmopolitan literary tradition.`,
      date: 'February 28, 2026',
      author: 'Prof. Imran Ali',
      readTime: '9 min',
      image: makeArtSVG({ title: 'History of Urdu', urdu: 'تاریخِ اُردو', bg1: '#2A2233', bg2: '#110E16' })
    },
    {
      id: 5,
      title: 'Five Poets Who Shaped Modern Verse',
      category: 'Poetry',
      excerpt: 'From Mir Taqi Mir and Ghalib to Iqbal, Faiz Ahmed Faiz, and Parveen Shakir—five voices that redefined emotion.',
      fullContent: `To understand Urdu poetry is to sit in five unforgettable company:\n• Mir Taqi Mir — the raw ache of vulnerability.\n• Mirza Ghalib — philosophical wit.\n• Allama Iqbal — soaring selfhood (Khudi).\n• Faiz Ahmed Faiz — love woven into resistance.\n• Parveen Shakir — fearless intimacy in modern idiom.`,
      date: 'February 20, 2026',
      author: 'Dr. Fatima Hasan',
      readTime: '7 min',
      image: makeArtSVG({ title: 'Five Masters', urdu: 'پانچ شعراء', bg1: '#441C24', bg2: '#16090C' })
    },
    {
      id: 6,
      title: '5 Pronunciation Secrets for Beginners',
      category: 'Language',
      excerpt: 'Master the subtle differences between Kaaf and Qaaf, Seen and Sheen, and bring authentic cadence to your speech.',
      fullContent: `True elegance in spoken Urdu lives in clarity:\n1. Distinguish ک (Kaf, soft front k) from ق (Qaaf, deep uvular k).\n2. Roll ر (Re) lightly rather than swallowing it.\n3. Feel the airy breath of خ (Khay) vs گ (Gaaf) vs غ (Ghayn).\n\nPractice aloud for five minutes daily with our interactive pronunciation studio and watch your fluency transform.`,
      date: 'February 15, 2026',
      author: 'Ms. Sana Khan',
      readTime: '6 min',
      image: makeArtSVG({ title: 'Voice & Cadence', urdu: 'تلفظ', bg1: '#1E3028', bg2: '#0B1310' })
    }
  ];

  const poets = [
    {
      id: 'ghalib',
      name: 'Mirza Ghalib',
      title: 'The Philosopher Poet (1797–1869)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/e/e9/Mirza_Ghalib.jpg',
      fallback: makePortraitFallback('Mirza Ghalib', 'MG'),
      urdu: 'ہزاروں خواہشیں ایسی کہ ہر خواہش پہ دم نکلے',
      roman: 'Hazaaron khwahishen aisi ke har khwahish pe dam nikle...',
      tamil: 'உயிரையே உருக்கும் ஆயிரம் ஆசைகள் நெஞ்சில்... எத்தனையோ கனவுகள் நிறைவேறினாலும், ஏக்கம் மட்டும் இன்னும் தீரவில்லையே!',
      english: 'Thousands of desires, each so intense it could take my breath; many were fulfilled, yet too few.',
      bio: 'Undisputed master of the Urdu and Persian ghazal in 19th-century Delhi. Ghalib infused classical verse with existential questioning, paradox, and unforgettable grace.'
    },
    {
      id: 'iqbal',
      name: 'Allama Iqbal',
      title: 'Poet of the East (1877–1938)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/9/91/Iqbal_in_1933.jpg',
      fallback: makePortraitFallback('Allama Iqbal', 'AI'),
      urdu: 'خودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے',
      roman: 'Khudi ko kar buland itna ke har taqdeer se pehle...',
      tamil: 'உன் ஆன்மாவை வானளாவ உயர்த்து — விதியை எழுதும் முன் இறைவனே உன்னிடம், "உன் விருப்பம் என்ன?" எனக் கேட்கட்டும்!',
      english: 'Elevate your Self so high that before every decree of fate, God Himself asks: What is your desire?',
      bio: 'Philosopher, barrister, and visionary poet whose concept of Khudi (selfhood) awakened generations toward courage, action, and spiritual transcendence.'
    },
    {
      id: 'faiz',
      name: 'Faiz Ahmed Faiz',
      title: 'Voice of Revolution (1911–1984)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/9/93/Faiz_Ahmad_Faiz.jpg',
      fallback: makePortraitFallback('Faiz Ahmed Faiz', 'FF'),
      urdu: 'مجھ سے پہلی سی محبت مرے محبوب نہ مانگ',
      roman: 'Mujh se pehli si mohabbat mere mehboob na maang...',
      tamil: 'என் உயிரே, பழைய அந்த முதல் காதலை மீண்டும் என்னிடம் கேட்காதே... காதலை விடவும் ஆழமான துயரங்கள் இவ்வுலகில் உண்டே!',
      english: 'Do not ask me, my beloved, for that same first love again—for the world holds sorrows beyond love alone.',
      bio: 'Lenin Peace Prize laureate who transformed romantic Urdu imagery into luminous poetry of dignity, justice, and human solidarity.'
    },
    {
      id: 'mir',
      name: 'Mir Taqi Mir',
      title: 'Khuda-e-Sukhan (1723–1810)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/e/ee/Mir_Taqi_Mir.jpg',
      fallback: makePortraitFallback('Mir Taqi Mir', 'MM'),
      urdu: 'پتّا پتّا بوٹا بوٹا حال ہمارا جانے ہے',
      roman: 'Patta patta boota boota haal hamara jaane hai...',
      tamil: 'தோட்டத்தின் ஒவ்வொரு இலையும் மலரும் என் இதயத்தின் வலியை அறியும்... அந்த ஒரு மலர் அறியாமல் போகலாம், ஆனால் வனம் முழுதும் என் காதலை அறியுமே!',
      english: 'Every leaf and every sprig knows the state of my heart; only the beloved remains unaware.',
      bio: 'Revered as Khuda-e-Sukhan (God of Poetry), Mir set the emotional benchmark of simplicity and aching tenderness in the classical Urdu ghazal.'
    }
  ];

  const mainPoetry = [
    {
      id: 1,
      poet: 'Mirza Ghalib',
      emotion: 'Longing (ஏக்கம்)',
      urdu: 'ہزاروں خواہشیں ایسی کہ ہر خواہش پہ دم نکلے',
      roman: 'Hazaaron khwahishen aisi ke har khwahish pe dam nikle — bahut nikle mere armaan lekin phir bhi kam nikle',
      tamil: 'உயிரையே உருக்கும் ஆயிரம் ஆசைகள் நெஞ்சில்... எத்தனையோ கனவுகள் நிறைவேறினாலும், ஏக்கம் மட்டும் இன்னும் தீரவில்லையே!',
      english: 'Thousands of desires, each worth dying for—many of my longings came true, yet far too few.'
    },
    {
      id: 2,
      poet: 'Mirza Ghalib',
      emotion: 'Vulnerability (நெஞ்சுருக்கம்)',
      urdu: 'دل ہی تو ہے نہ سنگ و خشت، درد سے بھر نہ آئے کیوں',
      roman: 'Dil hi to hai na sang-o-khisht, dard se bhar na aaye kyun',
      tamil: 'இது கல்லோ செங்கல்லோ அல்லவே, துடிக்கும் இதயம்தானே... வலியால் ஏன் கண்கள் கலங்கித் ததும்பக் கூடாது?',
      english: 'It is only a human heart, not stone or brick—why should it not brim with sorrow?'
    },
    {
      id: 3,
      poet: 'Allama Iqbal',
      emotion: 'Selfhood & Courage (ஆன்ம எழுச்சி)',
      urdu: 'خودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے',
      roman: 'Khudi ko kar buland itna ke har taqdeer se pehle — Khuda bande se khud pooche bata teri raza kya hai',
      tamil: 'உன் ஆன்மாவை வானளாவ உயர்த்து — விதியை எழுதும் முன் இறைவனே உன்னிடம், "உன் விருப்பம் என்ன?" எனக் கேட்கட்டும்!',
      english: 'Elevate your selfhood so high that before every decree, Providence itself asks: What is your desire?'
    },
    {
      id: 4,
      poet: 'Allama Iqbal',
      emotion: 'Wonder & Quest (வானுயர் தேடல்)',
      urdu: 'ستاروں سے آگے جہاں اور بھی ہیں',
      roman: 'Sitaaron se aage jahaan aur bhi hain — abhi ishq ke imtihaan aur bhi hain',
      tamil: 'நட்சத்திரங்களுக்கு அப்பாலும் இன்னும் புதிய உலகங்கள் காத்திருக்கின்றன... அன்பிற்கும் ஆன்மாவிற்கும் இன்னும் பல பரீட்சைகள் உண்டு!',
      english: 'Beyond the stars, there are still more worlds; love still has many trials ahead.'
    },
    {
      id: 5,
      poet: 'Faiz Ahmed Faiz',
      emotion: 'Love & Humanity (காதலும் மனிதாபிமானமும்)',
      urdu: 'مجھ سے پہلی سی محبت مرے محبوب نہ مانگ',
      roman: 'Mujh se pehli si mohabbat mere mehboob na maang — aur bhi dukh hain zamaane mein mohabbat ke siwa',
      tamil: 'என் உயிரே, பழைய அந்த முதல் காதலை மீண்டும் என்னிடம் கேட்காதே... காதலை விடவும் ஆழமான துயரங்கள் இவ்வுலகில் உண்டே!',
      english: 'Do not ask me, my beloved, for that same first love again—there are sorrows in this world beyond love alone.'
    },
    {
      id: 6,
      poet: 'Faiz Ahmed Faiz',
      emotion: 'Hope & Awakening (நம்பிக்கை)',
      urdu: 'گلوں میں رنگ بھرے بادِ نو بہار چلے',
      roman: 'Gulon mein rang bhare baad-e-nau-bahaar chale — chale bhi aao ke gulshan ka kaarobaar chale',
      tamil: 'பூக்களில் வண்ணம் நிறைக்கும் வசந்தக் காற்றே வீசு... நீயும் வந்து சேர், அப்போதுதான் வாழ்வின் பூந்தோட்டம் மீண்டும் மலரும்!',
      english: 'May the breeze of a new spring fill every blossom with color—come, so the garden of life may bloom again.'
    },
    {
      id: 7,
      poet: 'Mir Taqi Mir',
      emotion: 'Tenderness (மென்மை)',
      urdu: 'پتّا پتّا بوٹا بوٹا حال ہمارا جانے ہے',
      roman: 'Patta patta boota boota haal hamara jaane hai — jaane na jaane gul hi na jaane baagh to saara jaane hai',
      tamil: 'தோட்டத்தின் ஒவ்வொரு இலையும் மலரும் என் இதயத்தின் வலியை அறியும்... அந்த ஒரு மலர் அறியாமல் போகலாம், ஆனால் வனம் முழுதும் என் காதலை அறியுமே!',
      english: 'Every leaf and every sprig knows the state of my heart; whether the rose knows or not, the entire garden knows.'
    },
    {
      id: 8,
      poet: 'Jaun Elia',
      emotion: 'Bittersweet Solitude (தனிமை)',
      urdu: 'میں بھی بہت عجیب ہوں اتنا عجیب ہوں کہ بس',
      roman: 'Main bhi bahut ajeeb hoon itna ajeeb hoon ke bas — khud ko tabah kar liya aur malaal bhi nahin',
      tamil: 'நானும் ஒரு விசித்திரமானவன் தான்... என்னையே முழுதாய் உடைத்துக் கொண்டேன், ஆனாலும் ஒரு துளி வருத்தம் கூட இல்லையே!',
      english: 'I too am strange—so strangely made that I unraveled myself completely, and felt not a trace of regret.'
    }
  ];

  const bookPages = [
    {
      poet: 'Mirza Ghalib',
      urdu: 'ہزاروں خواہشیں ایسی کہ ہر خواہش پہ دم نکلے',
      roman: 'Hazaaron khwahishen aisi ke har khwahish pe dam nikle...',
      english: 'Thousands of desires, each worth dying for...',
      tamil: 'உயிரையே உருக்கும் ஆயிரம் ஆசைகள் நெஞ்சில்... ஏக்கம் மட்டும் இன்னும் தீரவில்லையே!'
    },
    {
      poet: 'Allama Iqbal',
      urdu: 'ستاروں سے آگے جہاں اور بھی ہیں',
      roman: 'Sitaaron se aage jahaan aur bhi hain...',
      english: 'Beyond the stars, there are still more worlds to discover...',
      tamil: 'நட்சத்திரங்களுக்கு அப்பாலும் இன்னும் புதிய உலகங்கள் காத்திருக்கின்றன...'
    },
    {
      poet: 'Faiz Ahmed Faiz',
      urdu: 'بول کہ لب آزاد ہیں تیرے',
      roman: 'Bol ke lab azaad hain tere, bol zabaan ab tak teri hai...',
      english: 'Speak, for your lips are free; speak, for your voice is still yours.',
      tamil: 'பேசு, உன் உதடுகள் சுதந்திரமானவை; உன் குரல் இன்னும் உனக்குச் சொந்தமானதே!'
    },
    {
      poet: 'Mir Taqi Mir',
      urdu: 'ابتدائے عشق ہے روتا ہے کیا',
      roman: 'Ibtida-e-ishq hai rota hai kya, aage aage dekhiye hota hai kya...',
      english: 'This is merely the beginning of love—wait and see what unfolds.',
      tamil: 'இது காதலின் தொடக்கம் மட்டுமே... இனி என்னென்ன நிகழுமோ, பொறுத்திருந்து பார்!'
    }
  ];

  const urduLetters = [
    { char: 'ا', name: 'Alif', sound: 'A / Aa', sample: 'اُردو (Urdu)' },
    { char: 'ب', name: 'Be', sound: 'B', sample: 'بہار (Bahaar — Spring)' },
    { char: 'ت', name: 'Te', sound: 'Soft T', sample: 'تہذیب (Tehzeeb — Culture)' },
    { char: 'ج', name: 'Jeem', sound: 'J', sample: 'جستجو (Justaju — Quest)' },
    { char: 'د', name: 'Daal', sound: 'Soft D', sample: 'دل (Dil — Heart)' },
    { char: 'س', name: 'Seen', sound: 'S', sample: 'سکون (Sukoon — Peace)' },
    { char: 'ش', name: 'Sheen', sound: 'Sh', sample: 'شاعری (Shayari — Poetry)' },
    { char: 'ع', name: 'Ain', sound: 'Guttural A', sample: 'عشق (Ishq — Deep Love)' },
    { char: 'غ', name: 'Ghayn', sound: 'Gh', sample: 'غزل (Ghazal)' },
    { char: 'ق', name: 'Qaaf', sound: 'Deep Q', sample: 'قلم (Qalam — Pen)' },
    { char: 'م', name: 'Meem', sound: 'M', sample: 'محفل (Mehfil — Gathering)' },
    { char: 'ی', name: 'Choti Ye', sound: 'Y / Ee', sample: 'یاد (Yaad — Memory)' }
  ];

  const wotdList = [
    { urdu: 'نزاکت', word: 'Nazakat', meaning: 'Delicate elegance, refinement of manner or expression.' },
    { urdu: 'جستجو', word: 'Justaju', meaning: 'A passionate quest, heartfelt searching.' },
    { urdu: 'سکون', word: 'Sukoon', meaning: 'Deep serenity, peace, and quiet solace.' },
    { urdu: 'آفتاب', word: 'Aftab', meaning: 'The radiant Sun; metaphor for luminous beauty.' },
    { urdu: 'تہذیب', word: 'Tehzeeb', meaning: 'Cultured grace, etiquette, and civilization.' },
    { urdu: 'کہکشاں', word: 'Kahkashan', meaning: 'The Milky Way; a constellation of brilliance.' }
  ];

  const testimonials = [
    { name: 'Ayesha Khan', location: 'New Delhi, India', text: 'Rekhta Learning transformed my relationship with Urdu poetry. Hearing the couplets with live audio made Ghalib come alive.', rating: 5, image: 'https://randomuser.me/api/portraits/women/1.jpg', fallback: makePortraitFallback('Ayesha Khan', 'AK') },
    { name: 'Rohan Sharma', location: 'San Francisco, USA', text: 'The interactive Nastaliq studio and structured modules helped me read my grandparents’ Urdu letters within 5 weeks.', rating: 5, image: 'https://randomuser.me/api/portraits/men/2.jpg', fallback: makePortraitFallback('Rohan Sharma', 'RS') },
    { name: 'Fatima Zafar', location: 'Lahore, Pakistan', text: 'The Mushaira Cinema Mode and multi-script translation are extraordinary—calm, poetic, and thoughtfully crafted.', rating: 5, image: 'https://randomuser.me/api/portraits/women/3.jpg', fallback: makePortraitFallback('Fatima Zafar', 'FZ') },
    { name: 'Vikram Mehta', location: 'London, UK', text: 'A rare EdTech platform that honors cultural emotion while using truly modern web technology.', rating: 5, image: 'https://randomuser.me/api/portraits/men/4.jpg', fallback: makePortraitFallback('Vikram Mehta', 'VM') },
    { name: 'Priya Singh', location: 'Toronto, Canada', text: 'The calligraphy atelier and live Q&A sessions made every evening feel like attending an artistic salon.', rating: 5, image: 'https://randomuser.me/api/portraits/women/5.jpg', fallback: makePortraitFallback('Priya Singh', 'PS') }
  ];

  const heritageBooks = [
    { title: 'Diwan-e-Ghalib', urdu: 'دیوانِ غالب', snippet: 'Aah ko chahiye ek umr asar hone tak — kaun jeeta hai teri zulf ke sar hone tak.', bg1: '#5E191A', bg2: '#23090A' },
    { title: 'Kulliyat-e-Iqbal', urdu: 'کلیاتِ اقبال', snippet: 'Khudi ko kar buland itna ke har taqdeer se pehle Khuda bande se khud pooche bata teri raza kya hai.', bg1: '#3C2D14', bg2: '#181208' },
    { title: 'Manto: Selected Stories', urdu: 'افسانے منٹو', snippet: 'Unflinching stories of human tenderness and truth amid history’s fiercest storms.', bg1: '#23201E', bg2: '#0E0C0B' },
    { title: 'Nuskha-ha-e-Wafa', urdu: 'نسخہ ہائے وفا', snippet: 'Gulon mein rang bhare baad-e-nau-bahaar chale — chale bhi aao ke gulshan ka kaarobaar chale.', bg1: '#3A1E2E', bg2: '#140A10' },
    { title: 'Diwan-e-Mir', urdu: 'دیوانِ میر', snippet: 'Sarhane Mir ke aahista bolo — abhi tuk rote rote so gaya hai.', bg1: '#1E2E2B', bg2: '#0B1210' }
  ].map(b => ({ ...b, image: makeArtSVG({ title: b.title, urdu: b.urdu, bg1: b.bg1, bg2: b.bg2 }) }));

  global.RekhtaData = {
    allCourses,
    blogPosts,
    poets,
    mainPoetry,
    bookPages,
    urduLetters,
    wotdList,
    testimonials,
    heritageBooks,
    makeArtSVG,
    makePortraitFallback
  };
})(window);
