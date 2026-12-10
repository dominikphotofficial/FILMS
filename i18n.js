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
      trio: 'SPACE. LIGHT. EMOTION.',
      trioSpaced: 'SPACE · LIGHT · EMOTION',
      roleLine: 'Director · DOP · Photographer',
      practiceLine: 'Lithuania · Individuali veikla 2026—',
      filmsUnit: 'verified works · 2024—2026',
      headlineLead: 'Space.',
      headlineTail: 'Light. Emotion.',
      headline: 'Space. Light. Emotion.',
      substatement: 'Independent director, cinematographer (DOP), and photographer from Lithuania. Creating short narrative cinema, atmospheric visual studies, and commissioned filming — open to collaborating with screenwriters, actors, directors, and sound artists worldwide.',
      meta: [
        { label: 'Award 2026', value: '1st Place, Ąžuolynas IFF (Frozen Time)' },
        { label: 'Practice', value: 'Individuali veikla, Lithuania (2026—)' },
        { label: 'What We Do', value: 'Short Films · Camera (DOP) · Photography' }
      ],
      awardRibbon: {
        date: '2026.04.30',
        work: 'Frozen Time: What If',
        award: '1st Place — Student Category',
        festival: 'Ąžuolynas International Film Festival (KTG), Kaunas'
      },
      ctaPrimary: 'Watch Filmography (11)',
      ctaSecondary: 'Join Crew / Collaborate',
      figCaption: 'Fig. 01 — Frozen Time: What If',
      figMeta: '2026.04.30 · Cirkliškis Manor'
    },
    homeSelected: {
      kicker: 'Selected Index',
      headingTop: 'Selected',
      headingBottom: 'Filmography',
      heading: 'Selected Filmography',
      allWorksLink: '05 of 11 — View all →',
      mobileTapHint: 'Tap any title below to preview frame and watch the film.',
      nowViewing: 'Now viewing',
      roleLabel: 'Role',
      locationYearLabel: 'Location · Year',
      openPage: 'Open film details →',
      watchBtn: '[ PLAY FILM ]',
      yearCol: 'Year',
      emptyHint: 'Select a title to inspect frame and credits.'
    },
    homeProjects: {
      kicker: 'Visual Stills & Framing',
      headingTop: 'Creative',
      headingBottom: 'Projects',
      heading: 'Creative Projects',
      ratioNote: '03 curated works · shown in their original aspect ratios (16:9 & 4:5)',
      portfolioKicker: 'Editorial photography portfolio',
      allProjectsLink: 'All Projects →'
    },
    homeAbout: {
      kicker: 'About the creator',
      heading: 'About the Creator',
      quote: '“What matters most is not what you see, but what you feel when time stands still.”',
      bio: 'Dominik Šuškevič is an independent filmmaker, cinematographer (DOP), and photographer operating DP FILMS in Lithuania under registered Individual Activity (Individuali veikla) since 2026. His narrative short Frozen Time: What If won 1st Place in the Student Category at Ąžuolynas International Film Festival (2026).',
      facts: [
        { label: 'Studio', value: 'DP FILMS' },
        { label: 'Based In', value: 'Lithuania (EU)' },
        { label: 'Recognition', value: '1st Place, Ąžuolynas IFF 2026' },
        { label: 'IMDb', value: 'tt42315532' }
      ],
      readProfile: 'Full Biography, Awards & Guarantees →'
    },
    homeDisciplines: {
      kicker: 'Scope of Work & Collaboration',
      headingTop: 'Creative',
      headingBottom: 'Disciplines',
      heading: 'Creative Disciplines',
      practicesCount: '06 disciplines · Tap to expand',
      filterLinkPrefix: 'View matching films →',
      proposeLink: 'Propose a project →',
      termsTitle: 'How Collaboration Works (4 Guarantees)'
    },
    footer: {
      kicker: 'Send a screenplay, join the crew, or book filming directly',
      headline: 'Have a script, voice, or visual idea?',
      subtext: 'Open call for screenwriters, actors, directors, sound artists, and commissioned filming inquiries.',
      cta: 'Submit Proposal / Contact',
      cols: {
        nav: 'Navigation',
        works: 'Information',
        channels: 'Direct Channels'
      },
      links: {
        awards: 'Awards & Recognition',
        collaboration: 'Collaboration Terms',
        photography: 'Photography Portfolio →',
        privacy: 'Privacy Policy',
        terms: 'Terms of Service'
      },
      copyright: '© 2026 Dominik Šuškevič · DP FILMS'
    },
    filmographyPage: {
      title: 'Filmography Index (11 Works)',
      kicker: 'Complete Verified Archive · 2024–2026',
      heading: 'Filmography',
      lead: 'All 11 directed short narrative films, atmospheric winter studies, and visual cinematography essays — filterable by discipline.',
      filterAll: 'All Works',
      viewGrid: 'Grid',
      viewList: 'Index',
      countLabel: 'Titles Shown',
      emptyTitle: 'No direct filmography titles match this discipline filter yet.',
      emptyBody: 'Commissioned videography and editorial photography series are arranged directly via portfolio inquiries and custom collaborations.',
      emptyCta: 'Inquire Directly →'
    },
    filmDetail: {
      backLink: '← Filmography',
      playPrompt: '[ PLAY FILM ]',
      privacyNote: 'Video loads from youtube-nocookie.com only when you press play',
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
      kicker: 'Framing Studies · 2024–2026',
      heading: 'Creative Projects',
      lead: 'Selected frames, official festival poster design, and natural-light location photography from Lithuania in original 16:9 and 4:5 ratios.',
      photoBannerTitle: 'Editorial Photography Archive',
      photoBannerDesc: 'Explore environmental portraits and monochrome light studies on the companion photography website.',
      photoBannerCta: 'Open Photography Portfolio →'
    },
    aboutPage: {
      kicker: 'Biography, Awards & Guarantees',
      heading: 'Dominik Šuškevič',
      lead: 'Independent filmmaker, cinematographer, and photographer leading DP FILMS under registered Individual Activity in Lithuania since 2026.',
      profileTitle: 'Creative Statement',
      awardsTitle: 'Festival Recognition',
      collabTitle: 'Collaboration Guarantees',
      guarantees: [
        { num: '01', title: '100% Author Copyright', desc: 'Screenwriters and composers keep full legal and moral ownership of their original work.' },
        { num: '02', title: 'Guaranteed Screen Credit', desc: 'Official opening and closing titles credited across all festival and public releases.' },
        { num: '03', title: 'Written Deal Memo', desc: 'Scope, schedule, and deliverables agreed clearly in writing before filming starts.' },
        { num: '04', title: 'High-Res Master Stills', desc: 'Exported deliverables and calibrated stills provided for your personal portfolio and reel.' }
      ]
    },
    contactPage: {
      kicker: 'Team Recruitment & Commissions',
      heading: 'Contact & Collaborate',
      lead: 'Looking for screenwriters, actors, directors, and sound artists, or booking commercial cinematography under Individual Activity. Personal response within 48 hours.',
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
      trio: 'ERDVĖ. ŠVIESA. EMOCIJA.',
      trioSpaced: 'ERDVĖ · ŠVIESA · EMOCIJA',
      roleLine: 'Režisierius · DOP · Fotografas',
      practiceLine: 'Lietuva · Individuali veikla 2026—',
      filmsUnit: 'darbai · 2024—2026',
      headlineLead: 'Erdvė.',
      headlineTail: 'Šviesa. Emocija.',
      headline: 'Erdvė. Šviesa. Emocija.',
      substatement: 'Nepriklausomas kino režisierius, operatorius (DOP) ir fotografas iš Lietuvos. Kuriu trumpametražius vaidybinius filmus, vizualines studijas ir komercinius projektus — kviečiu jungtis scenaristus, aktorius, režisierius ir garso kūrėjus.',
      meta: [
        { label: 'Įvertinimas (2026)', value: 'I vieta, „Ąžuolyno“ TKF („Frozen Time“)' },
        { label: 'Veiklos forma', value: 'Individuali veikla, Lietuva (nuo 2026)' },
        { label: 'Ką kuriame', value: 'Kinas · Kinematografija · Fotografija' }
      ],
      awardRibbon: {
        date: '2026.04.30',
        work: 'Frozen Time: What If',
        award: 'I vieta — Studentų kategorija',
        festival: '„Ąžuolyno“ tarptautinis kino festivalis (KTG), Kaunas'
      },
      ctaPrimary: 'Žiūrėti filmografiją (11)',
      ctaSecondary: 'Siūlyti projektą / Komanda',
      figCaption: 'Pav. 01 — Frozen Time: What If',
      figMeta: '2026.04.30 · Cirkliškio dvaras'
    },
    homeSelected: {
      kicker: 'Atrinktas sąrašas',
      headingTop: 'Atrinkta',
      headingBottom: 'filmografija',
      heading: 'Atrinkta filmografija',
      allWorksLink: '05 iš 11 — Visi darbai →',
      mobileTapHint: 'Paspauskite ant filmo pavadinimo, kad peržiūrėtumėte aprašymą ir vaizdo įrašą.',
      nowViewing: 'Dabar rodomas',
      roleLabel: 'Rolė',
      locationYearLabel: 'Vieta · Metai',
      openPage: 'Atidaryti filmo puslapį →',
      watchBtn: '[ ŽIŪRĖTI FILMĄ ]',
      yearCol: 'Metai',
      emptyHint: 'Pasirinkite pavadinimą kadrui ir aprašymui peržiūrėti.'
    },
    homeProjects: {
      kicker: 'Kino kadrai ir proporcijos',
      headingTop: 'Kūrybiniai',
      headingBottom: 'projektai',
      heading: 'Kūrybiniai projektai',
      ratioNote: '03 darbai · tikrosiomis proporcijomis (16:9 ir 4:5)',
      portfolioKicker: 'Autorinės fotografijos portfolio',
      allProjectsLink: 'Visi projektai →'
    },
    homeAbout: {
      kicker: 'Apie kūrėją',
      heading: 'Apie kūrėją',
      quote: '„Svarbiausia ne tai, ką matai, o tai, ką jauti, kai laikas sustoja.“',
      bio: 'Dominik Šuškevič — nepriklausomas kino režisierius, kinematografas (DOP) ir fotografas, nuo 2026 m. vykdantis individualią veiklą Lietuvoje po DP FILMS ženklu. Filmas „Frozen Time: What If“ pelnė I vietą studentų kategorijoje „Ąžuolyno“ tarptautiniame kino festivalyje (2026).',
      facts: [
        { label: 'Studija', value: 'DP FILMS' },
        { label: 'Šalis', value: 'Lietuva (ES)' },
        { label: 'Įvertinimas', value: 'I vieta, „Ąžuolyno“ TKF 2026' },
        { label: 'IMDb', value: 'tt42315532' }
      ],
      readProfile: 'Išsami biografija ir sąlygos →'
    },
    homeDisciplines: {
      kicker: 'Veiklos sritys ir sąlygos',
      headingTop: 'Kūrybinės',
      headingBottom: 'disciplinos',
      heading: 'Kūrybinės disciplinos',
      practicesCount: '06 kryptys · Spustelėkite išskleisti',
      filterLinkPrefix: 'Rodyti šios srities filmus →',
      proposeLink: 'Pasiūlyti projektą →',
      termsTitle: 'Bendradarbiavimo garantijos (4 principai)'
    },
    footer: {
      kicker: 'Scenarijus, filmo idėja, komanda ar filmavimo užsakymas — rašykite tiesiogiai',
      headline: 'Turite scenarijų, balsą ar vizualinę idėją?',
      subtext: 'Atviras kvietimas scenaristams, aktoriams, režisieriams, garso kūrėjams ir komerciniams užsakymams.',
      cta: 'Pateikti paraišką / Kontaktai',
      cols: {
        nav: 'Navigacija',
        works: 'Informacija',
        channels: 'Tiesioginiai kanalai'
      },
      links: {
        awards: 'Apdovanojimai',
        collaboration: 'Bendradarbiavimas',
        photography: 'Fotografijos portfolio →',
        privacy: 'Privatumo politika',
        terms: 'Naudojimo sąlygos'
      },
      copyright: '© 2026 Dominik Šuškevič · DP FILMS'
    },
    filmographyPage: {
      title: 'Filmografijos archyvas (11 darbų)',
      kicker: 'Patikrintas darbų archyvas · 2024–2026',
      heading: 'Filmografija',
      lead: 'Visi 11 režisuotų trumpametražių filmų, žiemos atmosferos studijų ir kinematografijos darbų — patogiai filtruojami pagal sritį.',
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
      privacyNote: 'Vaizdo grotuvas iš youtube-nocookie.com įkeliamas tik paspaudus paleisti',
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
      kicker: 'Kadro studijos · 2024–2026',
      heading: 'Kūrybiniai projektai',
      lead: 'Atrinkti filmų kadrai, festivalio plakatas ir natūralios šviesos fotografijos iš Lietuvos tikrosiomis 16:9 ir 4:5 proporcijomis.',
      photoBannerTitle: 'Autorinės fotografijos archyvas',
      photoBannerDesc: 'Susipažinkite su minimalistiniais portretais ir šviesos serijomis fotografijos svetainėje.',
      photoBannerCta: 'Atidaryti fotografijos portfolio →'
    },
    aboutPage: {
      kicker: 'Biografija, apdovanojimai ir garantijos',
      heading: 'Dominik Šuškevič',
      lead: 'Nepriklausomas kino kūrėjas ir fotografas, nuo 2026 m. vykdantis individualią veiklą Lietuvoje po DP FILMS ženklu.',
      profileTitle: 'Kūrybinis pareiškimas',
      awardsTitle: 'Festivalių įvertinimai',
      collabTitle: 'Bendradarbiavimo garantijos',
      guarantees: [
        { num: '01', title: '100 % autorinės teisės', desc: 'Scenaristai ir kompozitoriai išlaiko visas autorines bei turtines teises į savo kūrinį.' },
        { num: '02', title: 'Garantuoti titrai', desc: 'Oficialūs pradžios ir pabaigos titrai visuose festivalių ir viešuose rodymuose.' },
        { num: '03', title: 'Rašytinis susitarimas', desc: 'Aiškus darbų planas, terminai ir kreditavimas patvirtinami raštu prieš filmavimus.' },
        { num: '04', title: 'Aukštos raiškos medžiaga', desc: 'Paruošti filmo failai ir kadrai jūsų asmeniniam portfolio bei darbų rinkiniui.' }
      ]
    },
    contactPage: {
      kicker: 'Komandos atranka ir užsakymai',
      heading: 'Kontaktai ir paraiška',
      lead: 'Ieškau scenaristų, aktorių, režisierių bei garso kūrėjų bendriems filmams arba vykdau komercinius filmavimus pagal individualią veiklą. Atsakau per 48 val.',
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
