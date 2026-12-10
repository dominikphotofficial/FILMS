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
      lead: 'All 11 directed short narrative films, atmospheric winter studies, and visual cinematography essays — filterable dynamically by year (2024–2026) and discipline.',
      filterAll: 'All Works',
      viewGrid: 'Grid',
      viewList: 'Index',
      countLabel: 'Titles Shown',
      timelineLabel: 'Chronological Timeline',
      timelineAll: 'All Years (2024–2026)',
      timelineAllShort: 'All',
      timelineScrubHint: 'Scrub reel or select a year',
      timelinePrevAria: 'Previous year on timeline',
      timelineNextAria: 'Next year on timeline',
      timelineResetFilters: 'Reset All Filters',
      emptyTitle: 'No archive works match this year and discipline combination.',
      emptyBody: 'Commissioned videography and editorial photography series are arranged directly via portfolio inquiries, or reset filters to browse all years.',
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
        successBody: 'Thank you. Your submission has been recorded and delivered for review.',
        sendAnother: 'Send Another Brief'
      }
    },
    notFound: {
      kicker: '404 · Missing Frame',
      heading: 'This reel could not be found.',
      body: 'The requested page does not exist or moved to the updated bilingual archive.',
      cta: 'Return to Index'
    },
    privacyPage: {
      kicker: 'Legal · GDPR & Data Protection',
      title: 'Privacy Policy',
      lead: 'How DP FILMS collects, safeguards, and deletes contact details and optional screenplay attachments submitted through films.dominikphotofficial.lt.',
      updatedLabel: 'Effective Date',
      updatedValue: 'May 2026',
      jurisdictionLabel: 'Jurisdiction',
      jurisdictionValue: 'Republic of Lithuania (EU GDPR)',
      indexTitle: 'Document Index',
      switchLabel: 'Read Terms of Service →',
      sideTitle: 'Data Protection Requests',
      sideDesc: 'Request access, correction, or immediate deletion of your submission at any time.',
      sideCta: 'Open Contact Form →',
      summary: [
        { label: 'Data Controller', value: 'Dominik Šuškevič · DP FILMS (Individuali veikla)' },
        { label: 'Legal Basis', value: 'Explicit Consent (GDPR Art. 6(1)(a))' },
        { label: 'Storage & Infrastructure', value: 'Google Firebase (Firestore & Storage)' },
        { label: 'Retention Period', value: 'Up to 12 months or earlier upon request' }
      ],
      clauses: [
        {
          num: '01',
          id: 'controller',
          title: 'Data Controller & Scope',
          paragraphs: [
            'This Privacy Policy applies to films.dominikphotofficial.lt and its bilingual routes (/en and /lt), operated by independent filmmaker and photographer Dominik Šuškevič under registered Individual Activity (Individuali veikla) in the Republic of Lithuania.',
            'For all privacy inquiries, access requests, or data erasure demands, contact info@dominikphotofficial.lt directly.'
          ]
        },
        {
          num: '02',
          id: 'collected-data',
          title: 'Information You Provide',
          paragraphs: [
            'DP FILMS follows a strict data-minimization principle. Visitors can browse films, stills, and biographies without creating an account or signing in. Personal data is collected only when you voluntarily submit a collaboration brief or inquiry:',
            'No automated profiling, credit checks, or third-party behavioral advertising cookies are run on public pages.'
          ],
          bullets: [
            'Identity & location: your name and country or city.',
            'Creative discipline & inquiry context: primary role, collaboration category, preferred reply channel, and handle or email address.',
            'Project details: your message, logline, portfolio links, and optional script attachments (.pdf, .doc, .docx, .txt up to 25 MB).'
          ]
        },
        {
          num: '03',
          id: 'purpose-basis',
          title: 'Purpose & GDPR Legal Basis',
          paragraphs: [
            'Submitted details are processed solely to evaluate film crew applications, review creative pitches or screenplays, coordinate commercial videography commissions, and send you a submission confirmation or direct reply.',
            'Processing relies on your explicit opt-in consent via the form checkbox under GDPR Article 6(1)(a), and where a paid commission is initiated, pre-contractual necessity under GDPR Article 6(1)(b).'
          ]
        },
        {
          num: '04',
          id: 'processors',
          title: 'Storage, Email Delivery & Security',
          paragraphs: [
            'Form entries and uploaded files are transmitted over HTTPS (TLS) and stored inside the dedicated Firebase project (dominikphotofficial-films) using Cloud Firestore and Firebase Storage with strict role-based security rules.',
            'Automated submission notifications and receipt emails are dispatched from films@dominikphotofficial.lt. We never sell, rent, or disclose your submissions or attached scripts to external marketers or third parties.'
          ]
        },
        {
          num: '05',
          id: 'video-embeds',
          title: 'Privacy-Enhanced Video Playback',
          paragraphs: [
            'All embedded film players load on demand only when you actively click [ PLAY FILM ].',
            'YouTube embeds use the privacy-enhanced youtube-nocookie.com domain so no tracking request is dispatched to YouTube servers during passive page browsing.'
          ]
        },
        {
          num: '06',
          id: 'retention-rights',
          title: 'Retention & Your GDPR Rights',
          paragraphs: [
            'Collaboration inquiries and script attachments are retained only as long as needed to evaluate the project, and no longer than 12 months unless a signed production agreement requires archival recordkeeping.',
            'At any point, you may exercise your rights under EU GDPR by emailing info@dominikphotofficial.lt:'
          ],
          bullets: [
            'Right of access, rectification, and data portability in a readable format.',
            'Right to withdraw consent at any time and request permanent deletion of your entry and uploaded file.',
            'Right to lodge a complaint with the State Data Protection Inspectorate of the Republic of Lithuania (VDAI).'
          ]
        }
      ],
      ctaHeading: 'Need to update or delete a submission?',
      ctaBody: 'Email info@dominikphotofficial.lt or send a direct note through the studio contact page.',
      ctaPrimary: 'Contact DP FILMS →',
      ctaSecondary: 'Read Terms of Service'
    },
    termsPage: {
      kicker: 'Legal · Copyright & Collaboration Rules',
      title: 'Terms of Service',
      lead: 'Clear rules governing screenplay copyright, studio collaboration agreements, commercial commissions, and use of the DP FILMS portfolio.',
      updatedLabel: 'Effective Date',
      updatedValue: 'May 2026',
      jurisdictionLabel: 'Jurisdiction',
      jurisdictionValue: 'Republic of Lithuania',
      indexTitle: 'Document Index',
      switchLabel: 'Read Privacy Policy →',
      sideTitle: 'Questions Before Pitching?',
      sideDesc: 'Need written NDA/credit clarification before sending a treatment or screenplay?',
      sideCta: 'Inquire Directly →',
      summary: [
        { label: 'Publisher', value: 'Dominik Šuškevič · DP FILMS' },
        { label: 'Author Copyright', value: '100% retained by original creator' },
        { label: 'Production Rule', value: 'Written bilateral Deal Memo required' },
        { label: 'Festival Clarification', value: 'Portfolio only — no festival entries accepted' }
      ],
      clauses: [
        {
          num: '01',
          id: 'portfolio-scope',
          title: 'Portfolio Scope & Festival Clarification',
          paragraphs: [
            'films.dominikphotofficial.lt is the official portfolio, filmography archive, and collaboration hub of independent filmmaker Dominik Šuškevič (DP FILMS).',
            'While our narrative short Frozen Time: What If won 1st Place in the Student Category at Ąžuolynas International Film Festival (30 April 2026), this website does not represent the festival and does not collect or judge external festival competition entries.'
          ]
        },
        {
          num: '02',
          id: 'author-copyright',
          title: 'Screenplay & Idea Ownership (100% Rights)',
          paragraphs: [
            'Submitting a screenplay, logline, treatment, music demo, or visual concept via our contact form does not transfer copyright, moral authorship, or exploitation rights to DP FILMS.',
            'Every author retains 100% ownership of their original material. Submitted documents are treated confidentially for evaluation only and are never produced, modified, or shared publicly without your explicit written permission.'
          ]
        },
        {
          num: '03',
          id: 'collaboration-terms',
          title: 'Creative Collaboration & Written Agreements',
          paragraphs: [
            'No creative film collaboration enters production without a clear, mutually signed written Deal Memo defining scope, shooting dates, distribution rights, and compensation or revenue terms.',
            'Every credited collaborator receives guaranteed opening and closing screen credits across all festival and public releases, alongside calibrated high-resolution stills and film deliverables for personal showreels.'
          ]
        },
        {
          num: '04',
          id: 'commercial-commissions',
          title: 'Commercial Filming (Individuali veikla)',
          paragraphs: [
            'Paid cinematography, commercial videography, and photography services are contracted under Dominik Šuškevič’s registered Individual Activity (Individuali veikla) in Lithuania.',
            'Project budgets, licensing scope, delivery deadlines, and revision rounds are confirmed by written quote and invoice prior to production.'
          ]
        },
        {
          num: '05',
          id: 'site-ip',
          title: 'Intellectual Property & Acceptable Use',
          paragraphs: [
            'All directed films, frame grabs, editorial photography, typography layouts, and DP FILMS branding displayed on this website remain protected by copyright held by Dominik Šuškevič and credited co-authors.',
            'Automated scraping, hotlinking for commercial resale, impersonation, or submitting spam or unlawful files via the intake form is prohibited.'
          ]
        },
        {
          num: '06',
          id: 'links-law',
          title: 'External Platforms & Governing Law',
          paragraphs: [
            'Links to third-party platforms (YouTube, Vimeo, IMDb, Instagram, Telegram, and portfolio.dominikphotofficial.lt) are governed by the respective terms and policies of those services.',
            'These Terms are governed by the laws of the Republic of Lithuania. For credit corrections, takedowns, or licensing requests, contact info@dominikphotofficial.lt.'
          ]
        }
      ],
      ctaHeading: 'Ready to collaborate on a film or commission?',
      ctaBody: 'Review our privacy practices or send a brief directly to Dominik Šuškevič.',
      ctaPrimary: 'Go to Contact Form →',
      ctaSecondary: 'Read Privacy Policy'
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
      lead: 'Visi 11 režisuotų trumpametražių filmų, žiemos atmosferos studijų ir kinematografijos darbų — dinamiškai filtruojami pagal metus (2024–2026) ir sritį.',
      filterAll: 'Visi darbai',
      viewGrid: 'Tinklelis',
      viewList: 'Sąrašas',
      countLabel: 'Rodoma darbų',
      timelineLabel: 'Chronologinė laiko juosta',
      timelineAll: 'Visi metai (2024–2026)',
      timelineAllShort: 'Visi',
      timelineScrubHint: 'Slinkite juostą arba pasirinkite metus',
      timelinePrevAria: 'Ankstesni metai laiko juostoje',
      timelineNextAria: 'Kiti metai laiko juostoje',
      timelineResetFilters: 'Atstatyti visus filtrus',
      emptyTitle: 'Pagal šią metų ir disciplinos kombinaciją archyve darbų nėra.',
      emptyBody: 'Komerciniai užsakymai aptariami tiesiogiai kontaktų skiltyje arba atstatykite filtrus, kad matytumėte visų metų archyvą.',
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
        successBody: 'Ačiū. Jūsų paraiška sėkmingai išsaugota ir perduota peržiūrai.',
        sendAnother: 'Siųsti dar vieną užklausą'
      }
    },
    notFound: {
      kicker: '404 · Trūkstamas kadras',
      heading: 'Šio puslapio rasti nepavyko.',
      body: 'Ieškomas puslapis neegzistuoja arba buvo perkeltas į atnaujintą dvikalbį archyvą.',
      cta: 'Grįžti į pradžią'
    },
    privacyPage: {
      kicker: 'Teisinė informacija · BDAR ir duomenų apsauga',
      title: 'Privatumo politika',
      lead: 'Kaip DP FILMS renka, saugo ir ištrina jūsų kontaktinius duomenis bei pasirinktinai prisegtus scenarijus, pateiktus per films.dominikphotofficial.lt.',
      updatedLabel: 'Galioja nuo',
      updatedValue: '2026 m. gegužės mėn.',
      jurisdictionLabel: 'Jurisdikcija',
      jurisdictionValue: 'Lietuvos Respublika (ES BDAR)',
      indexTitle: 'Dokumento turinys',
      switchLabel: 'Skaityti naudojimosi sąlygas →',
      sideTitle: 'Duomenų apsaugos užklausos',
      sideDesc: 'Bet kada galite paprašyti susipažinti su pateiktais duomenimis, juos ištaisyti arba visiškai ištrinti.',
      sideCta: 'Atidaryti kontaktų formą →',
      summary: [
        { label: 'Duomenų valdytojas', value: 'Dominik Šuškevič · DP FILMS (Individuali veikla)' },
        { label: 'Teisinis pagrindas', value: 'Aiškus sutikimas (BDAR 6 str. 1 d. a p.)' },
        { label: 'Saugojimo aplinka', value: 'Google Firebase (Firestore ir Storage)' },
        { label: 'Saugojimo terminas', value: 'Iki 12 mėn. arba trumpiau pagal prašymą' }
      ],
      clauses: [
        {
          num: '01',
          id: 'controller',
          title: 'Duomenų valdytojas ir taikymas',
          paragraphs: [
            'Ši privatumo politika taikoma svetainei films.dominikphotofficial.lt bei jos lietuviškoms ir angliškoms skiltims (/lt ir /en), kurias administruoja nepriklausomas kino režisierius ir fotografas Dominik Šuškevič, vykdantis individualią veiklą Lietuvoje.',
            'Visais privatumo, prieigos prie duomenų ar jų ištrynimo klausimais rašykite tiesiogiai adresu info@dominikphotofficial.lt.'
          ]
        },
        {
          num: '02',
          id: 'collected-data',
          title: 'Kokius duomenis renkame',
          paragraphs: [
            'DP FILMS laikosi griežto duomenų minimizavimo principo. Naršyti filmus, kadrus ir biografiją galite be jokios registracijos. Asmens duomenys renkami tik tada, kai patys užpildote paraiškos ar užklausos formą:',
            'Viešuose puslapiuose nenaudojami jokie reklaminiai sekikliai, profiliavimas ar rinkodaros slapukai.'
          ],
          bullets: [
            'Tapatybė ir vieta: jūsų vardas, pavardė ir šalis ar miestas.',
            'Kūrybinė rolė ir kontaktas: pasirinkta sritis, pasiūlymo tipas, pageidaujamas susisiekimo būdas ir el. paštas arba paskyra.',
            'Projekto informacija: žinutė, siužeto aprašymas, darbų nuorodos ir pasirinktinis scenarijaus failas (.pdf, .doc, .docx, .txt iki 25 MB).'
          ]
        },
        {
          num: '03',
          id: 'purpose-basis',
          title: 'Tvarkymo tikslas ir BDAR pagrindas',
          paragraphs: [
            'Pateikti duomenys naudojami tik komandos paraiškoms vertinti, scenarijams ar kino idėjoms peržiūrėti, komerciniams filmavimo užsakymams derinti ir atsakymui ar paraiškos patvirtinimui išsiųsti.',
            'Duomenys tvarkomi remiantis jūsų aiškiu sutikimu formos žymimajame langelyje (BDAR 6 str. 1 d. a p.), o sudarant paslaugų sutartį — ikisutartinių veiksmų pagrindu (BDAR 6 str. 1 d. b p.).'
          ]
        },
        {
          num: '04',
          id: 'processors',
          title: 'Saugojimas, el. laiškų siuntimas ir apsauga',
          paragraphs: [
            'Formos įrašai ir įkelti failai perduodami šifruotu HTTPS ryšiu ir saugomi dedikuotoje „Google Firebase“ aplinkoje (projektas dominikphotofficial-films: „Cloud Firestore“ ir „Firebase Storage“), apsaugotoje prieigos taisyklėmis.',
            'Automatiniai pranešimai ir paraiškos patvirtinimai siunčiami iš films@dominikphotofficial.lt. Jūsų duomenys ar prisegti scenarijai niekada neparduodami ir neperduodami tretiesiems asmenims rinkodaros tikslais.'
          ]
        },
        {
          num: '05',
          id: 'video-embeds',
          title: 'Privatumą saugantis vaizdo grotuvas',
          paragraphs: [
            'Visi integruoti filmų grotuvai įkeliami tik tuomet, kai patys paspaudžiate [ ŽIŪRĖTI FILMĄ ].',
            '„YouTube“ vaizdo įrašai paleidžiami per privatumą saugantį youtube-nocookie.com domeną, todėl įprastai naršant svetainę jokios užklausos į „YouTube“ serverius nesiunčiamos.'
          ]
        },
        {
          num: '06',
          id: 'retention-rights',
          title: 'Saugojimo terminas ir jūsų teisės',
          paragraphs: [
            'Paraiškos ir prisegti scenarijai saugomi tik tol, kol reikalingi bendradarbiavimui įvertinti, bet ne ilgiau kaip 12 mėnesių (nebent pasirašyta gamybos sutartis numato ilgesnę apskaitą).',
            'Bet kuriuo metu galite pasinaudoti ES BDAR suteiktomis teisėmis parašę el. paštu info@dominikphotofficial.lt:'
          ],
          bullets: [
            'Teisė susipažinti su savo duomenimis, juos ištaisyti arba gauti perkeliamu formatu.',
            'Teisė bet kada atšaukti sutikimą ir reikalauti nedelsiant ištrinti paraišką bei prisegtą failą.',
            'Teisė pateikti skundą Lietuvos Respublikos Valstybinei duomenų apsaugos inspekcijai (VDAI).'
          ]
        }
      ],
      ctaHeading: 'Norite atnaujinti ar ištrinti savo paraišką?',
      ctaBody: 'Parašykite tiesiogiai adresu info@dominikphotofficial.lt arba susisiekite per kontaktų puslapį.',
      ctaPrimary: 'Susisiekti su DP FILMS →',
      ctaSecondary: 'Skaityti naudojimosi sąlygas'
    },
    termsPage: {
      kicker: 'Teisinė informacija · Autorinės teisės ir taisyklės',
      title: 'Naudojimosi taisyklės',
      lead: 'Aiškios nuostatos dėl scenarijų autorinių teisių, kūrybinio bendradarbiavimo sutarčių, komercinių filmavimų ir DP FILMS svetainės naudojimo.',
      updatedLabel: 'Galioja nuo',
      updatedValue: '2026 m. gegužės mėn.',
      jurisdictionLabel: 'Jurisdikcija',
      jurisdictionValue: 'Lietuvos Respublika',
      indexTitle: 'Dokumento turinys',
      switchLabel: 'Skaityti privatumo politiką →',
      sideTitle: 'Klausimai prieš siunčiant idėją?',
      sideDesc: 'Reikia rašytinio konfidencialumo ar titrų patvirtinimo prieš pateikiant scenarijų?',
      sideCta: 'Susisiekti tiesiogiai →',
      summary: [
        { label: 'Svetainės savininkas', value: 'Dominik Šuškevič · DP FILMS' },
        { label: 'Autorinės teisės', value: '100 % lieka originaliam kūrėjui' },
        { label: 'Gamybos sąlyga', value: 'Būtinas rašytinis abipusis susitarimas' },
        { label: 'Festivalių pastaba', value: 'Tik asmeninis portfolio — paraiškos festivaliams nepriimamos' }
      ],
      clauses: [
        {
          num: '01',
          id: 'portfolio-scope',
          title: 'Svetainės paskirtis ir festivalių patikslinimas',
          paragraphs: [
            'films.dominikphotofficial.lt yra oficialus nepriklausomo kino kūrėjo Dominik Šuškevič (DP FILMS) darbų archyvas, portfolio ir komandos paieškos puslapis.',
            'Nors trumpametražis filmas „Frozen Time: What If“ pelnė I vietą studentų kategorijoje „Ąžuolyno“ tarptautiniame kino festivalyje (2026 m. balandžio 30 d.), ši svetainė nėra festivalio organizatorių portalas ir nepriima paraiškų pačiam festivaliui.'
          ]
        },
        {
          num: '02',
          id: 'author-copyright',
          title: 'Scenarijų ir idėjų nuosavybė (100 % teisės)',
          paragraphs: [
            'Pateikdami scenarijų, sinopsį, idėją ar garso įrašo demo per DP FILMS kontaktinę formą, neperleidžiate jokių autorinių, turtinių ar išimtinių teisių.',
            'Kiekvienas autorius išlaiko 100 % teisių į savo originalų kūrinį. Atsiųsta medžiaga peržiūrima konfidencialiai ir be atskiro abipusio rašytinio susitarimo nėra filmuojama, keičiama ar viešinama.'
          ]
        },
        {
          num: '03',
          id: 'collaboration-terms',
          title: 'Kūrybinis bendradarbiavimas ir rašytinis susitarimas',
          paragraphs: [
            'Joks bendras kino projektas nepradedamas be aiškaus rašytinio susitarimo, kuriame iš anksto aptariamos atsakomybės, filmavimo grafikas, platinimo teisės ir atsiskaitymo sąlygos.',
            'Visiems prie filmo prisidėjusiems kūrėjams garantuojami oficialūs pradžios ir pabaigos titrai visuose festivalių bei viešuose rodymuose, taip pat pateikiami paruošti aukštos raiškos kadrai ir filmo failas asmeniniam portfolio.'
          ]
        },
        {
          num: '04',
          id: 'commercial-commissions',
          title: 'Komerciniai filmavimai (Individuali veikla)',
          paragraphs: [
            'Komercinės videografijos, operatoriaus (DOP) ir fotografijos paslaugos teikiamos pagal Dominik Šuškevič Lietuvoje registruotą individualią veiklą.',
            'Kiekvieno užsakymo biudžetas, naudojimo licencija, terminai ir korekcijų apimtis suderinami raštu ir įforminami sąskaita faktūra prieš pradedant darbus.'
          ]
        },
        {
          num: '05',
          id: 'site-ip',
          title: 'Svetainės turinys ir leistinas naudojimas',
          paragraphs: [
            'Visi šioje svetainėje publikuojami filmai, kadrai, fotografijos, dizaino sprendimai ir DP FILMS ženklas yra saugomi Lietuvos ir tarptautinių autorių teisių įstatymų.',
            'Draudžiamas automatinis turinio kopijavimas, komercinis platinimas be leidimo bei piktnaudžiavimas kontaktine forma siunčiant nepageidaujamą ar kenkėjišką turinį.'
          ]
        },
        {
          num: '06',
          id: 'links-law',
          title: 'Išorinės platformos ir taikoma teisė',
          paragraphs: [
            'Nuorodoms į išorines platformas (YouTube, Vimeo, IMDb, Instagram, Telegram, portfolio.dominikphotofficial.lt) galioja tų paslaugų teikėjų taisyklės.',
            'Šioms taisyklėms taikoma Lietuvos Respublikos teisė. Dėl titrų patikslinimų, turinio licencijavimo ar kitų teisinių klausimų kreipkitės el. paštu info@dominikphotofficial.lt.'
          ]
        }
      ],
      ctaHeading: 'Turite scenarijų, idėją ar filmavimo užsakymą?',
      ctaBody: 'Peržiūrėkite privatumo politiką arba pateikite pasiūlymą tiesiogiai Dominik Šuškevič.',
      ctaPrimary: 'Pereiti į kontaktus →',
      ctaSecondary: 'Skaityti privatumo politiką'
    }
  }
};
