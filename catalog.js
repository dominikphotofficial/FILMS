// ==========================================================================
// Dominik Šuškevič — Single-Source 4-Language Filmography & Catalog
// Languages: EN, LT, FR, PL
// Strictly confirmed facts only; zero invented quotes, plotlines, or hype.
// ==========================================================================

export const SITE_URL = 'https://films.dominikphotofficial.lt';
export const SUPPORTED_LANGS = ['en', 'lt', 'fr', 'pl', 'ar'];

export function youtubeCover(youtubeId) {
  const cleanId = String(youtubeId || '').trim();
  if (!cleanId) {
    return { primary: '', fallback: '' };
  }
  return {
    primary: `https://i.ytimg.com/vi/${encodeURIComponent(cleanId)}/maxresdefault.jpg`,
    fallback: `https://i.ytimg.com/vi/${encodeURIComponent(cleanId)}/hqdefault.jpg`
  };
}

export const CREATOR = {
  name: 'Dominik Šuškevič',
  nameLocalized: { ar: 'دومينيك شوشكيفيتش' },
  portfolioUrl: 'https://dominikphotofficial.lt/',
  email: 'info@dominikphotofficial.lt',
  instagramHandle: '@dominikphotofficial',
  instagramUrl: 'https://www.instagram.com/dominikphotofficial',
  telegramHandle: '@dominikphotofficial',
  telegramUrl: 'https://t.me/dominikphotofficial',
  servicesUrl: 'https://dominikphotofficial.lt/services.html',
  imdbUrl: 'https://www.imdb.com/title/tt42315532/?ref_=ext_shr_lnk',
  festivalUrl: 'https://www.azuolynasfilmfestival.lt/en/azuolynas-fest-2026.html',
  portrait: {
    mediaKey: 'portrait',
    primary: '/assets/media/portrait-1200.webp',
    fallback: '/assets/media/portrait-1200.jpg'
  }
};

// Real publication times from the YouTube channel feeds (used in structured data).
export const YOUTUBE_PUBLISHED = {
  'z0aMH7mMBqw': '2026-11-19T21:21:11+00:00',
  'bcLq-VXBpzI': '2026-03-08T15:11:14+00:00',
  'UHx5LrClink': '2026-01-02T08:28:33+00:00',
  'XRJbHKVramA': '2025-12-30T21:25:44+00:00',
  'z02gKOaMJxw': '2025-11-30T07:26:02+00:00',
  'auGtquFMqBg': '2025-11-29T20:55:29+00:00',
  'VIl8znMZYEA': '2025-08-06T10:38:59+00:00',
  'qbA6W_XckMI': '2025-08-04T21:28:40+00:00',
  '779CwbrvWpA': '2025-08-04T18:13:44+00:00',
  'U9eYg2HCX08': '2025-08-04T16:52:11+00:00',
  'buw2uCYHTfA': '2025-08-04T14:17:52+00:00'
};

// Current open call, shown on the Collaboration page. Set to null when the call closes.
export const OPEN_CALL = {
  id: 'open-call-discovery',
  youtubeId: 'z0aMH7mMBqw',
  videoLang: 'ru',
  poster: {
    primary: '/assets/media/open-call-discovery-1280.webp',
    fallback: '/assets/media/open-call-discovery-1280.jpg'
  },
  title: {
    en: 'Open call: Discovery',
    lt: 'Kviečiu į komandą: „Atradimai“',
    fr: 'Appel à participation : Découverte',
    pl: 'Zapraszam do ekipy: „Odkrycie”',
    ar: 'دعوة للمشاركة: «اكتشاف»'
  },
  body: {
    en: 'I am starting a new short film for the Lithuanian film festival Aurora, on the theme “Discovery”. I am looking for actors, screenwriters, camera operators, set assistants, composers, and musicians.',
    lt: 'Pradedu naują trumpą filmą Lietuvos kino festivaliui „Aurora“, tema „Atradimai“. Ieškau aktorių, scenaristų, operatorių, pagalbininkų filmavimo aikštelėje, kompozitorių ir muzikantų.',
    fr: 'Je commence un nouveau court métrage pour le festival lituanien Aurora, sur le thème « Découverte ». Je cherche des acteurs, des scénaristes, des opérateurs, des assistants de plateau, des compositeurs et des musiciens.',
    pl: 'Zaczynam nowy krótki film na litewski festiwal filmowy Aurora, na temat „Odkrycie”. Szukam aktorów, scenarzystów, operatorów, pomocników na planie, kompozytorów i muzyków.',
    ar: 'أبدأ العمل على فيلم قصير جديد لمهرجان «أورورا» (Aurora) السينمائي الليتواني حول موضوع «اكتشاف». أبحث عن ممثلين وكتّاب سيناريو ومصوّرين ومساعدين في موقع التصوير وملحنين وموسيقيين.'
  },
  langNote: {
    en: 'The video is in Russian.',
    lt: 'Vaizdo įrašas rusų kalba.',
    fr: 'La vidéo est en russe.',
    pl: 'Film jest w języku rosyjskim.',
    ar: 'الفيديو باللغة الروسية.'
  }
};

export const HERO_STILL = {
  ...youtubeCover('bcLq-VXBpzI'),
  slug: 'frozen-time-what-if',
  youtubeId: 'bcLq-VXBpzI',
  title: 'Frozen Time: What If',
  year: '2026'
};

const ROLE_VISUAL = {
  en: 'Filming · Editing · Screenwriting',
  lt: 'Filmavimas · Montažas · Scenarijus',
  fr: 'Prise de vue · Montage · Scénario',
  pl: 'Zdjęcia · Montaż · Scenariusz',
  ar: 'تصوير · مونتاج · سيناريو'
};

const ROLES_VISUAL_ARR = {
  en: ['Filming', 'Editing', 'Screenwriting'],
  lt: ['Filmavimas', 'Montažas', 'Scenarijus'],
  fr: ['Prise de vue', 'Montage', 'Scénario'],
  pl: ['Zdjęcia', 'Montaż', 'Scenariusz'],
  ar: ['تصوير', 'مونتاج', 'سيناريو']
};

