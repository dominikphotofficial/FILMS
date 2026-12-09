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
      kicker: 'Dominik Šuškevič · Independent Filmmaker · Lithuania',
      headline: 'Stillness framed with precision.',
      substatement: 'Short narrative cinema, cinematography, and visual studies shaped around space, natural light, and unhurried emotion.',
      meta: [
        { label: 'Award 2026', value: '1st Place — KTG Student Film' },
        { label: 'Practice', value: 'Individual Activity · Since 2026' },
        { label: 'Disciplines', value: 'Directing · DOP · Edit' }
      ],
      ctaPrimary: 'Explore Filmography',
      ctaSecondary: 'Collaborate',
      figCaption: 'WINTER | CIRKLIŠKIS · NATURAL LIGHT STUDY'
    },
    homeSelected: {
      kicker: '02 — Selected Index',
      heading: 'Selected Filmography',
      allWorksLink: 'Full Index (11) ->',
      openPage: 'Open Film Page ->',
      watchBtn: 'Watch Film',
      yearCol: 'Year',
      emptyHint: 'Hover or select a title to inspect frame.'
    },
    homeProjects: {
      kicker: '03 — Asymmetric Cinema Frames',
      heading: 'Creative Projects',
      allProjectsLink: 'All Projects ->'
    },
    homeAbout: {
      kicker: '04 — Creator & Approach',
      heading: 'About the Creator',
      quote: '“What matters most is not what you see, but what you feel when time stands still.”',
      bio: 'I am Dominik Šuškevič — an independent filmmaker, cinematographer, and photographer based in Lithuania. Creator of the awarded short film Frozen Time: What If (1st Place, Student Category at Ąžuolynas International Film Festival, 2026), working across narrative cinema, photography, and commissioned production under registered Individual Activity.',
      facts: [
        { label: 'Practice', value: 'Director, Cinematographer & Photographer' },
        { label: 'Award', value: '1st Place (Student Cat.) — Ąžuolynas Film Festival 2026' },
        { label: 'Collaboration', value: 'Guaranteed credits · 100% Author IP retained' },
        { label: 'Photography', value: 'portfolio.dominikphotofficial.lt' }
      ],
      readProfile: 'Full Profile & Awards ->'
    },
    homeDisciplines: {
      kicker: '05 — Scope of Practice',
      heading: 'Creative Disciplines',
      filterLinkPrefix: 'Filter Filmography ->'
    },
    footer: {
      kicker: '06 — Collaboration',
      headline: 'Have a script, voice, or visual idea?',
      subtext: 'Open call for screenwriters, actors, directors, sound artists, and commissioned filming inquiries.',
      cta: 'Submit Collaboration Brief',
      cols: {
        nav: 'Navigation',
        works: 'Practice',
        channels: 'Direct Channels'
      },
      links: {
        awards: 'Awards Ledger',
        collaboration: 'Collaboration Terms',
        photography: 'Photography Portfolio ->',
        privacy: 'Privacy Policy',
        terms: 'Terms of Service'
      },
      copyright: '© 2026 DOMINIK ŠUŠKEVIČ · DP FILMS'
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
      emptyCta: 'Inquire Directly ->'
    },
    filmDetail: {
      backLink: '<- Filmography Index',
      playPrompt: '[ Play Film ]',
      openExternal: 'Open on YouTube ->',
      ratioWide: '16:9 Wide',
      ratioScope: '2.39:1 Scope',
      creditsHeading: 'Production Ledger',
      noteHeading: 'Director Note',
      stillsHeading: 'Selected Stills',
      prevWork: '<- Previous Work',
      nextWork: 'Next Work ->',
      labels: {
        year: 'Year',
        location: 'Location',
        roles: 'Credits',
        music: 'Music',
        award: 'Recognition',
        imdb: 'IMDb Record'
      }
    },
    projectsPage: {
      kicker: 'Raw Framing · 2024–2026',
      heading: 'Creative Projects',
      lead: 'Cinema ratios, location lighting studies, and still frames from Lithuania.',
      photoBannerTitle: 'Editorial Photography Monograph',
      photoBannerDesc: 'Explore environmental portraits and monochrome light studies on the companion photography archive.',
      photoBannerCta: 'Open Photography Portfolio ->'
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
      kicker: 'Dominik Šuškevič · Nepriklausomas kino kūrėjas · Lietuva',
      headline: 'Tyla, įrėminta tikslumu.',
      substatement: 'Trumpametražis pasakojamasis kinas, kinematografija ir vizualinės studijos, grįstos erdve, natūralia šviesa ir santūria emocija.',
      meta: [
        { label: 'Įvertinimas 2026', value: 'I vieta — KTG studentų kategorija' },
        { label: 'Veikla', value: 'Individuali veikla · Nuo 2026 m.' },
        { label: 'Sritys', value: 'Režisūra · DOP · Montažas' }
      ],
      ctaPrimary: 'Žiūrėti filmografiją',
      ctaSecondary: 'Bendradarbiauti',
      figCaption: 'WINTER | CIRKLIŠKIS · NATŪRALIOS ŠVIESOS STUDIJA'
    },
    homeSelected: {
      kicker: '02 — Atrinktas sąrašas',
      heading: 'Atrinkta filmografija',
      allWorksLink: 'Visi darbai (11) ->',
      openPage: 'Atidaryti filmo puslapį ->',
      watchBtn: 'Žiūrėti filmą',
      yearCol: 'Metai',
      emptyHint: 'Užveskite arba pasirinkite pavadinimą kadrui peržiūrėti.'
    },
    homeProjects: {
      kicker: '03 — Asimetriniai kino kadrai',
      heading: 'Kūrybiniai projektai',
      allProjectsLink: 'Visi projektai ->'
    },
    homeAbout: {
      kicker: '04 — Kūrėjas ir požiūris',
      heading: 'Apie kūrėją',
      quote: '„Svarbiausia ne tai, ką matai, o tai, ką jauti, kai laikas sustoja.“',
      bio: 'Esu Dominik Šuškevič — nepriklausomas kino kūrėjas, operatorius ir fotografas iš Lietuvos. Festivalinio trumpo metro filmo „Frozen Time: What If“ autorius (I vieta studentų kategorijoje „Ąžuolyno“ tarptautiniame kino festivalyje, 2026 m.), dirbantis su autoriniu kinu, fotografija ir komerciniu filmavimu pagal individualią veiklą.',
      facts: [
        { label: 'Praktika', value: 'Režisierius, kinematografas ir fotografas' },
        { label: 'Apdovanojimas', value: 'I vieta (studentų kat.) — „Ąžuolyno“ kino festivalis 2026' },
        { label: 'Bendradarbiavimas', value: 'Garantuoti titrai · 100 % autorystė lieka autoriui' },
        { label: 'Fotografija', value: 'portfolio.dominikphotofficial.lt' }
      ],
      readProfile: 'Visas profilis ir įvertinimai ->'
    },
    homeDisciplines: {
      kicker: '05 — Kūrybinės kryptys',
      heading: 'Kūrybinės disciplinos',
      filterLinkPrefix: 'Filtruoti filmografiją ->'
    },
    footer: {
      kicker: '06 — Bendradarbiavimas',
      headline: 'Turite scenarijų, balsą ar vizualinę idėją?',
      subtext: 'Atviras kvietimas scenaristams, aktoriams, režisieriams, garso kūrėjams ir komerciniams užsakymams.',
      cta: 'Pateikti paraišką',
      cols: {
        nav: 'Navigacija',
        works: 'Veikla',
        channels: 'Kontaktai'
      },
      links: {
        awards: 'Apdovanojimai',
        collaboration: 'Bendradarbiavimo sąlygos',
        photography: 'Fotografijos portfolio ->',
        privacy: 'Privatumo politika',
        terms: 'Naudojimo sąlygos'
      },
      copyright: '© 2026 DOMINIK ŠUŠKEVIČ · DP FILMS'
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
      emptyCta: 'Susisiekti tiesiogiai ->'
    },
    filmDetail: {
      backLink: '<- Grįžti į filmografiją',
      playPrompt: '[ Žiūrėti filmą ]',
      openExternal: 'Atidaryti YouTube ->',
      ratioWide: '16:9 Platus',
      ratioScope: '2.39:1 Anamorf.',
      creditsHeading: 'Kūrybiniai duomenys',
      noteHeading: 'Režisieriaus pastaba',
      stillsHeading: 'Atrinkti kadrai',
      prevWork: '<- Ankstesnis darbas',
      nextWork: 'Kitas darbas ->',
      labels: {
        year: 'Metai',
        location: 'Vieta',
        roles: 'Titrai',
        music: 'Muzika',
        award: 'Įvertinimas',
        imdb: 'IMDb įrašas'
      }
    },
    projectsPage: {
      kicker: 'Kino proporcijos · 2024–2026',
      heading: 'Kūrybiniai projektai',
      lead: 'Kino kadrų proporcijos, natūralios šviesos studijos ir sustabdytos akimirkos Lietuvoje.',
      photoBannerTitle: 'Autorinės fotografijos archyvas',
      photoBannerDesc: 'Susipažinkite su minimalistiniais portretais ir šviesos serijomis fotografijos svetainėje.',
      photoBannerCta: 'Atidaryti fotografijos portfolio ->'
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
