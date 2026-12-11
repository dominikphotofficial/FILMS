// ==========================================================================
// DP FILMS — Single-Source Bilingual Filmography, Projects & Disciplines Catalog
// Verified film IDs, YouTube IDs, real YouTube covers, & authentic user stills only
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
  email: 'info@dominikphotofficial.lt',
  instagramHandle: '@dominikphotofficial',
  instagramUrl: 'https://www.instagram.com/dominikphotofficial',
  telegramHandle: '@dominikphotofficial',
  telegramUrl: 'https://t.me/dominikphotofficial',
  photographyUrl: 'https://portfolio.dominikphotofficial.lt',
  imdbUrl: 'https://www.imdb.com/title/tt42315532/?ref_=ext_shr_lnk',
  festivalUrl: 'https://azuolynasinternationalfilmfestival.github.io/',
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
      en: '1st\u00A0Place, Student Category — Ąžuolynas International Film Festival (KTG)',
      lt: 'I\u00A0vieta studentų kategorijoje — „Ąžuolyno“ tarptautinis kino festivalis (KTG)'
    },
    poster: youtubeCover('bcLq-VXBpzI'),
    verticalPoster: {
      mediaKey: 'frozen-time-poster',
      primary: '/assets/media/frozen-time-poster-1200.webp',
      fallback: '/assets/media/frozen-time-poster-1200.jpg'
    },
    logline: {
      en: 'A winter narrative exploring stillness, memory, and what remains visible when time halts.',
      lt: 'Žiemos pasakojimas apie akimirką, kai laikas sustoja, ir vidinį prisiminimų švytėjimą.'
    },
    editorialNote: {
      en: 'What matters most is not what you see, but what you feel when time stands still. Shot around Cirkliškis Manor on a phone in natural winter light to contrast exterior coldness with inner memory.',
      lt: 'Svarbiausia ne tai, ką matai, o tai, ką jauti, kai laikas sustoja. Nufilmuota telefonu Cirkliškio dvare natūralioje žiemos šviesoje, derinant išorės šaltį ir vidinę atmintį.'
    },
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
        caption: { en: 'Closing Sequence', lt: 'Finalinė seka' }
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
    poster: youtubeCover('UHx5LrClink'),
    logline: {
      en: 'Atmospheric winter cinematography study examining frost, historic stone, and solitary scale.',
      lt: 'Atmosferinė žiemos kinematografijos studija Cirkliškio apylinkėse.'
    },
    editorialNote: {
      en: 'Captured exclusively under overcast Baltic winter light with restrained camera movement and long ambient holds.',
      lt: 'Nufilmuota natūralioje apniukusioje žiemos šviesoje su minimaliu kameros judesiu.'
    },
    stills: []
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
    poster: youtubeCover('XRJbHKVramA'),
    logline: {
      en: 'Cold riverbanks, shifting ice patterns, and late afternoon horizon light at Šventa.',
      lt: 'Žiemos vaizdo studija prie Šventos upės ir miškų ribos.'
    },
    editorialNote: {
      en: 'Focused on natural exposure transitions as dusk settles along freezing water.',
      lt: 'Eksponuojama natūrali prieblandos kaita virš užšąlančio vandens.'
    },
    stills: []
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
    poster: youtubeCover('z02gKOaMJxw'),
    logline: {
      en: 'Wide architectural horizon compositions across frozen Kauno Marios.',
      lt: 'Plačių horizontų žiemos studija prie Kauno marių.'
    },
    editorialNote: {
      en: 'Minimalist framing where snow texture merges directly into sky tone.',
      lt: 'Minimalistinė kompozicija, jungianti sniego faktūrą ir\u00A0dangaus toną.'
    },
    stills: []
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
    poster: youtubeCover('auGtquFMqBg'),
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
    poster: youtubeCover('VIl8znMZYEA'),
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
    poster: youtubeCover('qbA6W_XckMI'),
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
    poster: youtubeCover('ROSzuN4vsiE'),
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
    poster: youtubeCover('buw2uCYHTfA'),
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
    poster: youtubeCover('U9eYg2HCX08'),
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
    poster: youtubeCover('779CwbrvWpA'),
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
    index: '01',
    ratioLabel: '16:9',
    ratioClass: 'ratio-wide',
    layoutClass: 'project-piece-wide',
    title: {
      en: 'Frozen Time: What If',
      lt: 'Frozen Time: What If'
    },
    meta: {
      en: 'Cirkliškis Manor · 2026',
      lt: 'Cirkliškio dvaras · 2026'
    },
    image: {
      mediaKey: 'frozen-time-01',
      primary: '/assets/media/frozen-time-01-1200.webp',
      fallback: '/assets/media/frozen-time-01-1200.jpg'
    },
    slug: 'frozen-time-what-if'
  },
  {
    id: 'proj-frozen-poster',
    index: '02',
    ratioLabel: '4:5',
    ratioClass: 'ratio-portrait',
    layoutClass: 'project-piece-portrait',
    title: {
      en: 'Ąžuolynas International Film Festival',
      lt: '„Ąžuolyno“ tarptautinis kino festivalis'
    },
    meta: {
      en: '1st\u00A0Place Student Award · Poster · 2026',
      lt: 'I\u00A0vieta studentų kategorijoje · Plakatas · 2026'
    },
    image: {
      mediaKey: 'frozen-time-poster',
      primary: '/assets/media/frozen-time-poster-1200.webp',
      fallback: '/assets/media/frozen-time-poster-1200.jpg'
    },
    pageKey: 'awards'
  },
  {
    id: 'proj-azuolynas-strip',
    index: '03',
    ratioLabel: '16:9',
    ratioClass: 'ratio-wide',
    layoutClass: 'project-piece-editorial',
    title: {
      en: 'Kaunas — Light & Shadow Photography',
      lt: 'Kaunas — šviesos ir\u00A0šešėlių fotografija'
    },
    meta: {
      en: 'Still Photography · Kaunas · 2025',
      lt: 'Fotografijos studija · Kaunas · 2025'
    },
    image: {
      mediaKey: 'azuolynas-03',
      primary: '/assets/media/azuolynas-03-1200.webp',
      fallback: '/assets/media/azuolynas-03-1200.jpg'
    },
    externalUrl: 'https://portfolio.dominikphotofficial.lt'
  }
];

