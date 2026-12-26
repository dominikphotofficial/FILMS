// ==========================================================================
// Dominik Šuškevič — 4-Language Route & Copy System (EN / LT / FR / PL)
// Offline static translations. Tone: plain, direct, human, no marketing.
// Film titles stay in the original. Zero brand lines or unconfirmed claims.
// ==========================================================================

import { COLLAB_COPY, COLLAB_ROLES, COLLAB_FORMATS, PROJECT_TYPES, PROJECT_STAGES } from './i18n-collab.js';
export { COLLAB_COPY, COLLAB_ROLES, COLLAB_FORMATS, PROJECT_TYPES, PROJECT_STAGES };

export const SUPPORTED_LANGS = ['en', 'lt', 'fr', 'pl', 'ar'];

export const LANG_META = {
  en: { label: 'EN', nativeName: 'English', dir: 'ltr', locale: 'en_US' },
  lt: { label: 'LT', nativeName: 'Lietuvių', dir: 'ltr', locale: 'lt_LT' },
  fr: { label: 'FR', nativeName: 'Français', dir: 'ltr', locale: 'fr_FR' },
  pl: { label: 'PL', nativeName: 'Polski', dir: 'ltr', locale: 'pl_PL' },
  ar: { label: 'AR', nativeName: 'العربية', dir: 'rtl', locale: 'ar_AR' }
};

export function isRtlLang(lang) {
  return normalizeLang(lang) === 'ar';
}

export const ROUTE_SEGMENTS = {
  home: { en: '/en/', lt: '/lt/', fr: '/fr/', pl: '/pl/', ar: '/ar/' },
  filmography: { en: '/en/filmography', lt: '/lt/filmografija', fr: '/fr/filmographie', pl: '/pl/filmografia', ar: '/ar/filmography' },
  projects: { en: '/en/projects', lt: '/lt/projektai', fr: '/fr/projets', pl: '/pl/projekty', ar: '/ar/projects' },
  about: { en: '/en/about', lt: '/lt/apie', fr: '/fr/moi', pl: '/pl/ja', ar: '/ar/about' },
  contact: { en: '/en/contact', lt: '/lt/kontaktai', fr: '/fr/contact', pl: '/pl/kontakt', ar: '/ar/contact' },
  awards: { en: '/en/awards', lt: '/lt/apdovanojimai', fr: '/fr/recompenses', pl: '/pl/wyroznienia', ar: '/ar/awards' },
  collaboration: { en: '/en/collaboration', lt: '/lt/bendradarbiavimas', fr: '/fr/collaboration', pl: '/pl/wspolpraca', ar: '/ar/collaboration' },
  collaborateJoin: { en: '/en/collaboration/join-project', lt: '/lt/bendradarbiavimas/prisijungti', fr: '/fr/collaboration/rejoindre-projet', pl: '/pl/wspolpraca/dolacz-do-projektu', ar: '/ar/collaboration/join-project' },
  collaborateIdea: { en: '/en/collaboration/present-idea', lt: '/lt/bendradarbiavimas/pasiulyti-ideja', fr: '/fr/collaboration/proposer-idee', pl: '/pl/wspolpraca/zglos-pomysl', ar: '/ar/collaboration/present-idea' },
  privacy: { en: '/en/privacy', lt: '/lt/privatumas', fr: '/fr/confidentialite', pl: '/pl/prywatnosc', ar: '/ar/privacy' },
  terms: { en: '/en/terms', lt: '/lt/salygos', fr: '/fr/conditions', pl: '/pl/regulamin', ar: '/ar/terms' },
  links: { en: '/en/links/', lt: '/lt/nuorodos/', fr: '/fr/liens/', pl: '/pl/linki/', ar: '/ar/links/' },
  winter: { en: '/en/winter/', lt: '/lt/ziema/', fr: '/fr/hiver/', pl: '/pl/zima/', ar: '/ar/winter/' },
  sitemap: { en: '/en/sitemap', lt: '/lt/svetaines-zemelapis', fr: '/fr/plan-du-site', pl: '/pl/mapa-strony', ar: '/ar/sitemap' }
};

export function normalizeLang(lang) {
  const clean = String(lang || '').toLowerCase().trim();
  return SUPPORTED_LANGS.includes(clean) ? clean : 'en';
}

export function routePath(lang, pageKey, slug = '') {
  const safeLang = normalizeLang(lang);
  if (pageKey === 'film' && slug) {
    const base = ROUTE_SEGMENTS.filmography[safeLang];
    return `${base}/${encodeURIComponent(slug)}`;
  }
  return ROUTE_SEGMENTS[pageKey]?.[safeLang] || ROUTE_SEGMENTS.home[safeLang];
}

export function alternateLangHref(targetLang, pageKey, slug = '', queryStr = '') {
  const safeLang = normalizeLang(targetLang);
  const base = routePath(safeLang, pageKey, slug);
  return queryStr ? `${base}${queryStr}` : base;
}