const GENRE_STUDY = {
  en: 'Visual Study',
  lt: 'Vaizdo etiudas',
  fr: 'Étude visuelle',
  pl: 'Etiuda wizualna',
  ar: 'دراسة بصرية'
};

const LOC_LT = {
  en: 'Lithuania',
  lt: 'Lietuva',
  fr: 'Lituanie',
  pl: 'Litwa',
  ar: 'ليتوانيا'
};

const LOC_CIRKLISKIS = {
  en: 'Cirkliškis, Lithuania',
  lt: 'Cirkliškis, Lietuva',
  fr: 'Cirkliškis, Lituanie',
  pl: 'Cirkliškis, Litwa',
  ar: 'تسيركليشكيس، ليتوانيا'
};

const LOC_KAUNAS = {
  en: 'Kaunas, Lithuania',
  lt: 'Kaunas, Lietuva',
  fr: 'Kaunas, Lituanie',
  pl: 'Kowno, Litwa',
  ar: 'كاوناس، ليتوانيا'
};

export const FILMS = [
  {
    index: '01',
    slug: 'frozen-time-what-if',
    aliases: ['frozen-time'],
    title: 'Frozen Time: What If',
    year: '2026',
    date: '2026-01',
    location: {
      en: 'Cirkliškis Manor, Lithuania',
      lt: 'Cirkliškio dvaras, Lietuva',
      fr: 'Manoir de Cirkliškis, Lituanie',
      pl: 'Dwór w Cirkliškis, Litwa',
      ar: 'قصر تسيركليشكيس، ليتوانيا'
    },
    runtime: {
      en: '3 min',
      lt: '3 min.',
      fr: '3 min',
      pl: '3 min',
      ar: '3 دقائق'
    },
    genre: {
      en: 'Short Drama',
      lt: 'Trumpametražė drama',
      fr: 'Court métrage dramatique',
      pl: 'Krótki dramat',
      ar: 'دراما قصيرة'
    },
    genreKey: 'short-drama',
    tagline: {
      en: 'What if winter never ended.',
      lt: 'Kas, jei žiema niekada nesibaigtų.',
      fr: 'Et si l’hiver ne finissait jamais.',
      pl: 'A gdyby zima nigdy się nie skończyła.',
      ar: 'ماذا لو لم ينتهِ الشتاء أبدًا؟'
    },
    youtubeId: 'bcLq-VXBpzI',
    imdbId: 'tt42315532',
    festivalUrl: 'https://www.azuolynasfilmfestival.lt/en/azuolynas-fest-2026.html',
    music: 'Never Felt So Alone — Labrinth',
    disciplines: ['directing', 'cinematography', 'editing'],
    primaryRole: {
      en: 'Directing · Screenwriting · Filming · Editing',
      lt: 'Režisūra · Scenarijus · Filmavimas · Montažas',
      fr: 'Réalisation · Scénario · Prise de vue · Montage',
      pl: 'Reżyseria · Scenariusz · Zdjęcia · Montaż',
      ar: 'إخراج · سيناريو · تصوير · مونتاج'
    },
    roles: {
      en: ['Directing', 'Screenwriting', 'Filming', 'Editing'],
      lt: ['Režisūra', 'Scenarijus', 'Filmavimas', 'Montažas'],
      fr: ['Réalisation', 'Scénario', 'Prise de vue', 'Montage'],
      pl: ['Reżyseria', 'Scenariusz', 'Zdjęcia', 'Montaż'],
      ar: ['إخراج', 'سيناريو', 'تصوير', 'مونتاج']
    },
    award: {
      en: '1st Place, Student Category — 6th Ąžuolynas International Student Film Festival (FEST 2026), Kaunas International Gymnasium',
      lt: '1 vieta, studentų kategorija — 6-asis „Ąžuolyno“ tarptautinis mokinių kino festivalis (FEST 2026), Kaunas International Gymnasium',
      fr: '1re place, catégorie étudiante — 6e festival international du film étudiant Ąžuolynas (FEST 2026), Kaunas International Gymnasium',
      pl: '1. miejsce, kategoria studencka — 6. Międzynarodowy Studencki Festiwal Filmowy Ąžuolynas (FEST 2026), Kaunas International Gymnasium',
      ar: 'المركز الأول، فئة الطلاب — المهرجان الدولي السادس لأفلام الطلاب «أجوليناس» (Ąžuolynas FEST 2026)، Kaunas International Gymnasium'
    },
    poster: youtubeCover('bcLq-VXBpzI'),
    verticalPoster: {
      mediaKey: 'frozen-time-poster',
      primary: '/assets/media/frozen-time-poster-1200.webp',
      fallback: '/assets/media/frozen-time-poster-1200.jpg'
    },
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: [
      {
        mediaKey: 'frozen-time-01',
        primary: '/assets/media/frozen-time-01-1200.webp',
        fallback: '/assets/media/frozen-time-01-1200.jpg',
        ratio: 'ratio-wide',
        layout: 'still-wide',
        caption: {
          en: 'Cirkliškis Manor',
          lt: 'Cirkliškio dvaras',
          fr: 'Manoir de Cirkliškis',
          pl: 'Dwór w Cirkliškis',
          ar: 'قصر تسيركليشكيس'
        }
      },
      {
        mediaKey: 'frozen-time-poster',
        primary: '/assets/media/frozen-time-poster-1200.webp',
        fallback: '/assets/media/frozen-time-poster-1200.jpg',
        ratio: 'ratio-portrait',
        layout: 'still-tall',
        caption: {
          en: 'Festival poster · 2026',
          lt: 'Festivalio plakatas · 2026',
          fr: 'Affiche de festival · 2026',
          pl: 'Plakat festiwalowy · 2026',
          ar: 'ملصق المهرجان · 2026'
        }
      },
      {
        mediaKey: 'frozen-time-04',
        primary: '/assets/media/frozen-time-04-1200.webp',
        fallback: '/assets/media/frozen-time-04-1200.jpg',
        ratio: 'ratio-wide',
        layout: 'still-full',
        caption: {
          en: 'Frozen Time: What If — Frame',
          lt: 'Frozen Time: What If — Kadras',
          fr: 'Frozen Time: What If — Image',
          pl: 'Frozen Time: What If — Kadr',
          ar: 'لقطة من فيلم Frozen Time: What If'
        }
      }
    ]
  },
  {
    index: '02',
    slug: 'winter-cirkliskis-2025',
    title: 'Winter | Cirkliškis',
    year: '2025',
    date: '2025',
    location: LOC_CIRKLISKIS,
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: 'UHx5LrClink',
    disciplines: ['cinematography', 'editing'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    story: {
      en: 'Filmed in Cirkliškis, where part of my family lives. Footage from the same location later became part of Frozen Time: What If.',
      lt: 'Nufilmuota Cirkliškyje, kur gyvena dalis mano šeimos. Tos pačios vietos medžiaga vėliau tapo filmo „Frozen Time: What If“ dalimi.',
      fr: 'Tourné à Cirkliškis, où vit une partie de ma famille. Des images du même lieu ont ensuite servi dans Frozen Time: What If.',
      pl: 'Nakręcone w Cirkliškis, gdzie mieszka część mojej rodziny. Materiał z tego samego miejsca trafił później do filmu Frozen Time: What If.',
      ar: 'صُوّر في تسيركليشكيس (Cirkliškis) حيث يعيش جزء من عائلتي. ولاحقًا أصبحت لقطات من المكان نفسه جزءًا من فيلم Frozen Time: What If.'
    },
    photoAlbum: {
      lt: 'https://dominikphotofficial.lt/albums/winter-cirkliskis/',
      en: 'https://dominikphotofficial.lt/en/albums/winter-cirkliskis/',
      fr: 'https://dominikphotofficial.lt/en/albums/winter-cirkliskis/',
      pl: 'https://dominikphotofficial.lt/en/albums/winter-cirkliskis/',
      ar: 'https://dominikphotofficial.lt/en/albums/winter-cirkliskis/'
    },
    photoAlbumNote: {
      en: 'Separate winter photo series from Cirkliškis, taken on another day (not stills from this film).',
      lt: 'Atskira žiemos nuotraukų serija iš Cirkliškio, fotografuota kitą dieną (ne kadrai iš šio filmo).',
      fr: 'Série photo d’hiver distincte réalisée à Cirkliškis un autre jour (ce ne sont pas des images du film).',
      pl: 'Osobna zimowa seria zdjęć z Cirkliškis wykonana innego dnia (to nie są kadry z filmu).',
      ar: 'سلسلة صور شتوية مستقلة من تسيركليشكيس، التُقطت في يوم آخر (وليست لقطات من الفيلم).'
    },
    poster: youtubeCover('UHx5LrClink'),
    logline: { en: '', lt: '', fr: '', pl: '', ar: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '', ar: '' },
    stills: []
  },
  {
    index: '03',
    slug: 'winter-sventa-2025',
    title: 'Winter | Šventa',
    year: '2025',
    date: '2025',
    location: {
      en: 'Šventa, Lithuania',
      lt: 'Šventa, Lietuva',
      fr: 'Šventa, Lituanie',
      pl: 'Šventa, Litwa',
      ar: 'شفينتا، ليتوانيا'
    },
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: 'XRJbHKVramA',
    disciplines: ['cinematography', 'editing'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    story: {
      en: 'Filmed in Šventa, where I grew up and where my grandparents live.',
      lt: 'Nufilmuota Šventoje, kur užaugau ir kur gyvena mano seneliai.',
      fr: 'Tourné à Šventa, où j’ai grandi et où vivent mes grands-parents.',
      pl: 'Nakręcone w miejscowości Šventa, gdzie dorastałem i gdzie mieszkają moi dziadkowie.',
      ar: 'صُوّر في شفينتا (Šventa)، حيث نشأتُ وحيث يعيش جدّي وجدّتي.'
    },
    photoAlbum: {
      lt: 'https://dominikphotofficial.lt/albums/winter-sventa/',
      en: 'https://dominikphotofficial.lt/en/albums/winter-sventa/',
      fr: 'https://dominikphotofficial.lt/en/albums/winter-sventa/',
      pl: 'https://dominikphotofficial.lt/en/albums/winter-sventa/',
      ar: 'https://dominikphotofficial.lt/en/albums/winter-sventa/'
    },
    photoAlbumNote: {
      en: 'Separate winter photo series from Šventa, taken on another day (not stills from this film).',
      lt: 'Atskira žiemos nuotraukų serija iš Šventos, fotografuota kitą dieną (ne kadrai iš šio filmo).',
      fr: 'Série photo d’hiver distincte réalisée à Šventa un autre jour (ce ne sont pas des images du film).',
      pl: 'Osobna zimowa seria zdjęć z Šventy wykonana innego dnia (to nie są kadry z filmu).',
      ar: 'سلسلة صور شتوية مستقلة من شفينتا، التُقطت في يوم آخر (وليست لقطات من الفيلم).'
    },
    poster: youtubeCover('XRJbHKVramA'),
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: []
  },
  {
    index: '04',
    slug: 'winter-kauno-marios-2025',
    title: 'Winter | Kauno Marios',
    year: '2025',
    date: '2025',
    location: {
      en: 'Kauno Marios, Lithuania',
      lt: 'Kauno marios, Lietuva',
      fr: 'Kauno Marios, Lituanie',
      pl: 'Zalew Kowieński (Kauno Marios), Litwa',
      ar: 'بحيرة كاوناس (Kauno Marios)، ليتوانيا'
    },
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: 'z02gKOaMJxw',
    disciplines: ['cinematography'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    poster: youtubeCover('z02gKOaMJxw'),
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: []
  },
  {
    index: '05',
    slug: 'winter-forest-2025',
    title: 'Winter | Forest',
    year: '2025',
    date: '2025',
    location: LOC_LT,
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: 'auGtquFMqBg',
    disciplines: ['cinematography', 'editing'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    poster: youtubeCover('auGtquFMqBg'),
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: []
  },
  {
    index: '06',
    slug: 'the-village-kaimas-2024',
    title: 'The Village (Kaimas)',
    year: '2024',
    date: '2024',
    location: LOC_LT,
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: 'VIl8znMZYEA',
    disciplines: ['cinematography'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    poster: youtubeCover('VIl8znMZYEA'),
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: []
  },
  {
    index: '07',
    slug: 'mikio-kelione-2024',
    title: 'Mikio Kelionė',
    year: '2024',
    date: '2024',
    location: LOC_LT,
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: 'qbA6W_XckMI',
    disciplines: ['cinematography', 'editing'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    poster: youtubeCover('qbA6W_XckMI'),
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: []
  },
  {
    index: '08',
    slug: 'nature-video-2024',
    title: 'Nature Video',
    year: '2024',
    date: '2024',
    location: LOC_LT,
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: 'ROSzuN4vsiE',
    disciplines: ['cinematography'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    poster: youtubeCover('ROSzuN4vsiE'),
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: []
  },
  {
    index: '09',
    slug: 'exit-2024',
    title: 'EXIT',
    year: '2024',
    date: '2024',
    location: LOC_KAUNAS,
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: 'buw2uCYHTfA',
    disciplines: ['cinematography', 'editing'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    poster: youtubeCover('buw2uCYHTfA'),
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: []
  },
  {
    index: '10',
    slug: 'cirkliskis-2024',
    title: 'Cirkliškis',
    year: '2024',
    date: '2024',
    location: LOC_CIRKLISKIS,
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: 'U9eYg2HCX08',
    disciplines: ['cinematography'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    poster: youtubeCover('U9eYg2HCX08'),
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: []
  },
  {
    index: '11',
    slug: 'ruduo-prie-gimnazijos-2024',
    title: 'Ruduo Prie Gimnazijos',
    titleLocalized: {
      en: 'Ruduo Prie Gimnazijos',
      lt: 'Ruduo Prie Gimnazijos',
      fr: 'Ruduo Prie Gimnazijos',
      pl: 'Ruduo Prie Gimnazijos'
    },
    year: '2024',
    date: '2024',
    location: LOC_KAUNAS,
    genre: GENRE_STUDY,
    genreKey: 'visual-study',
    youtubeId: '779CwbrvWpA',
    disciplines: ['cinematography', 'editing'],
    primaryRole: ROLE_VISUAL,
    roles: ROLES_VISUAL_ARR,
    poster: youtubeCover('779CwbrvWpA'),
    logline: { en: '', lt: '', fr: '', pl: '' },
    editorialNote: { en: '', lt: '', fr: '', pl: '' },
    stills: []
  }
];

export const SELECTED_SLUGS = [
  'frozen-time-what-if',
  'winter-cirkliskis-2025',
  'winter-sventa-2025',
  'winter-kauno-marios-2025',
  'the-village-kaimas-2024'
];

export const CREATIVE_PROJECTS = [
  {
    id: 'proj-dp-services',
    kind: 'service',
    index: '01',
    ratioLabel: '16:9',
    ratioClass: 'ratio-wide',
    layoutClass: 'project-piece-wide',
    title: {
      en: 'Photography & Video Services',
      lt: 'Fotografijos ir video paslaugos',
      fr: 'Services photo et vidéo',
      pl: 'Usługi fotograficzne i wideo',
      ar: 'خدمات التصوير الفوتوغرافي والفيديو'
    },
    meta: {
      en: 'Kaunas & Lithuania · dominikphotofficial.lt/services.html',
      lt: 'Kaunas ir Lietuva · dominikphotofficial.lt/services.html',
      fr: 'Kaunas et Lituanie · dominikphotofficial.lt/services.html',
      pl: 'Kowno i Litwa · dominikphotofficial.lt/services.html',
      ar: 'كاوناس وليتوانيا · dominikphotofficial.lt/services.html'
    },
    description: {
      en: 'Portraits, automotive shoots, events, TFP collaborations, and video commissions.',
      lt: 'Portretų, automobilių ir renginių fotosesijos, TFP ir video užsakymai.',
      fr: 'Portraits, photo automobile, événements, collaborations TFP et commandes vidéo.',
      pl: 'Sesje portretowe, motoryzacyjne, eventowe, współpraca TFP i zlecenia wideo.',
      ar: 'تصوير بورتريه وسيارات وفعاليات، وتعاون بنظام TFP، وطلبات فيديو.'
    },
    image: {
      primary: 'https://portfolio.dominikphotofficial.lt/assets/paslaugos-02.webp',
      fallback: '/assets/media/frozen-time-04-1200.jpg'
    },
    externalUrl: CREATOR.servicesUrl
  },
  {
    id: 'proj-frozen-poster',
    kind: 'project',
    index: '02',
    ratioLabel: '4:5',
    ratioClass: 'ratio-portrait',
    layoutClass: 'project-piece-portrait',
    title: {
      en: 'Frozen Time: What If — Poster',
      lt: 'Frozen Time: What If — Plakatas',
      fr: 'Frozen Time: What If — Affiche',
      pl: 'Frozen Time: What If — Plakat',
      ar: 'Frozen Time: What If — الملصق'
    },
    meta: {
      en: 'FEST 2026 · 2026',
      lt: 'FEST 2026 · 2026',
      fr: 'FEST 2026 · 2026',
      pl: 'FEST 2026 · 2026',
      ar: 'FEST 2026 · 2026'
    },
    description: {
      en: 'Festival poster for Frozen Time: What If.',
      lt: 'Filmo „Frozen Time: What If“ festivalio plakatas.',
      fr: 'Affiche de festival pour Frozen Time: What If.',
      pl: 'Plakat festiwalowy filmu Frozen Time: What If.',
      ar: 'الملصق المهرجاني لفيلم Frozen Time: What If.'
    },
    image: {
      mediaKey: 'frozen-time-poster',
      primary: '/assets/media/frozen-time-poster-1200.webp',
      fallback: '/assets/media/frozen-time-poster-1200.jpg'
    },
    pageKey: 'awards'
  }
];

export const DISCIPLINES = [
  {
    code: '01',
    key: 'directing',
    label: {
      en: 'Film Directing',
      lt: 'Kino režisūra',
      fr: 'Réalisation',
      pl: 'Reżyseria filmowa',
      ar: 'إخراج الأفلام'
    },
    tag: {
      en: 'SHORT FILMS',
      lt: 'TRUMPI FILMAI',
      fr: 'COURTS MÉTRAGES',
      pl: 'KRÓTKIE FORMY',
      ar: 'أفلام قصيرة'
    },
    summary: {
      en: 'Short films set in real places I know in Lithuania.',
      lt: 'Trumpi filmai vietose, kurias pažįstu Lietuvoje.',
      fr: 'Courts métrages tournés dans des lieux que je connais en Lituanie.',
      pl: 'Krótkie filmy kręcone w miejscach na Litwie, które znam.',
      ar: 'أفلام قصيرة أصوّرها في أماكن حقيقية أعرفها في ليتوانيا.'
    }
  },
  {
    code: '02',
    key: 'cinematography',
    label: {
      en: 'Cinematography',
      lt: 'Kinematografija',
      fr: 'Direction de la photographie',
      pl: 'Zdjęcia filmowe',
      ar: 'التصوير السينمائي'
    },
    tag: {
      en: 'CAMERA · LIGHT',
      lt: 'KAMERA · ŠVIESA',
      fr: 'CAMÉRA · LUMIÈRE',
      pl: 'KAMERA · ŚWIATŁO',
      ar: 'الكاميرا · الضوء'
    },
    summary: {
      en: 'Framing and camera work for short films and visual studies.',
      lt: 'Kadravimas ir filmavimas trumpiems filmams bei vaizdo etiudams.',
      fr: 'Cadrage et prise de vue pour courts métrages et études visuelles.',
      pl: 'Kadrowanie i zdjęcia do filmów krótkometrażowych oraz etiud wizualnych.',
      ar: 'تكوين الكادر والتصوير للأفلام القصيرة والدراسات البصرية.'
    }
  },
  {
    code: '03',
    key: 'editing',
    label: {
      en: 'Editing',
      lt: 'Montažas',
      fr: 'Montage',
      pl: 'Montaż',
      ar: 'المونتاج'
    },
    tag: {
      en: 'CUT · PACING',
      lt: 'RITMAS · STRUKTŪRA',
      fr: 'RYTHME · STRUCTURE',
      pl: 'RYTM · STRUKTURA',
      ar: 'القطع · الإيقاع'
    },
    summary: {
      en: 'Cutting footage into short, quiet edits focused on pace and sound.',
      lt: 'Medžiagos montavimas į trumpus kūrinius su dėmesiu ritmui ir garsui.',
      fr: 'Assemblage des images en montages courts attentifs au rythme et au son.',
      pl: 'Składanie ujęć w krótkie formy skupione na rytmie i dźwięku.',
      ar: 'توليف اللقطات في أعمال قصيرة هادئة تعتني بالإيقاع والصوت.'
    }
  }
];

export const AWARDS_LEDGER = [
  {
    year: '2026',
    dateExact: '2026-04-30',
    work: 'Frozen Time: What If',
    slug: 'frozen-time-what-if',
    poster: {
      mediaKey: 'frozen-time-poster',
      primary: '/assets/media/frozen-time-poster-1200.webp',
      fallback: '/assets/media/frozen-time-poster-1200.jpg'
    },
    award: {
      en: '1st Place, Student Category — 6th Ąžuolynas International Student Film Festival (FEST 2026), Kaunas International Gymnasium (30 April 2026)',
      lt: '1 vieta, studentų kategorija — 6-asis „Ąžuolyno“ tarptautinis mokinių kino festivalis (FEST 2026), Kaunas International Gymnasium (2026 m. balandžio 30 d.)',
      fr: '1re place, catégorie étudiante — 6e festival international du film étudiant Ąžuolynas (FEST 2026), Kaunas International Gymnasium (30 avril 2026)',
      pl: '1. miejsce, kategoria studencka — 6. Międzynarodowy Studencki Festiwal Filmowy Ąžuolynas (FEST 2026), Kaunas International Gymnasium (30 kwietnia 2026)',
      ar: 'المركز الأول، فئة الطلاب — المهرجان الدولي السادس لأفلام الطلاب «أجوليناس» (Ąžuolynas FEST 2026)، Kaunas International Gymnasium (30 أبريل 2026)'
    },
    festival: {
      en: '6th Ąžuolynas International Student Film Festival (FEST 2026)',
      lt: '6-asis „Ąžuolyno“ tarptautinis mokinių kino festivalis (FEST 2026)',
      fr: '6e festival international du film étudiant Ąžuolynas (FEST 2026)',
      pl: '6. Międzynarodowy Studencki Festiwal Filmowy Ąžuolynas (FEST 2026)',
      ar: 'المهرجان الدولي السادس لأفلام الطلاب «أجوليناس» (Ąžuolynas FEST 2026)'
    },
    festivalUrl: CREATOR.festivalUrl
  }
];

export const CREATIVE_TIMELINE = [
  {
    year: '2024',
    title: {
      en: 'First short videos',
      lt: 'Pirmieji trumpi filmai',
      fr: 'Premières vidéos courtes',
      pl: 'Pierwsze krótkie filmy',
      ar: 'أولى مقاطع الفيديو القصيرة'
    },
    detail: {
      en: 'Started filming short videos in Lithuania: The Village (Kaimas), Mikio Kelionė, Nature Video, EXIT, Cirkliškis, and Ruduo Prie Gimnazijos.',
      lt: 'Pradėjau filmuoti trumpus vaizdo darbus Lietuvoje: „The Village (Kaimas)“, „Mikio Kelionė“, „Nature Video“, „EXIT“, „Cirkliškis“ ir „Ruduo Prie Gimnazijos“.',
      fr: 'Débuts en Lituanie avec The Village (Kaimas), Mikio Kelionė, Nature Video, EXIT, Cirkliškis et Ruduo Prie Gimnazijos.',
      pl: 'Pierwsze krótkie filmy na Litwie: The Village (Kaimas), Mikio Kelionė, Nature Video, EXIT, Cirkliškis i Ruduo Prie Gimnazijos.',
      ar: 'بدأت تصوير مقاطع فيديو قصيرة في ليتوانيا: The Village (Kaimas) وMikio Kelionė وNature Video وEXIT وCirkliškis وRuduo Prie Gimnazijos.'
    }
  },
  {
    year: '2025',
    title: {
      en: 'Winter series',
      lt: 'Serija „Winter“',
      fr: 'Série Winter',
      pl: 'Seria Winter',
      ar: 'سلسلة Winter'
    },
    detail: {
      en: 'Filmed four short winter studies in Cirkliškis, Šventa, Kauno Marios, and Lithuanian forests.',
      lt: 'Nufilmavau keturis trumpus žiemos etiudus Cirkliškyje, Šventoje, prie Kauno marių ir Lietuvos miškuose.',
      fr: 'Quatre courtes études d’hiver tournées à Cirkliškis, Šventa, Kauno Marios et dans les forêts de Lituanie.',
      pl: 'Cztery krótkie zimowe etiudy nakręcone w Cirkliškis, Švencie, nad Zalewem Kowieńskim i w litewskich lasach.',
      ar: 'صوّرت أربع دراسات بصرية شتوية قصيرة في تسيركليشكيس وشفينتا وعند بحيرة كاوناس وفي غابات ليتوانيا.'
    }
  },
  {
    year: '2026',
    title: {
      en: 'Frozen Time: What If',
      lt: 'Frozen Time: What If',
      fr: 'Frozen Time: What If',
      pl: 'Frozen Time: What If',
      ar: 'Frozen Time: What If'
    },
    detail: {
      en: 'Released Frozen Time: What If (3 min, Cirkliškis Manor).',
      lt: 'Išleidau filmą „Frozen Time: What If“ (3 min., Cirkliškio dvaras).',
      fr: 'Sortie de Frozen Time: What If (3 min, Manoir de Cirkliškis).',
      pl: 'Premiera filmu Frozen Time: What If (3 min, Dwór w Cirkliškis).',
      ar: 'أصدرت فيلم Frozen Time: What If (3 دقائق، قصر تسيركليشكيس).'
    }
  }
];

export function filmDisplayTitle(film, lang = 'en') {
  if (!film) return '';
  return film.titleLocalized?.[lang] || film.title;
}

function extractMediaKeyFromUrl(url) {
  const clean = String(url || '').trim();
  const match = clean.match(/^\/assets\/media\/([a-z0-9-]+)-(?:640|1200)\.(?:webp|avif|jpg)$/i);
  return match ? match[1] : undefined;
}

function mapRatioMeta(ratioLabel) {
  switch (ratioLabel) {
    case '4:5':
      return { ratio: 'ratio-portrait', layoutStill: 'still-tall', layoutProj: 'project-piece-portrait' };
    case '2.39:1':
    case '16:5':
    case '16:9':
    default:
      return { ratio: 'ratio-wide', layoutStill: 'still-wide', layoutProj: 'project-piece-wide' };
  }
}

export function findFilmBySlug(slug, catalog = FILMS) {
  const clean = String(slug || '').trim().toLowerCase();
  return catalog.find(
    (f) => f.slug === clean || (Array.isArray(f.aliases) && f.aliases.includes(clean))
  ) || null;
}

export function normalizeCmsFilm(docData, fallbackIdx = 99) {
  if (!docData || !docData.slug || !docData.title) return null;
  const slug = String(docData.slug).trim().toLowerCase();
  const base = FILMS.find((f) => f.slug === slug);
  const ytId = String(docData.youtubeId || base?.youtubeId || '').trim();
  const ytCover = youtubeCover(ytId);
  const rawPosterUrl = String(docData.posterUrl || '').trim();
  const posterUrl = rawPosterUrl || ytCover.primary || base?.poster?.primary || '';
  const posterFallback = ytCover.fallback || base?.poster?.fallback || '';
  const posterMediaKey = extractMediaKeyFromUrl(posterUrl);

  const disciplines = Array.isArray(docData.disciplines) && docData.disciplines.length
    ? docData.disciplines.map((d) => String(d).trim())
    : (base?.disciplines || ['cinematography']);

  const roleEn = String(docData.roleEn || base?.primaryRole?.en || ROLE_VISUAL.en).trim();
  const roleLt = String(docData.roleLt || base?.primaryRole?.lt || ROLE_VISUAL.lt).trim();
  const roleFr = String(docData.roleFr || base?.primaryRole?.fr || roleEn).trim();
  const rolePl = String(docData.rolePl || base?.primaryRole?.pl || roleEn).trim();

  const storyEn = String((base?.story?.en ?? docData.storyEn) || '').trim();
  const storyLt = String((base?.story?.lt ?? docData.storyLt) || '').trim();
  const storyFr = String((base?.story?.fr ?? docData.storyFr ?? storyEn) || '').trim();
  const storyPl = String((base?.story?.pl ?? docData.storyPl ?? storyEn) || '').trim();

  const photoAlbumEn = String(docData.photoAlbumEn ?? docData.photoAlbum?.en ?? base?.photoAlbum?.en ?? '').trim();
  const photoAlbumLt = String(docData.photoAlbumLt ?? docData.photoAlbum?.lt ?? base?.photoAlbum?.lt ?? '').trim();
  const photoAlbumFr = String(docData.photoAlbumFr ?? docData.photoAlbum?.fr ?? base?.photoAlbum?.fr ?? photoAlbumEn).trim();
  const photoAlbumPl = String(docData.photoAlbumPl ?? docData.photoAlbum?.pl ?? base?.photoAlbum?.pl ?? photoAlbumEn).trim();

  const normalizedStills = Array.isArray(docData.stills) && docData.stills.length
    ? docData.stills
        .filter((s) => s && s.url)
        .map((s) => {
          const rm = mapRatioMeta(s.ratio);
          const urlStr = String(s.url).trim();
          const matchedBase = base?.stills?.find((bs) => bs.primary === urlStr);
          return {
            mediaKey: extractMediaKeyFromUrl(urlStr) || matchedBase?.mediaKey,
            primary: urlStr,
            fallback: matchedBase?.fallback || urlStr,
            ratio: rm.ratio,
            layout: rm.layoutStill,
            caption: {
              en: String(s.captionEn || s.captionLt || 'STILL').trim(),
              lt: String(s.captionLt || s.captionEn || 'KADRAS').trim(),
              fr: String(s.captionFr || s.captionEn || 'IMAGE').trim(),
              pl: String(s.captionPl || s.captionEn || 'KADR').trim()
            }
          };
        })
    : (base?.stills || []);

  const rawDate = String(docData.date || docData.year || base?.date || '2026').trim();
  const normalizedDate = slug === 'frozen-time-what-if' && rawDate === '2026'
    ? (base?.date || '2026-01')
    : rawDate;

  const rawAwardEn = String((base?.award?.en ?? docData.awardEn) || '').trim();
  const rawAwardLt = String((base?.award?.lt ?? docData.awardLt) || '').trim();
  const rawAwardFr = String((base?.award?.fr ?? docData.awardFr ?? rawAwardEn) || '').trim();
  const rawAwardPl = String((base?.award?.pl ?? docData.awardPl ?? rawAwardEn) || '').trim();

  const titleEn = String(docData.title).trim();
  const titleLt = String(docData.titleLt || base?.titleLocalized?.lt || titleEn).trim();
  const runtimeEn = String(docData.runtimeEn || base?.runtime?.en || '').trim();
  const runtimeLt = String(docData.runtimeLt || base?.runtime?.lt || runtimeEn).trim();
  const runtimeFr = String(docData.runtimeFr || base?.runtime?.fr || runtimeEn).trim();
  const runtimePl = String(docData.runtimePl || base?.runtime?.pl || runtimeEn).trim();
  const genreEn = String(docData.genreEn || base?.genre?.en || '').trim();
  const genreLt = String(docData.genreLt || base?.genre?.lt || genreEn).trim();
  const genreFr = String(docData.genreFr || base?.genre?.fr || genreEn).trim();
  const genrePl = String(docData.genrePl || base?.genre?.pl || genreEn).trim();

  const genreKey = /drama/i.test(genreEn)
    ? 'short-drama'
    : (base?.genreKey || 'visual-study');

  return {
    ...(base || {}),
    index: String(docData.index || base?.index || String(fallbackIdx).padStart(2, '0')).trim(),
    slug,
    aliases: base?.aliases || [],
    title: titleEn,
    titleLt,
    titleLocalized: {
      en: base?.titleLocalized?.en || titleEn,
      lt: titleLt,
      fr: base?.titleLocalized?.fr || titleEn,
      pl: base?.titleLocalized?.pl || titleEn
    },
    year: String(docData.year || base?.year || '2026').trim(),
    date: normalizedDate,
    location: {
      en: String(docData.locationEn || base?.location?.en || 'Lithuania').trim(),
      lt: String(docData.locationLt || base?.location?.lt || 'Lietuva').trim(),
      fr: String(docData.locationFr || base?.location?.fr || base?.location?.en || 'Lituanie').trim(),
      pl: String(docData.locationPl || base?.location?.pl || base?.location?.en || 'Litwa').trim()
    },
    runtime: (runtimeEn || runtimeLt) ? { en: runtimeEn || runtimeLt, lt: runtimeLt || runtimeEn, fr: runtimeFr || runtimeEn, pl: runtimePl || runtimeEn } : undefined,
    genre: (genreEn || genreLt) ? { en: genreEn || genreLt, lt: genreLt || genreEn, fr: genreFr || genreEn, pl: genrePl || genreEn } : undefined,
    genreKey,
    tagline: base?.tagline || undefined,
    youtubeId: ytId,
    vimeoId: docData.vimeoId ? String(docData.vimeoId).trim() : (base?.vimeoId || ''),
    imdbId: docData.imdbId ? String(docData.imdbId).trim() : (base?.imdbId || ''),
    festivalUrl: String(docData.festivalUrl || base?.festivalUrl || '').trim() || undefined,
    music: docData.music ? String(docData.music).trim() : (base?.music || ''),
    disciplines,
    primaryRole: { en: roleEn, lt: roleLt, fr: roleFr, pl: rolePl },
    roles: {
      en: roleEn.split(/[·,/]/).map((s) => s.trim()).filter(Boolean),
      lt: roleLt.split(/[·,/]/).map((s) => s.trim()).filter(Boolean),
      fr: roleFr.split(/[·,/]/).map((s) => s.trim()).filter(Boolean),
      pl: rolePl.split(/[·,/]/).map((s) => s.trim()).filter(Boolean)
    },
    award: (rawAwardEn || rawAwardLt)
      ? {
          en: rawAwardEn || rawAwardLt,
          lt: rawAwardLt || rawAwardEn,
          fr: rawAwardFr || rawAwardEn,
          pl: rawAwardPl || rawAwardEn
        }
      : undefined,
    story: (storyEn || storyLt)
      ? {
          en: storyEn || storyLt,
          lt: storyLt || storyEn,
          fr: storyFr || storyEn,
          pl: storyPl || storyEn
        }
      : undefined,
    photoAlbum: (photoAlbumEn || photoAlbumLt)
      ? {
          en: photoAlbumEn || photoAlbumLt,
          lt: photoAlbumLt || photoAlbumEn,
          fr: photoAlbumFr || photoAlbumEn,
          pl: photoAlbumPl || photoAlbumEn
        }
      : undefined,
    photoAlbumNote: base?.photoAlbumNote || undefined,
    poster: {
      mediaKey: posterMediaKey,
      primary: posterUrl,
      fallback: posterFallback
    },
    logline: {
      en: String(docData.loglineEn || '').trim(),
      lt: String(docData.loglineLt || docData.loglineEn || '').trim(),
      fr: String(docData.loglineFr || docData.loglineEn || '').trim(),
      pl: String(docData.loglinePl || docData.loglineEn || '').trim()
    },
    editorialNote: {
      en: String(docData.noteEn || '').trim(),
      lt: String(docData.noteLt || docData.noteEn || '').trim(),
      fr: String(docData.noteFr || docData.noteEn || '').trim(),
      pl: String(docData.notePl || docData.noteEn || '').trim()
    },
    stills: normalizedStills,
    featuredOnHome: typeof docData.featuredOnHome === 'boolean'
      ? docData.featuredOnHome
      : SELECTED_SLUGS.includes(slug),
    published: docData.published !== false
  };
}

export function mergeCatalogFilms(cmsDocs = []) {
  if (!Array.isArray(cmsDocs) || cmsDocs.length === 0) return FILMS;
  const bySlug = new Map();
  FILMS.forEach((f) => bySlug.set(f.slug, f));
  cmsDocs.forEach((docData, idx) => {
    const normalized = normalizeCmsFilm(docData, idx + 1);
    if (!normalized) return;
    if (normalized.published === false) {
      bySlug.delete(normalized.slug);
    } else {
      bySlug.set(normalized.slug, normalized);
    }
  });
  return Array.from(bySlug.values()).sort((a, b) => String(a.index).localeCompare(String(b.index), undefined, { numeric: true }));
}

function isLegacyPlainPortfolioUrl(url) {
  const clean = String(url || '').trim().toLowerCase().replace(/\/+$/, '');
  return clean === 'https://portfolio.dominikphotofficial.lt';
}

export function mergeCmsProjects(cmsDocs = []) {
  if (!Array.isArray(cmsDocs) || cmsDocs.length === 0) return CREATIVE_PROJECTS;
  const byId = new Map();
  CREATIVE_PROJECTS.forEach((p) => byId.set(p.id, p));
  cmsDocs.forEach((docData) => {
    if (!docData || !docData.id || !docData.titleEn) return;
    if (docData.id === 'proj-dp-portfolio' || isLegacyPlainPortfolioUrl(docData.externalUrl)) {
      byId.delete(docData.id);
      return;
    }
    const base = CREATIVE_PROJECTS.find((p) => p.id === docData.id);
    if (docData.published === false) {
      byId.delete(docData.id);
      return;
    }
    const rm = mapRatioMeta(docData.ratioLabel);
    const imgUrl = String(docData.imageUrl || base?.image?.primary || '').trim();
    const overrideSlug = docData.filmSlug ? String(docData.filmSlug).trim() : '';
    const rawExternal = String(docData.externalUrl || '').trim();
    const normalizedExternal = rawExternal.replace(/^(https?:\/\/)portfolio\.dominikphotofficial\.lt(\/services\.html\b)/i, '$1dominikphotofficial.lt$2');
    const safeExternal = (normalizedExternal && !isLegacyPlainPortfolioUrl(normalizedExternal))
      ? normalizedExternal
      : (base?.externalUrl && (!overrideSlug || overrideSlug === 'frozen-time-what-if') ? base.externalUrl : '');
    const kind = docData.kind === 'service' || docData.kind === 'project'
      ? docData.kind
      : (base?.kind || (safeExternal ? 'service' : 'project'));
    const resolvedExternal = safeExternal || (!overrideSlug && !base?.pageKey && kind === 'service' ? CREATOR.servicesUrl : '');
    const keepBasePageKey = !overrideSlug && !resolvedExternal && base?.pageKey;
    const descEn = String(docData.descriptionEn ?? base?.description?.en ?? '').trim().replace(/portfolio\.dominikphotofficial\.lt\/services\.html/gi, 'dominikphotofficial.lt/services.html');
    const descLt = String(docData.descriptionLt ?? docData.descriptionEn ?? base?.description?.lt ?? '').trim().replace(/portfolio\.dominikphotofficial\.lt\/services\.html/gi, 'dominikphotofficial.lt/services.html');

    byId.set(docData.id, {
      id: String(docData.id).trim(),
      kind,
      index: String(docData.index || base?.index || '01').trim(),
      ratioLabel: String(docData.ratioLabel || base?.ratioLabel || '16:9').trim(),
      ratioClass: rm.ratio,
      layoutClass: rm.layoutProj,
      title: {
        en: String(docData.titleEn).trim(),
        lt: String(docData.titleLt || docData.titleEn).trim(),
        fr: String(docData.titleFr || base?.title?.fr || docData.titleEn).trim(),
        pl: String(docData.titlePl || base?.title?.pl || docData.titleEn).trim()
      },
      meta: {
        en: String(docData.metaEn || base?.meta?.en || '').trim(),
        lt: String(docData.metaLt || docData.metaEn || base?.meta?.lt || '').trim(),
        fr: String(docData.metaFr || base?.meta?.fr || docData.metaEn || '').trim(),
        pl: String(docData.metaPl || base?.meta?.pl || docData.metaEn || '').trim()
      },
      ...(descEn || descLt ? { description: { en: descEn || descLt, lt: descLt || descEn, fr: base?.description?.fr || descEn || descLt, pl: base?.description?.pl || descEn || descLt } } : {}),
      image: {
        mediaKey: extractMediaKeyFromUrl(imgUrl) || (base?.image?.primary === imgUrl ? base?.image?.mediaKey : undefined),
        primary: imgUrl,
        fallback: base?.image?.fallback || imgUrl
      },
      ...(resolvedExternal ? { externalUrl: resolvedExternal } : {}),
      ...(keepBasePageKey ? { pageKey: base.pageKey } : {}),
      ...(!resolvedExternal && !keepBasePageKey ? { slug: overrideSlug || base?.slug || 'frozen-time-what-if' } : {})
    });
  });
  return Array.from(byId.values()).sort((a, b) => String(a.index).localeCompare(String(b.index), undefined, { numeric: true }));
}