export const DISCIPLINES = [
  {
    code: '01',
    key: 'directing',
    label: { en: 'Film Directing', lt: 'Kino režisūra' },
    tag: { en: 'NARRATIVE · FICTION', lt: 'VAIDYBINIS · AUTORINIS' },
    summary: {
      en: 'Visual narrative direction led by quiet pacing, natural light, and emotional subtext rather than heavy exposition.',
      lt: 'Vizualinė kino režisūra, paremta tylos dinamika, natūralia šviesa ir\u00A0vidine emocija.'
    }
  },
  {
    code: '02',
    key: 'cinematography',
    label: { en: 'Cinematography (DOP)', lt: 'Kinematografija (DOP)' },
    tag: { en: 'CAMERA · NATURAL LIGHT', lt: 'KAMERA · NATŪRALI ŠVIESA' },
    summary: {
      en: 'Atmospheric composition, architectural symmetry, and available-light framing across narrative shorts and visual studies.',
      lt: 'Atmosferinė kompozicija, architektūriniai kadrai ir\u00A0subtili natūralios šviesotamsos kontrolė.'
    }
  },
  {
    code: '03',
    key: 'editing',
    label: { en: 'Editing & Color', lt: 'Montažas ir\u00A0spalvų korekcija' },
    tag: { en: 'POST · RHYTHM', lt: 'POSTPRODUKCIJA · RITMAS' },
    summary: {
      en: 'Measured narrative assembly, restrained tonal grading, and clean pacing connecting silence with spatial mood.',
      lt: 'Tikslus montažo ritmas, santūri spalvų korekcija ir\u00A0vientisos nuotaikos formavimas.'
    }
  },
  {
    code: '04',
    key: 'commercial',
    label: { en: 'Commercial Videography', lt: 'Komercinė videografija' },
    tag: { en: 'REGISTERED PRACTICE 2026–', lt: 'INDIVIDUALI VEIKLA 2026–' },
    summary: {
      en: 'Official filming, cinematography, and editing commissions for cultural projects, brands, and portraits under registered independent practice in Lithuania.',
      lt: 'Oficialios filmavimo, operatoriaus ir\u00A0montažo paslaugos pagal individualią veiklą kultūriniams bei komerciniams užsakymams.'
    }
  },
  {
    code: '05',
    key: 'photography',
    label: { en: 'Still Photography', lt: 'Autorinė fotografija' },
    tag: { en: 'STILLS · PORTRAITURE', lt: 'FOTOGRAFIJA · PORTRETAI' },
    summary: {
      en: 'Minimalist environmental portraiture, manor studies, and documentary stills curated at portfolio.dominikphotofficial.lt.',
      lt: 'Minimalistiniai portretai, aplinkos studijos ir\u00A0kino užkulisiai svetainėje portfolio.dominikphotofficial.lt.'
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
      en: '1st\u00A0Place — Student Category',
      lt: 'I\u00A0vieta — Studentų kategorija'
    },
    festival: {
      en: 'Ąžuolynas International Film Festival (KTG), Kaunas',
      lt: '„Ąžuolyno“ tarptautinis kino festivalis (KTG), Kaunas'
    }
  }
];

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

  const roleEn = String(docData.roleEn || base?.primaryRole?.en || 'Cinematography').trim();
  const roleLt = String(docData.roleLt || base?.primaryRole?.lt || 'Kinematografija').trim();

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

  return {
    ...(base || {}),
    index: String(docData.index || base?.index || String(fallbackIdx).padStart(2, '0')).trim(),
    slug,
    aliases: base?.aliases || [],
    title: String(docData.title).trim(),
    year: String(docData.year || base?.year || '2026').trim(),
    date: String(docData.date || docData.year || base?.date || '2026').trim(),
    location: {
      en: String(docData.locationEn || base?.location?.en || 'Lithuania').trim(),
      lt: String(docData.locationLt || base?.location?.lt || 'Lietuva').trim()
    },
    youtubeId: ytId,
    vimeoId: docData.vimeoId ? String(docData.vimeoId).trim() : (base?.vimeoId || ''),
    imdbId: docData.imdbId ? String(docData.imdbId).trim() : (base?.imdbId || ''),
    music: docData.music ? String(docData.music).trim() : (base?.music || ''),
    disciplines,
    primaryRole: { en: roleEn, lt: roleLt },
    roles: {
      en: roleEn.split(/[·,/]/).map((s) => s.trim()).filter(Boolean),
      lt: roleLt.split(/[·,/]/).map((s) => s.trim()).filter(Boolean)
    },
    award: (docData.awardEn || docData.awardLt || base?.award)
      ? {
          en: String(docData.awardEn || base?.award?.en || docData.awardLt || '').trim(),
          lt: String(docData.awardLt || base?.award?.lt || docData.awardEn || '').trim()
        }
      : undefined,
    poster: {
      mediaKey: posterMediaKey,
      primary: posterUrl,
      fallback: posterFallback
    },
    logline: {
      en: String(docData.loglineEn || base?.logline?.en || '').trim(),
      lt: String(docData.loglineLt || base?.logline?.lt || docData.loglineEn || '').trim()
    },
    editorialNote: {
      en: String(docData.noteEn || base?.editorialNote?.en || docData.loglineEn || '').trim(),
      lt: String(docData.noteLt || base?.editorialNote?.lt || docData.loglineLt || '').trim()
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

export function mergeCmsProjects(cmsDocs = []) {
  if (!Array.isArray(cmsDocs) || cmsDocs.length === 0) return CREATIVE_PROJECTS;
  const byId = new Map();
  CREATIVE_PROJECTS.forEach((p) => byId.set(p.id, p));
  cmsDocs.forEach((docData) => {
    if (!docData || !docData.id || !docData.titleEn) return;
    const base = CREATIVE_PROJECTS.find((p) => p.id === docData.id);
    if (docData.published === false) {
      byId.delete(docData.id);
      return;
    }
    const rm = mapRatioMeta(docData.ratioLabel);
    const imgUrl = String(docData.imageUrl || base?.image?.primary || '').trim();
    const overrideSlug = docData.filmSlug ? String(docData.filmSlug).trim() : '';
    const keepBaseExternal = base?.externalUrl && (!overrideSlug || overrideSlug === 'frozen-time-what-if');
    const keepBasePageKey = base?.pageKey && (!overrideSlug || overrideSlug === 'frozen-time-what-if');
    byId.set(docData.id, {
      id: String(docData.id).trim(),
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
      image: {
        mediaKey: extractMediaKeyFromUrl(imgUrl) || (base?.image?.primary === imgUrl ? base?.image?.mediaKey : undefined),
        primary: imgUrl,
        fallback: base?.image?.fallback || imgUrl
      },
      ...(keepBaseExternal ? { externalUrl: base.externalUrl } : {}),
      ...(keepBasePageKey ? { pageKey: base.pageKey } : {}),
      ...(!keepBaseExternal && !keepBasePageKey ? { slug: overrideSlug || base?.slug || 'frozen-time-what-if' } : {})
    });
  });
  return Array.from(byId.values()).sort((a, b) => String(a.index).localeCompare(String(b.index), undefined, { numeric: true }));
}
