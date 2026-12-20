// ==========================================================================
// DP FILMS — Bilingual Route & Copy System (EN / LT)
// Preserves exact page and slug when switching EN <-> LT
// Strictly verified facts only; zero invented filler copy or emojis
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
  terms: { en: '/en/terms', lt: '/lt/salygos' },
  links: { en: '/en/links/', lt: '/lt/nuorodos/' },
  winter: { en: '/en/winter/', lt: '/lt/ziema/' }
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
      words: ['Space.', 'Light.', 'Emotion.'],
      trio: 'SPACE. LIGHT. EMOTION.',
      trioSpaced: 'SPACE · LIGHT · EMOTION',
      roleLine: 'Director · DOP · Photographer',
      practiceLine: 'Lithuania · Since 2026',
      filmsUnit: '11 short films · 2024–2026',
      headlineLead: 'Space.',
      headlineTail: 'Light. Emotion.',
      headline: 'Space. Light. Emotion.',
      substatement: 'Short films by Dominik\u00A0Šuškevič about the light and silence of places he\u00A0lived\u00A0— shot on a phone.',
      awardDesktopLines: ['Frozen Time: What If, 2026', '1st Place, Student Category\u00A0— FEST 2026'],
      awardMobileLine: 'Frozen Time: What If · 1st Place, Student Category, FEST 2026',
      meta: [
        { label: 'Award 2026', value: '1st Place, Student Category, FEST 2026 (Frozen Time)' },
        { label: 'Practice', value: 'Lithuania (2026–)' },
        { label: 'Focus', value: 'Short Films · Cinematography · Stills' }
      ],
      awardRibbon: {
        date: '2026.04.30',
        work: 'Frozen Time: What If',
        award: '1st Place\u00A0— Student Category',
        festival: '6th Ąžuolynas International Student Film Festival (FEST 2026), Kaunas International Gymnasium'
      },
      ctaPrimary: 'Play film',
      ctaSecondary: 'About the film',
      figCaption: 'Frozen Time: What If',
      figMeta: '2026.04.30 · Cirkliškis Manor'
    },
    homeSelected: {
      kicker: 'Filmography',
      headingTop: 'Selected',
      headingBottom: 'Works',
      heading: 'Selected Works',
      allWorksLink: 'View all works',
      mobileTapHint: 'Select a title to preview.',
      nowViewing: 'Selected',
      roleLabel: 'Role',
      locationYearLabel: 'Location · Year',
      openPage: 'Film page',
      watchBtn: 'Play',
      yearCol: 'Year',
      emptyHint: 'Select a title to inspect frame and credits.'
    },
    homeProjects: {
      kicker: 'Services & Projects',
      headingTop: 'Projects &',
      headingBottom: 'Services',
      heading: 'Projects & Services',
      ratioNote: 'Photography services, official festival posters, and selected creative projects.',
      servicesKicker: 'Photography & Video Services',
      allProjectsLink: 'All Projects & Services'
    },
    homeAbout: {
      kicker: 'About',
      heading: 'Dominik\u00A0Šuškevič',
      quote: '',
      bio: 'Dominik\u00A0Šuškevič films, edits, writes, and directs short films in Lithuania\u00A0— shot on a phone in natural light. His short film Frozen Time: What If won 1st Place in the Student Category at the 6th Ąžuolynas International Student Film Festival (FEST 2026), hosted by Kaunas International Gymnasium.',
      beginnings: 'Every film here was shot on a phone. Dominik started in 2024 with a Samsung Galaxy A34, making short videos about nature and the world around him. In 2025 he moved to an iPhone 15 and filmed the Winter series. The places are personal: Šventa, where he grew up, and Cirkliškis, where much of his family lives.',
      facts: [
        { label: 'Brand', value: 'DP\u00A0FILMS' },
        { label: 'Based In', value: 'Lithuania' },
        { label: 'Medium', value: 'Phone · Natural Light' },
        { label: 'IMDb', value: 'Dominik Šuškevič' }
      ],
      readProfile: 'Biography, Awards & Collaboration'
    },
    homeDisciplines: {
      kicker: 'Practice & Crew',
      headingTop: 'Disciplines',
      headingBottom: '',
      heading: 'Disciplines',
      practicesCount: '',
      filterLinkPrefix: 'View matching films',
      proposeLink: 'Collaborate',
      termsTitle: 'How Collaboration Works'
    },
    footer: {
      kicker: 'Direct contact',
      headline: 'Have a script, role, or visual idea?',
      subtext: 'Open call for screenwriters, actors, directors, sound artists, and commissioned filming.',
      cta: 'Submit Proposal / Contact',
      cols: {
        nav: 'Navigation',
        works: 'Practice',
        channels: 'Direct'
      },
      links: {
        awards: 'Awards & Recognition',
        collaboration: 'Collaboration Terms',
        photography: 'Photography Portfolio',
        privacy: 'Privacy Policy',
        terms: 'Terms of Service',
        cookies: 'Cookie Settings'
      },
      copyright: '© 2026 Dominik\u00A0Šuškevič · DP\u00A0FILMS'
    },
    cookies: {
      regionLabel: 'Cookie and privacy preferences',
      kicker: 'Cookies & Telemetry',
      title: 'Privacy preferences',
      summary: 'Essential storage preserves your language route and contact form security. Optional Google Analytics (via Google Tag Manager) measures portfolio visits and runs only with your permission.',
      privacyLink: 'Privacy Policy',
      acceptAll: 'Accept all',
      rejectAll: 'Essential only',
      customize: 'Preferences',
      save: 'Save preferences',
      close: 'Close',
      essentialTitle: 'Essential storage',
      essentialStatus: 'Always active',
      essentialDesc: 'Keeps language routing, your consent record, and form submission integrity working.',
      analyticsTitle: 'Analytics (Google Tag Manager / GA4)',
      analyticsDesc: 'Measures film page and portfolio visits via Google Consent Mode v2 without advertising profiles.',
      analyticsToggleAria: 'Enable optional analytics cookies'
    },
    filmographyPage: {
      title: 'Filmography',
      kicker: 'Archive · 2024–2026',
      heading: 'Filmography',
      lead: '2024–2026 short narrative films and visual studies across Lithuania\u00A0— from Cirkliškis and Šventa to Kauno Marios and Kaunas.',
      winterIntro: 'Winter is a series filmed on an iPhone 15 in the places that matter most to Dominik. Each film stands on its own: the same season, a different place.',
      filterAll: 'All',
      filterRoleLabel: 'Discipline',
      filterYearLabel: 'Year',
      filterGenreLabel: 'Genre',
      filters: [
        { key: 'all', label: 'All' },
        { key: 'directing', label: 'Directing' },
        { key: 'cinematography', label: 'Cinematography' },
        { key: 'editing', label: 'Editing' }
      ],
      yearFilters: [
        { key: 'all', label: 'All years' },
        { key: '2026', label: '2026' },
        { key: '2025', label: '2025' },
        { key: '2024', label: '2024' }
      ],
      genreFilters: [
        { key: 'all', label: 'All genres' },
        { key: 'short-drama', label: 'Short Drama' },
        { key: 'visual-study', label: 'Visual Study' }
      ],
      resetFilters: 'Show all',
      emptyTitle: 'No works match this filter.',
      emptyBody: 'Reset the active filters to view all works.',
      emptyCta: 'Inquire Directly',
      scrollCounterLabel: 'Active film'
    },
    filmDetail: {
      backLink: 'Filmography',
      playPrompt: 'Play film',
      playShort: 'Play',
      theaterEnter: 'Cinema mode',
      theaterExit: 'Exit cinema mode',
      privacyNote: '',
      openExternal: 'Watch on YouTube',
      storyHeading: 'Storyline',
      quoteHeading: 'Quote',
      quoteOrigLabel: 'LT',
      quoteTransLabel: 'EN',
      creditsHeading: 'Credits',
      noteHeading: 'Director’s Note',
      stillsHeading: 'Stills',
      relatedHeading: 'Related Projects & Works',
      awardPrefix: 'Award',
      awardBody: '1st Place, Student Category — 6th Ąžuolynas International Student Film Festival (FEST 2026), hosted by Kaunas International Gymnasium. Awarded 30 April 2026.',
      awardLinks: {
        imdb: 'IMDb (tt42315532)',
        youtube: 'YouTube',
        festival: 'FEST 2026 Festival Page'
      },
      festivalLink: 'FEST 2026 Festival Page',
      photoAlbumLabel: 'Photos from this shoot',
      shotOnPrefix: 'Shot on',
      prevWork: 'PREV',
      nextWork: 'NEXT',
      labels: {
        year: 'Premiere',
        runtime: 'Runtime',
        genre: 'Genre',
        location: 'Location',
        roles: 'Role',
        music: 'Music',
        award: 'Award',
        imdb: 'IMDb',
        format: 'Format',
        shotOn: 'Shot on',
        festival: 'Festival'
      }
    },
    projectsPage: {
      kicker: 'Services & Projects · 2024–2026',
      heading: 'Projects & Services',
      lead: 'Photography services, film posters, and visual commissions across Lithuania.',
      photoBannerTitle: 'Book Photography & Video',
      photoBannerHeading: 'Photography & Video Services',
      photoBannerDesc: 'Personal portraits, automotive shoots, events, TFP collaborations, and commercial video packages booked via dominikphotofficial.lt/services.html.',
      photoBannerServicesCta: 'Open Services & Pricing'
    },
    aboutPage: {
      kicker: 'About · Awards · Collaboration',
      heading: 'Dominik\u00A0Šuškevič',
      lead: 'Independent filmmaker, cinematographer, and photographer leading DP\u00A0FILMS in Lithuania.',
      profileTitle: 'Verified Profile',
      timelineTitle: 'Chronology',
      awardsTitle: 'Recognition',
      collabTitle: 'Collaboration Guarantees',
      badge: {
        kicker: 'CREATOR PASS · 01',
        role: 'Director · DOP · Photographer',
        location: 'Lithuania · DP FILMS',
        hint: 'Drag to swing · Tap to flip',
        backHint: 'Tap to return',
        awardLabel: 'Recognition',
        awardValue: '1st Place, Student Category — FEST 2026',
        mediumLabel: 'Medium',
        mediumValue: 'Phone · Natural Light',
        frontAria: 'Dominik Šuškevič creator badge, front side. Drag to swing or press to flip.',
        backAria: 'Dominik Šuškevič creator badge, back side with verified credentials. Press to flip back.'
      },
      guarantees: [
        { num: '01', title: '100% Author Copyright', desc: 'Screenwriters and composers keep full ownership of their original material.' },
        { num: '02', title: 'Guaranteed Screen Credit', desc: 'Opening and closing title credit across every festival and public release.' },
        { num: '03', title: 'Written Deal Memo', desc: 'Scope, schedule, and deliverables agreed clearly in writing before production.' },
        { num: '04', title: 'Master Stills & Copy', desc: 'Exported deliverables and stills shared for your own portfolio and showreel.' }
      ]
    },
    contactPage: {
      kicker: 'Crew & Commissions',
      heading: 'Contact',
      lead: 'Open to screenwriters, actors, directors, and sound artists for upcoming short films, as well as commissioned filming in Lithuania. Reply within 48\u00A0hours.',
      channelsTitle: 'Direct Channels',
      formTitle: 'Send a Proposal or Application',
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
        messagePh: 'Share your script idea, experience, or link to previous work...',
        file: 'Attachment (.pdf, .doc, .docx, .txt — max 25\u00A0MB)',
        dropzone: 'Click or drop a screenplay / PDF here',
        consentPrefix: 'I agree to data processing under the',
        consentAnd: 'and',
        submit: 'Send Application',
        successTitle: 'Application Received',
        successBody: 'Thank you. Your submission has been saved and queued for review.',
        sendAnother: 'Send Another Brief'
      }
    },
    notFound: {
      kicker: '404',
      heading: 'This page could not be found.',
      body: 'The requested link has moved or does not exist.',
      cta: 'Back to home'
    },
    privacyPage: {
      kicker: 'Legal · GDPR & Data Protection',
      title: 'Privacy Policy',
      lead: 'How DP\u00A0FILMS collects, safeguards, and deletes contact details and optional screenplay attachments submitted through films.dominikphotofficial.lt.',
      updatedLabel: 'Effective Date',
      updatedValue: 'May 2026',
      jurisdictionLabel: 'Jurisdiction',
      jurisdictionValue: 'Republic of Lithuania (EU\u00A0GDPR)',
      indexTitle: 'Document Index',
      switchLabel: 'Read Terms of Service',
      sideTitle: 'Data Protection Requests',
      sideDesc: 'Request access, correction, or immediate deletion of your submission at any time.',
      sideCta: 'Open Contact Form',
      summary: [
        { label: 'Data Controller', value: 'Dominik\u00A0Šuškevič · DP\u00A0FILMS' },
        { label: 'Legal Basis', value: 'Explicit Consent (GDPR Art.\u00A06(1)(a))' },
        { label: 'Infrastructure', value: 'Google Firebase (Firestore & Storage)' },
        { label: 'Retention Period', value: 'Up to 12\u00A0months or earlier upon request' }
      ],
      clauses: [
        {
          num: '01',
          id: 'controller',
          title: 'Data Controller & Scope',
          paragraphs: [
            'This Privacy Policy applies to films.dominikphotofficial.lt and its English and Lithuanian routes (/en and /lt), operated by independent filmmaker and photographer Dominik\u00A0Šuškevič under registered independent practice (Individuali veikla) in the Republic of Lithuania.',
            'For all privacy inquiries, access requests, or data erasure demands, write to info@dominikphotofficial.lt.'
          ]
        },
        {
          num: '02',
          id: 'collected-data',
          title: 'Information You Provide',
          paragraphs: [
            'DP\u00A0FILMS follows strict data minimization. Visitors can browse films, stills, and biographies without an account or login. Personal data is collected only when you submit a contact proposal:',
            'Optional visit analytics (Google Analytics via Google Tag Manager, configured with Google Consent Mode v2) remain disabled until you explicitly opt in. No behavioral advertising profiles run on this site.'
          ],
          bullets: [
            'Identity & location: your name and country or city.',
            'Creative discipline & contact: primary role, collaboration category, preferred reply channel, and handle or email address.',
            'Project details: your message, logline, portfolio links, and optional script attachments (.pdf, .doc, .docx, .txt up to 25\u00A0MB).'
          ]
        },
        {
          num: '03',
          id: 'purpose-basis',
          title: 'Purpose & GDPR Legal Basis',
          paragraphs: [
            'Submitted details are used solely to evaluate film crew applications, review creative pitches or screenplays, coordinate commercial filming, and send you a confirmation or reply.',
            'Processing relies on your explicit opt-in consent via the form checkbox (GDPR Art.\u00A06(1)(a)), and for commissioned projects, pre-contractual necessity (GDPR Art.\u00A06(1)(b)).'
          ]
        },
        {
          num: '04',
          id: 'processors',
          title: 'Storage, Email Delivery & Security',
          paragraphs: [
            'Form entries and uploaded files are transmitted over HTTPS and stored inside Google Firebase (dominikphotofficial-films) using Cloud Firestore and Firebase Storage with role-based access rules.',
            'Submission notifications are sent from films@dominikphotofficial.lt. We never sell, rent, or share submitted materials with marketers or third parties.'
          ]
        },
        {
          num: '05',
          id: 'video-embeds',
          title: 'Video Playback',
          paragraphs: [
            'Embedded film players initialize only when you actively click to play a film.',
            'When watching embedded videos via YouTube privacy-enhanced embeds, external player requests occur only after playback starts.'
          ]
        },
        {
          num: '06',
          id: 'retention-rights',
          title: 'Retention & Your GDPR Rights',
          paragraphs: [
            'Collaboration inquiries and script attachments are retained only as long as needed to review the project, and no longer than 12\u00A0months unless a signed production agreement requires archival records.',
            'At any time, you may exercise your rights under EU\u00A0GDPR by emailing info@dominikphotofficial.lt:'
          ],
          bullets: [
            'Right of access, correction, and data portability.',
            'Right to withdraw consent and request permanent deletion of your entry and uploaded file.',
            'Right to lodge a complaint with the State Data Protection Inspectorate of Lithuania (VDAI).'
          ]
        }
      ],
      ctaHeading: 'Need to update or delete a submission?',
      ctaBody: 'Email info@dominikphotofficial.lt or use the contact form.',
      ctaPrimary: 'Contact DP\u00A0FILMS',
      ctaSecondary: 'Read Terms of Service'
    },
    termsPage: {
      kicker: 'Legal · Copyright & Collaboration Rules',
      title: 'Terms of Service',
      lead: 'Clear rules governing screenplay copyright, collaboration agreements, commissioned filming, and use of the DP\u00A0FILMS website.',
      updatedLabel: 'Effective Date',
      updatedValue: 'May 2026',
      jurisdictionLabel: 'Jurisdiction',
      jurisdictionValue: 'Republic of Lithuania',
      indexTitle: 'Document Index',
      switchLabel: 'Read Privacy Policy',
      sideTitle: 'Questions Before Pitching?',
      sideDesc: 'Need written NDA or credit clarification before sending a treatment or screenplay?',
      sideCta: 'Inquire Directly',
      summary: [
        { label: 'Publisher', value: 'Dominik\u00A0Šuškevič · DP\u00A0FILMS' },
        { label: 'Author Copyright', value: '100% retained by original creator' },
        { label: 'Production Rule', value: 'Written bilateral Deal Memo required' },
        { label: 'Festival Note', value: 'Portfolio only\u00A0— not a festival portal' }
      ],
      clauses: [
        {
          num: '01',
          id: 'portfolio-scope',
          title: 'Portfolio Scope & Festival Clarification',
          paragraphs: [
            'films.dominikphotofficial.lt is the official filmography portfolio and collaboration hub of independent filmmaker Dominik\u00A0Šuškevič (DP\u00A0FILMS).',
            'While Frozen Time: What If won 1st Place in the Student Category at the 6th Ąžuolynas International Student Film Festival (FEST 2026) hosted by Kaunas International Gymnasium on 30\u00A0April\u00A02026, this site does not represent the festival organizer and does not accept festival competition entries.'
          ]
        },
        {
          num: '02',
          id: 'author-copyright',
          title: 'Screenplay & Idea Ownership (100% Rights)',
          paragraphs: [
            'Submitting a screenplay, logline, treatment, music demo, or concept via the contact form does not transfer copyright or exploitation rights to DP\u00A0FILMS.',
            'Every author retains 100% ownership of their original work. Submitted files remain confidential for review and are never produced or shared without written agreement.'
          ]
        },
        {
          num: '03',
          id: 'collaboration-terms',
          title: 'Creative Collaboration & Written Agreements',
          paragraphs: [
            'No film collaboration enters production without a signed written Deal Memo defining scope, dates, distribution rights, and compensation.',
            'Every credited collaborator receives official opening and closing title credits across festival and public releases, alongside stills and video deliverables for personal portfolios.'
          ]
        },
        {
          num: '04',
          id: 'commercial-commissions',
          title: 'Commissioned Filming (Registered Practice)',
          paragraphs: [
            'Paid cinematography, videography, and photography services are contracted under Dominik\u00A0Šuškevič’s registered independent practice (Individuali veikla) in Lithuania.',
            'Budgets, licensing scope, delivery dates, and revisions are confirmed in writing by quote and invoice before production.'
          ]
        },
        {
          num: '05',
          id: 'site-ip',
          title: 'Intellectual Property & Acceptable Use',
          paragraphs: [
            'All directed films, stills, photography, and DP\u00A0FILMS typography published here are protected by copyright held by Dominik\u00A0Šuškevič and credited co-authors.',
            'Automated scraping, unauthorized commercial redistribution, impersonation, or uploading unlawful files through the contact form is prohibited.'
          ]
        },
        {
          num: '06',
          id: 'links-law',
          title: 'External Platforms & Governing Law',
          paragraphs: [
            'External links (YouTube, Vimeo, IMDb, Instagram, Telegram, dominikphotofficial.lt/services.html) are governed by their respective platform terms.',
            'These Terms are governed by the laws of the Republic of Lithuania. For credit updates or licensing requests, contact info@dominikphotofficial.lt.'
          ]
        }
      ],
      ctaHeading: 'Ready to collaborate on a film or commission?',
      ctaBody: 'Review our privacy policy or send a direct brief to Dominik\u00A0Šuškevič.',
      ctaPrimary: 'Go to Contact Form',
      ctaSecondary: 'Read Privacy Policy'
    },
    linksPage: {
      title: 'Links — DP FILMS',
      description: 'Short films from Lithuania, shot on a phone. Latest posts and featured links from @films.dominikphotofficial.lt.',
      handle: '@films.dominikphotofficial.lt',
      bio: 'Short films from Lithuania, shot on a phone in natural light.',
      seeAllFilms: 'See all films',
      postsLabel: 'From Instagram',
      openPostAria: 'Open post'
    },
    collectionPage: {
      backToLinks: 'Back to links',
      watchCta: 'Watch',
      filmCountSuffix: 'films'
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
      words: ['Erdvė.', 'Šviesa.', 'Emocija.'],
      trio: 'ERDVĖ. ŠVIESA. EMOCIJA.',
      trioSpaced: 'ERDVĖ · ŠVIESA · EMOCIJA',
      roleLine: 'Režisierius · DOP · Fotografas',
      practiceLine: 'Lietuva · Nuo 2026',
      filmsUnit: '11 trumpų filmų · 2024–2026',
      headlineLead: 'Erdvė.',
      headlineTail: 'Šviesa. Emocija.',
      headline: 'Erdvė. Šviesa. Emocija.',
      substatement: 'Trumpi Dominik\u00A0Šuškevič filmai apie vietų, kuriose jis\u00A0gyveno, šviesą ir\u00A0tylą\u00A0— nufilmuoti telefonu.',
      awardDesktopLines: ['Frozen Time: What If, 2026', '1 vieta, studentų kategorija\u00A0— FEST 2026'],
      awardMobileLine: 'Frozen Time: What If · 1 vieta, studentų kategorija, FEST 2026',
      meta: [
        { label: 'Įvertinimas (2026)', value: '1 vieta, studentų kategorija, FEST 2026 („Frozen Time“)' },
        { label: 'Veiklos forma', value: 'Individuali veikla, Lietuva (nuo 2026)' },
        { label: 'Kryptys', value: 'Kinas · Kinematografija · Fotografija' }
      ],
      awardRibbon: {
        date: '2026.04.30',
        work: 'Frozen Time: What If',
        award: '1 vieta\u00A0— studentų kategorija',
        festival: '6-asis „Ąžuolyno“ tarptautinis mokinių kino festivalis (FEST 2026), Kaunas International Gymnasium'
      },
      ctaPrimary: 'Žiūrėti filmą',
      ctaSecondary: 'Apie filmą',
      figCaption: 'Frozen Time: What If',
      figMeta: '2026.04.30 · Cirkliškio dvaras'
    },
    homeSelected: {
      kicker: 'Filmografija',
      headingTop: 'Atrinkti',
      headingBottom: 'darbai',
      heading: 'Atrinkti darbai',
      allWorksLink: 'Visi darbai',
      mobileTapHint: 'Pasirinkite pavadinimą peržiūrai.',
      nowViewing: 'Pasirinkta',
      roleLabel: 'Rolė',
      locationYearLabel: 'Vieta · Metai',
      openPage: 'Apie filmą',
      watchBtn: 'Žiūrėti',
      yearCol: 'Metai',
      emptyHint: 'Pasirinkite filmą kadrui ir\u00A0duomenims peržiūrėti.'
    },
    homeProjects: {
      kicker: 'Paslaugos ir\u00A0projektai',
      headingTop: 'Projektai ir',
      headingBottom: 'paslaugos',
      heading: 'Projektai ir\u00A0paslaugos',
      ratioNote: 'Fotografijos paslaugos, oficialūs festivalių plakatai ir\u00A0atrinkti kūrybiniai projektai.',
      servicesKicker: 'Fotosesijų ir\u00A0video paslaugos',
      allProjectsLink: 'Visi projektai ir\u00A0paslaugos'
    },
    homeAbout: {
      kicker: 'Apie kūrėją',
      heading: 'Dominik\u00A0Šuškevič',
      quote: '',
      bio: 'Dominik\u00A0Šuškevič filmuoja, montuoja, rašo scenarijus ir\u00A0režisuoja trumpametražius filmus Lietuvoje\u00A0— viskas sukurta telefonu natūralioje šviesoje. Filmas „Frozen Time: What If“ pelnė 1 vietą studentų kategorijoje 6-ajame „Ąžuolyno“ tarptautiniame mokinių kino festivalyje (FEST 2026), kurį rengė Kaunas International Gymnasium.',
      beginnings: 'Kiekvienas čia esantis filmas nufilmuotas telefonu. Dominik pradėjo 2024\u00A0m. su „Samsung Galaxy A34“, kurdamas trumpus vaizdo įrašus apie gamtą ir aplinkinį pasaulį. 2025\u00A0m. jis perėjo prie „iPhone 15“ ir nufilmavo seriją „Winter“. Šios vietos yra asmeniškos: Šventa, kur jis užaugo, ir Cirkliškis, kur gyvena didelė jo šeimos dalis.',
      facts: [
        { label: 'Ženklas', value: 'DP\u00A0FILMS' },
        { label: 'Šalis', value: 'Lietuva' },
        { label: 'Formatas', value: 'Telefonas · Natūrali šviesa' },
        { label: 'IMDb', value: 'Dominik Šuškevič' }
      ],
      readProfile: 'Biografija, apdovanojimai ir\u00A0sąlygos'
    },
    homeDisciplines: {
      kicker: 'Sritys ir\u00A0komanda',
      headingTop: 'Disciplinos',
      headingBottom: '',
      heading: 'Disciplinos',
      practicesCount: '',
      filterLinkPrefix: 'Rodyti šios srities filmus',
      proposeLink: 'Bendradarbiauti',
      termsTitle: 'Bendradarbiavimo principai'
    },
    footer: {
      kicker: 'Tiesioginis ryšys',
      headline: 'Turite scenarijų, rolę ar\u00A0vizualinę idėją?',
      subtext: 'Kviečiu scenaristus, aktorius, režisierius, garso kūrėjus ir\u00A0užsakovus.',
      cta: 'Pateikti paraišką / Kontaktai',
      cols: {
        nav: 'Navigacija',
        works: 'Veikla',
        channels: 'Kontaktai'
      },
      links: {
        awards: 'Apdovanojimai',
        collaboration: 'Bendradarbiavimas',
        photography: 'Fotografijos portfolio',
        privacy: 'Privatumo politika',
        terms: 'Naudojimosi taisyklės',
        cookies: 'Slapukų nustatymai'
      },
      copyright: '© 2026 Dominik\u00A0Šuškevič · DP\u00A0FILMS'
    },
    cookies: {
      regionLabel: 'Slapukų ir privatumo nustatymai',
      kicker: 'Slapukai ir\u00A0analitika',
      title: 'Privatumo pasirinkimai',
      summary: 'Būtinoji naršyklės saugykla išlaiko kalbos pasirinkimą ir\u00A0kontaktinės formos veikimą. Pasirenkama „Google Analytics“ (per „Google Tag Manager“) padeda įvertinti filmų peržiūras ir\u00A0įjungiama tik gavus jūsų sutikimą.',
      privacyLink: 'Privatumo politika',
      acceptAll: 'Priimti visus',
      rejectAll: 'Tik būtinieji',
      customize: 'Nustatymai',
      save: 'Išsaugoti pasirinkimus',
      close: 'Uždaryti',
      essentialTitle: 'Būtinoji saugykla',
      essentialStatus: 'Visada aktyvu',
      essentialDesc: 'Išsaugo kalbos parinktį, sutikimo būseną ir\u00A0formos siuntimo saugumą.',
      analyticsTitle: 'Analitika (Google Tag Manager / GA4)',
      analyticsDesc: 'Skaičiuoja apsilankymus per „Google Consent Mode v2“ be reklaminio profiliavimo.',
      analyticsToggleAria: 'Įjungti pasirenkamus analitikos slapukus'
    },
    filmographyPage: {
      title: 'Filmografija',
      kicker: 'Archyvas · 2024–2026',
      heading: 'Filmografija',
      lead: '2024–2026\u00A0m. trumpi vaidybiniai filmai ir\u00A0vaizdo etiudai iš Cirkliškio, Šventos, Kauno marių ir\u00A0Kauno.',
      winterIntro: '„Winter“ — tai serija, nufilmuota „iPhone 15“ telefonu vietose, kurios Dominik reiškia daugiausia. Kiekvienas filmas yra savarankiškas: tas pats metų laikas, kita vieta.',
      filterAll: 'Visi',
      filterRoleLabel: 'Sritis',
      filterYearLabel: 'Metai',
      filterGenreLabel: 'Žanras',
      filters: [
        { key: 'all', label: 'Visi' },
        { key: 'directing', label: 'Režisūra' },
        { key: 'cinematography', label: 'Kinematografija' },
        { key: 'editing', label: 'Montažas' }
      ],
      yearFilters: [
        { key: 'all', label: 'Visi metai' },
        { key: '2026', label: '2026' },
        { key: '2025', label: '2025' },
        { key: '2024', label: '2024' }
      ],
      genreFilters: [
        { key: 'all', label: 'Visi žanrai' },
        { key: 'short-drama', label: 'Trumpametražė drama' },
        { key: 'visual-study', label: 'Vaizdo etiudas' }
      ],
      resetFilters: 'Rodyti visus',
      emptyTitle: 'Pagal šią atranką darbų nėra.',
      emptyBody: 'Atstatykite filtrus, kad matytumėte visus darbus.',
      emptyCta: 'Susisiekti tiesiogiai',
      scrollCounterLabel: 'Aktyvus filmas'
    },
    filmDetail: {
      backLink: 'Filmografija',
      playPrompt: 'Žiūrėti filmą',
      playShort: 'Žiūrėti',
      theaterEnter: 'Kino režimas',
      theaterExit: 'Išeiti iš kino režimo',
      privacyNote: '',
      openExternal: 'Žiūrėti YouTube',
      storyHeading: 'Siužetas',
      quoteHeading: 'Citata',
      quoteOrigLabel: 'LT',
      quoteTransLabel: 'EN',
      creditsHeading: 'Kūrybinė komanda',
      noteHeading: 'Režisieriaus pastaba',
      stillsHeading: 'Kadrai',
      relatedHeading: 'Susiję projektai ir darbai',
      awardPrefix: 'Įvertinimas',
      awardBody: '1 vieta, studentų kategorija — 6-asis „Ąžuolyno“ tarptautinis mokinių kino festivalis (FEST 2026), Kaunas International Gymnasium. Apdovanota 2026\u00A0m. balandžio 30\u00A0d.',
      awardLinks: {
        imdb: 'IMDb (tt42315532)',
        youtube: 'YouTube',
        festival: 'FEST 2026 festivalio puslapis'
      },
      festivalLink: 'FEST 2026 festivalio puslapis',
      photoAlbumLabel: 'Nuotraukos iš šios filmavimo dienos',
      shotOnPrefix: 'Nufilmuota',
      prevWork: 'ANKSTESNIS',
      nextWork: 'KITAS',
      labels: {
        year: 'Premjera',
        runtime: 'Trukmė',
        genre: 'Žanras',
        location: 'Vieta',
        roles: 'Rolė',
        music: 'Muzika',
        award: 'Apdovanojimas',
        imdb: 'IMDb',
        format: 'Formatas',
        shotOn: 'Kamera',
        festival: 'Festivalis'
      }
    },
    projectsPage: {
      kicker: 'Paslaugos ir\u00A0projektai · 2024–2026',
      heading: 'Projektai ir\u00A0paslaugos',
      lead: 'Fotosesijų paslaugos, festivalių plakatai ir\u00A0kūrybiniai projektai Lietuvoje.',
      photoBannerTitle: 'Užsakyti fotografiją ar\u00A0video',
      photoBannerHeading: 'Fotosesijų ir\u00A0video paslaugos',
      photoBannerDesc: 'Asmeninės, automobilių ir\u00A0renginių fotosesijos, TFP bendradarbiavimas bei komercinis filmavimas svetainėje dominikphotofficial.lt/services.html.',
      photoBannerServicesCta: 'Atidaryti paslaugas ir\u00A0kainas'
    },
    aboutPage: {
      kicker: 'Biografija · Apdovanojimai · Sąlygos',
      heading: 'Dominik\u00A0Šuškevič',
      lead: 'Nepriklausomas kino kūrėjas ir\u00A0fotografas, Lietuvoje vykdantis veiklą po DP\u00A0FILMS ženklu.',
      profileTitle: 'Patvirtinti faktai',
      timelineTitle: 'Kūrybinė chronologija',
      awardsTitle: 'Įvertinimai',
      collabTitle: 'Bendradarbiavimo garantijos',
      badge: {
        kicker: 'KŪRĖJO KORTELĖ · 01',
        role: 'Režisierius · Operatorius · Fotografas',
        location: 'Lietuva · DP FILMS',
        hint: 'Tempkite supti · Spauskite apversti',
        backHint: 'Spauskite grįžti',
        awardLabel: 'Įvertinimas',
        awardValue: '1 vieta, studentų kategorija — FEST 2026',
        mediumLabel: 'Formatas',
        mediumValue: 'Telefonas · Natūrali šviesa',
        frontAria: 'Dominik Šuškevič kūrėjo kortelė, priekinė pusė. Tempkite arba spauskite apversti.',
        backAria: 'Dominik Šuškevič kūrėjo kortelė, antroji pusė su patvirtintais duomenimis. Spauskite grįžti.'
      },
      guarantees: [
        { num: '01', title: '100\u00A0% autorinės teisės', desc: 'Scenaristai ir\u00A0kompozitoriai išlaiko visas autorines teises į\u00A0savo kūrinį.' },
        { num: '02', title: 'Garantuoti titrai', desc: 'Oficialūs pradžios ir\u00A0pabaigos titrai visuose festivalių bei viešuose rodymuose.' },
        { num: '03', title: 'Rašytinis susitarimas', desc: 'Aiškus planas, terminai ir\u00A0teisės patvirtinami raštu prieš filmavimus.' },
        { num: '04', title: 'Kadrai ir\u00A0kopija jums', desc: 'Paruošti filmo failai ir\u00A0kadrai jūsų asmeniniam darbų rinkiniui.' }
      ]
    },
    contactPage: {
      kicker: 'Komanda ir\u00A0užsakymai',
      heading: 'Kontaktai',
      lead: 'Ieškau scenaristų, aktorių, režisierių bei garso kūrėjų naujiems filmams ir\u00A0vykdau filmavimo užsakymus pagal individualią veiklą. Atsakau per 48\u00A0val.',
      channelsTitle: 'Tiesioginiai kanalai',
      formTitle: 'Pateikti paraišką ar\u00A0užklausą',
      labels: {
        name: 'Vardas, pavardė *',
        namePh: 'Jūsų vardas ir pavardė',
        country: 'Šalis / Miestas *',
        countryPh: 'pvz. Lietuva, Kaunas',
        role: 'Jūsų rolė *',
        type: 'Pasiūlymo tipas *',
        contactType: 'Susisiekimo būdas *',
        handle: 'El. paštas arba paskyra *',
        handlePh: 'vardas@pavyzdys.lt arba @vartotojas',
        message: 'Žinutė, idėja arba nuoroda *',
        messagePh: 'Aprašykite patirtį, siužetą arba įdėkite darbų nuorodą...',
        file: 'Priedas (.pdf, .doc, .docx, .txt — iki 25\u00A0MB)',
        dropzone: 'Paspauskite arba įtempkite scenarijų / PDF čia',
        consentPrefix: 'Sutinku su\u00A0duomenų tvarkymu pagal',
        consentAnd: 'ir',
        submit: 'Siųsti paraišką',
        successTitle: 'Paraiška gauta',
        successBody: 'Ačiū. Jūsų paraiška sėkmingai išsaugota ir\u00A0perduota peržiūrai.',
        sendAnother: 'Siųsti dar vieną užklausą'
      }
    },
    notFound: {
      kicker: '404',
      heading: 'Šio puslapio rasti nepavyko.',
      body: 'Nuoroda nebeegzistuoja arba buvo perkelta.',
      cta: 'Grįžti į\u00A0pradžią'
    },
    privacyPage: {
      kicker: 'Teisinė informacija · BDAR ir\u00A0duomenų apsauga',
      title: 'Privatumo politika',
      lead: 'Kaip DP\u00A0FILMS renka, saugo ir\u00A0ištrina jūsų kontaktinius duomenis bei pasirinktinai prisegtus scenarijus, pateiktus per films.dominikphotofficial.lt.',
      updatedLabel: 'Galioja nuo',
      updatedValue: '2026\u00A0m. gegužės mėn.',
      jurisdictionLabel: 'Jurisdikcija',
      jurisdictionValue: 'Lietuvos Respublika (ES\u00A0BDAR)',
      indexTitle: 'Dokumento turinys',
      switchLabel: 'Skaityti naudojimosi taisykles',
      sideTitle: 'Duomenų apsaugos užklausos',
      sideDesc: 'Bet kada galite paprašyti susipažinti su\u00A0pateiktais duomenimis, juos ištaisyti arba ištrinti.',
      sideCta: 'Atidaryti kontaktų formą',
      summary: [
        { label: 'Duomenų valdytojas', value: 'Dominik\u00A0Šuškevič · DP\u00A0FILMS (Individuali veikla)' },
        { label: 'Teisinis pagrindas', value: 'Aiškus sutikimas (BDAR 6\u00A0str. 1\u00A0d. a\u00A0p.)' },
        { label: 'Saugojimo aplinka', value: 'Google Firebase (Firestore ir\u00A0Storage)' },
        { label: 'Saugojimo terminas', value: 'Iki 12\u00A0mėn. arba trumpiau pagal prašymą' }
      ],
      clauses: [
        {
          num: '01',
          id: 'controller',
          title: 'Duomenų valdytojas ir\u00A0taikymas',
          paragraphs: [
            'Ši privatumo politika taikoma svetainei films.dominikphotofficial.lt bei jos lietuviškoms ir\u00A0angliškoms skiltims (/lt ir\u00A0/en), kurias administruoja nepriklausomas kino režisierius ir\u00A0fotografas Dominik\u00A0Šuškevič, vykdantis individualią veiklą Lietuvoje.',
            'Visais privatumo, prieigos prie duomenų ar\u00A0jų ištrynimo klausimais rašykite tiesiogiai adresu info@dominikphotofficial.lt.'
          ]
        },
        {
          num: '02',
          id: 'collected-data',
          title: 'Kokius duomenis renkame',
          paragraphs: [
            'DP\u00A0FILMS laikosi griežto duomenų minimizavimo principo. Naršyti filmus, kadrus ir\u00A0biografiją galite be jokios registracijos. Asmens duomenys renkami tik tada, kai patys užpildote paraiškos ar\u00A0užklausos formą:',
            'Pasirenkama lankomumo analitika („Google Analytics“ per „Google Tag Manager“ su „Google Consent Mode v2“) pagal nutylėjimą yra išjungta ir\u00A0įjungiama tik jums sutikus slapukų nustatymuose. Reklaminis profiliavimas nevykdomas.'
          ],
          bullets: [
            'Tapatybė ir\u00A0vieta: jūsų vardas, pavardė ir\u00A0šalis ar\u00A0miestas.',
            'Kūrybinė rolė ir\u00A0kontaktas: pasirinkta sritis, pasiūlymo tipas, pageidaujamas susisiekimo būdas ir\u00A0el. paštas arba paskyra.',
            'Projekto informacija: žinutė, siužeto aprašymas, darbų nuorodos ir\u00A0pasirinktinis scenarijaus failas (.pdf, .doc, .docx, .txt iki 25\u00A0MB).'
          ]
        },
        {
          num: '03',
          id: 'purpose-basis',
          title: 'Tvarkymo tikslas ir\u00A0BDAR pagrindas',
          paragraphs: [
            'Pateikti duomenys naudojami tik komandos paraiškoms vertinti, scenarijams ar\u00A0kino idėjoms peržiūrėti, komerciniams filmavimo užsakymams derinti ir\u00A0atsakymui išsiųsti.',
            'Duomenys tvarkomi remiantis jūsų aiškiu sutikimu formos žymimajame langelyje (BDAR 6\u00A0str. 1\u00A0d. a\u00A0p.), o\u00A0sudarant paslaugų sutartį\u00A0— ikisutartinių veiksmų pagrindu (BDAR 6\u00A0str. 1\u00A0d. b\u00A0p.).'
          ]
        },
        {
          num: '04',
          id: 'processors',
          title: 'Saugojimas, el. laiškų siuntimas ir\u00A0apsauga',
          paragraphs: [
            'Formos įrašai ir\u00A0įkelti failai perduodami šifruotu HTTPS ryšiu ir\u00A0saugomi dedikuotoje „Google Firebase“ aplinkoje (dominikphotofficial-films: „Cloud Firestore“ ir\u00A0„Firebase Storage“), apsaugotoje prieigos taisyklėmis.',
            'Automatiniai pranešimai siunčiami iš\u00A0films@dominikphotofficial.lt. Jūsų duomenys ar\u00A0prisegti scenarijai niekada neparduodami ir\u00A0neperduodami tretiesiems asmenims rinkodaros tikslais.'
          ]
        },
        {
          num: '05',
          id: 'video-embeds',
          title: 'Vaizdo įrašų paleidimas',
          paragraphs: [
            'Visi integruoti filmų grotuvai įkeliami tik tuomet, kai patys paspaudžiate paleisti filmą.',
            'Leidžiant „YouTube“ vaizdo įrašus naudojamas privatumą saugantis įterpimo režimas.'
          ]
        },
        {
          num: '06',
          id: 'retention-rights',
          title: 'Saugojimo terminas ir\u00A0jūsų teisės',
          paragraphs: [
            'Paraiškos ir\u00A0prisegti scenarijai saugomi tik tol, kol reikalingi bendradarbiavimui įvertinti, bet ne\u00A0ilgiau kaip 12\u00A0mėnesių (nebent pasirašyta gamybos sutartis numato ilgesnę apskaitą).',
            'Bet kuriuo metu galite pasinaudoti ES\u00A0BDAR suteiktomis teisėmis parašę el. paštu info@dominikphotofficial.lt:'
          ],
          bullets: [
            'Teisė susipažinti su\u00A0savo duomenimis, juos ištaisyti arba gauti perkeliamu formatu.',
            'Teisė bet kada atšaukti sutikimą ir\u00A0reikalauti nedelsiant ištrinti paraišką bei prisegtą failą.',
            'Teisė pateikti skundą Lietuvos Respublikos Valstybinei duomenų apsaugos inspekcijai (VDAI).'
          ]
        }
      ],
      ctaHeading: 'Norite atnaujinti ar\u00A0ištrinti savo paraišką?',
      ctaBody: 'Parašykite tiesiogiai adresu info@dominikphotofficial.lt arba susisiekite per kontaktų puslapį.',
      ctaPrimary: 'Susisiekti su DP\u00A0FILMS',
      ctaSecondary: 'Skaityti naudojimosi taisykles'
    },
    termsPage: {
      kicker: 'Teisinė informacija · Autorinės teisės ir\u00A0taisyklės',
      title: 'Naudojimosi taisyklės',
      lead: 'Aiškios nuostatos dėl scenarijų autorinių teisių, kūrybinio bendradarbiavimo sutarčių, komercinių filmavimų ir\u00A0DP\u00A0FILMS svetainės naudojimo.',
      updatedLabel: 'Galioja nuo',
      updatedValue: '2026\u00A0m. gegužės mėn.',
      jurisdictionLabel: 'Jurisdikcija',
      jurisdictionValue: 'Lietuvos Respublika',
      indexTitle: 'Dokumento turinys',
      switchLabel: 'Skaityti privatumo politiką',
      sideTitle: 'Klausimai prieš siunčiant idėją?',
      sideDesc: 'Reikia rašytinio konfidencialumo ar\u00A0titrų patvirtinimo prieš pateikiant scenarijų?',
      sideCta: 'Susisiekti tiesiogiai',
      summary: [
        { label: 'Svetainės savininkas', value: 'Dominik\u00A0Šuškevič · DP\u00A0FILMS' },
        { label: 'Autorinės teisės', value: '100\u00A0% lieka originaliam kūrėjui' },
        { label: 'Gamybos sąlyga', value: 'Būtinas rašytinis abipusis susitarimas' },
        { label: 'Festivalių pastaba', value: 'Tik asmeninis portfolio\u00A0— paraiškos festivaliams nepriimamos' }
      ],
      clauses: [
        {
          num: '01',
          id: 'portfolio-scope',
          title: 'Svetainės paskirtis ir\u00A0festivalių patikslinimas',
          paragraphs: [
            'films.dominikphotofficial.lt yra oficialus nepriklausomo kino kūrėjo Dominik\u00A0Šuškevič (DP\u00A0FILMS) darbų archyvas, portfolio ir\u00A0komandos paieškos puslapis.',
            'Nors trumpametražis filmas „Frozen Time: What If“ pelnė 1 vietą studentų kategorijoje 6-ajame „Ąžuolyno“ tarptautiniame mokinių kino festivalyje (FEST 2026), rengtame Kaunas International Gymnasium 2026\u00A0m. balandžio 30\u00A0d., ši svetainė nėra festivalio organizatorių portalas ir\u00A0nepriima paraiškų pačiam festivaliui.'
          ]
        },
        {
          num: '02',
          id: 'author-copyright',
          title: 'Scenarijų ir\u00A0idėjų nuosavybė (100\u00A0% teisės)',
          paragraphs: [
            'Pateikdami scenarijų, sinopsį, idėją ar\u00A0garso įrašo demo per DP\u00A0FILMS kontaktinę formą, neperleidžiate jokių autorinių, turtinių ar\u00A0išimtinių teisių.',
            'Kiekvienas autorius išlaiko 100\u00A0% teisių į\u00A0savo originalų kūrinį. Atsiųsta medžiaga peržiūrima konfidencialiai ir\u00A0be atskiro abipusio rašytinio susitarimo nėra filmuojama, keičiama ar\u00A0viešinama.'
          ]
        },
        {
          num: '03',
          id: 'collaboration-terms',
          title: 'Kūrybinis bendradarbiavimas ir\u00A0rašytinis susitarimas',
          paragraphs: [
            'Joks bendras kino projektas nepradedamas be aiškaus rašytinio susitarimo, kuriame iš\u00A0anksto aptariamos atsakomybės, filmavimo grafikas, platinimo teisės ir\u00A0atsiskaitymo sąlygos.',
            'Visiems prie filmo prisidėjusiems kūrėjams garantuojami oficialūs pradžios ir\u00A0pabaigos titrai visuose festivalių bei viešuose rodymuose, taip pat pateikiami paruošti aukštos raiškos kadrai ir\u00A0filmo failas asmeniniam portfolio.'
          ]
        },
        {
          num: '04',
          id: 'commercial-commissions',
          title: 'Komerciniai filmavimai (Individuali veikla)',
          paragraphs: [
            'Komercinės videografijos, operatoriaus (DOP) ir\u00A0fotografijos paslaugos teikiamos pagal Dominik\u00A0Šuškevič Lietuvoje registruotą individualią veiklą.',
            'Kiekvieno užsakymo biudžetas, naudojimo licencija, terminai ir\u00A0korekcijų apimtis suderinami raštu ir\u00A0įforminami sąskaita faktūra prieš pradedant darbus.'
          ]
        },
        {
          num: '05',
          id: 'site-ip',
          title: 'Svetainės turinys ir\u00A0leistinas naudojimas',
          paragraphs: [
            'Visi šioje svetainėje publikuojami filmai, kadrai, fotografijos, dizaino sprendimai ir\u00A0DP\u00A0FILMS ženklas yra saugomi Lietuvos ir\u00A0tarptautinių autorių teisių įstatymų.',
            'Draudžiamas automatinis turinio kopijavimas, komercinis platinimas be leidimo bei piktnaudžiavimas kontaktine forma siunčiant nepageidaujamą ar\u00A0kenkėjišką turinį.'
          ]
        },
        {
          num: '06',
          id: 'links-law',
          title: 'Išorinės platformos ir\u00A0taikoma teisė',
          paragraphs: [
            'Nuorodoms į\u00A0išorines platformas (YouTube, Vimeo, IMDb, Instagram, Telegram, dominikphotofficial.lt/services.html) galioja tų paslaugų teikėjų taisyklės.',
            'Šioms taisyklėms taikoma Lietuvos Respublikos teisė. Dėl titrų patikslinimų, turinio licencijavimo ar\u00A0kitų teisinių klausimų kreipkitės el. paštu info@dominikphotofficial.lt.'
          ]
        }
      ],
      ctaHeading: 'Turite scenarijų, idėją ar\u00A0filmavimo užsakymą?',
      ctaBody: 'Peržiūrėkite privatumo politiką arba pateikite pasiūlymą tiesiogiai Dominik\u00A0Šuškevič.',
      ctaPrimary: 'Pereiti į\u00A0kontaktus',
      ctaSecondary: 'Skaityti privatumo politiką'
    },
    linksPage: {
      title: 'Nuorodos — DP FILMS',
      description: 'Trumpi filmai iš Lietuvos, nufilmuoti telefonu. Naujausi @films.dominikphotofficial.lt įrašai ir nuorodos.',
      handle: '@films.dominikphotofficial.lt',
      bio: 'Trumpi filmai iš Lietuvos, nufilmuoti telefonu natūralioje šviesoje.',
      seeAllFilms: 'Visi filmai',
      postsLabel: 'Iš Instagram',
      openPostAria: 'Atidaryti įrašą'
    },
    collectionPage: {
      backToLinks: 'Grįžti į nuorodas',
      watchCta: 'Žiūrėti',
      filmCountSuffix: 'filmai'
    }
  }
};
