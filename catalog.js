// ==========================================================================
// DP FILMS — Single-Source Bilingual Filmography, Projects & Disciplines Catalog
// Verified film IDs, YouTube IDs, real covers, and strictly factual metadata
// ==========================================================================

export const SITE_URL = 'https://films.dominikphotofficial.lt';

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
  brand: 'DP FILMS',
  logoUrl: '/assets/dp-films-logo.png',
  email: 'info@dominikphotofficial.lt',
  instagramHandle: '@dominikphotofficial',
  instagramUrl: 'https://www.instagram.com/dominikphotofficial',
  telegramHandle: '@dominikphotofficial',
  telegramUrl: 'https://t.me/dominikphotofficial',
  photographyUrl: 'https://portfolio.dominikphotofficial.lt',
  servicesUrl: 'https://dominikphotofficial.lt/services.html',
  imdbUrl: 'https://www.imdb.com/title/tt42315532/?ref_=ext_shr_lnk',
  festivalUrl: 'https://www.azuolynasfilmfestival.lt/en/azuolynas-fest-2026.html',
  portrait: {
    mediaKey: 'portrait',
    primary: '/assets/media/portrait-1200.webp',
    fallback: '/assets/media/portrait-1200.jpg'
  }
};

export const HERO_STILL = {
  ...youtubeCover('bcLq-VXBpzI'),
  slug: 'frozen-time-what-if',
  youtubeId: 'bcLq-VXBpzI',
  title: 'Frozen Time: What If',
  year: '2026'
};

