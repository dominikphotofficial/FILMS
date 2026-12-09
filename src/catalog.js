// ==========================================================================
// DP.FILMS — Single-Source Bilingual Filmography, Projects & Disciplines Catalog
// Preserves all verified film IDs, YouTube IDs, locations, credits, & awards
// ==========================================================================

export const SITE_URL = 'https://films.dominikphotofficial.lt';

export const CREATOR = {
  name: 'Dominik Šuškevič',
  brand: 'DP.FILMS',
  email: 'info@dominikphotofficial.lt',
  instagramHandle: '@dominikphotofficial',
  instagramUrl: 'https://www.instagram.com/dominikphotofficial',
  telegramHandle: '@dominikphotofficial',
  telegramUrl: 'https://t.me/dominikphotofficial',
  photographyUrl: 'https://portfolio.dominikphotofficial.lt',
  imdbUrl: 'https://www.imdb.com/title/tt42315532/?ref_=ext_shr_lnk',
  festivalUrl: 'https://azuolynasinternationalfilmfestival.github.io/',
  portrait: {
    primary: 'https://i.postimg.cc/GtJB0hqn/Portrait-nuotrauka-1.jpg',
    fallback: '/assets/hero-winter.jpg'
  }
};

export const FILMS = [
  {
    index: '01',
    slug: 'frozen-time-what-if',
    aliases: ['frozen-time'],
    title: 'Frozen Time: What If',
    year: '2026',
    date: '2026.04.30',
    location: { en: 'Cirkliškis Manor, LT', lt: 'Cirkliškio dvaras, LT' },
    youtubeId: 'bcLq-VXBpzI',
    imdbId: 'tt42315532',
    music: 'Never Felt So Alone',
    disciplines: ['directing', 'cinematography', 'editing', 'audiovisual'],
    primaryRole: {
      en: 'Director · DOP · Editor',
      lt: 'Režisierius · Operatorius · Montažas'
    },
    roles: {
      en: ['Director', 'Screenwriter', 'Producer', 'Cinematography'],
      lt: ['Režisierius', 'Scenarijus', 'Prodiuseris', 'Kinematografija']
    },
    award: {
      en: '1st Place, Student Category — Ąžuolynas International Film Festival (KTG)',
      lt: 'I vieta studentų kategorijoje — „Ąžuolyno“ tarptautinis kino festivalis (KTG)'
    },
    aspectDefault: '16:9',
    poster: {
      primary: 'https://i.postimg.cc/mkkFKNzt/IMG-4556.jpg',
      fallback: '/assets/hero-winter.jpg'
    },
    verticalPoster: {
      primary: 'https://i.postimg.cc/9FtL9g39/Frozen-Time-poster.png',
      fallback: '/assets/hero-winter.jpg'
    },
    logline: {
      en: 'A winter narrative exploring stillness, memory, and what remains visible when time halts.',
      lt: 'Žiemos pasakojimas apie akimirką, kai laikas sustoja, ir vidinį prisiminimų švytėjimą.'
    },
    editorialNote: {
      en: 'What matters most is not what you see, but what you feel when time stands still. Shot around Cirkliškis Manor in natural winter light to contrast exterior coldness with inner memory.',
      lt: 'Svarbiausia ne tai, ką matai, o tai, ką jauti, kai laikas sustoja. Nufilmuota Cirkliškio dvare natūralioje žiemos šviesoje, derinant išorės šaltį ir vidinę atmintį.'
    },
    stills: [
      {
        primary: 'https://i.postimg.cc/mkkFKNzt/IMG-4556.jpg',
        fallback: '/assets/hero-winter.jpg',
        ratio: 'ratio-wide',
        layout: 'still-wide',
        caption: { en: 'FRAME 01 · MANOR GROUNDS · WINTER AMBIENT', lt: 'KADRAS 01 · DVARO TERITORIJA · ŽIEMOS ŠVIESA' }
      },
      {
        primary: 'https://i.postimg.cc/9FtL9g39/Frozen-Time-poster.png',
        fallback: '/assets/hero-light.jpg',
        ratio: 'ratio-portrait',
        layout: 'still-tall',
        caption: { en: 'FRAME 02 · OFFICIAL FESTIVAL POSTER (2026)', lt: 'KADRAS 02 · OFICIALUS FESTIVALIO PLAKATAS (2026)' }
      },
      {
        primary: 'https://i.postimg.cc/mkkFKNzP/IMG-4557.jpg',
        fallback: '/assets/hero-dusk.jpg',
        ratio: 'ratio-scope',
        layout: 'still-full',
        caption: { en: 'FRAME 03 · 2.39:1 STUDY · SILENCE & BRANCHES', lt: 'KADRAS 03 · 2.39:1 STUDIJA · TYLA IR ŠAKOS' }
      },
      {
        primary: 'https://i.postimg.cc/mkkFKNzc/IMG-4558.jpg',
        fallback: '/assets/hero-winter.jpg',
        ratio: 'ratio-wide',
        layout: 'still-wide',
        caption: { en: 'FRAME 04 · FINAL SEQUENCE', lt: 'KADRAS 04 · FINALINĖ SEKA' }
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
    youtubeId: 'UHx5LrClink',
    disciplines: ['cinematography', 'editing', 'audiovisual'],
    primaryRole: { en: 'Cinematography · Edit', lt: 'Kinematografija · Montažas' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://i.postimg.cc/qqYn2qPw/winter-album-cirkliskis-07.jpg',
      fallback: '/assets/hero-winter.jpg'
    },
    logline: {
      en: 'Atmospheric winter cinematography study examining frost, historic stone, and solitary scale.',
      lt: 'Atmosferinė žiemos kinematografijos studija Cirkliškio apylinkėse.'
    },
    editorialNote: {
      en: 'Captured exclusively under overcast Baltic winter light with restrained camera movement and long ambient holds.',
      lt: 'Nufilmuota natūralioje apniukusioje žiemos šviesoje su minimaliu kameros judesiu.'
    },
    stills: [
      {
        primary: 'https://i.postimg.cc/qqYn2qPw/winter-album-cirkliskis-07.jpg',
        fallback: '/assets/hero-winter.jpg',
        ratio: 'ratio-scope',
        layout: 'still-full',
        caption: { en: 'FRAME 01 · CIRKLIŠKIS · 2025', lt: 'KADRAS 01 · CIRKLIŠKIS · 2025' }
      }
    ]
  },
  {
    index: '03',
    slug: 'winter-sventa-2025',
    title: 'Winter | Šventa',
    year: '2025',
    date: '2025',
    location: { en: 'Šventa River, LT', lt: 'Šventa, LT' },
    youtubeId: 'XRJbHKVramA',
    disciplines: ['cinematography', 'editing'],
    primaryRole: { en: 'Cinematography', lt: 'Kinematografija' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://img.youtube.com/vi/XRJbHKVramA/maxresdefault.jpg',
      fallback: '/assets/hero-dusk.jpg'
    },
    logline: {
      en: 'Cold riverbanks, shifting ice patterns, and late afternoon horizon light at Šventa.',
      lt: 'Žiemos vaizdo studija prie Šventos upės ir miškų ribos.'
    },
    editorialNote: {
      en: 'Focused on natural exposure transitions as dusk settles along freezing water.',
      lt: 'Eksponuojama natūrali prieblandos kaita virš užšąlančio vandens.'
    },
    stills: [
      {
        primary: '/assets/hero-dusk.jpg',
        fallback: '/assets/hero-dusk.jpg',
        ratio: 'ratio-wide',
        layout: 'still-wide',
        caption: { en: 'FRAME 01 · ŠVENTA DUSK STUDY', lt: 'KADRAS 01 · ŠVENTOS PRIEBLANDA' }
      }
    ]
  },
  {
    index: '04',
    slug: 'winter-kauno-marios-2025',
    title: 'Winter | Kauno Marios',
    year: '2025',
    date: '2025',
    location: { en: 'Kauno Marios, LT', lt: 'Kauno marios, LT' },
    youtubeId: 'z02gKOaMJxw',
    disciplines: ['cinematography', 'audiovisual'],
    primaryRole: { en: 'Cinematography', lt: 'Kinematografija' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://img.youtube.com/vi/z02gKOaMJxw/maxresdefault.jpg',
      fallback: '/assets/hero-winter.jpg'
    },
    logline: {
      en: 'Wide architectural horizon compositions across frozen Kauno Marios.',
      lt: 'Plačių horizontų žiemos studija prie Kauno marių.'
    },
    editorialNote: {
      en: 'Minimalist framing where snow texture merges seamlessly into sky tone.',
      lt: 'Minimalistinė kompozicija, jungianti sniego faktūrą ir dangaus toną.'
    },
    stills: [
      {
        primary: '/assets/hero-winter.jpg',
        fallback: '/assets/hero-winter.jpg',
        ratio: 'ratio-scope',
        layout: 'still-full',
        caption: { en: 'FRAME 01 · KAUNO MARIOS · HORIZON', lt: 'KADRAS 01 · KAUNO MARIOS · HORIZONTAS' }
      }
    ]
  },
  {
    index: '05',
    slug: 'winter-forest-2025',
    title: 'Winter | Forest',
    year: '2025',
    date: '2025',
    location: { en: 'Lithuania', lt: 'Lietuva' },
    youtubeId: 'auGtquFMqBg',
    disciplines: ['cinematography', 'editing'],
    primaryRole: { en: 'Cinematography', lt: 'Kinematografija' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://img.youtube.com/vi/auGtquFMqBg/maxresdefault.jpg',
      fallback: '/assets/hero-dusk.jpg'
    },
    logline: {
      en: 'Vertical pine trunks, frost silence, and diffused woodland contrast.',
      lt: 'Žiemos miško šviesos ir vertikalių faktūrų studija.'
    },
    editorialNote: {
      en: 'Paced around wind stillness and organic texture inside dense winter forest.',
      lt: 'Rami dinamika tarp medžių kamienų ir žiemos tylos.'
    },
    stills: []
  },
  {
    index: '06',
    slug: 'the-village-kaimas-2024',
    title: 'The Village (Kaimas)',
    year: '2024',
    date: '2024',
    location: { en: 'Rural Lithuania', lt: 'Lietuvos kaimas' },
    youtubeId: 'VIl8znMZYEA',
    disciplines: ['cinematography', 'audiovisual'],
    primaryRole: { en: 'Cinematography', lt: 'Kinematografija' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://img.youtube.com/vi/VIl8znMZYEA/maxresdefault.jpg',
      fallback: '/assets/hero-light.jpg'
    },
    logline: {
      en: 'Observational study of quiet countryside geometry and wooden vernacular craft.',
      lt: 'Dokumentinio stiliaus Lietuvos kaimo aplinkos ir architektūros vaizdo studija.'
    },
    editorialNote: {
      en: 'An observational visual portrait of rural stillness without narration.',
      lt: 'Vizualinis pasakojimas apie kaimo kasdienybę be diktoriaus teksto.'
    },
    stills: []
  },
  {
    index: '07',
    slug: 'mikio-kelione-2024',
    title: 'Mikio Kelionė',
    year: '2024',
    date: '2024',
    location: { en: 'Lithuania', lt: 'Lietuva' },
    youtubeId: 'qbA6W_XckMI',
    disciplines: ['cinematography', 'editing'],
    primaryRole: { en: 'Cinematography', lt: 'Kinematografija' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://img.youtube.com/vi/qbA6W_XckMI/maxresdefault.jpg',
      fallback: '/assets/hero-light.jpg'
    },
    logline: {
      en: 'A compact rhythmic short visual piece centered on motion and perspective.',
      lt: 'Trumpas dinamiškas vaizdo kūrinys apie judesį ir perspektyvą.'
    },
    editorialNote: {
      en: 'Compact study experimenting with spatial transitions.',
      lt: 'Trumpa montažo ir judesio perėjimų studija.'
    },
    stills: []
  },
  {
    index: '08',
    slug: 'nature-video-2024',
    title: 'Nature Video',
    year: '2024',
    date: '2024',
    location: { en: 'Lithuania', lt: 'Lietuva' },
    youtubeId: 'ROSzuN4vsiE',
    disciplines: ['cinematography'],
    primaryRole: { en: 'Cinematography', lt: 'Kinematografija' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://img.youtube.com/vi/ROSzuN4vsiE/maxresdefault.jpg',
      fallback: '/assets/hero-dusk.jpg'
    },
    logline: {
      en: 'Color, foliage, and natural ambient motion study.',
      lt: 'Natūralios gamtos šviesos ir spalvos vaizdo darbas.'
    },
    editorialNote: {
      en: 'Captured purely with available daylight.',
      lt: 'Filmuota tik natūralioje dienos šviesoje.'
    },
    stills: []
  },
  {
    index: '09',
    slug: 'exit-2024',
    title: 'EXIT',
    year: '2024',
    date: '2024',
    location: { en: 'Kaunas, LT', lt: 'Kaunas, LT' },
    youtubeId: 'buw2uCYHTfA',
    disciplines: ['cinematography', 'editing', 'audiovisual'],
    primaryRole: { en: 'Cinematography · Edit', lt: 'Kinematografija · Montažas' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://img.youtube.com/vi/buw2uCYHTfA/maxresdefault.jpg',
      fallback: '/assets/hero-light.jpg'
    },
    logline: {
      en: 'Sharp interior thresholds, exit framing, and rhythmic architectural shadows.',
      lt: 'Trumpas vizualinis darbas apie perėjimus, erdves ir šviesos ribas.'
    },
    editorialNote: {
      en: 'Exploring graphic doorways and directional shadow contrast.',
      lt: 'Tiriama grafinė architektūros geometrija ir šešėlių kontrastas.'
    },
    stills: []
  },
  {
    index: '10',
    slug: 'cirkliskis-2024',
    title: 'Cirkliškis',
    year: '2024',
    date: '2024',
    location: { en: 'Cirkliškis, LT', lt: 'Cirkliškis, LT' },
    youtubeId: 'U9eYg2HCX08',
    disciplines: ['cinematography'],
    primaryRole: { en: 'Cinematography', lt: 'Kinematografija' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://img.youtube.com/vi/U9eYg2HCX08/maxresdefault.jpg',
      fallback: '/assets/hero-light.jpg'
    },
    logline: {
      en: 'Architectural and manor grounds study filmed at Cirkliškis.',
      lt: 'Architektūrinė dvaro ir parko aplinkos studija Cirkliškyje.'
    },
    editorialNote: {
      en: 'Foundational scouting and framing study preceding Frozen Time: What If.',
      lt: 'Ankstyvoji vietovės šviesos studija, įkvėpusi būsimus darbus.'
    },
    stills: []
  },
  {
    index: '11',
    slug: 'ruduo-prie-gimnazijos-2024',
    title: 'Ruduo Prie Gimnazijos',
    year: '2024',
    date: '2024',
    location: { en: 'Kaunas, LT', lt: 'Kaunas, LT' },
    youtubeId: '779CwbrvWpA',
    disciplines: ['cinematography', 'editing'],
    primaryRole: { en: 'Cinematography', lt: 'Kinematografija' },
    roles: { en: ['Cinematography'], lt: ['Kinematografija'] },
    poster: {
      primary: 'https://img.youtube.com/vi/779CwbrvWpA/maxresdefault.jpg',
      fallback: '/assets/hero-light.jpg'
    },
    logline: {
      en: 'Low autumn sun across gymnasium grounds and warm ochre foliage.',
      lt: 'Rudens šviesos ir tylos studija prie Kauno gimnazijos.'
    },
    editorialNote: {
      en: 'Compact seasonal reflection focused on warm natural highlights.',
      lt: 'Trumpas sezono atspindys su šilta natūralia šviesa.'
    },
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
    id: 'proj-frozen-manor',
    index: 'PRJ.01',
    ratioLabel: '2.39:1',
    ratioClass: 'ratio-scope',
    layoutClass: 'project-piece-scope',
    title: {
      en: 'Frozen Time: What If — Cirkliškis Manor',
      lt: 'Frozen Time: What If — Cirkliškio dvaras'
    },
    meta: {
      en: 'Narrative Short · 1st Place Student Award · 2026',
      lt: 'Trumpametražis filmas · I vieta studentų kat. · 2026'
    },
    image: {
      primary: 'https://i.postimg.cc/mkkFKNzt/IMG-4556.jpg',
      fallback: '/assets/hero-light.jpg'
    },
    slug: 'frozen-time-what-if'
  },
  {
    id: 'proj-cirkliskis-portrait',
    index: 'PRJ.02',
    ratioLabel: '4:5',
    ratioClass: 'ratio-portrait',
    layoutClass: 'project-piece-portrait',
    title: {
      en: 'Winter | Cirkliškis Monograph',
      lt: 'Winter | Cirkliškis monografija'
    },
    meta: {
      en: 'Cinematography Study · Winter 2025',
      lt: 'Kinematografijos studija · Žiema 2025'
    },
    image: {
      primary: 'https://i.postimg.cc/qqYn2qPw/winter-album-cirkliskis-07.jpg',
      fallback: '/assets/hero-winter.jpg'
    },
    slug: 'winter-cirkliskis-2025'
  },
  {
    id: 'proj-azuolynas-strip',
    index: 'PRJ.03',
    ratioLabel: '16:5',
    ratioClass: 'ratio-panoramic',
    layoutClass: 'project-piece-panoramic',
    title: {
      en: 'Ąžuolynas & Kauno Marios — Space & Light',
      lt: 'Ąžuolynas ir Kauno marios — Erdvė ir šviesa'
    },
    meta: {
      en: 'Wide Frame Visual Series · 2024–2025',
      lt: 'Plačiaformatė vizualinė serija · 2024–2025'
    },
    image: {
      primary: 'https://i.postimg.cc/rmRSmS5h/street-azuolynas-03.jpg',
      fallback: '/assets/hero-dusk.jpg'
    },
    slug: 'winter-kauno-marios-2025'
  }
];

export const DISCIPLINES = [
  {
    code: '01',
    key: 'directing',
    label: { en: 'Film Directing', lt: 'Kino režisūra' },
    tag: { en: 'NARRATIVE · FICTION', lt: 'VAIDYBINIS · AUTORINIS' },
    summary: {
      en: 'Visual-first narrative direction led by restrained pacing, natural light, and emotional subtext over exposition.',
      lt: 'Vizualinė pasakojamojo kino režisūra, orientuota į tylos dinamiką, natūralią šviesą ir vidinę emociją.'
    }
  },
  {
    code: '02',
    key: 'cinematography',
    label: { en: 'Cinematography (DOP)', lt: 'Kinematografija (DOP)' },
    tag: { en: 'CAMERA · LIGHTING', lt: 'KAMERA · APŠVIETIMAS' },
    summary: {
      en: 'Atmospheric composition, architectural symmetry, natural ambient lighting setups, and controlled camera grammar across narrative & visual projects.',
      lt: 'Atmosferinė kompozicija, architektūriniai kadrai ir subtili šviesotamsos kontrolė vaidybiniuose bei vizualiniuose darbuose.'
    }
  },
  {
    code: '03',
    key: 'editing',
    label: { en: 'Editing & Color', lt: 'Montažas ir spalvų korekcija' },
    tag: { en: 'POST · RHYTHM', lt: 'POST-PRODUKCIJA · RITMAS' },
    summary: {
      en: 'Rhythmic narrative assembly, muted tonal color grading, and seamless transitions uniting pace with spatial mood.',
      lt: 'Preciziškas montažo ritmas, santūri spalvų korekcija ir vientisos nuotaikos formavimas.'
    }
  },
  {
    code: '04',
    key: 'commercial',
    label: { en: 'Commercial Videography', lt: 'Komercinė videografija' },
    tag: { en: 'INDIVIDUAL ACTIVITY 2026–', lt: 'INDIVIDUALI VEIKLA 2026–' },
    summary: {
      en: 'Official contracted production services under registered Individual Activity (Individuali veikla) for cultural campaigns, brands, and creative profiles.',
      lt: 'Oficialios filmavimo, operatoriaus ir montažo paslaugos pagal individualią veiklą kultūriniams bei komerciniams užsakymams.'
    }
  },
  {
    code: '05',
    key: 'photography',
    label: { en: 'Editorial Photography', lt: 'Autorinė fotografija' },
    tag: { en: 'STILLS · PORTRAITURE', lt: 'FOTOGRAFIJA · PORTRETAI' },
    summary: {
      en: 'Minimalist environmental portraiture, manor studies, and documentary stills curated at portfolio.dominikphotofficial.lt.',
      lt: 'Minimalistiniai portretai, aplinkos studijos ir kino užkulisiai fotografijos svetainėje portfolio.dominikphotofficial.lt.'
    }
  },
  {
    code: '06',
    key: 'audiovisual',
    label: { en: 'Audiovisual Projects & Crew', lt: 'Audiovizualiniai projektai ir komanda' },
    tag: { en: 'CO-PRODUCTIONS', lt: 'BENDRADARBIAVIMAS' },
    summary: {
      en: 'International short film co-productions uniting screenwriters, actors, directors, and sound artists with 100% author IP retention and guaranteed credits.',
      lt: 'Tarptautiniai bendri projektai su scenaristais, aktoriais, režisieriais ir garso kūrėjais — 100 % autorystė ir garantuoti titrai.'
    }
  }
];

export const AWARDS_LEDGER = [
  {
    year: '2026.04.30',
    work: 'Frozen Time: What If',
    slug: 'frozen-time-what-if',
    award: {
      en: '1st Place — Student Category',
      lt: 'I vieta — Studentų kategorija'
    },
    festival: {
      en: 'Ąžuolynas International Film Festival (KTG), Kaunas',
      lt: '„Ąžuolyno“ tarptautinis kino festivalis (KTG), Kaunas'
    }
  }
];

export function findFilmBySlug(slug) {
  const clean = String(slug || '').trim().toLowerCase();
  return FILMS.find(
    (f) => f.slug === clean || (Array.isArray(f.aliases) && f.aliases.includes(clean))
  ) || null;
}