export const COPY = {
  en: {
    langName: 'English',
    locale: 'en_US',
    langSwitchLabel: 'Language selector',
    nav: {
      home: 'Home',
      filmography: 'Filmography',
      projects: 'Projects',
      about: 'About',
      contact: 'Contact',
      awards: 'Recognition',
      sitemap: 'Sitemap',
      menuBtn: 'Menu',
      closeBtn: 'Close',
      skipToMain: 'Skip to main content'
    },
    mailto: {
      subject: 'Message from films.dominikphotofficial.lt',
      body: 'Hi Dominik,\n\nI am writing about:\n'
    },
    hero: {
      words: ['Space.', 'Light.', 'Emotion.'],
      trio: 'SPACE. LIGHT. EMOTION.',
      trioSpaced: 'SPACE · LIGHT · EMOTION',
      roleLine: 'Director · Cinematographer · Editor',
      practiceLine: 'Lithuania · 2024–2026',
      filmsUnit: '11 short films · 2024–2026',
      headlineLead: 'Space.',
      headlineTail: 'Light. Emotion.',
      headline: 'Space. Light. Emotion.',
      substatement: 'Short films by Dominik Šuškevič, filmed in Lithuania between 2024 and 2026.',
      ctaPrimary: 'Open Frozen Time',
      ctaSecondary: 'All films',
      figCaption: 'Frozen Time: What If',
      figMeta: '2026 · Cirkliškis Manor'
    },
    homeSelected: {
      kicker: 'Selected films',
      headingTop: 'Selected',
      headingBottom: 'Works',
      heading: 'Selected Works',
      allWorksLink: 'See all films',
      mobileTapHint: 'Swipe through films or tap a title.',
      roleLabel: 'Role',
      locationYearLabel: 'Location · Year',
      openPage: 'Film page',
      watchBtn: 'Watch film',
      openYoutube: 'Open on YouTube',
      yearCol: 'Year',
      emptyHint: 'Select a film to open its page.'
    },
    homeProjects: {
      kicker: 'Services & Projects',
      headingTop: 'Projects &',
      headingBottom: 'Services',
      heading: 'Projects & Services',
      ratioNote: 'Photography services and the Frozen Time festival poster.',
      allProjectsLink: 'All Projects & Services'
    },
    homeAbout: {
      kicker: 'Me',
      heading: 'Dominik Šuškevič',
      bio: 'I am Dominik Šuškevič, a filmmaker and photographer based in Lithuania. I started making short videos in 2024 and released Frozen Time: What If in 2026.',
      readProfile: 'More about me'
    },
    homeDisciplines: {
      kicker: 'Disciplines',
      headingTop: 'Disciplines',
      headingBottom: '',
      heading: 'Disciplines',
      collabHeading: 'Working together',
      applyCta: 'Contact'
    },
    footer: {
      headline: 'Want to work on a short film together?',
      cta: 'Contact',
      links: {
        recognition: 'Recognition',
        sitemap: 'Sitemap',
        privacy: 'Privacy',
        terms: 'Terms',
        cookies: 'Cookies'
      }
    },
    cookies: {
      regionLabel: 'Cookie preferences',
      kicker: 'Privacy',
      title: 'Cookie preferences',
      summary: 'Essential storage keeps the site working. Optional analytics stays off unless you enable it.',
      privacyLink: 'Privacy policy',
      acceptAll: 'Accept all',
      rejectAll: 'Essential only',
      customize: 'Customize',
      save: 'Save preferences',
      close: 'Close',
      essentialTitle: 'Essential',
      essentialStatus: 'Always active',
      essentialDesc: 'Stores your cookie choice and selected language in your browser.',
      analyticsTitle: 'Analytics',
      analyticsDesc: 'Helps count page visits through Google Analytics (Consent Mode v2).',
      analyticsToggleAria: 'Allow analytics cookies'
    },
    filmographyPage: {
      kicker: 'Archive · 2024–2026',
      heading: 'Filmography',
      lead: 'Short films and visual studies made in Lithuania from 2024 to 2026.',
      winterIntro: 'Winter is a group of four short films made in different places across Lithuania in 2025.',
      filterAll: 'All',
      filterRoleLabel: 'Discipline',
      filterYearLabel: 'Year',
      filterGenreLabel: 'Type',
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
        { key: 'all', label: 'All types' },
        { key: 'short-drama', label: 'Short Drama' },
        { key: 'visual-study', label: 'Visual Study' }
      ],
      resetFilters: 'Show all',
      emptyTitle: 'No films match these filters.',
      emptyBody: 'Reset the filters to see all films.',
      emptyCta: 'Contact'
    },
    filmDetail: {
      backLink: 'Filmography',
      playPrompt: 'Watch film',
      playVideo: 'Watch video',
      playShort: 'Watch film',
      openExternal: 'Open on YouTube',
      openVimeo: 'Open on Vimeo',
      storyHeading: 'About the film',
      creditsHeading: 'Details',
      stillsHeading: 'Stills',
      relatedHeading: 'More films',
      awardPrefix: 'Recognition',
      awardLinks: {
        imdb: 'IMDb (tt42315532)',
        youtube: 'Open on YouTube',
        festival: 'FEST 2026 page'
      },
      festivalLink: 'FEST 2026 page',
      photoAlbumLabel: 'See the same place in winter',
      prevWork: 'Previous',
      nextWork: 'Next',
      labels: {
        year: 'Year',
        runtime: 'Runtime',
        genre: 'Type',
        location: 'Location',
        roles: 'Role',
        music: 'Music',
        award: 'Recognition',
        imdb: 'IMDb',
        festival: 'Festival'
      }
    },
    projectsPage: {
      kicker: 'Projects & Services',
      heading: 'Projects & Services',
      lead: 'Photography services and the poster for Frozen Time: What If.',
      photoBannerTitle: 'Book photography or video',
      photoBannerHeading: 'Photography & Video Services',
      photoBannerDesc: 'Portraits, automotive shoots, events, TFP collaborations, and video commissions at dominikphotofficial.lt/services.html.',
      photoBannerServicesCta: 'Open services'
    },
    aboutPage: {
      kicker: 'Lithuania · 2024–2026',
      heading: 'Dominik Šuškevič',
      lead: 'Filmmaker and photographer based in Lithuania.',
      greeting: 'Hi, I am Dominik Šuškevič.',
      paragraphs: [
        'I live in Lithuania and make short films, mostly in places I know well: Šventa, Cirkliškis, and Kaunas.',
        'I started filming short videos in 2024. In 2025 I put together four short winter studies under the Winter series. In 2026 I made Frozen Time: What If, a 3-minute short drama filmed at Cirkliškis Manor.',
        'Outside of personal short films, I work on photography and video commissions. My focus is directing, cinematography, and editing.'
      ],
      disciplinesTitle: 'What I do',
      timelineTitle: 'Timeline',
      awardsTitle: 'Recognition',
      awardsLead: 'Confirmed festival recognition.',
      collabTitle: 'Working together',
      servicesLinkLabel: 'Photography & video services',
      badge: {
        kicker: 'PASS · 01',
        role: 'Director · Cinematographer · Editor',
        location: 'Lithuania',
        hint: 'Drag · Tap to flip',
        backHint: 'Tap to return',
        focusLabel: 'Focus',
        focusValue: 'Directing · Cinematography · Editing',
        emailLabel: 'Email',
        domainLabel: 'Website',
        frontAria: 'Dominik Šuškevič card, front side. Drag to swing or press to flip.',
        backAria: 'Dominik Šuškevič card, back side. Press to flip back.'
      },
      guarantees: [
        { num: '01', title: 'Author copyright', desc: 'Screenwriters and composers keep full ownership of their original work.' },
        { num: '02', title: 'Screen credit', desc: 'Full credit in opening and closing titles for every public release.' },
        { num: '03', title: 'Written agreement', desc: 'Scope, schedule, and deliverables agreed in writing before filming.' },
        { num: '04', title: 'Copies for your portfolio', desc: 'Final video files and stills shared for your own portfolio.' }
      ]
    },
    contactPage: {
      kicker: 'Contact',
      heading: 'Contact',
      lead: 'Write to me about short film collaborations, scripts, or filming commissions in Lithuania. I reply within 48 hours.',
      channelsTitle: 'Direct links',
      formTitle: 'Send a message',
      emailLabel: 'Email',
      servicesLabel: 'Services',
      removeFileAria: 'Remove file',
      roles: [
        { value: 'Screenwriter', label: 'Screenwriter' },
        { value: 'Actor', label: 'Actor / Performer' },
        { value: 'Director', label: 'Director / Co-director' },
        { value: 'Sound Designer / Composer', label: 'Sound / Composer' },
        { value: 'Crew / Producer', label: 'Crew / Producer' }
      ],
      types: [
        { value: 'Join the Film Team', label: 'Join a film project' },
        { value: 'Film Idea', label: 'Film idea' },
        { value: 'Screenplay', label: 'Screenplay' },
        { value: 'Commercial/Videography Collaboration', label: 'Video commission' },
        { value: 'Other', label: 'Other' }
      ],
      contactTypes: [
        { value: 'Email', label: 'Email' },
        { value: 'Telegram', label: 'Telegram' },
        { value: 'Instagram', label: 'Instagram' },
        { value: 'Phone / WhatsApp', label: 'Phone / WhatsApp' }
      ],
      labels: {
        name: 'Full name *',
        namePh: 'Your name',
        country: 'Country / city *',
        countryPh: 'e.g. Lithuania, Poland, France',
        role: 'Role *',
        type: 'Topic *',
        contactType: 'Preferred channel *',
        handle: 'Email or handle *',
        handlePh: 'you@example.com or @handle',
        message: 'Message *',
        messagePh: 'Write your idea, question, or link to your work...',
        file: 'Attachment (.pdf, .doc, .docx, .txt, max 25 MB)',
        dropzone: 'Click or drop a file here',
        consentPrefix: 'I agree to data processing under the',
        consentAnd: 'and',
        submit: 'Send message',
        successTitle: 'Message sent',
        successBody: 'Thanks for writing. I received your message and will reply by email or your chosen channel.',
        sendAnother: 'Send another message'
      },
      validation: {
        requiredName: 'Please enter your name.',
        requiredCountry: 'Please enter your country or city.',
        requiredHandle: 'Please enter your email or handle.',
        requiredMessage: 'Please write a short message.',
        requiredConsent: 'Please accept the privacy policy and terms.',
        fileTooBig: 'The file is larger than 25 MB.',
        fileBadType: 'Allowed formats: .pdf, .doc, .docx, .txt.',
        submitError: 'Could not send the message. Please email info@dominikphotofficial.lt directly.'
      }
    },
    sitemapPage: {
      heading: 'Sitemap',
      lead: 'All pages available in English, Lithuanian, French, Polish, and Arabic.',
      sections: {
        main: 'Pages',
        films: 'Films',
        languages: 'Languages'
      }
    },
    notFound: {
      kicker: '404',
      heading: 'This page does not exist.',
      body: 'The link may be outdated or moved.',
      cta: 'Back to home'
    },
    privacyPage: {
      kicker: 'Privacy',
      title: 'Privacy Policy',
      lead: 'How films.dominikphotofficial.lt handles messages and optional attachments.',
      updatedLabel: 'Updated',
      updatedValue: '2026',
      jurisdictionLabel: 'Jurisdiction',
      jurisdictionValue: 'Lithuania (EU GDPR)',
      indexTitle: 'Contents',
      switchLabel: 'Terms of Service',
      sideTitle: 'Data requests',
      sideDesc: 'Ask for access, edits, or deletion of your message at any time.',
      sideCta: 'Contact',
      summary: [
        { label: 'Controller', value: 'Dominik Šuškevič' },
        { label: 'Legal basis', value: 'Consent (GDPR Art. 6(1)(a))' },
        { label: 'Storage', value: 'Google Firebase (Firestore & Storage)' },
        { label: 'Retention', value: 'Up to 12 months or earlier on request' }
      ],
      clauses: [
        {
          num: '01',
          id: 'controller',
          title: 'Who handles your data',
          paragraphs: [
            'This site (films.dominikphotofficial.lt) is run by Dominik Šuškevič in Lithuania.',
            'For privacy or deletion requests, email info@dominikphotofficial.lt.'
          ]
        },
        {
          num: '02',
          id: 'collected-data',
          title: 'What data is collected',
          paragraphs: [
            'You can browse every page without an account. Data is saved only if you send the contact form.',
            'Optional analytics (Google Analytics via GTM with Consent Mode v2) stays off unless you accept it.'
          ],
          bullets: [
            'Name and country or city.',
            'Role, topic, preferred contact channel, and email or handle.',
            'Your message and any optional attachment (.pdf, .doc, .docx, .txt up to 25 MB).'
          ]
        },
        {
          num: '03',
          id: 'purpose-basis',
          title: 'Why it is used',
          paragraphs: [
            'Information is used only to reply to your message or discuss a film project or commission.'
          ]
        }
      ],
      ctaHeading: 'Questions about privacy?',
      ctaBody: 'Email info@dominikphotofficial.lt or use the contact form.',
      ctaPrimary: 'Contact',
      ctaSecondary: 'Terms of Service'
    },
    termsPage: {
      kicker: 'Terms',
      title: 'Terms of Service',
      lead: 'Basic rules for using films.dominikphotofficial.lt.',
      updatedLabel: 'Updated',
      updatedValue: '2026',
      jurisdictionLabel: 'Jurisdiction',
      jurisdictionValue: 'Lithuania',
      indexTitle: 'Contents',
      switchLabel: 'Privacy Policy',
      sideTitle: 'Questions',
      sideDesc: 'Write before republishing films, stills, or posters.',
      sideCta: 'Contact',
      summary: [
        { label: 'Operator', value: 'Dominik Šuškevič' },
        { label: 'Content', value: 'Films, stills, and posters' },
        { label: 'Submitted scripts', value: 'Author keeps 100% ownership' },
        { label: 'Contact', value: 'info@dominikphotofficial.lt' }
      ],
      clauses: [
        {
          num: '01',
          id: 'use',
          title: 'Copyright',
          paragraphs: [
            'Films, stills, and posters shown on this site belong to Dominik Šuškevič unless credited otherwise.',
            'You may share links freely, but do not re-upload files without permission.'
          ]
        },
        {
          num: '02',
          id: 'submissions',
          title: 'Scripts and ideas',
          paragraphs: [
            'Sending a script or idea does not transfer rights. You keep full ownership of your work.'
          ]
        }
      ],
      ctaHeading: 'Need permission for a still or poster?',
      ctaBody: 'Send a quick note and I will reply.',
      ctaPrimary: 'Contact',
      ctaSecondary: 'Privacy Policy'
    },
    linksPage: {
      title: 'Links — Dominik Šuškevič',
      description: 'Short films from Lithuania and latest links.',
      handle: '@films.dominikphotofficial.lt',
      bio: 'Short films from Lithuania.',
      seeAllFilms: 'See all films',
      postsLabel: 'Featured links'
    },
    collectionPage: {
      backToLinks: 'Back to links',
      watchCta: 'Film page'
    }
  },

  lt: {
    langName: 'Lietuvių',
    locale: 'lt_LT',
    langSwitchLabel: 'Kalbos pasirinkimas',
    nav: {
      home: 'Pradžia',
      filmography: 'Filmografija',
      projects: 'Projektai',
      about: 'Apie',
      contact: 'Kontaktai',
      awards: 'Įvertinimai',
      sitemap: 'Svetainės žemėlapis',
      menuBtn: 'Meniu',
      closeBtn: 'Uždaryti',
      skipToMain: 'Pereiti prie turinio'
    },
    mailto: {
      subject: 'Žinutė iš films.dominikphotofficial.lt',
      body: 'Sveiki, Dominikai,\n\nRašau dėl:\n'
    },
    hero: {
      words: ['Erdvė.', 'Šviesa.', 'Emocija.'],
      trio: 'ERDVĖ. ŠVIESA. EMOCIJA.',
      trioSpaced: 'ERDVĖ · ŠVIESA · EMOCIJA',
      roleLine: 'Režisierius · Operatorius · Montuotojas',
      practiceLine: 'Lietuva · 2024–2026',
      filmsUnit: '11 trumpų filmų · 2024–2026',
      headlineLead: 'Erdvė.',
      headlineTail: 'Šviesa. Emocija.',
      headline: 'Erdvė. Šviesa. Emocija.',
      substatement: 'Trumpi filmai, nufilmuoti Lietuvoje 2024–2026 m. Autorius – Dominik Šuškevič.',
      ctaPrimary: 'Atidaryti Frozen Time',
      ctaSecondary: 'Visi filmai',
      figCaption: 'Frozen Time: What If',
      figMeta: '2026 · Cirkliškio dvaras'
    },
    homeSelected: {
      kicker: 'Atrinkti filmai',
      headingTop: 'Atrinkti',
      headingBottom: 'darbai',
      heading: 'Atrinkti darbai',
      allWorksLink: 'Visi filmai',
      mobileTapHint: 'Braukite per filmus arba paspauskite pavadinimą.',
      roleLabel: 'Vaidmuo',
      locationYearLabel: 'Vieta · Metai',
      openPage: 'Filmo puslapis',
      watchBtn: 'Žiūrėti filmą',
      openYoutube: 'Atidaryti YouTube',
      yearCol: 'Metai',
      emptyHint: 'Pasirinkite filmą.'
    },
    homeProjects: {
      kicker: 'Paslaugos ir projektai',
      headingTop: 'Projektai ir',
      headingBottom: 'paslaugos',
      heading: 'Projektai ir paslaugos',
      ratioNote: 'Fotografijos paslaugos ir filmo „Frozen Time“ plakatas.',
      allProjectsLink: 'Visi projektai ir paslaugos'
    },
    homeAbout: {
      kicker: 'Aš',
      heading: 'Dominik Šuškevič',
      bio: 'Esu Dominik Šuškevič, kino kūrėjas ir fotografas iš Lietuvos. Trumpus vaizdo darbus pradėjau kurti 2024 m., o 2026 m. išleidau filmą „Frozen Time: What If“.',
      readProfile: 'Daugiau apie mane'
    },
    homeDisciplines: {
      kicker: 'Sritys',
      headingTop: 'Sritys',
      headingBottom: '',
      heading: 'Sritys',
      collabHeading: 'Bendradarbiavimas',
      applyCta: 'Kontaktai'
    },
    footer: {
      headline: 'Norite kartu sukurti trumpą filmą?',
      cta: 'Kontaktai',
      links: {
        recognition: 'Įvertinimai',
        sitemap: 'Svetainės žemėlapis',
        privacy: 'Privatumas',
        terms: 'Sąlygos',
        cookies: 'Slapukai'
      }
    },
    cookies: {
      regionLabel: 'Slapukų nustatymai',
      kicker: 'Privatumas',
      title: 'Slapukų nustatymai',
      summary: 'Būtinieji slapukai užtikrina svetainės veikimą. Analitika lieka išjungta, kol jos neįjungsite.',
      privacyLink: 'Privatumo politika',
      acceptAll: 'Priimti visus',
      rejectAll: 'Tik būtinieji',
      customize: 'Pasirinkti',
      save: 'Išsaugoti',
      close: 'Uždaryti',
      essentialTitle: 'Būtinieji',
      essentialStatus: 'Visada aktyvūs',
      essentialDesc: 'Išsaugo jūsų slapukų pasirinkimą ir kalbą naršyklėje.',
      analyticsTitle: 'Analitika',
      analyticsDesc: 'Padeda skaičiuoti apsilankymus per Google Analytics (Consent Mode v2).',
      analyticsToggleAria: 'Leisti analitikos slapukus'
    },
    filmographyPage: {
      kicker: 'Archyvas · 2024–2026',
      heading: 'Filmografija',
      lead: 'Trumpi filmai ir vaizdo etiudai, nufilmuoti Lietuvoje 2024–2026 m.',
      winterIntro: '„Winter“ — keturi trumpi filmai, nufilmuoti skirtingose Lietuvos vietose 2025 m.',
      filterAll: 'Visi',
      filterRoleLabel: 'Sritis',
      filterYearLabel: 'Metai',
      filterGenreLabel: 'Tipas',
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
        { key: 'all', label: 'Visi tipai' },
        { key: 'short-drama', label: 'Trumpametražė drama' },
        { key: 'visual-study', label: 'Vaizdo etiudas' }
      ],
      resetFilters: 'Rodyti visus',
      emptyTitle: 'Pagal šiuos filtrus filmų nėra.',
      emptyBody: 'Išvalykite filtrus, kad matytumėte visus darbus.',
      emptyCta: 'Kontaktai'
    },
    filmDetail: {
      backLink: 'Filmografija',
      playPrompt: 'Žiūrėti filmą',
      playVideo: 'Žiūrėti vaizdo įrašą',
      playShort: 'Žiūrėti filmą',
      openExternal: 'Atidaryti YouTube',
      openVimeo: 'Atidaryti Vimeo',
      storyHeading: 'Apie filmą',
      creditsHeading: 'Duomenys',
      stillsHeading: 'Kadrai',
      relatedHeading: 'Kiti filmai',
      awardPrefix: 'Įvertinimas',
      awardLinks: {
        imdb: 'IMDb (tt42315532)',
        youtube: 'Atidaryti YouTube',
        festival: 'FEST 2026 puslapis'
      },
      festivalLink: 'FEST 2026 puslapis',
      photoAlbumLabel: 'Ta pati vieta žiemą (nuotraukos)',
      prevWork: 'Ankstesnis',
      nextWork: 'Kitas',
      labels: {
        year: 'Metai',
        runtime: 'Trukmė',
        genre: 'Tipas',
        location: 'Vieta',
        roles: 'Vaidmuo',
        music: 'Muzika',
        award: 'Įvertinimas',
        imdb: 'IMDb',
        festival: 'Festivalis'
      }
    },
    projectsPage: {
      kicker: 'Projektai ir paslaugos',
      heading: 'Projektai ir paslaugos',
      lead: 'Fotografijos paslaugos ir filmo „Frozen Time: What If“ plakatas.',
      photoBannerTitle: 'Užsisakyti fotosesiją arba filmavimą',
      photoBannerHeading: 'Fotografijos ir video paslaugos',
      photoBannerDesc: 'Portretų, automobilių ir renginių fotosesijos, TFP ir video užsakymai svetainėje dominikphotofficial.lt/services.html.',
      photoBannerServicesCta: 'Atidaryti paslaugas'
    },
    aboutPage: {
      kicker: 'Lietuva · 2024–2026',
      heading: 'Dominik Šuškevič',
      lead: 'Kino kūrėjas ir fotografas iš Lietuvos.',
      greeting: 'Labas, aš esu Dominik Šuškevič.',
      paragraphs: [
        'Gyvenu Lietuvoje ir kuriu trumpus filmus, dažniausiai vietose, kurias gerai pažįstu: Šventoje, Cirkliškyje ir Kaune.',
        'Trumpus vaizdo darbus pradėjau filmuoti 2024 m. 2025 m. sudėjau keturis žiemos etiudus į seriją „Winter“. 2026 m. sukūriau 3 min. filmą „Frozen Time: What If“, filmuotą Cirkliškio dvare.',
        'Be autorinių filmų, dirbu su fotografijos ir video užsakymais. Mano pagrindinės sritys: režisūra, kinematografija ir montažas.'
      ],
      disciplinesTitle: 'Ką darau',
      timelineTitle: 'Laiko juosta',
      awardsTitle: 'Įvertinimai',
      awardsLead: 'Patvirtintas festivalio įvertinimas.',
      collabTitle: 'Bendradarbiavimas',
      servicesLinkLabel: 'Fotografijos ir video paslaugos',
      badge: {
        kicker: 'KORTELĖ · 01',
        role: 'Režisierius · Operatorius · Montuotojas',
        location: 'Lietuva',
        hint: 'Tempti · Apversti',
        backHint: 'Grįžti',
        focusLabel: 'Sritys',
        focusValue: 'Režisūra · Kinematografija · Montažas',
        emailLabel: 'El. paštas',
        domainLabel: 'Svetainė',
        frontAria: 'Dominik Šuškevič kortelės priekis. Tempkite arba paspauskite, kad apverstumėte.',
        backAria: 'Dominik Šuškevič kortelės kita pusė. Paspauskite, kad grįžtumėte.'
      },
      guarantees: [
        { num: '01', title: 'Autorinės teisės', desc: 'Scenaristai ir kompozitoriai išlaiko visas teises į savo kūrinius.' },
        { num: '02', title: 'Titrai', desc: 'Pilni titrai kiekviename viešame filmo rodyme.' },
        { num: '03', title: 'Rašytinis susitarimas', desc: 'Darbų apimtis ir terminai aptariami raštu prieš filmavimą.' },
        { num: '04', title: 'Kopijos portfolio', desc: 'Galutiniai vaizdo failai ir kadrai dalijami jūsų darbų rinkiniui.' }
      ]
    },
    contactPage: {
      kicker: 'Kontaktai',
      heading: 'Kontaktai',
      lead: 'Parašykite dėl bendrų trumpų filmų, scenarijų arba filmavimo Lietuvoje. Atsakau per 48 valandas.',
      channelsTitle: 'Tiesioginiai kontaktai',
      formTitle: 'Siųsti žinutę',
      emailLabel: 'El. paštas',
      servicesLabel: 'Paslaugos',
      removeFileAria: 'Pašalinti failą',
      roles: [
        { value: 'Screenwriter', label: 'Scenaristas (-ė)' },
        { value: 'Actor', label: 'Aktorius (-ė)' },
        { value: 'Director', label: 'Režisierius (-ė)' },
        { value: 'Sound Designer / Composer', label: 'Garsas / Kompozitorius' },
        { value: 'Crew / Producer', label: 'Komanda / Prodiuseris' }
      ],
      types: [
        { value: 'Join the Film Team', label: 'Prisijungti prie filmo projekto' },
        { value: 'Film Idea', label: 'Filmo idėja' },
        { value: 'Screenplay', label: 'Scenarijus' },
        { value: 'Commercial/Videography Collaboration', label: 'Filmavimo užsakymas' },
        { value: 'Other', label: 'Kita' }
      ],
      contactTypes: [
        { value: 'Email', label: 'El. paštas' },
        { value: 'Telegram', label: 'Telegram' },
        { value: 'Instagram', label: 'Instagram' },
        { value: 'Phone / WhatsApp', label: 'Telefonas / WhatsApp' }
      ],
      labels: {
        name: 'Vardas ir pavardė *',
        namePh: 'Jūsų vardas',
        country: 'Šalis / miestas *',
        countryPh: 'pvz. Lietuva, Lenkija, Prancūzija',
        role: 'Rolė *',
        type: 'Tema *',
        contactType: 'Susisiekimo būdas *',
        handle: 'El. paštas arba paskyra *',
        handlePh: 'jus@pavyzdys.lt arba @paskyra',
        message: 'Žinutė *',
        messagePh: 'Trumpai aprašykite idėją, klausimą arba įdėkite nuorodą...',
        file: 'Failas (.pdf, .doc, .docx, .txt, iki 25 MB)',
        dropzone: 'Paspauskite arba įkelkite failą čia',
        consentPrefix: 'Sutinku su duomenų tvarkymu pagal',
        consentAnd: 'ir',
        submit: 'Siųsti žinutę',
        successTitle: 'Žinutė gauta',
        successBody: 'Ačiū. Gavau jūsų žinutę ir atsakysiu el. paštu arba pasirinktu būdu.',
        sendAnother: 'Siųsti kitą žinutę'
      },
      validation: {
        requiredName: 'Įrašykite savo vardą.',
        requiredCountry: 'Įrašykite šalį arba miestą.',
        requiredHandle: 'Įrašykite el. paštą arba paskyrą.',
        requiredMessage: 'Parašykite trumpą žinutę.',
        requiredConsent: 'Pažymėkite sutikimą su privatumo politika ir sąlygomis.',
        fileTooBig: 'Failas didesnis nei 25 MB.',
        fileBadType: 'Leidžiami formatai: .pdf, .doc, .docx, .txt.',
        submitError: 'Nepavyko išsiųsti. Parašykite tiesiogiai į info@dominikphotofficial.lt.'
      }
    },
    sitemapPage: {
      heading: 'Svetainės žemėlapis',
      lead: 'Visi puslapiai anglų, lietuvių, prancūzų, lenkų ir arabų kalbomis.',
      sections: {
        main: 'Puslapiai',
        films: 'Filmai',
        languages: 'Kalbos'
      }
    },
    notFound: {
      kicker: '404',
      heading: 'Šio puslapio nėra.',
      body: 'Nuoroda galėjo pasenti arba būti perkelta.',
      cta: 'Grįžti į pradžią'
    },
    privacyPage: {
      kicker: 'Privatumas',
      title: 'Privatumo politika',
      lead: 'Kaip films.dominikphotofficial.lt tvarko kontaktų formos žinutes ir failus.',
      updatedLabel: 'Atnaujinta',
      updatedValue: '2026',
      jurisdictionLabel: 'Jurisdikcija',
      jurisdictionValue: 'Lietuva (BDAR)',
      indexTitle: 'Turinys',
      switchLabel: 'Naudojimosi sąlygos',
      sideTitle: 'Duomenų užklausos',
      sideDesc: 'Galite bet kada paprašyti prieiti prie duomenų, juos pataisyti arba ištrinti.',
      sideCta: 'Kontaktai',
      summary: [
        { label: 'Valdytojas', value: 'Dominik Šuškevič' },
        { label: 'Pagrindas', value: 'Sutikimas (BDAR 6 str. 1 d. a p.)' },
        { label: 'Saugojimas', value: 'Google Firebase (Firestore ir Storage)' },
        { label: 'Terminas', value: 'Iki 12 mėn. arba trumpiau pagal prašymą' }
      ],
      clauses: [
        {
          num: '01',
          id: 'controller',
          title: 'Kas tvarko duomenis',
          paragraphs: [
            'Svetainę films.dominikphotofficial.lt administruoja Dominik Šuškevič (Lietuva).',
            'Dėl privatumo klausimų rašykite į info@dominikphotofficial.lt.'
          ]
        },
        {
          num: '02',
          id: 'collected-data',
          title: 'Kokie duomenys renkami',
          paragraphs: [
            'Svetainę galima naršyti be paskyros. Duomenys išsaugomi tik užpildžius kontaktų formą.',
            'Analitika (Google Analytics per GTM su Consent Mode v2) įsijungia tik davus sutikimą.'
          ],
          bullets: [
            'Vardas ir šalis arba miestas.',
            'Rolė, tema, susisiekimo būdas ir el. paštas arba paskyra.',
            'Žinutė ir pasirinktinis failas (.pdf, .doc, .docx, .txt iki 25 MB).'
          ]
        },
        {
          num: '03',
          id: 'purpose-basis',
          title: 'Tikslas',
          paragraphs: [
            'Duomenys naudojami tik atsakyti į žinutę arba aptarti filmavimo projektą.'
          ]
        }
      ],
      ctaHeading: 'Turite klausimų dėl privatumo?',
      ctaBody: 'Parašykite į info@dominikphotofficial.lt arba per kontaktų formą.',
      ctaPrimary: 'Kontaktai',
      ctaSecondary: 'Naudojimosi sąlygos'
    },
    termsPage: {
      kicker: 'Sąlygos',
      title: 'Naudojimosi sąlygos',
      lead: 'Pagrindinės films.dominikphotofficial.lt naudojimosi taisyklės.',
      updatedLabel: 'Atnaujinta',
      updatedValue: '2026',
      jurisdictionLabel: 'Jurisdikcija',
      jurisdictionValue: 'Lietuva',
      indexTitle: 'Turinys',
      switchLabel: 'Privatumo politika',
      sideTitle: 'Klausimai',
      sideDesc: 'Parašykite prieš perpublikuodami filmus, kadrus ar plakatus.',
      sideCta: 'Kontaktai',
      summary: [
        { label: 'Operatorius', value: 'Dominik Šuškevič' },
        { label: 'Turinys', value: 'Filmai, kadrai ir plakatai' },
        { label: 'Scenarijai', value: 'Autorius išlaiko 100 % teisių' },
        { label: 'Kontaktas', value: 'info@dominikphotofficial.lt' }
      ],
      clauses: [
        {
          num: '01',
          id: 'use',
          title: 'Autorinės teisės',
          paragraphs: [
            'Svetainės filmai, kadrai ir plakatai priklauso Dominik Šuškevič, jei nenurodyta kitaip.',
            'Nuorodomis galite dalintis laisvai, bet failų neįkelkite iš naujo be leidimo.'
          ]
        },
        {
          num: '02',
          id: 'submissions',
          title: 'Scenarijai ir idėjos',
          paragraphs: [
            'Atsiųstas scenarijus ar idėja neperduoda teisių. Autorystė lieka jūsų.'
          ]
        }
      ],
      ctaHeading: 'Reikia leidimo kadrui ar plakatui?',
      ctaBody: 'Parašykite trumpą žinutę ir atsakysiu.',
      ctaPrimary: 'Kontaktai',
      ctaSecondary: 'Privatumo politika'
    },
    linksPage: {
      title: 'Nuorodos — Dominik Šuškevič',
      description: 'Trumpi filmai iš Lietuvos ir naujausios nuorodos.',
      handle: '@films.dominikphotofficial.lt',
      bio: 'Trumpi filmai iš Lietuvos.',
      seeAllFilms: 'Visi filmai',
      postsLabel: 'Nuorodos'
    },
    collectionPage: {
      backToLinks: 'Atgal į nuorodas',
      watchCta: 'Filmo puslapis'
    }
  },

  fr: {
    langName: 'Français',
    locale: 'fr_FR',
    langSwitchLabel: 'Choix de la langue',
    nav: {
      home: 'Accueil',
      filmography: 'Filmographie',
      projects: 'Projets',
      about: 'À propos',
      contact: 'Contact',
      awards: 'Distinctions',
      sitemap: 'Plan du site',
      menuBtn: 'Menu',
      closeBtn: 'Fermer',
      skipToMain: 'Aller au contenu principal'
    },
    mailto: {
      subject: 'Message depuis films.dominikphotofficial.lt',
      body: 'Bonjour Dominik,\n\nJe vous écris au sujet de :\n'
    },
    hero: {
      words: ['Espace.', 'Lumière.', 'Émotion.'],
      trio: 'ESPACE. LUMIÈRE. ÉMOTION.',
      trioSpaced: 'ESPACE · LUMIÈRE · ÉMOTION',
      roleLine: 'Réalisateur · Chef opérateur · Monteur',
      practiceLine: 'Lituanie · 2024–2026',
      filmsUnit: '11 courts métrages · 2024–2026',
      headlineLead: 'Espace.',
      headlineTail: 'Lumière. Émotion.',
      headline: 'Espace. Lumière. Émotion.',
      substatement: 'Courts métrages de Dominik Šuškevič, tournés en Lituanie entre 2024 et 2026.',
      ctaPrimary: 'Ouvrir Frozen Time',
      ctaSecondary: 'Tous les films',
      figCaption: 'Frozen Time: What If',
      figMeta: '2026 · Manoir de Cirkliškis'
    },
    homeSelected: {
      kicker: 'Sélection de films',
      headingTop: 'Œuvres',
      headingBottom: 'choisies',
      heading: 'Œuvres choisies',
      allWorksLink: 'Voir tous les films',
      mobileTapHint: 'Faites glisser ou touchez un titre.',
      roleLabel: 'Rôle',
      locationYearLabel: 'Lieu · Année',
      openPage: 'Fiche du film',
      watchBtn: 'Voir le film',
      openYoutube: 'Ouvrir sur YouTube',
      yearCol: 'Année',
      emptyHint: 'Sélectionnez un film pour ouvrir sa fiche.'
    },
    homeProjects: {
      kicker: 'Services et projets',
      headingTop: 'Projets et',
      headingBottom: 'services',
      heading: 'Projets et services',
      ratioNote: 'Services photographiques et affiche du film Frozen Time.',
      allProjectsLink: 'Tous les projets et services'
    },
    homeAbout: {
      kicker: 'Moi',
      heading: 'Dominik Šuškevič',
      bio: 'Je suis Dominik Šuškevič, réalisateur et photographe en Lituanie. J’ai commencé à tourner de courtes vidéos en 2024 et j’ai sorti Frozen Time: What If en 2026.',
      readProfile: 'En savoir plus'
    },
    homeDisciplines: {
      kicker: 'Disciplines',
      headingTop: 'Disciplines',
      headingBottom: '',
      heading: 'Disciplines',
      collabHeading: 'Collaborer',
      applyCta: 'Contact'
    },
    footer: {
      headline: 'Envie de faire un court métrage ensemble ?',
      cta: 'Contact',
      links: {
        recognition: 'Distinctions',
        sitemap: 'Plan du site',
        privacy: 'Confidentialité',
        terms: 'Conditions',
        cookies: 'Cookies'
      }
    },
    cookies: {
      regionLabel: 'Préférences de cookies',
      kicker: 'Confidentialité',
      title: 'Préférences de cookies',
      summary: 'Le stockage essentiel permet au site de fonctionner. Les statistiques restent désactivées sans votre accord.',
      privacyLink: 'Politique de confidentialité',
      acceptAll: 'Tout accepter',
      rejectAll: 'Essentiel uniquement',
      customize: 'Personnaliser',
      save: 'Enregistrer',
      close: 'Fermer',
      essentialTitle: 'Essentiels',
      essentialStatus: 'Toujours actifs',
      essentialDesc: 'Enregistre votre choix de cookies et la langue sélectionnée.',
      analyticsTitle: 'Statistiques',
      analyticsDesc: 'Permet de mesurer les visites via Google Analytics (Consent Mode v2).',
      analyticsToggleAria: 'Autoriser les cookies statistiques'
    },
    filmographyPage: {
      kicker: 'Archives · 2024–2026',
      heading: 'Filmographie',
      lead: 'Courts métrages et études visuelles réalisés en Lituanie de 2024 à 2026.',
      winterIntro: 'Winter regroupe quatre courts métrages tournés dans différents lieux de Lituanie en 2025.',
      filterAll: 'Tous',
      filterRoleLabel: 'Discipline',
      filterYearLabel: 'Année',
      filterGenreLabel: 'Type',
      filters: [
        { key: 'all', label: 'Tous' },
        { key: 'directing', label: 'Réalisation' },
        { key: 'cinematography', label: 'Image' },
        { key: 'editing', label: 'Montage' }
      ],
      yearFilters: [
        { key: 'all', label: 'Toutes années' },
        { key: '2026', label: '2026' },
        { key: '2025', label: '2025' },
        { key: '2024', label: '2024' }
      ],
      genreFilters: [
        { key: 'all', label: 'Tous types' },
        { key: 'short-drama', label: 'Court drame' },
        { key: 'visual-study', label: 'Étude visuelle' }
      ],
      resetFilters: 'Tout afficher',
      emptyTitle: 'Aucun film ne correspond à ces filtres.',
      emptyBody: 'Réinitialisez les filtres pour tout voir.',
      emptyCta: 'Contact'
    },
    filmDetail: {
      backLink: 'Filmographie',
      playPrompt: 'Voir le film',
      playVideo: 'Voir la vidéo',
      playShort: 'Voir le film',
      openExternal: 'Ouvrir sur YouTube',
      openVimeo: 'Ouvrir sur Vimeo',
      storyHeading: 'À propos du film',
      creditsHeading: 'Détails',
      stillsHeading: 'Images',
      relatedHeading: 'Autres films',
      awardPrefix: 'Distinction',
      awardLinks: {
        imdb: 'IMDb (tt42315532)',
        youtube: 'Ouvrir sur YouTube',
        festival: 'Page FEST 2026'
      },
      festivalLink: 'Page FEST 2026',
      photoAlbumLabel: 'Voir le même lieu en hiver',
      prevWork: 'Précédent',
      nextWork: 'Suivant',
      labels: {
        year: 'Année',
        runtime: 'Durée',
        genre: 'Type',
        location: 'Lieu',
        roles: 'Rôle',
        music: 'Musique',
        award: 'Distinction',
        imdb: 'IMDb',
        festival: 'Festival'
      }
    },
    projectsPage: {
      kicker: 'Projets et services',
      heading: 'Projets et services',
      lead: 'Services photographiques et affiche du film Frozen Time: What If.',
      photoBannerTitle: 'Réserver une séance photo ou vidéo',
      photoBannerHeading: 'Services photo et vidéo',
      photoBannerDesc: 'Portraits, photo automobile, événements, TFP et commandes vidéo sur dominikphotofficial.lt/services.html.',
      photoBannerServicesCta: 'Voir les services'
    },
    aboutPage: {
      kicker: 'Lituanie · 2024–2026',
      heading: 'Dominik Šuškevič',
      lead: 'Réalisateur et photographe basé en Lituanie.',
      greeting: 'Bonjour, je suis Dominik Šuškevič.',
      paragraphs: [
        'Je vis en Lituanie et réalise des courts métrages, surtout dans des lieux que je connais bien : Šventa, Cirkliškis et Kaunas.',
        'J’ai commencé à filmer en 2024. En 2025 j’ai réuni quatre courtes études d’hiver dans la série Winter. En 2026 j’ai réalisé Frozen Time: What If, un court métrage de 3 minutes tourné au manoir de Cirkliškis.',
        'À côté de mes films personnels, je propose des services de photo et vidéo. Je travaille surtout en réalisation, image et montage.'
      ],
      disciplinesTitle: 'Ce que je fais',
      timelineTitle: 'Parcours',
      awardsTitle: 'Distinctions',
      awardsLead: 'Distinction de festival confirmée.',
      collabTitle: 'Collaborer',
      servicesLinkLabel: 'Services photo et vidéo',
      badge: {
        kicker: 'CARTE · 01',
        role: 'Réalisateur · Image · Montage',
        location: 'Lituanie',
        hint: 'Glisser · Retourner',
        backHint: 'Revenir',
        focusLabel: 'Axes',
        focusValue: 'Réalisation · Image · Montage',
        emailLabel: 'E-mail',
        domainLabel: 'Site web',
        frontAria: 'Carte de Dominik Šuškevič, recto. Glissez ou touchez pour retourner.',
        backAria: 'Carte de Dominik Šuškevič, verso. Touchez pour revenir.'
      },
      guarantees: [
        { num: '01', title: 'Droits d’auteur', desc: 'Les scénaristes et compositeurs gardent tous les droits sur leurs œuvres.' },
        { num: '02', title: 'Crédit à l’écran', desc: 'Mention complète au générique pour chaque diffusion publique.' },
        { num: '03', title: 'Accord écrit', desc: 'Contenu, calendrier et livrables définis par écrit avant le tournage.' },
        { num: '04', title: 'Fichiers pour portfolio', desc: 'Versions finales et images partagées pour votre portfolio.' }
      ]
    },
    contactPage: {
      kicker: 'Contact',
      heading: 'Contact',
      lead: 'Écrivez-moi pour collaborer sur un court métrage, proposer un scénario ou commander un tournage en Lituanie. Réponse sous 48 heures.',
      channelsTitle: 'Contacts directs',
      formTitle: 'Envoyer un message',
      emailLabel: 'E-mail',
      servicesLabel: 'Services',
      removeFileAria: 'Supprimer le fichier',
      roles: [
        { value: 'Screenwriter', label: 'Scénariste' },
        { value: 'Actor', label: 'Acteur / Actrice' },
        { value: 'Director', label: 'Réalisateur / Coréalisateur' },
        { value: 'Sound Designer / Composer', label: 'Son / Compositeur' },
        { value: 'Crew / Producer', label: 'Équipe / Producteur' }
      ],
      types: [
        { value: 'Join the Film Team', label: 'Rejoindre un projet' },
        { value: 'Film Idea', label: 'Idée de film' },
        { value: 'Screenplay', label: 'Scénario' },
        { value: 'Commercial/Videography Collaboration', label: 'Commande vidéo' },
        { value: 'Other', label: 'Autre' }
      ],
      contactTypes: [
        { value: 'Email', label: 'E-mail' },
        { value: 'Telegram', label: 'Telegram' },
        { value: 'Instagram', label: 'Instagram' },
        { value: 'Phone / WhatsApp', label: 'Téléphone / WhatsApp' }
      ],
      labels: {
        name: 'Nom complet *',
        namePh: 'Votre nom',
        country: 'Pays / ville *',
        countryPh: 'ex. France, Lituanie, Pologne',
        role: 'Rôle *',
        type: 'Sujet *',
        contactType: 'Canal préféré *',
        handle: 'E-mail ou pseudo *',
        handlePh: 'vous@exemple.fr ou @pseudo',
        message: 'Message *',
        messagePh: 'Décrivez brièvement votre idée, question ou ajoutez un lien...',
        file: 'Pièce jointe (.pdf, .doc, .docx, .txt, max 25 Mo)',
        dropzone: 'Cliquez ou déposez un fichier ici',
        consentPrefix: 'J’accepte le traitement des données selon la',
        consentAnd: 'et les',
        submit: 'Envoyer',
        successTitle: 'Message reçu',
        successBody: 'Merci. Votre message est bien arrivé et je vous répondrai bientôt.',
        sendAnother: 'Envoyer un autre message'
      },
      validation: {
        requiredName: 'Veuillez indiquer votre nom.',
        requiredCountry: 'Veuillez indiquer votre pays ou ville.',
        requiredHandle: 'Veuillez indiquer votre e-mail ou pseudo.',
        requiredMessage: 'Veuillez écrire un court message.',
        requiredConsent: 'Veuillez accepter la politique de confidentialité et les conditions.',
        fileTooBig: 'Le fichier dépasse 25 Mo.',
        fileBadType: 'Formats acceptés : .pdf, .doc, .docx, .txt.',
        submitError: 'Envoi impossible. Écrivez directement à info@dominikphotofficial.lt.'
      }
    },
    sitemapPage: {
      heading: 'Plan du site',
      lead: 'Toutes les pages en anglais, lituanien, français, polonais et arabe.',
      sections: {
        main: 'Pages',
        films: 'Films',
        languages: 'Langues'
      }
    },
    notFound: {
      kicker: '404',
      heading: 'Cette page n’existe pas.',
      body: 'Le lien est peut-être déplacé ou obsolète.',
      cta: 'Retour à l’accueil'
    },
    privacyPage: {
      kicker: 'Confidentialité',
      title: 'Politique de confidentialité',
      lead: 'Comment films.dominikphotofficial.lt traite les messages du formulaire et les pièces jointes.',
      updatedLabel: 'Mise à jour',
      updatedValue: '2026',
      jurisdictionLabel: 'Juridiction',
      jurisdictionValue: 'Lituanie (RGPD)',
      indexTitle: 'Sommaire',
      switchLabel: 'Conditions d’utilisation',
      sideTitle: 'Demandes liées aux données',
      sideDesc: 'Demandez l’accès, la correction ou la suppression de vos données à tout moment.',
      sideCta: 'Contact',
      summary: [
        { label: 'Responsable', value: 'Dominik Šuškevič' },
        { label: 'Base légale', value: 'Consentement (RGPD Art. 6(1)(a))' },
        { label: 'Stockage', value: 'Google Firebase (Firestore & Storage)' },
        { label: 'Conservation', value: 'Jusqu’à 12 mois ou moins sur demande' }
      ],
      clauses: [
        {
          num: '01',
          id: 'controller',
          title: 'Responsable du traitement',
          paragraphs: [
            'Ce site (films.dominikphotofficial.lt) est géré par Dominik Šuškevič en Lituanie.',
            'Pour toute demande liée à vos données, écrivez à info@dominikphotofficial.lt.'
          ]
        },
        {
          num: '02',
          id: 'collected-data',
          title: 'Données collectées',
          paragraphs: [
            'Vous pouvez consulter le site sans compte. Les données ne sont enregistrées que si vous utilisez le formulaire.',
            'Les statistiques optionnelles (Google Analytics via GTM avec Consent Mode v2) restent inactives sans votre accord.'
          ],
          bullets: [
            'Nom et pays ou ville.',
            'Rôle, sujet, canal de contact et e-mail ou pseudo.',
            'Message et pièce jointe optionnelle (.pdf, .doc, .docx, .txt jusqu’à 25 Mo).'
          ]
        },
        {
          num: '03',
          id: 'purpose-basis',
          title: 'Utilisation',
          paragraphs: [
            'Ces informations servent uniquement à répondre à votre message ou à préparer un projet.'
          ]
        }
      ],
      ctaHeading: 'Questions sur la confidentialité ?',
      ctaBody: 'Écrivez à info@dominikphotofficial.lt ou utilisez le formulaire.',
      ctaPrimary: 'Contact',
      ctaSecondary: 'Conditions d’utilisation'
    },
    termsPage: {
      kicker: 'Conditions',
      title: 'Conditions d’utilisation',
      lead: 'Règles de base pour l’utilisation de films.dominikphotofficial.lt.',
      updatedLabel: 'Mise à jour',
      updatedValue: '2026',
      jurisdictionLabel: 'Juridiction',
      jurisdictionValue: 'Lituanie',
      indexTitle: 'Sommaire',
      switchLabel: 'Politique de confidentialité',
      sideTitle: 'Questions',
      sideDesc: 'Écrivez avant de republier un film, une image ou une affiche.',
      sideCta: 'Contact',
      summary: [
        { label: 'Éditeur', value: 'Dominik Šuškevič' },
        { label: 'Contenu', value: 'Films, images et affiches' },
        { label: 'Scénarios envoyés', value: 'L’auteur garde 100 % des droits' },
        { label: 'Contact', value: 'info@dominikphotofficial.lt' }
      ],
      clauses: [
        {
          num: '01',
          id: 'use',
          title: 'Droits d’auteur',
          paragraphs: [
            'Les films, images et affiches appartiennent à Dominik Šuškevič sauf mention contraire.',
            'Vous pouvez partager les liens librement, mais pas republier les fichiers sans accord.'
          ]
        },
        {
          num: '02',
          id: 'submissions',
          title: 'Scénarios et idées',
          paragraphs: [
            'Envoyer un scénario ou une idée ne transfère aucun droit. Vous restez propriétaire de votre texte.'
          ]
        }
      ],
      ctaHeading: 'Besoin d’une image ou affiche ?',
      ctaBody: 'Envoyez un message et je vous répondrai.',
      ctaPrimary: 'Contact',
      ctaSecondary: 'Politique de confidentialité'
    },
    linksPage: {
      title: 'Liens — Dominik Šuškevič',
      description: 'Courts métrages de Lituanie et liens récents.',
      handle: '@films.dominikphotofficial.lt',
      bio: 'Courts métrages de Lituanie.',
      seeAllFilms: 'Voir tous les films',
      postsLabel: 'Liens'
    },
    collectionPage: {
      backToLinks: 'Retour aux liens',
      watchCta: 'Fiche du film'
    }
  },

  pl: {
    langName: 'Polski',
    locale: 'pl_PL',
    langSwitchLabel: 'Wybór języka',
    nav: {
      home: 'Start',
      filmography: 'Filmografia',
      projects: 'Projekty',
      about: 'O mnie',
      contact: 'Kontakt',
      awards: 'Wyróżnienia',
      sitemap: 'Mapa strony',
      menuBtn: 'Menu',
      closeBtn: 'Zamknij',
      skipToMain: 'Przejdź do treści'
    },
    mailto: {
      subject: 'Wiadomość z films.dominikphotofficial.lt',
      body: 'Cześć, Dominiku,\n\nPiszę w sprawie:\n'
    },
    hero: {
      words: ['Przestrzeń.', 'Światło.', 'Emocje.'],
      trio: 'PRZESTRZEŃ. ŚWIATŁO. EMOCJE.',
      trioSpaced: 'PRZESTRZEŃ · ŚWIATŁO · EMOCJE',
      roleLine: 'Reżyser · Operator · Montażysta',
      practiceLine: 'Litwa · 2024–2026',
      filmsUnit: '11 krótkich filmów · 2024–2026',
      headlineLead: 'Przestrzeń.',
      headlineTail: 'Światło. Emocje.',
      headline: 'Przestrzeń. Światło. Emocje.',
      substatement: 'Krótkie filmy Dominika Šuškeviča nakręcone na Litwie w latach 2024–2026.',
      ctaPrimary: 'Otwórz Frozen Time',
      ctaSecondary: 'Wszystkie filmy',
      figCaption: 'Frozen Time: What If',
      figMeta: '2026 · Dwór w Cirkliškis'
    },
    homeSelected: {
      kicker: 'Wybrane filmy',
      headingTop: 'Wybrane',
      headingBottom: 'filmy',
      heading: 'Wybrane filmy',
      allWorksLink: 'Zobacz wszystkie filmy',
      mobileTapHint: 'Przesuwaj filmy albo kliknij tytuł.',
      roleLabel: 'Rola',
      locationYearLabel: 'Miejsce · Rok',
      openPage: 'Strona filmu',
      watchBtn: 'Obejrzyj film',
      openYoutube: 'Otwórz na YouTube',
      yearCol: 'Rok',
      emptyHint: 'Wybierz film, aby otworzyć jego stronę.'
    },
    homeProjects: {
      kicker: 'Usługi i projekty',
      headingTop: 'Projekty i',
      headingBottom: 'usługi',
      heading: 'Projekty i usługi',
      ratioNote: 'Usługi fotograficzne oraz plakat filmu Frozen Time.',
      allProjectsLink: 'Wszystkie projekty i usługi'
    },
    homeAbout: {
      kicker: 'Ja',
      heading: 'Dominik Šuškevič',
      bio: 'Nazywam się Dominik Šuškevič. Jestem twórcą filmowym i fotografem z Litwy. Pierwsze krótkie filmy zacząłem nagrywać w 2024 roku, a w 2026 roku wydałem Frozen Time: What If.',
      readProfile: 'Więcej o mnie'
    },
    homeDisciplines: {
      kicker: 'Dziedziny',
      headingTop: 'Dziedziny',
      headingBottom: '',
      heading: 'Dziedziny',
      collabHeading: 'Współpraca',
      applyCta: 'Kontakt'
    },
    footer: {
      headline: 'Chcesz zrobić krótki film razem?',
      cta: 'Kontakt',
      links: {
        recognition: 'Wyróżnienia',
        sitemap: 'Mapa strony',
        privacy: 'Prywatność',
        terms: 'Regulamin',
        cookies: 'Pliki cookie'
      }
    },
    cookies: {
      regionLabel: 'Ustawienia plików cookie',
      kicker: 'Prywatność',
      title: 'Ustawienia plików cookie',
      summary: 'Niezbędne dane pozwalają stronie działać. Statystyki pozostają wyłączone, dopóki się na nie nie zgodzisz.',
      privacyLink: 'Polityka prywatności',
      acceptAll: 'Akceptuj wszystko',
      rejectAll: 'Tylko niezbędne',
      customize: 'Dostosuj',
      save: 'Zapisz',
      close: 'Zamknij',
      essentialTitle: 'Niezbędne',
      essentialStatus: 'Zawsze aktywne',
      essentialDesc: 'Zapisuje wybór plików cookie i język w przeglądarce.',
      analyticsTitle: 'Statystyki',
      analyticsDesc: 'Pomaga liczyć odwiedziny przez Google Analytics (Consent Mode v2).',
      analyticsToggleAria: 'Zezwól na pliki cookie statystyk'
    },
    filmographyPage: {
      kicker: 'Archiwum · 2024–2026',
      heading: 'Filmografia',
      lead: 'Krótkie filmy i etiudy wizualne zrealizowane na Litwie w latach 2024–2026.',
      winterIntro: 'Winter to cztery krótkie filmy nakręcone w różnych miejscach na Litwie w 2025 roku.',
      filterAll: 'Wszystkie',
      filterRoleLabel: 'Dziedzina',
      filterYearLabel: 'Rok',
      filterGenreLabel: 'Typ',
      filters: [
        { key: 'all', label: 'Wszystkie' },
        { key: 'directing', label: 'Reżyseria' },
        { key: 'cinematography', label: 'Zdjęcia' },
        { key: 'editing', label: 'Montaż' }
      ],
      yearFilters: [
        { key: 'all', label: 'Wszystkie lata' },
        { key: '2026', label: '2026' },
        { key: '2025', label: '2025' },
        { key: '2024', label: '2024' }
      ],
      genreFilters: [
        { key: 'all', label: 'Wszystkie typy' },
        { key: 'short-drama', label: 'Krótki dramat' },
        { key: 'visual-study', label: 'Etiuda wizualna' }
      ],
      resetFilters: 'Pokaż wszystkie',
      emptyTitle: 'Brak filmów pasujących do tych filtrów.',
      emptyBody: 'Wyczyść filtry, aby zobaczyć wszystkie filmy.',
      emptyCta: 'Kontakt'
    },
    filmDetail: {
      backLink: 'Filmografia',
      playPrompt: 'Obejrzyj film',
      playVideo: 'Obejrzyj wideo',
      playShort: 'Obejrzyj film',
      openExternal: 'Otwórz na YouTube',
      openVimeo: 'Otwórz na Vimeo',
      storyHeading: 'O filmie',
      creditsHeading: 'Szczegóły',
      stillsHeading: 'Kadry',
      relatedHeading: 'Więcej filmów',
      awardPrefix: 'Wyróżnienie',
      awardLinks: {
        imdb: 'IMDb (tt42315532)',
        youtube: 'Otwórz na YouTube',
        festival: 'Strona FEST 2026'
      },
      festivalLink: 'Strona FEST 2026',
      photoAlbumLabel: 'Zobacz to samo miejsce zimą',
      prevWork: 'Poprzedni',
      nextWork: 'Następny',
      labels: {
        year: 'Rok',
        runtime: 'Czas',
        genre: 'Typ',
        location: 'Miejsce',
        roles: 'Rola',
        music: 'Muzyka',
        award: 'Wyróżnienie',
        imdb: 'IMDb',
        festival: 'Festiwal'
      }
    },
    projectsPage: {
      kicker: 'Projekty i usługi',
      heading: 'Projekty i usługi',
      lead: 'Usługi fotograficzne oraz plakat filmu Frozen Time: What If.',
      photoBannerTitle: 'Zamów zdjęcia lub wideo',
      photoBannerHeading: 'Usługi fotograficzne i wideo',
      photoBannerDesc: 'Portrety, sesje motoryzacyjne, wydarzenia, współpraca TFP i zlecenia wideo na dominikphotofficial.lt/services.html.',
      photoBannerServicesCta: 'Otwórz usługi'
    },
    aboutPage: {
      kicker: 'Litwa · 2024–2026',
      heading: 'Dominik Šuškevič',
      lead: 'Twórca filmowy i fotograf mieszkający na Litwie.',
      greeting: 'Cześć, jestem Dominik Šuškevič.',
      paragraphs: [
        'Mieszkam na Litwie i robię krótkie filmy, głównie w miejscach, które dobrze znam: w miejscowościach Šventa, Cirkliškis i w Kownie.',
        'Zacząłem filmować w 2024 roku. W 2025 roku zebrałem cztery zimowe etiudy w serii Winter. W 2026 roku zrealizowałem 3-minutowy film Frozen Time: What If we dworze w Cirkliškis.',
        'Poza własnymi filmami wykonuję zlecenia fotograficzne i wideo. Najbardziej interesują mnie reżyseria, zdjęcia i montaż.'
      ],
      disciplinesTitle: 'Czym się zajmuję',
      timelineTitle: 'Oś czasu',
      awardsTitle: 'Wyróżnienia',
      awardsLead: 'Potwierdzone wyróżnienie festiwalowe.',
      collabTitle: 'Współpraca',
      servicesLinkLabel: 'Usługi fotograficzne i wideo',
      badge: {
        kicker: 'KARTA · 01',
        role: 'Reżyser · Operator · Montażysta',
        location: 'Litwa',
        hint: 'Przeciągnij · Obróć',
        backHint: 'Wróć',
        focusLabel: 'Zakres',
        focusValue: 'Reżyseria · Zdjęcia · Montaż',
        emailLabel: 'E-mail',
        domainLabel: 'Strona',
        frontAria: 'Karta Dominika Šuškeviča, przód. Przeciągnij lub kliknij, aby obrócić.',
        backAria: 'Karta Dominika Šuškeviča, tył. Kliknij, aby wrócić.'
      },
      guarantees: [
        { num: '01', title: 'Prawa autorskie', desc: 'Scenarzyści i kompozytorzy zachowują pełne prawa do swoich prac.' },
        { num: '02', title: 'Napisy końcowe', desc: 'Pełne wymienienie w napisach przy każdym publicznym pokazie.' },
        { num: '03', title: 'Umowa na piśmie', desc: 'Zakres, terminy i materiały ustalamy pisemnie przed zdjęciami.' },
        { num: '04', title: 'Pliki do portfolio', desc: 'Gotowe pliki wideo i kadry udostępniam do Twojego portfolio.' }
      ]
    },
    contactPage: {
      kicker: 'Kontakt',
      heading: 'Kontakt',
      lead: 'Napisz w sprawie wspólnego krótkiego filmu, scenariusza albo nagrań na Litwie. Odpowiadam w ciągu 48 godzin.',
      channelsTitle: 'Bezpośrednie kontakty',
      formTitle: 'Wyślij wiadomość',
      emailLabel: 'E-mail',
      servicesLabel: 'Usługi',
      removeFileAria: 'Usuń plik',
      roles: [
        { value: 'Screenwriter', label: 'Scenarzysta / Scenarzystka' },
        { value: 'Actor', label: 'Aktor / Aktorka' },
        { value: 'Director', label: 'Reżyser / Współreżyser' },
        { value: 'Sound Designer / Composer', label: 'Dźwięk / Kompozytor' },
        { value: 'Crew / Producer', label: 'Ekipa / Producent' }
      ],
      types: [
        { value: 'Join the Film Team', label: 'Dołącz do projektu' },
        { value: 'Film Idea', label: 'Pomysł na film' },
        { value: 'Screenplay', label: 'Scenariusz' },
        { value: 'Commercial/Videography Collaboration', label: 'Zlecenie wideo' },
        { value: 'Other', label: 'Inne' }
      ],
      contactTypes: [
        { value: 'Email', label: 'E-mail' },
        { value: 'Telegram', label: 'Telegram' },
        { value: 'Instagram', label: 'Instagram' },
        { value: 'Phone / WhatsApp', label: 'Telefon / WhatsApp' }
      ],
      labels: {
        name: 'Imię i nazwisko *',
        namePh: 'Twoje imię',
        country: 'Kraj / miasto *',
        countryPh: 'np. Polska, Litwa, Francja',
        role: 'Rola *',
        type: 'Temat *',
        contactType: 'Preferowany kontakt *',
        handle: 'E-mail lub profil *',
        handlePh: 'ty@przyklad.pl lub @profil',
        message: 'Wiadomość *',
        messagePh: 'Opisz krótko pomysł, pytanie lub wklej link...',
        file: 'Załącznik (.pdf, .doc, .docx, .txt, maks. 25 MB)',
        dropzone: 'Kliknij lub upuść plik tutaj',
        consentPrefix: 'Zgadzam się na przetwarzanie danych zgodnie z',
        consentAnd: 'i',
        submit: 'Wyślij',
        successTitle: 'Wiadomość dotarła',
        successBody: 'Dziękuję. Otrzymałem Twoją wiadomość i odpowiem najszybciej, jak to możliwe.',
        sendAnother: 'Wyślij kolejną wiadomość'
      },
      validation: {
        requiredName: 'Podaj swoje imię.',
        requiredCountry: 'Podaj kraj lub miasto.',
        requiredHandle: 'Podaj adres e-mail lub profil.',
        requiredMessage: 'Napisz krótką wiadomość.',
        requiredConsent: 'Zaakceptuj politykę prywatności i regulamin.',
        fileTooBig: 'Plik przekracza 25 MB.',
        fileBadType: 'Dozwolone formaty: .pdf, .doc, .docx, .txt.',
        submitError: 'Nie udało się wysłać wiadomości. Napisz bezpośrednio na info@dominikphotofficial.lt.'
      }
    },
    sitemapPage: {
      heading: 'Mapa strony',
      lead: 'Wszystkie strony po angielsku, litewsku, francusku, polsku i arabsku.',
      sections: {
        main: 'Strony',
        films: 'Filmy',
        languages: 'Języki'
      }
    },
    notFound: {
      kicker: '404',
      heading: 'Nie ma takiej strony.',
      body: 'Link mógł się zmienić albo zostać usunięty.',
      cta: 'Wróć na stronę główną'
    },
    privacyPage: {
      kicker: 'Prywatność',
      title: 'Polityka prywatności',
      lead: 'Jak films.dominikphotofficial.lt obsługuje wiadomości i załączniki z formularza.',
      updatedLabel: 'Aktualizacja',
      updatedValue: '2026',
      jurisdictionLabel: 'Jurysdykcja',
      jurisdictionValue: 'Litwa (RODO)',
      indexTitle: 'Spis treści',
      switchLabel: 'Regulamin',
      sideTitle: 'Żądania dotyczące danych',
      sideDesc: 'Możesz w każdej chwili poprosić o wgląd, poprawę lub usunięcie swoich danych.',
      sideCta: 'Kontakt',
      summary: [
        { label: 'Administrator', value: 'Dominik Šuškevič' },
        { label: 'Podstawa prawna', value: 'Zgoda (RODO art. 6 ust. 1 lit. a)' },
        { label: 'Przechowywanie', value: 'Google Firebase (Firestore i Storage)' },
        { label: 'Okres', value: 'Do 12 miesięcy lub krócej na żądanie' }
      ],
      clauses: [
        {
          num: '01',
          id: 'controller',
          title: 'Kto przetwarza dane',
          paragraphs: [
            'Stronę films.dominikphotofficial.lt prowadzi Dominik Šuškevič na Litwie.',
            'W sprawach prywatności napisz na info@dominikphotofficial.lt.'
          ]
        },
        {
          num: '02',
          id: 'collected-data',
          title: 'Jakie dane są zbierane',
          paragraphs: [
            'Stronę możesz przeglądać bez konta. Dane zapisywane są tylko po wysłaniu formularza kontaktowego.',
            'Statystyki (Google Analytics przez GTM z Consent Mode v2) pozostają wyłączone bez Twojej zgody.'
          ],
          bullets: [
            'Imię oraz kraj lub miasto.',
            'Rola, temat, preferowany kanał kontaktu i e-mail lub profil.',
            'Wiadomość oraz opcjonalny załącznik (.pdf, .doc, .docx, .txt do 25 MB).'
          ]
        },
        {
          num: '03',
          id: 'purpose-basis',
          title: 'Cel użycia',
          paragraphs: [
            'Dane służą wyłącznie do odpowiedzi na wiadomość albo rozmowy o projekcie.'
          ]
        }
      ],
      ctaHeading: 'Pytania o prywatność?',
      ctaBody: 'Napisz na info@dominikphotofficial.lt albo skorzystaj z formularza.',
      ctaPrimary: 'Kontakt',
      ctaSecondary: 'Regulamin'
    },
    termsPage: {
      kicker: 'Regulamin',
      title: 'Regulamin',
      lead: 'Podstawowe zasady korzystania ze strony films.dominikphotofficial.lt.',
      updatedLabel: 'Aktualizacja',
      updatedValue: '2026',
      jurisdictionLabel: 'Jurysdykcja',
      jurisdictionValue: 'Litwa',
      indexTitle: 'Spis treści',
      switchLabel: 'Polityka prywatności',
      sideTitle: 'Pytania',
      sideDesc: 'Napisz przed ponownym publikowaniem filmów, kadrów lub plakatów.',
      sideCta: 'Kontakt',
      summary: [
        { label: 'Operator', value: 'Dominik Šuškevič' },
        { label: 'Treści', value: 'Filmy, kadry i plakaty' },
        { label: 'Nadesłane scenariusze', value: 'Autor zachowuje 100% praw' },
        { label: 'Kontakt', value: 'info@dominikphotofficial.lt' }
      ],
      clauses: [
        {
          num: '01',
          id: 'use',
          title: 'Prawa autorskie',
          paragraphs: [
            'Filmy, kadry i plakaty należą do Dominika Šuškeviča, chyba że wskazano inaczej.',
            'Linki możesz udostępniać bez ograniczeń, ale nie publikuj plików ponownie bez zgody.'
          ]
        },
        {
          num: '02',
          id: 'submissions',
          title: 'Scenariusze i pomysły',
          paragraphs: [
            'Przesłanie scenariusza lub pomysłu nie przenosi praw. Właścicielem pozostaje autor.'
          ]
        }
      ],
      ctaHeading: 'Potrzebujesz kadru lub plakatu?',
      ctaBody: 'Napisz krótką wiadomość, a odpowiem.',
      ctaPrimary: 'Kontakt',
      ctaSecondary: 'Polityka prywatności'
    },
    linksPage: {
      title: 'Linki — Dominik Šuškevič',
      description: 'Krótkie filmy z Litwy i najnowsze linki.',
      handle: '@films.dominikphotofficial.lt',
      bio: 'Krótkie filmy z Litwy.',
      seeAllFilms: 'Zobacz wszystkie filmy',
      postsLabel: 'Linki'
    },
    collectionPage: {
      backToLinks: 'Wróć do linków',
      watchCta: 'Strona filmu'
    }
  },

  ar: {
    langName: 'العربية',
    locale: 'ar_AR',
    langSwitchLabel: 'اختيار اللغة',
    nav: {
      home: 'الرئيسية',
      filmography: 'الأفلام',
      projects: 'المشاريع',
      about: 'نبذة عني',
      contact: 'تواصل',
      awards: 'الجوائز',
      sitemap: 'خريطة الموقع',
      menuBtn: 'القائمة',
      closeBtn: 'إغلاق',
      skipToMain: 'الانتقال إلى المحتوى الرئيسي'
    },
    mailto: {
      subject: 'رسالة من films.dominikphotofficial.lt',
      body: 'مرحبًا دومينيك،\n\nأكتب إليك بخصوص:\n'
    },
    hero: {
      words: ['المكان.', 'الضوء.', 'المشاعر.'],
      trio: 'المكان. الضوء. المشاعر.',
      trioSpaced: 'المكان · الضوء · المشاعر',
      roleLine: 'مخرج · مدير تصوير · مونتير',
      practiceLine: 'ليتوانيا · 2024–2026',
      filmsUnit: '11 فيلمًا قصيرًا · 2024–2026',
      headlineLead: 'المكان.',
      headlineTail: 'الضوء. المشاعر.',
      headline: 'المكان. الضوء. المشاعر.',
      substatement: 'أفلام قصيرة للمخرج دومينيك شوشكيفيتش، صُوّرت في ليتوانيا بين عامي 2024 و2026.',
      ctaPrimary: 'شاهد Frozen Time',
      ctaSecondary: 'كل الأفلام',
      figCaption: 'Frozen Time: What If',
      figMeta: '2026 · قصر تسيركليشكيس'
    },
    homeSelected: {
      kicker: 'أفلام مختارة',
      headingTop: 'أعمال',
      headingBottom: 'مختارة',
      heading: 'أعمال مختارة',
      allWorksLink: 'استعراض كل الأفلام',
      mobileTapHint: 'اسحب لتصفّح الأفلام أو اضغط على عنوان الفيلم.',
      roleLabel: 'الدور',
      locationYearLabel: 'المكان · السنة',
      openPage: 'صفحة الفيلم',
      watchBtn: 'شاهد الفيلم',
      openYoutube: 'شاهد على يوتيوب',
      yearCol: 'السنة',
      emptyHint: 'اختر فيلمًا لفتح صفحته.'
    },
    homeProjects: {
      kicker: 'الخدمات والمشاريع',
      headingTop: 'المشاريع',
      headingBottom: 'والخدمات',
      heading: 'المشاريع والخدمات',
      ratioNote: 'خدمات التصوير الفوتوغرافي والملصق المهرجاني لفيلم Frozen Time.',
      allProjectsLink: 'كل المشاريع والخدمات'
    },
    homeAbout: {
      kicker: 'نبذة عني',
      heading: 'Dominik Šuškevič',
      bio: 'أنا دومينيك شوشكيفيتش (Dominik Šuškevič)، صانع أفلام ومصوّر فوتوغرافي مقيم في ليتوانيا. بدأت تصوير مقاطع قصيرة عام 2024، وأصدرت فيلم Frozen Time: What If عام 2026.',
      readProfile: 'اقرأ المزيد عني'
    },
    homeDisciplines: {
      kicker: 'المجالات',
      headingTop: 'المجالات',
      headingBottom: '',
      heading: 'المجالات',
      collabHeading: 'العمل معًا',
      applyCta: 'تواصل'
    },
    footer: {
      headline: 'هل ترغب في أن نصنع فيلمًا قصيرًا معًا؟',
      cta: 'تواصل',
      links: {
        recognition: 'الجوائز',
        sitemap: 'خريطة الموقع',
        privacy: 'الخصوصية',
        terms: 'الشروط',
        cookies: 'ملفات تعريف الارتباط'
      }
    },
    cookies: {
      regionLabel: 'إعدادات ملفات تعريف الارتباط',
      kicker: 'الخصوصية',
      title: 'إعدادات ملفات تعريف الارتباط',
      summary: 'التخزين الأساسي ضروري لعمل الموقع. أما أدوات التحليل الاختيارية فتبقى متوقفة ما لم تفعّلها.',
      privacyLink: 'سياسة الخصوصية',
      acceptAll: 'قبول الكل',
      rejectAll: 'الأساسية فقط',
      customize: 'تخصيص',
      save: 'حفظ التفضيلات',
      close: 'إغلاق',
      essentialTitle: 'الأساسية',
      essentialStatus: 'مفعّلة دائمًا',
      essentialDesc: 'تحفظ في متصفحك اختيارك لملفات تعريف الارتباط واللغة.',
      analyticsTitle: 'التحليلات',
      analyticsDesc: 'تساعد في إحصاء زيارات الصفحات عبر Google Analytics (وضع الموافقة v2).',
      analyticsToggleAria: 'السماح بملفات تعريف الارتباط للتحليلات'
    },
    filmographyPage: {
      kicker: 'الأرشيف · 2024–2026',
      heading: 'الأفلام',
      lead: 'أفلام قصيرة ودراسات بصرية أُنجزت في ليتوانيا بين عامي 2024 و2026.',
      winterIntro: '«Winter» سلسلة من أربعة أفلام قصيرة صُوّرت في أماكن مختلفة من ليتوانيا عام 2025.',
      filterAll: 'الكل',
      filterRoleLabel: 'التخصص',
      filterYearLabel: 'السنة',
      filterGenreLabel: 'النوع',
      filters: [
        { key: 'all', label: 'الكل' },
        { key: 'directing', label: 'الإخراج' },
        { key: 'cinematography', label: 'التصوير' },
        { key: 'editing', label: 'المونتاج' }
      ],
      yearFilters: [
        { key: 'all', label: 'كل السنوات' },
        { key: '2026', label: '2026' },
        { key: '2025', label: '2025' },
        { key: '2024', label: '2024' }
      ],
      genreFilters: [
        { key: 'all', label: 'كل الأنواع' },
        { key: 'short-drama', label: 'دراما قصيرة' },
        { key: 'visual-study', label: 'دراسة بصرية' }
      ],
      resetFilters: 'عرض الكل',
      emptyTitle: 'لا توجد أفلام مطابقة لخيارات التصفية.',
      emptyBody: 'أعد ضبط خيارات التصفية لعرض جميع الأفلام.',
      emptyCta: 'تواصل'
    },
    filmDetail: {
      backLink: 'الأفلام',
      playPrompt: 'شاهد الفيلم',
      playVideo: 'شاهد الفيديو',
      playShort: 'شاهد الفيلم',
      openExternal: 'شاهد على يوتيوب',
      openVimeo: 'شاهد على فيميو',
      storyHeading: 'عن الفيلم',
      creditsHeading: 'التفاصيل',
      stillsHeading: 'لقطات',
      relatedHeading: 'أفلام أخرى',
      awardPrefix: 'التكريم',
      awardLinks: {
        imdb: 'IMDb (tt42315532)',
        youtube: 'شاهد على يوتيوب',
        festival: 'صفحة FEST 2026'
      },
      festivalLink: 'صفحة FEST 2026',
      photoAlbumLabel: 'شاهد المكان نفسه في الشتاء',
      prevWork: 'السابق',
      nextWork: 'التالي',
      labels: {
        year: 'السنة',
        runtime: 'المدة',
        genre: 'النوع',
        location: 'المكان',
        roles: 'الدور',
        music: 'الموسيقى',
        award: 'التكريم',
        imdb: 'IMDb',
        festival: 'المهرجان'
      }
    },
    projectsPage: {
      kicker: 'المشاريع والخدمات',
      heading: 'المشاريع والخدمات',
      lead: 'خدمات التصوير الفوتوغرافي وملصق فيلم Frozen Time: What If.',
      photoBannerTitle: 'احجز جلسة تصوير فوتوغرافي أو فيديو',
      photoBannerHeading: 'خدمات التصوير الفوتوغرافي والفيديو',
      photoBannerDesc: 'تصوير بورتريه وسيارات وفعاليات، وتعاون بنظام TFP، وطلبات فيديو عبر dominikphotofficial.lt/services.html.',
      photoBannerServicesCta: 'عرض الخدمات'
    },
    aboutPage: {
      kicker: 'ليتوانيا · 2024–2026',
      heading: 'Dominik Šuškevič',
      lead: 'صانع أفلام ومصوّر فوتوغرافي مقيم في ليتوانيا.',
      greeting: 'مرحبًا، أنا دومينيك شوشكيفيتش.',
      paragraphs: [
        'أعيش في ليتوانيا وأصنع أفلامًا قصيرة، معظمها في أماكن أعرفها جيدًا: شفينتا (Šventa) وتسيركليشكيس (Cirkliškis) وكاوناس (Kaunas).',
        'بدأت تصوير مقاطع الفيديو القصيرة عام 2024. وفي عام 2025 جمعت أربع دراسات بصرية شتوية في سلسلة «Winter». وفي عام 2026 أنجزت Frozen Time: What If، وهو فيلم درامي قصير مدته 3 دقائق صُوّر في قصر تسيركليشكيس.',
        'إلى جانب أفلامي الشخصية، أنفّذ طلبات التصوير الفوتوغرافي والفيديو. وينصبّ تركيزي على الإخراج والتصوير السينمائي والمونتاج.'
      ],
      disciplinesTitle: 'ماذا أفعل',
      timelineTitle: 'المسار الزمني',
      awardsTitle: 'الجوائز والتكريم',
      awardsLead: 'جوائز موثّقة من مهرجانات سينمائية.',
      collabTitle: 'التعاون السينمائي',
      servicesLinkLabel: 'خدمات التصوير والفيديو التجارية',
      badge: {
        kicker: 'PASS · 01',
        role: 'مخرج · مدير تصوير · مونتير',
        location: 'ليتوانيا',
        hint: 'اسحب · اضغط لقلب البطاقة',
        backHint: 'اضغط للعودة',
        focusLabel: 'التركيز',
        focusValue: 'الإخراج · التصوير · المونتاج',
        emailLabel: 'البريد',
        domainLabel: 'الموقع',
        frontAria: 'بطاقة دومينيك شوشكيفيتش، الوجه الأمامي. اسحب لتحريكها أو اضغط لقلبها.',
        backAria: 'بطاقة دومينيك شوشكيفيتش، الوجه الخلفي. اضغط للعودة.'
      },
      guarantees: [
        { num: '01', title: 'حقوق المؤلف', desc: 'يحتفظ كتّاب السيناريو والملحنون بملكية كاملة لأعمالهم الأصلية.' },
        { num: '02', title: 'ذكر الاسم في الشارة', desc: 'يُذكر اسمك كاملًا في شارتي البداية والنهاية عند كل عرض عام.' },
        { num: '03', title: 'اتفاق مكتوب', desc: 'يُتفق كتابيًا على نطاق العمل والجدول الزمني والمواد النهائية قبل التصوير.' },
        { num: '04', title: 'نسخ لملف أعمالك', desc: 'تحصل على ملفات الفيديو النهائية واللقطات لاستخدامها في ملف أعمالك.' }
      ]
    },
    contactPage: {
      kicker: 'تواصل',
      heading: 'تواصل',
      lead: 'راسلني للتعاون في فيلم قصير أو بشأن سيناريو أو لطلب تصوير في ليتوانيا. أردّ خلال 48 ساعة.',
      channelsTitle: 'تواصل مباشر',
      formTitle: 'أرسل رسالة',
      emailLabel: 'البريد الإلكتروني',
      servicesLabel: 'الخدمات',
      removeFileAria: 'إزالة الملف',
      roles: [
        { value: 'Screenwriter', label: 'كاتب سيناريو' },
        { value: 'Actor', label: 'ممثل / مؤدٍّ' },
        { value: 'Director', label: 'مخرج / مخرج مشارك' },
        { value: 'Sound Designer / Composer', label: 'صوت / ملحن' },
        { value: 'Crew / Producer', label: 'طاقم عمل / منتج' }
      ],
      types: [
        { value: 'Join the Film Team', label: 'الانضمام إلى مشروع فيلم' },
        { value: 'Film Idea', label: 'فكرة فيلم' },
        { value: 'Screenplay', label: 'سيناريو' },
        { value: 'Commercial/Videography Collaboration', label: 'طلب فيديو تجاري' },
        { value: 'Other', label: 'أخرى' }
      ],
      contactTypes: [
        { value: 'Email', label: 'البريد الإلكتروني' },
        { value: 'Telegram', label: 'Telegram' },
        { value: 'Instagram', label: 'Instagram' },
        { value: 'Phone / WhatsApp', label: 'هاتف / WhatsApp' }
      ],
      labels: {
        name: 'الاسم الكامل *',
        namePh: 'اسمك',
        country: 'البلد / المدينة *',
        countryPh: 'مثال: ليتوانيا، بولندا، فرنسا',
        role: 'الدور *',
        type: 'الموضوع *',
        contactType: 'وسيلة التواصل المفضلة *',
        handle: 'البريد الإلكتروني أو اسم المستخدم *',
        handlePh: 'you@example.com أو @handle',
        message: 'الرسالة *',
        messagePh: 'اكتب فكرتك أو سؤالك أو رابط أعمالك...',
        file: 'مرفق (.pdf, .doc, .docx, .txt، بحد أقصى 25 ميجابايت)',
        dropzone: 'اضغط لاختيار ملف أو أفلته هنا',
        consentPrefix: 'أوافق على معالجة بياناتي بموجب',
        consentAnd: 'و',
        submit: 'إرسال الرسالة',
        successTitle: 'تم إرسال الرسالة',
        successBody: 'شكرًا لتواصلك. وصلتني رسالتك، وسأردّ عبر البريد الإلكتروني أو الوسيلة التي اخترتها.',
        sendAnother: 'إرسال رسالة أخرى'
      },
      validation: {
        requiredName: 'يرجى إدخال اسمك.',
        requiredCountry: 'يرجى إدخال بلدك أو مدينتك.',
        requiredHandle: 'يرجى إدخال بريدك الإلكتروني أو اسم المستخدم.',
        requiredMessage: 'يرجى كتابة رسالة قصيرة.',
        requiredConsent: 'يرجى الموافقة على سياسة الخصوصية والشروط.',
        fileTooBig: 'حجم الملف أكبر من 25 ميجابايت.',
        fileBadType: 'الصيغ المسموح بها: .pdf, .doc, .docx, .txt.',
        submitError: 'تعذّر إرسال الرسالة. يرجى مراسلة info@dominikphotofficial.lt مباشرة.'
      }
    },
    sitemapPage: {
      heading: 'خريطة الموقع',
      lead: 'جميع الصفحات متاحة باللغات الإنجليزية والليتوانية والفرنسية والبولندية والعربية.',
      sections: {
        main: 'الصفحات',
        films: 'الأفلام',
        languages: 'اللغات'
      }
    },
    notFound: {
      kicker: '404',
      heading: 'هذه الصفحة غير موجودة.',
      body: 'ربما يكون الرابط قديمًا أو نُقلت الصفحة.',
      cta: 'العودة إلى الرئيسية'
    },
    privacyPage: {
      kicker: 'الخصوصية',
      title: 'سياسة الخصوصية',
      lead: 'كيف يتعامل موقع films.dominikphotofficial.lt مع الرسائل وطلبات التعاون والمرفقات الاختيارية.',
      updatedLabel: 'آخر تحديث',
      updatedValue: '2026',
      jurisdictionLabel: 'الاختصاص القانوني',
      jurisdictionValue: 'ليتوانيا (اللائحة الأوروبية العامة لحماية البيانات GDPR)',
      indexTitle: 'المحتويات',
      switchLabel: 'شروط الاستخدام',
      sideTitle: 'طلبات البيانات',
      sideDesc: 'يمكنك طلب الوصول إلى بياناتك أو تعديلها أو حذفها في أي وقت.',
      sideCta: 'تواصل',
      summary: [
        { label: 'المسؤول عن البيانات', value: 'Dominik Šuškevič' },
        { label: 'الأساس القانوني', value: 'الموافقة (المادة 6(1)(أ) من GDPR)' },
        { label: 'التخزين', value: 'Google Firebase (Firestore وStorage)' },
        { label: 'مدة الاحتفاظ', value: 'حتى 12 شهرًا أو أقل عند الطلب' }
      ],
      clauses: [
        {
          num: '01',
          id: 'controller',
          title: 'من يتولى معالجة بياناتك',
          paragraphs: [
            'يُدار هذا الموقع (films.dominikphotofficial.lt) بواسطة Dominik Šuškevič في ليتوانيا.',
            'لطلبات الخصوصية أو حذف البيانات، راسل info@dominikphotofficial.lt.'
          ]
        },
        {
          num: '02',
          id: 'collected-data',
          title: 'البيانات التي نجمعها',
          paragraphs: [
            'يمكنك تصفح جميع الصفحات دون حساب. لا تُحفظ أي بيانات إلا إذا أرسلت نموذج التواصل أو طلب التعاون.',
            'تبقى التحليلات الاختيارية (Google Analytics عبر GTM مع وضع الموافقة v2) متوقفة ما لم توافق عليها.'
          ],
          bullets: [
            'الاسم والبريد الإلكتروني والبلد والمدينة.',
            'الأدوار الإبداعية والمهارات وتفاصيل الطلب أو فكرة المشروع.',
            'المرفقات الاختيارية (.pdf, .doc, .docx, .txt حتى 25 ميجابايت).'
          ]
        },
        {
          num: '03',
          id: 'purpose-basis',
          title: 'سبب استخدامها',
          paragraphs: [
            'تُستخدم المعلومات فقط للرد على رسالتك أو مراجعة طلب التعاون أو مناقشة مشروع فيلم أو خدمة.'
          ]
        }
      ],
      ctaHeading: 'أسئلة حول الخصوصية؟',
      ctaBody: 'راسل info@dominikphotofficial.lt أو استخدم نموذج التواصل.',
      ctaPrimary: 'تواصل',
      ctaSecondary: 'شروط الاستخدام'
    },
    termsPage: {
      kicker: 'الشروط',
      title: 'شروط الاستخدام',
      lead: 'القواعد الأساسية لاستخدام موقع films.dominikphotofficial.lt.',
      updatedLabel: 'آخر تحديث',
      updatedValue: '2026',
      jurisdictionLabel: 'الاختصاص القانوني',
      jurisdictionValue: 'ليتوانيا',
      indexTitle: 'المحتويات',
      switchLabel: 'سياسة الخصوصية',
      sideTitle: 'أسئلة',
      sideDesc: 'راسلني قبل إعادة نشر أي أفلام أو لقطات أو ملصقات.',
      sideCta: 'تواصل',
      summary: [
        { label: 'المشغّل', value: 'Dominik Šuškevič' },
        { label: 'المحتوى', value: 'أفلام ولقطات وملصقات' },
        { label: 'النصوص المقدّمة', value: 'تبقى ملكيتها للمؤلف بنسبة 100%' },
        { label: 'التواصل', value: 'info@dominikphotofficial.lt' }
      ],
      clauses: [
        {
          num: '01',
          id: 'use',
          title: 'حقوق النشر',
          paragraphs: [
            'الأفلام واللقطات والملصقات المعروضة في هذا الموقع مملوكة لـ Dominik Šuškevič ما لم يُذكر خلاف ذلك.',
            'يمكنك مشاركة الروابط بحرية، ولكن لا تُعد رفع الملفات دون إذن.'
          ]
        },
        {
          num: '02',
          id: 'submissions',
          title: 'السيناريوهات والأفكار والتعاون التطوعي',
          paragraphs: [
            'إرسال سيناريو أو فكرة أو طلب تعاون لا ينقل أي حقوق ملكية فكرية ولا يُعد عقد توظيف أو التزامًا مدفوعًا. أي تعاون يتم فقط باتفاق مكتوب.'
          ]
        }
      ],
      ctaHeading: 'تحتاج إذنًا لاستخدام لقطة أو ملصق؟',
      ctaBody: 'أرسل لي رسالة قصيرة وسأردّ عليك.',
      ctaPrimary: 'تواصل',
      ctaSecondary: 'سياسة الخصوصية'
    },
    linksPage: {
      title: 'روابط — Dominik Šuškevič',
      description: 'أفلام قصيرة من ليتوانيا وأحدث الروابط.',
      handle: '@films.dominikphotofficial.lt',
      bio: 'أفلام قصيرة من ليتوانيا.',
      seeAllFilms: 'استعراض كل الأفلام',
      postsLabel: 'روابط مختارة'
    },
    collectionPage: {
      backToLinks: 'العودة إلى الروابط',
      watchCta: 'صفحة الفيلم'
    }
  }
};
