// ==========================================================================
// DP FILMS — Bilingual Route & Copy System (EN / LT)
// Preserves exact page and slug when switching EN <-> LT
// ==========================================================================

export const ROUTE_SEGMENTS = {
  home: { en: '/en', lt: '/lt' },
  filmography: { en: '/en/filmography', lt: '/lt/filmografija' },
  projects: { en: '/en/projects', lt: '/lt/projektai' },
  about: { en: '/en/about', lt: '/lt/apie' },
  contact: { en: '/en/contact', lt: '/lt/kontaktai' },
  awards: { en: '/en/awards', lt: '/lt/apdovanojimai' },
  collaboration: { en: '/en/collaboration', lt: '/lt/bendradarbiavimas' },
  privacy: { en: '/en/privacy', lt: '/lt/privatumas' },
  terms: { en: '/en/terms', lt: '/lt/salygos' }
};

export function routePath(lang, pageKey, slug = '') {
  const safeLang = lang === 'lt' ? 'lt' : 'en';
  if (pageKey === 'film' && slug) {
    const base = ROUTE_SEGMENTS.filmography[safeLang];
    return `${base}/${encodeURIComponent(slug)}`;
  }
  return ROUTE_SEGMENTS[pageKey]?.[safeLang] || ROUTE_SEGMENTS.home[safeLang];
}

export function alternateLangHref(currentLang, pageKey, slug = '', queryStr = '') {
  const targetLang = currentLang === 'lt' ? 'en' : 'lt';
  const base = routePath(targetLang, pageKey, slug);
  return queryStr ? `${base}${queryStr}` : base;
}