export const FILMS = [
  {
    index: '01',
    slug: 'frozen-time-what-if',
    aliases: ['frozen-time'],
    title: 'Frozen Time: What If',
    year: '2026',
    date: '2026-01',
    location: { en: 'Cirkliškis Manor, LT', lt: 'Cirkliškio dvaras, LT' },
    runtime: { en: '3 minutes', lt: '3 min.' },
    genre: { en: 'Short Drama', lt: 'Trumpametražė drama' },
    genreKey: 'short-drama',
    shotOn: 'iPhone 15',
    shotOnNote: {
      en: 'Shot on a phone in natural winter light',
      lt: 'Nufilmuota telefonu natūralioje žiemos šviesoje'
    },
    youtubeId: 'bcLq-VXBpzI',
    imdbId: 'tt42315532',
    festivalUrl: 'https://www.azuolynasfilmfestival.lt/en/azuolynas-fest-2026.html',
    music: 'Never Felt So Alone — Labrinth',
    disciplines: ['directing', 'cinematography', 'editing', 'audiovisual'],
    primaryRole: {
      en: 'Directing · Screenwriting · Filming · Editing',
      lt: 'Režisūra · Scenarijus · Filmavimas · Montažas'
    },
    roles: {
      en: ['Directing', 'Screenwriting', 'Filming', 'Editing'],
      lt: ['Režisūra', 'Scenarijus', 'Filmavimas', 'Montažas']
    },
    award: {
      en: '1st Place, Student Category — 6th Ąžuolynas International Student Film Festival (FEST 2026), Kaunas International Gymnasium',
      lt: '1 vieta, studentų kategorija — 6-asis „Ąžuolyno“ tarptautinis mokinių kino festivalis (FEST 2026), Kaunas International Gymnasium'
    },
    quote: {
      lt: 'Šaltis lieka lauke. Šiluma — tame, ką prisimeni.',
      en: 'The cold stays outside. Warmth is what you remember.'
    },
    poster: youtubeCover('bcLq-VXBpzI'),
    verticalPoster: {
      mediaKey: 'frozen-time-poster',
      primary: '/assets/media/frozen-time-poster-1200.webp',
      fallback: '/assets/media/frozen-time-poster-1200.jpg'
    },
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: [
      {
        mediaKey: 'frozen-time-01',
        primary: '/assets/media/frozen-time-01-1200.webp',
        fallback: '/assets/media/frozen-time-01-1200.jpg',
        ratio: 'ratio-wide',
        layout: 'still-wide',
        caption: { en: 'Cirkliškis Manor · Winter Light', lt: 'Cirkliškio dvaras · Žiemos šviesa' }
      },
      {
        mediaKey: 'frozen-time-poster',
        primary: '/assets/media/frozen-time-poster-1200.webp',
        fallback: '/assets/media/frozen-time-poster-1200.jpg',
        ratio: 'ratio-portrait',
        layout: 'still-tall',
        caption: { en: 'Festival Poster · 2026', lt: 'Festivalio plakatas · 2026' }
      },
      {
        mediaKey: 'frozen-time-04',
        primary: '/assets/media/frozen-time-04-1200.webp',
        fallback: '/assets/media/frozen-time-04-1200.jpg',
        ratio: 'ratio-wide',
        layout: 'still-full',
        caption: { en: 'Frozen Time: What If — Frame', lt: 'Frozen Time: What If — Kadras' }
      }
    ]
  },
  {
    index: '02',
    slug: 'winter-cirkliskis-2025',
    title: 'Winter | Cirkliškis',
    year: '2025',
    date: '2025',
    location: { en: 'Cirkliškis, LT', lt: 'Cirkliškis, LT' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'iPhone 15',
    youtubeId: 'UHx5LrClink',
    disciplines: ['cinematography', 'editing', 'audiovisual'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    story: {
      en: [
        'Cirkliškis is the other place Dominik grew up, where part of his family lives. His summers here were spent with his cousin — walking, finding interesting places and filming together. This is where he really started making things.',
        'For him the best part of Cirkliškis is the chance to walk and stay alone with his thoughts, especially in winter.',
        'The same winter footage later became the film Frozen Time: What If.'
      ].join('\n\n'),
      lt: [
        'Cirkliškis yra kita vieta, kur Dominik užaugo ir kur gyvena dalis jo šeimos. Vasaras čia jis praleisdavo su pusbroliu — vaikštinėdami, ieškodami įdomių vietų ir kartu filmuodami. Būtent čia jis iš tikrųjų pradėjo kurti.',
        'Jam geriausia Cirkliškio dalis yra galimybė vaikščioti ir likti vienam su savo mintimis, ypač žiemą.',
        'Ta pati žiemos medžiaga vėliau tapo filmu „Frozen Time: What If“.'
      ].join('\n\n')
    },
    quote: {
      lt: 'Vienas baltas laukas už dvaro ir tik tavo paties žingsniai.',
      en: 'One white field beyond the manor, and only your own footsteps.'
    },
    photoAlbum: {
      lt: 'https://dominikphotofficial.lt/albums/winter-cirkliskis/',
      en: 'https://dominikphotofficial.lt/en/albums/winter-cirkliskis/'
    },
    poster: youtubeCover('UHx5LrClink'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: []
  },
  {
    index: '03',
    slug: 'winter-sventa-2025',
    title: 'Winter | Šventa',
    year: '2025',
    date: '2025',
    location: { en: 'Šventa River, LT', lt: 'Šventa, LT' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'iPhone 15',
    youtubeId: 'XRJbHKVramA',
    disciplines: ['cinematography', 'editing'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    story: {
      en: [
        'Šventa is where Dominik grew up — the home of his grandparents and his mother’s family. A large part of his childhood happened here.',
        'He filmed the forest and the winter landscape around it. When he watches it now, it feels like being there again: alone with his thoughts, the way he often was here — thinking, walking and filming.'
      ].join('\n\n'),
      lt: [
        'Šventoje Dominik užaugo — tai jo senelių ir mamos šeimos namai. Didelė jo vaikystės dalis prabėgo čia.',
        'Jis nufilmavo mišką ir aplinkinį žiemos kraštovaizdį. Žiūrint dabar atrodo, tarsi vėl būtum ten: vienas su savo mintimis, kaip dažnai čia ir būdavo — mąstant, vaikštant ir filmuojant.'
      ].join('\n\n')
    },
    quote: {
      lt: 'Sniegas ant stogo, tyla virš Šventos — kaip vaikystės žiemą.',
      en: 'Snow on the roof, stillness above the Šventa — just like childhood winter.'
    },
    photoAlbum: {
      lt: 'https://dominikphotofficial.lt/albums/winter-sventa/',
      en: 'https://dominikphotofficial.lt/en/albums/winter-sventa/'
    },
    poster: youtubeCover('XRJbHKVramA'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: []
  },
  {
    index: '04',
    slug: 'winter-kauno-marios-2025',
    title: 'Winter | Kauno Marios',
    year: '2025',
    date: '2025',
    location: { en: 'Kauno Marios, LT', lt: 'Kauno marios, LT' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'iPhone 15',
    youtubeId: 'z02gKOaMJxw',
    disciplines: ['cinematography', 'audiovisual'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    quote: {
      lt: 'Pilkas vanduo, žemas dangus ir vėjas, kuriam nereikia žodžių.',
      en: 'Grey water, a low sky, and wind that needs no words.'
    },
    poster: youtubeCover('z02gKOaMJxw'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: []
  },
  {
    index: '05',
    slug: 'winter-forest-2025',
    title: 'Winter | Forest',
    year: '2025',
    date: '2025',
    location: { en: 'Lithuania', lt: 'Lietuva' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'iPhone 15',
    youtubeId: 'auGtquFMqBg',
    disciplines: ['cinematography', 'editing'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    quote: {
      lt: 'Tarp eglių lieka tik šaltas oras ir šviesa pro šakas.',
      en: 'Between the pines, nothing remains but cold air and light through the branches.'
    },
    poster: youtubeCover('auGtquFMqBg'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: []
  },
  {
    index: '06',
    slug: 'the-village-kaimas-2024',
    title: 'The Village (Kaimas)',
    year: '2024',
    date: '2024',
    location: { en: 'Lithuania', lt: 'Lietuva' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'Samsung Galaxy A34',
    youtubeId: 'VIl8znMZYEA',
    disciplines: ['cinematography', 'audiovisual'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    poster: youtubeCover('VIl8znMZYEA'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: []
  },
  {
    index: '07',
    slug: 'mikio-kelione-2024',
    title: 'Mikio Kelionė',
    year: '2024',
    date: '2024',
    location: { en: 'Lithuania', lt: 'Lietuva' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'Samsung Galaxy A34',
    youtubeId: 'qbA6W_XckMI',
    disciplines: ['cinematography', 'editing'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    poster: youtubeCover('qbA6W_XckMI'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: []
  },
  {
    index: '08',
    slug: 'nature-video-2024',
    title: 'Nature Video',
    year: '2024',
    date: '2024',
    location: { en: 'Lithuania', lt: 'Lietuva' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'Samsung Galaxy A34',
    youtubeId: 'ROSzuN4vsiE',
    disciplines: ['cinematography'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    poster: youtubeCover('ROSzuN4vsiE'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: []
  },
  {
    index: '09',
    slug: 'exit-2024',
    title: 'EXIT',
    year: '2024',
    date: '2024',
    location: { en: 'Kaunas, LT', lt: 'Kaunas, LT' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'Samsung Galaxy A34',
    youtubeId: 'buw2uCYHTfA',
    disciplines: ['cinematography', 'editing', 'audiovisual'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    poster: youtubeCover('buw2uCYHTfA'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: []
  },
  {
    index: '10',
    slug: 'cirkliskis-2024',
    title: 'Cirkliškis',
    year: '2024',
    date: '2024',
    location: { en: 'Cirkliškis, LT', lt: 'Cirkliškis, LT' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'Samsung Galaxy A34',
    youtubeId: 'U9eYg2HCX08',
    disciplines: ['cinematography'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    poster: youtubeCover('U9eYg2HCX08'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
    stills: []
  },
  {
    index: '11',
    slug: 'ruduo-prie-gimnazijos-2024',
    title: 'Ruduo Prie Gimnazijos',
    titleLocalized: {
      en: 'Ruduo Prie Gimnazijos (Autumn at the Gymnasium)',
      lt: 'Ruduo Prie Gimnazijos'
    },
    year: '2024',
    date: '2024',
    location: { en: 'Kaunas, LT', lt: 'Kaunas, LT' },
    genre: { en: 'Visual Study', lt: 'Vaizdo etiudas' },
    genreKey: 'visual-study',
    shotOn: 'Samsung Galaxy A34',
    youtubeId: '779CwbrvWpA',
    disciplines: ['cinematography', 'editing'],
    primaryRole: { en: 'Filming · Editing · Screenwriting', lt: 'Filmavimas · Montažas · Scenarijus' },
    roles: { en: ['Filming', 'Editing', 'Screenwriting'], lt: ['Filmavimas', 'Montažas', 'Scenarijus'] },
    poster: youtubeCover('779CwbrvWpA'),
    logline: { en: '', lt: '' },
    editorialNote: { en: '', lt: '' },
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
      lt: 'Fotosesijų ir\u00A0video paslaugos'
    },
    meta: {
      en: 'Kaunas & Lithuania · dominikphotofficial.lt/services.html',
      lt: 'Kaunas ir\u00A0Lietuva · dominikphotofficial.lt/services.html'
    },
    description: {
      en: 'Personal portraits, automotive shoots, events, TFP collaborations, and commercial video packages.',
      lt: 'Asmeninės, automobilių ir\u00A0renginių fotosesijos, TFP ir\u00A0komercinis filmavimas.'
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
      en: '6th Ąžuolynas International Student Film Festival (FEST 2026)',
      lt: '6-asis „Ąžuolyno“ tarptautinis mokinių kino festivalis (FEST 2026)'
    },
    meta: {
      en: '1st Place, Student Category · Poster · 2026',
      lt: '1 vieta, studentų kategorija · Plakatas · 2026'
    },
    description: {
      en: 'Official poster for Frozen Time: What If, awarded 1st Place in the Student Category at FEST 2026.',
      lt: 'Oficialus filmo „Frozen Time: What If“ festivalinis plakatas, pelnęs 1 vietą studentų kategorijoje.'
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
    label: { en: 'Film Directing', lt: 'Kino režisūra' },
    tag: { en: 'NARRATIVE · FICTION', lt: 'VAIDYBINIS · AUTORINIS' },
    summary: {
      en: 'Short narrative directing grounded in atmosphere, memory, and personal locations.',
      lt: 'Trumpo metro vaidybinio kino režisūra, paremta atmosfera, prisiminimais ir asmeninėmis vietomis.'
    }
  },
  {
    code: '02',
    key: 'cinematography',
    label: { en: 'Cinematography (DOP)', lt: 'Kinematografija (DOP)' },
    tag: { en: 'PHONE · NATURAL LIGHT', lt: 'TELEFONAS · NATŪRALI ŠVIESA' },
    summary: {
      en: 'Filmed on a phone in natural light across Lithuania.',
      lt: 'Filmuojama telefonu natūralioje šviesoje visoje Lietuvoje.'
    }
  },
  {
    code: '03',
    key: 'editing',
    label: { en: 'Editing & Color', lt: 'Montažas ir\u00A0spalvų korekcija' },
    tag: { en: 'POST · RHYTHM', lt: 'POSTPRODUKCIJA · RITMAS' },
    summary: {
      en: 'Editing and visual assembly shaped around quiet pacing and tonal mood.',
      lt: 'Montažas ir vizualinis pasakojimas, paremtas ramiu ritmu bei spalvine nuotaika.'
    }
  },
  {
    code: '04',
    key: 'commercial',
    label: { en: 'Commercial Videography', lt: 'Komercinė videografija' },
    tag: { en: 'REGISTERED PRACTICE 2026–', lt: 'INDIVIDUALI VEIKLA 2026–' },
    summary: {
      en: 'Filming, cinematography, and editing commissions in Lithuania under registered independent practice.',
      lt: 'Filmavimo, operatoriaus ir\u00A0montažo užsakymai Lietuvoje pagal individualią veiklą.'
    }
  },
  {
    code: '05',
    key: 'photography',
    label: { en: 'Photography Services', lt: 'Fotografijos paslaugos' },
    tag: { en: 'STILLS · PORTRAITURE', lt: 'FOTOGRAFIJA · PORTRETAI' },
    summary: {
      en: 'Portrait, automotive, event, and TFP photography services booked at dominikphotofficial.lt/services.html.',
      lt: 'Portretų, automobilių, renginių ir\u00A0TFP fotografijos paslaugos svetainėje dominikphotofficial.lt/services.html.'
    }
  },
  {
    code: '06',
    key: 'audiovisual',
    label: { en: 'Audiovisual Co-Productions', lt: 'Audiovizualiniai projektai ir\u00A0komanda' },
    tag: { en: 'CREW · COLLABORATION', lt: 'BENDRADARBIAVIMAS' },
    summary: {
      en: 'Short film co-productions uniting screenwriters, actors, directors, and sound artists with 100% author copyright retention and guaranteed screen credit.',
      lt: 'Bendri trumpo metro projektai su\u00A0scenaristais, aktoriais, režisieriais ir\u00A0garso kūrėjais — 100\u00A0% autorystė ir\u00A0garantuoti titrai.'
    }
  }
];

export const AWARDS_LEDGER = [
  {
    year: '2026.04.30',
    work: 'Frozen Time: What If',
    slug: 'frozen-time-what-if',
    award: {
      en: '1st Place, Student Category',
      lt: '1 vieta, studentų kategorija'
    },
    festival: {
      en: '6th Ąžuolynas International Student Film Festival (FEST 2026), Kaunas International Gymnasium',
      lt: '6-asis „Ąžuolyno“ tarptautinis mokinių kino festivalis (FEST 2026), Kaunas International Gymnasium'
    },
    festivalUrl: CREATOR.festivalUrl
  }
];

export const CREATIVE_TIMELINE = [
  {
    year: '2024',
    title: {
      en: 'First Short Videos — Samsung Galaxy A34',
      lt: 'Pirmieji trumpi filmai — Samsung Galaxy A34'
    },
    detail: {
      en: 'Began filming short videos about nature and places across Lithuania (The Village, Mikio Kelionė, Nature Video, EXIT, Cirkliškis, Ruduo Prie Gimnazijos).',
      lt: 'Pradėjo kurti trumpus filmus apie gamtą ir vietas Lietuvoje („The Village“, „Mikio Kelionė“, „Nature Video“, „EXIT“, „Cirkliškis“, „Ruduo Prie Gimnazijos“).'
    }
  },
  {
    year: '2025',
    title: {
      en: 'Winter Series — iPhone 15',
      lt: 'Serija „Winter“ — iPhone 15'
    },
    detail: {
      en: 'Moved to an iPhone 15 and filmed the Winter series in Šventa, Cirkliškis, Kauno Marios, and Lithuanian forests.',
      lt: 'Perėjo prie „iPhone 15“ ir nufilmavo seriją „Winter“ Šventoje, Cirkliškyje, prie Kauno marių ir Lietuvos miškuose.'
    }
  },
  {
    year: '2026',
    title: {
      en: 'Frozen Time: What If & FEST 2026',
      lt: '„Frozen Time: What If“ ir FEST 2026'
    },
    detail: {
      en: 'Released Frozen Time: What If (3 minutes, Short Drama) — awarded 1st Place, Student Category at 6th Ąžuolynas International Student Film Festival (FEST 2026), hosted by Kaunas International Gymnasium.',
      lt: 'Pristatytas filmas „Frozen Time: What If“ (3 min., trumpametražė drama), pelnęs 1 vietą studentų kategorijoje 6-ajame „Ąžuolyno“ tarptautiniame mokinių kino festivalyje (FEST 2026).'
    }
  }
];

export function filmDisplayTitle(film, lang = 'en') {
  if (!film) return '';
  if (lang === 'lt') {
    return film.titleLocalized?.lt || film.titleLt || film.title;
  }
  return film.titleLocalized?.en || film.title;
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

  const roleEn = String(docData.roleEn || base?.primaryRole?.en || 'Filming · Editing · Screenwriting').trim();
  const roleLt = String(docData.roleLt || base?.primaryRole?.lt || 'Filmavimas · Montažas · Scenarijus').trim();

  const shotOn = String(docData.shotOn || base?.shotOn || '').trim();
  const storyEn = String(docData.storyEn ?? base?.story?.en ?? '').trim();
  const storyLt = String(docData.storyLt ?? base?.story?.lt ?? '').trim();
  const quoteEn = String(docData.quoteEn ?? base?.quote?.en ?? '').trim();
  const quoteLt = String(docData.quoteLt ?? base?.quote?.lt ?? '').trim();
  const photoAlbumEn = String(docData.photoAlbumEn ?? docData.photoAlbum?.en ?? base?.photoAlbum?.en ?? '').trim();
  const photoAlbumLt = String(docData.photoAlbumLt ?? docData.photoAlbum?.lt ?? base?.photoAlbum?.lt ?? '').trim();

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
              lt: String(s.captionLt || s.captionEn || 'KADRAS').trim()
            }
          };
        })
    : (base?.stills || []);

  const rawDate = String(docData.date || docData.year || base?.date || '2026').trim();
  const normalizedDate = slug === 'frozen-time-what-if' && rawDate === '2026'
    ? (base?.date || '2026-01')
    : rawDate;

  const rawAwardEn = String(docData.awardEn || base?.award?.en || '').trim();
  const rawAwardLt = String(docData.awardLt || base?.award?.lt || '').trim();

  const titleEn = String(docData.title).trim();
  const titleLt = String(docData.titleLt || base?.titleLocalized?.lt || titleEn).trim();
  const runtimeEn = String(docData.runtimeEn || base?.runtime?.en || '').trim();
  const runtimeLt = String(docData.runtimeLt || base?.runtime?.lt || runtimeEn).trim();
  const genreEn = String(docData.genreEn || base?.genre?.en || '').trim();
  const genreLt = String(docData.genreLt || base?.genre?.lt || genreEn).trim();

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
      lt: titleLt
    },
    year: String(docData.year || base?.year || '2026').trim(),
    date: normalizedDate,
    location: {
      en: String(docData.locationEn || base?.location?.en || 'Lithuania').trim(),
      lt: String(docData.locationLt || base?.location?.lt || 'Lietuva').trim()
    },
    runtime: (runtimeEn || runtimeLt) ? { en: runtimeEn || runtimeLt, lt: runtimeLt || runtimeEn } : undefined,
    genre: (genreEn || genreLt) ? { en: genreEn || genreLt, lt: genreLt || genreEn } : undefined,
    genreKey,
    shotOn: shotOn || undefined,
    shotOnNote: base?.shotOnNote || undefined,
    youtubeId: ytId,
    vimeoId: docData.vimeoId ? String(docData.vimeoId).trim() : (base?.vimeoId || ''),
    imdbId: docData.imdbId ? String(docData.imdbId).trim() : (base?.imdbId || ''),
    festivalUrl: String(docData.festivalUrl || base?.festivalUrl || '').trim() || undefined,
    music: docData.music ? String(docData.music).trim() : (base?.music || ''),
    disciplines,
    primaryRole: { en: roleEn, lt: roleLt },
    roles: {
      en: roleEn.split(/[·,/]/).map((s) => s.trim()).filter(Boolean),
      lt: roleLt.split(/[·,/]/).map((s) => s.trim()).filter(Boolean)
    },
    award: (rawAwardEn || rawAwardLt)
      ? {
          en: rawAwardEn || rawAwardLt,
          lt: rawAwardLt || rawAwardEn
        }
      : undefined,
    story: (storyEn || storyLt)
      ? {
          en: storyEn || storyLt,
          lt: storyLt || storyEn
        }
      : undefined,
    quote: (quoteEn || quoteLt)
      ? {
          en: quoteEn || quoteLt,
          lt: quoteLt || quoteEn
        }
      : undefined,
    photoAlbum: (photoAlbumEn || photoAlbumLt)
      ? {
          en: photoAlbumEn || photoAlbumLt,
          lt: photoAlbumLt || photoAlbumEn
        }
      : undefined,
    poster: {
      mediaKey: posterMediaKey,
      primary: posterUrl,
      fallback: posterFallback
    },
    logline: {
      en: String(docData.loglineEn || '').trim(),
      lt: String(docData.loglineLt || docData.loglineEn || '').trim()
    },
    editorialNote: {
      en: String(docData.noteEn || '').trim(),
      lt: String(docData.noteLt || docData.noteEn || '').trim()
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
        lt: String(docData.titleLt || docData.titleEn).trim()
      },
      meta: {
        en: String(docData.metaEn || base?.meta?.en || '').trim(),
        lt: String(docData.metaLt || docData.metaEn || base?.meta?.lt || '').trim()
      },
      ...(descEn || descLt ? { description: { en: descEn || descLt, lt: descLt || descEn } } : {}),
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