export const COPY = {
  en: {
    langName: 'English',
    nav: {
      filmography: 'Filmography',
      projects: 'Projects',
      about: 'About',
      contact: 'Contact',
      menuBtn: 'Menu',
      closeBtn: 'Close',
      skipToMain: 'Skip to main content'
    },
    hero: {
      roleLine: 'Director · DOP · Photographer',
      practiceLine: 'Lithuania · Individuali veikla 2026—',
      filmsUnit: 'films · 2024—2026',
      headlineLead: 'Stillness',
      headlineTail: 'framed with precision.',
      headline: 'Stillness framed with precision.',
      substatement: 'Independent director, cinematographer and photographer. Works shot across Lithuania — from Cirkliškis Manor to the Šventa River and Kauno Marios.',
      meta: [
        { label: 'Award 2026', value: '1st Place, Ąžuolynas IFF' },
        { label: 'Practice', value: 'Individuali veikla, LT' },
        { label: 'Disciplines', value: 'Directing · DOP · Photo' }
      ],
      awardRibbon: {
        date: '2026.04.30',
        work: 'Frozen Time: What If',
        award: '1st Place — Student Category',
        festival: 'Ąžuolynas International Film Festival (KTG), Kaunas'
      },
      ctaPrimary: 'Explore Filmography',
      ctaSecondary: 'Collaborate',
      figCaption: 'Fig. 01 — Frozen Time: What If',
      figMeta: '2026.04.30 · Cirkliškis Manor'
    },
    homeSelected: {
      kicker: 'Selected Index',
      headingTop: 'Selected',
      headingBottom: 'Filmography',
      heading: 'Selected Filmography',
      allWorksLink: '05 of 11 — View all →',
      nowViewing: 'Now viewing',
      roleLabel: 'Role',
      locationYearLabel: 'Location · Year',
      openPage: 'Open film →',
      watchBtn: '[ PLAY FILM ]',
      yearCol: 'Year',
      emptyHint: 'Hover or select a title to inspect frame.'
    },
    homeProjects: {
      kicker: 'Asymmetric Cinema Frames',
      headingTop: 'Creative',
      headingBottom: 'Projects',
      heading: 'Creative Projects',
      ratioNote: '03 works · shown in their real aspect ratios',
      portfolioKicker: 'Photography portfolio',
      allProjectsLink: 'All Projects →'
    },
    homeAbout: {
      kicker: 'About the creator',
      heading: 'About the Creator',
      quote: '“What matters most is not what you see, but what you feel when time stands still.”',
      bio: 'Independent director, cinematographer (DOP) and photographer, working as a registered individual practice (Individuali veikla) in Lithuania since 2026. Creator of Frozen Time: What If — 1st Place, Student Category at Ąžuolynas International Film Festival.',
      facts: [
        { label: 'Brand', value: 'DP FILMS' },
        { label: 'Based', value: 'Lithuania' },
        { label: 'Award', value: '1st Place, Ąžuolynas IFF 2026' },
        { label: 'IMDb', value: 'tt42315532' }
      ],
      readProfile: 'Full Profile & Awards →'
    },
    homeDisciplines: {
      kicker: 'Scope of Practice',
      headingTop: 'Creative',
      headingBottom: 'Disciplines',
      heading: 'Creative Disciplines',
      practicesCount: '06 practices',
      filterLinkPrefix: 'Filter filmography →',
      proposeLink: 'Propose a project →',
      termsTitle: 'Collaboration terms'
    },
    footer: {
      kicker: 'Screenplay, film idea, crew or commercial — write directly',
      headline: 'Have a script, voice, or visual idea?',
      subtext: 'Open call for screenwriters, actors, directors, sound artists, and commissioned filming inquiries.',
      cta: 'Submit a proposal',
      cols: {
        nav: 'Navigate',
        works: 'Legal',
        channels: 'Direct'
      },
      links: {
        awards: 'Awards',
        collaboration: 'Collaboration',
        photography: 'Photography Portfolio →',
        privacy: 'Privacy',
        terms: 'Terms'
      },
      copyright: '© 2026 Dominik Šuškevič · DP FILMS'
    },
    filmographyPage: {
      title: 'Filmography Index (11 Works)',
      kicker: 'Archive · 2024–2026',
      heading: 'Filmography',
      lead: 'All directed short narrative works, atmospheric winter studies, and visual cinematography essays.',
      filterAll: 'All Works',
      viewGrid: 'Grid',
      viewList: 'Index',
      countLabel: 'Titles Shown',
      emptyTitle: 'No direct filmography titles match this discipline filter yet.',
      emptyBody: 'Commissioned videography and editorial photography series are archived directly via portfolio inquiries and custom collaborations.',
      emptyCta: 'Inquire Directly →'
    },
    filmDetail: {
      backLink: '← Filmography',
      playPrompt: '[ PLAY FILM ]',
      privacyNote: 'Player loads from youtube-nocookie.com only after you press play',
      openExternal: 'Open on YouTube ↗',
      creditsHeading: 'Credits',
      noteHeading: 'Director’s note',
      stillsHeading: 'Stills',
      awardPrefix: 'Award',
      festivalLink: 'Festival ↗',
      prevWork: 'PREV',
      nextWork: 'NEXT',
      labels: {
        year: 'Premiere',
        location: 'Location',
        roles: 'Role',
        music: 'Music',
        award: 'Recognition',
        imdb: 'IMDb',
        format: 'Format'
      }
    },
    projectsPage: {
      kicker: 'Raw Framing · 2024–2026',
      heading: 'Creative Projects',
      lead: 'Cinema ratios, location lighting studies, and still frames from Lithuania.',
      photoBannerTitle: 'Editorial Photography Monograph',
      photoBannerDesc: 'Explore environmental portraits and monochrome light studies on the companion photography archive.',
      photoBannerCta: 'Open Photography Portfolio →'
    },
    aboutPage: {
      kicker: 'Biography & Guarantees',
      heading: 'Dominik Šuškevič',
      lead: 'Independent filmmaker and photographer operating DP FILMS and registered Individual Activity in Lithuania since 2026.',
      profileTitle: 'Creative Statement',
      awardsTitle: 'Festival Recognition',
      collabTitle: 'Collaboration Guarantees',
      guarantees: [
        { num: '01', title: '100% Author Copyright', desc: 'Screenwriters and composers retain complete legal and moral ownership of their original material.' },
        { num: '02', title: 'Guaranteed Screen Credit', desc: 'Official opening and closing titles credited across every festival run and public master release.' },
        { num: '03', title: 'Written Deal Memo', desc: 'Clear bilateral scope, timelines, and deliverables agreed in writing prior to principal photography.' },
        { num: '04', title: 'High-Res Master Stills', desc: 'Festival deliverables and calibrated stills provided for your personal portfolio and reel.' }
      ]
    },
    contactPage: {
      kicker: 'Recruitment & Commission',
      heading: 'Contact & Collaborate',
      lead: 'Send a short film script, showreel, or commissioned video inquiry. Every message is reviewed personally within 48 hours.',
      channelsTitle: 'Direct Channels',
      formTitle: 'Submit Collaboration Brief',
      labels: {
        name: 'Full Name *',
        namePh: 'Your full name',
        country: 'Country / City *',
        countryPh: 'e.g. Lithuania, Poland, UK',
        role: 'Primary Role *',
        type: 'Inquiry Type *',
        contactType: 'Preferred Channel *',
        handle: 'Email or Handle *',
        handlePh: 'you@example.com or @handle',
        message: 'Message, Logline, or Link *',
        messagePh: 'Describe your script, role background, or paste showreel link...',
        file: 'Optional Attachment (.pdf, .doc, .docx, .txt — max 25 MB)',
        dropzone: 'Click or drop a screenplay / PDF treatment here',
        consentPrefix: 'I agree to data processing under the',
        consentAnd: 'and',
        submit: 'Send Application',
        successTitle: 'Application Received',
        successBody: 'Thank you. Your submission has been recorded and delivered for review.'
      }
    },
    notFound: {
      kicker: '404 · Missing Frame',
      heading: 'This reel could not be found.',
      body: 'The requested page does not exist or moved to the updated bilingual archive.',
      cta: 'Return to Index'
    }
  },
  lt: {
    langName: 'Lietuvių',
    nav: {
      filmography: 'Filmografija',
      projects: 'Projektai',
      about: 'Apie',
      contact: 'Kontaktai',
      menuBtn: 'Meniu',
      closeBtn: 'Uždaryti',
      skipToMain: 'Pereiti prie turinio'
    },
    hero: {
      roleLine: 'Režisierius · DOP · Fotografas',
      practiceLine: 'Lietuva · Individuali veikla 2026—',
      filmsUnit: 'filmai · 2024—2026',
      headlineLead: 'Tyla,',
      headlineTail: 'įrėminta tikslumu.',
      headline: 'Tyla, įrėminta tikslumu.',
      substatement: 'Nepriklausomas kino režisierius, operatorius ir fotografas. Darbai nufilmuoti Lietuvoje — nuo Cirkliškio dvaro iki Šventos upės ir Kauno marių.',
      meta: [
        { label: 'Įvertinimas 2026', value: 'I vieta, „Ąžuolyno“ TKF' },
        { label: 'Veikla', value: 'Individuali veikla, LT' },
        { label: 'Sritys', value: 'Režisūra · DOP · Foto' }
      ],
      awardRibbon: {
        date: '2026.04.30',
        work: 'Frozen Time: What If',
        award: 'I vieta — Studentų kategorija',
        festival: '„Ąžuolyno“ tarptautinis kino festivalis (KTG), Kaunas'
      },
      ctaPrimary: 'Žiūrėti filmografiją',
      ctaSecondary: 'Bendradarbiauti',
      figCaption: 'Pav. 01 — Frozen Time: What If',
      figMeta: '2026.04.30 · Cirkliškio dvaras'
    },
    homeSelected: {
      kicker: 'Atrinktas sąrašas',
      headingTop: 'Atrinkta',
      headingBottom: 'filmografija',
      heading: 'Atrinkta filmografija',
      allWorksLink: '05 iš 11 — Visi darbai →',
      nowViewing: 'Dabar rodomas',
      roleLabel: 'Rolė',
      locationYearLabel: 'Vieta · Metai',
      openPage: 'Atidaryti filmą →',
      watchBtn: '[ ŽIŪRĖTI FILMĄ ]',
      yearCol: 'Metai',
      emptyHint: 'Užveskite arba pasirinkite pavadinimą kadrui peržiūrėti.'
    },
    homeProjects: {
      kicker: 'Asimetriniai kino kadrai',
      headingTop: 'Kūrybiniai',
      headingBottom: 'projektai',
      heading: 'Kūrybiniai projektai',
      ratioNote: '03 darbai · tikrosiomis proporcijomis',
      portfolioKicker: 'Fotografijos portfolio',
      allProjectsLink: 'Visi projektai →'
    },
    homeAbout: {
      kicker: 'Apie kūrėją',
      heading: 'Apie kūrėją',
      quote: '„Svarbiausia ne tai, ką matai, o tai, ką jauti, kai laikas sustoja.“',
      bio: 'Nepriklausomas režisierius, kinematografas (DOP) ir fotografas, nuo 2026 m. vykdantis individualią veiklą Lietuvoje. Filmo „Frozen Time: What If“ autorius — I vieta studentų kategorijoje „Ąžuolyno“ tarptautiniame kino festivalyje.',
      facts: [
        { label: 'Ženklas', value: 'DP FILMS' },
        { label: 'Vieta', value: 'Lietuva' },
        { label: 'Įvertinimas', value: 'I vieta, „Ąžuolyno“ TKF 2026' },
        { label: 'IMDb', value: 'tt42315532' }
      ],
      readProfile: 'Visas profilis ir įvertinimai →'
    },
    homeDisciplines: {
      kicker: 'Kūrybinės kryptys',
      headingTop: 'Kūrybinės',
      headingBottom: 'disciplinos',
      heading: 'Kūrybinės disciplinos',
      practicesCount: '06 kryptys',
      filterLinkPrefix: 'Filtruoti filmografiją →',
      proposeLink: 'Pasiūlyti projektą →',
      termsTitle: 'Bendradarbiavimo sąlygos'
    },
    footer: {
      kicker: 'Scenarijus, filmo idėja, komanda ar užsakymas — rašykite tiesiogiai',
      headline: 'Turite scenarijų, balsą ar vizualinę idėją?',
      subtext: 'Atviras kvietimas scenaristams, aktoriams, režisieriams, garso kūrėjams ir komerciniams užsakymams.',
      cta: 'Pateikti paraišką',
      cols: {
        nav: 'Navigacija',
        works: 'Teisinė info',
        channels: 'Tiesiogiai'
      },
      links: {
        awards: 'Apdovanojimai',
        collaboration: 'Bendradarbiavimas',
        photography: 'Fotografijos portfolio →',
        privacy: 'Privatumas',
        terms: 'Sąlygos'
      },
      copyright: '© 2026 Dominik Šuškevič · DP FILMS'
    },
    filmographyPage: {
      title: 'Filmografijos archyvas (11 darbų)',
      kicker: 'Archyvas · 2024–2026',
      heading: 'Filmografija',
      lead: 'Visi režisuoti trumpametražiai filmai, žiemos atmosferos studijos ir kinematografijos darbai.',
      filterAll: 'Visi darbai',
      viewGrid: 'Tinklelis',
      viewList: 'Sąrašas',
      countLabel: 'Rodoma darbų',
      emptyTitle: 'Pagal šį filtrą archyve dar nėra priskirtų kino darbų.',
      emptyBody: 'Komerciniai užsakymai ir fotografijos serijos aptariamos tiesiogiai kontaktų skiltyje bei portfolio archyve.',
      emptyCta: 'Susisiekti tiesiogiai →'
    },
    filmDetail: {
      backLink: '← Filmografija',
      playPrompt: '[ ŽIŪRĖTI FILMĄ ]',
      privacyNote: 'Grotuvas iš youtube-nocookie.com įkeliamas tik paspaudus paleisti',
      openExternal: 'Atidaryti YouTube ↗',
      creditsHeading: 'Kūrybiniai duomenys',
      noteHeading: 'Režisieriaus pastaba',
      stillsHeading: 'Kadrai',
      awardPrefix: 'Įvertinimas',
      festivalLink: 'Festivalis ↗',
      prevWork: 'ANKSTESNIS',
      nextWork: 'KITAS',
      labels: {
        year: 'Premjera',
        location: 'Vieta',
        roles: 'Rolė',
        music: 'Muzika',
        award: 'Įvertinimas',
        imdb: 'IMDb',
        format: 'Formatas'
      }
    },
    projectsPage: {
      kicker: 'Kino proporcijos · 2024–2026',
      heading: 'Kūrybiniai projektai',
      lead: 'Kino kadrų proporcijos, natūralios šviesos studijos ir sustabdytos akimirkos Lietuvoje.',
      photoBannerTitle: 'Autorinės fotografijos archyvas',
      photoBannerDesc: 'Susipažinkite su minimalistiniais portretais ir šviesos serijomis fotografijos svetainėje.',
      photoBannerCta: 'Atidaryti fotografijos portfolio →'
    },
    aboutPage: {
      kicker: 'Biografija ir garantijos',
      heading: 'Dominik Šuškevič',
      lead: 'Nepriklausomas kino kūrėjas ir fotografas, nuo 2026 m. vykdantis individualią veiklą Lietuvoje.',
      profileTitle: 'Kūrybinis pareiškimas',
      awardsTitle: 'Festivalių įvertinimai',
      collabTitle: 'Bendradarbiavimo garantijos',
      guarantees: [
        { num: '01', title: '100 % autorinės teisės', desc: 'Scenaristai ir kompozitoriai išlaiko visas autorines bei turtines teises į savo kūrinį.' },
        { num: '02', title: 'Garantuoti titrai', desc: 'Oficialūs pradžios ir pabaigos titrai visuose festivalių ir viešuose rodymuose.' },
        { num: '03', title: 'Rašytinis susitarimas', desc: 'Aiškus darbų planas, terminai ir kreditavimas patvirtinami raštu prieš filmavimus.' },
        { num: '04', title: 'Aukštos raiškos medžiaga', desc: 'Paruošti filmo failai ir kadrai jūsų asmeniniam portfolio bei šourylui.' }
      ]
    },
    contactPage: {
      kicker: 'Komandos atranka ir užsakymai',
      heading: 'Kontaktai ir paraiška',
      lead: 'Atsiųskite scenarijų, ankstesnių darbų nuorodą arba filmavimo užklausą. Kiekvieną paraišką peržiūriu asmeniškai per 48 val.',
      channelsTitle: 'Tiesioginiai kanalai',
      formTitle: 'Pateikti paraišką',
      labels: {
        name: 'Vardas, Pavardė *',
        namePh: 'Jūsų vardas ir pavardė',
        country: 'Šalis / Miestas *',
        countryPh: 'pvz. Lietuva, Lenkija, JK',
        role: 'Jūsų rolė *',
        type: 'Pasiūlymo tipas *',
        contactType: 'Susisiekimo būdas *',
        handle: 'El. paštas arba paskyra *',
        handlePh: 'vardas@pavyzdys.lt arba @vartotojas',
        message: 'Žinutė, idėja arba nuoroda *',
        messagePh: 'Aprašykite patirtį, siužetą arba įdėkite darbų nuorodą...',
        file: 'Pasirinktinis priedas (.pdf, .doc, .docx, .txt — iki 25 MB)',
        dropzone: 'Paspauskite arba įtempkite scenarijų / PDF čia',
        consentPrefix: 'Sutinku su duomenų tvarkymu pagal',
        consentAnd: 'ir',
        submit: 'Siųsti paraišką',
        successTitle: 'Paraiška gauta',
        successBody: 'Ačiū. Jūsų paraiška sėkmingai išsaugota ir perduota peržiūrai.'
      }
    },
    notFound: {
      kicker: '404 · Trūkstamas kadras',
      heading: 'Šio puslapio rasti nepavyko.',
      body: 'Ieškomas puslapis neegzistuoja arba buvo perkeltas į atnaujintą dvikalbį archyvą.',
      cta: 'Grįžti į pradžią'
    }
  }
};
