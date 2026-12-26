// ==========================================================================
// Dominik Šuškevič — 5-Language SSR / SSG HTML Renderer (EN / LT / FR / PL / AR)
// Plain, direct, human. Page-first film navigation + inline click-to-play.
// Zero brand lines, zero cinema mode, zero following badges, zero invented copy.
// ==========================================================================

import {
  SITE_URL,
  CREATOR,
  HERO_STILL,
  FILMS,
  SELECTED_SLUGS,
  CREATIVE_PROJECTS,
  DISCIPLINES,
  AWARDS_LEDGER,
  YOUTUBE_PUBLISHED,
  CREATIVE_TIMELINE,
  filmDisplayTitle
} from './catalog.js';
import {
  SUPPORTED_LANGS,
  LANG_META,
  isRtlLang,
  normalizeLang,
  routePath,
  alternateLangHref,
  COPY,
  COLLAB_COPY
} from './i18n.js';
import {
  renderHomeCollabSection,
  renderCollaborationHubPage,
  renderJoinProjectPage as renderJoinProjectView,
  renderPresentIdeaPage as renderPresentIdeaView
} from './render-collab.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function svgIcon(name) {
  switch (name) {
    case 'play':
      return '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6,4 20,12 6,20" fill="currentColor"/></svg>';
    case 'arrow-right':
      return '<svg class="icon-svg icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
    case 'arrow-left':
      return '<svg class="icon-svg icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>';
    case 'arrow-up-right':
      return '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';
    case 'close':
      return '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>';
    case 'plus':
      return '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>';
    case 'minus':
      return '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14"/></svg>';
    case 'flip':
      return '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 9a8 8 0 0 1 13.7-4.5L20 7"/><path d="M20 3v4h-4"/><path d="M20 15a8 8 0 0 1-13.7 4.5L4 17"/><path d="M4 21v-4h4"/></svg>';
    default:
      return '';
  }
}

function buildMailtoHref(email, lang) {
  const m = COPY[normalizeLang(lang)].mailto;
  const params = new URLSearchParams({
    subject: m.subject,
    body: m.body
  });
  return `mailto:${email}?${params.toString().replace(/\+/g, '%20')}`;
}

function toAbsoluteMediaUrl(url) {
  const clean = String(url || '').trim();
  if (!clean) return `${SITE_URL}/assets/og/dp-films-og-default.jpg`;
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean;
  return `${SITE_URL}${clean.startsWith('/') ? '' : '/'}${clean}`;
}

function resolveFilmOgImage(film) {
  if (!film) return `${SITE_URL}/assets/og/dp-films-og-default.jpg`;
  if (film.slug === 'frozen-time-what-if') {
    return `${SITE_URL}/assets/og/frozen-time-what-if-og.jpg`;
  }
  const poster = String(film.poster?.primary || '').trim();
  return toAbsoluteMediaUrl(poster || '/assets/og/dp-films-og-default.jpg');
}

// Arabic readers search for the name in Arabic script; every other language keeps the original spelling.
function localizeCreatorName(text, lang) {
  const localName = CREATOR.nameLocalized?.[lang];
  return localName ? String(text || '').replace(CREATOR.name, localName) : text;
}

function clipDescription(text, max = 160) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s.,،;:·—–-]+$/, '')}…`;
}

// Builds the search snippet from catalog facts only: tagline or story, author, place, role, award.
function buildFilmDescription(film, lang) {
  const safeLang = normalizeLang(lang);
  const lead = film.story?.[safeLang] || film.tagline?.[safeLang] || '';
  if (lead.length > 90) return clipDescription(lead);
  const place = film.location?.[safeLang] || film.location?.en || '';
  const role = film.primaryRole?.[safeLang] || film.primaryRole?.en || '';
  const facts = {
    en: `Short film by Dominik Šuškevič (${film.year}). Location: ${place}.`,
    lt: `Trumpas filmas (${film.year}). Autorius – Dominik Šuškevič. Vieta: ${place}.`,
    fr: `Court métrage de Dominik Šuškevič (${film.year}). Lieu : ${place}.`,
    pl: `Krótki film Dominika Šuškeviča (${film.year}). Miejsce: ${place}.`,
    ar: `فيلم قصير لـ${CREATOR.nameLocalized.ar} (Dominik Šuškevič)، ${film.year}. المكان: ${place}.`
  }[safeLang];
  const award = film.award?.[safeLang] ? `${film.award[safeLang].split(' — ')[0]}.` : `${role}.`;
  return clipDescription([lead || `${filmDisplayTitle(film, safeLang)}.`, facts, award].join(' '));
}

function buildWebsiteAndPersonNodes(lang, profile = null) {
  const safeLang = normalizeLang(lang);
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const portraitAbs = toAbsoluteMediaUrl(profile?.portraitUrl || '/assets/og/portrait-og.jpg');
  const jobTitleMap = {
    en: 'Director, Cinematographer, Editor, Photographer',
    lt: 'Režisierius, operatorius, montuotojas, fotografas',
    fr: 'Réalisateur, chef opérateur, monteur, photographe',
    pl: 'Reżyser, operator, montażysta, fotograf',
    ar: 'مخرج ومدير تصوير ومونتير ومصور فوتوغرافي'
  };
  return [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: profile?.name || CREATOR.name,
      inLanguage: SUPPORTED_LANGS,
      alternateName: 'DP FILMS',
      author: { '@id': `${SITE_URL}/#person` },
      publisher: { '@id': `${SITE_URL}/#organization` }
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'DP FILMS',
      url: SITE_URL,
      logo: `${SITE_URL}/assets/icon-512.png`,
      founder: { '@id': `${SITE_URL}/#person` }
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: profile?.name || CREATOR.name,
      alternateName: ['Dominik Suskevic', CREATOR.nameLocalized.ar],
      url: `${SITE_URL}${routePath(safeLang, 'about')}`,
      image: portraitAbs,
      email: contactEmail,
      jobTitle: jobTitleMap[safeLang],
      nationality: 'LT',
      sameAs: [
        CREATOR.instagramUrl,
        CREATOR.telegramUrl,
        CREATOR.portfolioUrl
      ]
    }
  ];
}

function buildMovieNode(film, lang) {
  const safeLang = normalizeLang(lang);
  const filmUrl = `${SITE_URL}${routePath(safeLang, 'film', film.slug)}`;
  const ogImg = resolveFilmOgImage(film);
  const uploadIso = /^\d{4}\.\d{2}\.\d{2}$/.test(String(film.date || ''))
    ? String(film.date).replace(/\./g, '-')
    : (/^\d{4}-\d{2}$/.test(String(film.date || '')) ? `${film.date}-01` : `${film.year}-01-01`);
  const desc = buildFilmDescription(film, safeLang);

  const movie = {
    '@type': 'Movie',
    '@id': `${filmUrl}#movie`,
    name: film.title,
    url: filmUrl,
    dateCreated: uploadIso,
    image: ogImg,
    genre: film.genre?.[safeLang] || film.genre?.en || 'Short Film',
    director: { '@id': `${SITE_URL}/#person`, '@type': 'Person', name: CREATOR.name },
    contentLocation: {
      '@type': 'Place',
      name: film.location?.[safeLang] || film.location?.en || 'Lithuania'
    }
  };

  if (desc) movie.description = desc;
  if (film.runtime && film.slug === 'frozen-time-what-if') {
    movie.duration = 'PT3M';
  }
  if (film.award?.[safeLang]) {
    movie.award = film.award[safeLang];
  }
  if (film.imdbId) {
    movie.sameAs = `https://www.imdb.com/title/${film.imdbId}/`;
  }
  const albumUrl = film.photoAlbum?.[safeLang] || '';
  if (albumUrl) {
    movie.subjectOf = {
      '@type': 'ImageGallery',
      name: `${COPY[safeLang].filmDetail.photoAlbumLabel} — ${film.title}`,
      url: albumUrl,
      creator: { '@id': `${SITE_URL}/#person`, '@type': 'Person', name: CREATOR.name },
      contentLocation: {
        '@type': 'Place',
        name: film.location?.[safeLang] || film.location?.en || 'Lithuania'
      }
    };
  }
  if (film.youtubeId) {
    movie.trailer = {
      '@type': 'VideoObject',
      name: film.title,
      description: desc || `${film.title} (${film.year})`,
      thumbnailUrl: ogImg,
      uploadDate: YOUTUBE_PUBLISHED[film.youtubeId] || uploadIso,
      contentUrl: `https://www.youtube.com/watch?v=${film.youtubeId}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${film.youtubeId}`
    };
  }
  return movie;
}

function buildBreadcrumbNode(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url
    }))
  };
}

function renderResilientImg(src, fallback, alt, attrs = '', sizes = '(max-width: 920px) 100vw, 55vw') {
  const cleanSrc = String(src || '').trim();
  const cleanFallback = String(fallback || '').trim();
  if (!cleanSrc) {
    return `<div class="frame-fallback" style="display:flex;" aria-label="${escapeHtml(alt)}"><span>${escapeHtml(alt)}</span></div>`;
  }
  const localMatch = cleanSrc.match(/^\/assets\/media\/([a-z0-9-]+)-(?:640|1200)\.(?:webp|avif|jpg)$/i);
  const mediaKey = localMatch ? localMatch[1] : null;
  const imgSrc = mediaKey ? `/assets/media/${mediaKey}-1200.jpg` : cleanSrc;
  const onErr = cleanFallback && cleanFallback !== imgSrc
    ? `if(!this.dataset.fbApplied){this.dataset.fbApplied='1';this.src=this.dataset.fallback;}else{this.parentElement&&this.parentElement.classList.add('is-broken');}`
    : `this.parentElement&&this.parentElement.classList.add('is-broken');`;

  const imgTag = `<img src="${escapeHtml(imgSrc)}"
         data-fallback="${escapeHtml(cleanFallback)}"
         alt="${escapeHtml(alt)}"
         decoding="async"
         ${mediaKey ? '' : 'referrerpolicy="no-referrer"'}
         onerror="${onErr}"
         ${attrs}>`;

  const mediaMarkup = mediaKey
    ? `<picture>
         <source type="image/avif" srcset="/assets/media/${mediaKey}-640.avif 640w, /assets/media/${mediaKey}-1200.avif 1200w" sizes="${escapeHtml(sizes)}">
         <source type="image/webp" srcset="/assets/media/${mediaKey}-640.webp 640w, /assets/media/${mediaKey}-1200.webp 1200w" sizes="${escapeHtml(sizes)}">
         ${imgTag}
       </picture>`
    : imgTag;

  return `${mediaMarkup}<div class="frame-fallback" aria-hidden="true"><span>${escapeHtml(alt)}</span></div>`;
}

function renderAboutBadge(lang, profile = null) {
  const safeLang = normalizeLang(lang);
  const b = COPY[safeLang].aboutPage.badge;
  const aboutPortraitSrc = profile?.portraitUrl || CREATOR.portrait.primary;
  const displayName = profile?.name || CREATOR.name;
  const contactEmail = profile?.publicContactEmail || CREATOR.email;

  return `
    <div class="about-badge-col">
      <div class="lanyard-stage" data-lanyard-stage>
        <div class="lanyard-mount" aria-hidden="true">
          <span class="lanyard-mount-rivet"></span>
        </div>
        <div class="lanyard-rig" data-lanyard-rig>
          <div class="lanyard-strap" aria-hidden="true">
            <span class="lanyard-strap-tag">2024–2026</span>
          </div>
          <div class="lanyard-clasp" aria-hidden="true">
            <svg viewBox="0 0 56 36" width="56" height="36" fill="none">
              <rect x="13" y="1" width="30" height="9" stroke="currentColor" stroke-width="1.5" fill="#111313"/>
              <line x1="19" y1="5.5" x2="37" y2="5.5" stroke="#8CC7BF" stroke-width="1.2"/>
              <circle cx="28" cy="14" r="3.5" stroke="currentColor" stroke-width="1.5" fill="#111313"/>
              <path d="M22 16.5L16 25H40L34 16.5" stroke="currentColor" stroke-width="1.5" fill="#1B2121"/>
              <rect x="10" y="25" width="36" height="10" stroke="currentColor" stroke-width="1.5" fill="#111313"/>
              <circle cx="17" cy="30" r="1.4" fill="currentColor"/>
              <circle cx="39" cy="30" r="1.4" fill="currentColor"/>
              <rect x="23" y="28.5" width="10" height="3" fill="#8CC7BF"/>
            </svg>
          </div>
          <div class="lanyard-card-wrap">
            <div class="lanyard-card"
                 role="button"
                 tabindex="0"
                 aria-pressed="false"
                 aria-label="${escapeHtml(b.frontAria)}"
                 data-label-front="${escapeHtml(b.frontAria)}"
                 data-label-back="${escapeHtml(b.backAria)}">
              <div class="lanyard-face lanyard-face--front">
                <div class="lanyard-slot" aria-hidden="true"></div>
                <div class="lanyard-card-head">
                  <img src="/assets/icon-192.png?v=4" data-brand-logo alt="" class="lanyard-brand-logo" width="28" height="28" draggable="false">
                  <span class="lanyard-pass-code">${escapeHtml(b.kicker)}</span>
                </div>
                <div class="lanyard-portrait">
                  <span class="lanyard-crop-tick lanyard-crop-tick--tl" aria-hidden="true"></span>
                  <span class="lanyard-crop-tick lanyard-crop-tick--br" aria-hidden="true"></span>
                  ${renderResilientImg(
                    aboutPortraitSrc,
                    CREATOR.portrait.fallback,
                    `${displayName} — ${b.role}`,
                    'loading="lazy" draggable="false" data-lanyard-portrait',
                    '(max-width: 520px) 84vw, 320px'
                  )}
                </div>
                <div class="lanyard-card-foot">
                  <div class="lanyard-card-name">${escapeHtml(displayName)}</div>
                  <div class="lanyard-card-role">${escapeHtml(b.role)}</div>
                  <div class="lanyard-card-meta">
                    <span>${escapeHtml(b.location)}</span>
                    <span class="lanyard-flip-cue">${svgIcon('flip')}<span>${escapeHtml(b.hint)}</span></span>
                  </div>
                </div>
              </div>
              <div class="lanyard-face lanyard-face--back">
                <div class="lanyard-slot" aria-hidden="true"></div>
                <div class="lanyard-card-head">
                  <span class="lanyard-pass-code">${escapeHtml(displayName)}</span>
                  <span class="lanyard-pass-code">2024–2026</span>
                </div>
                <dl class="lanyard-back-ledger">
                  <div class="lanyard-back-row">
                    <dt>${escapeHtml(b.focusLabel)}</dt>
                    <dd>${escapeHtml(b.focusValue)}</dd>
                  </div>
                  <div class="lanyard-back-row">
                    <dt>${escapeHtml(b.emailLabel)}</dt>
                    <dd>${escapeHtml(contactEmail)}</dd>
                  </div>
                  <div class="lanyard-back-row">
                    <dt>${escapeHtml(b.domainLabel)}</dt>
                    <dd>films.dominikphotofficial.lt</dd>
                  </div>
                </dl>
                <div class="lanyard-card-foot lanyard-card-foot--back">
                  <span class="lanyard-flip-cue">${svgIcon('flip')}<span>${escapeHtml(b.backHint)}</span></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `.trim();
}

function renderLangSwitch(lang, pageKey, slug, queryStr = '') {
  const safeLang = normalizeLang(lang);
  const resolvedPage = pageKey === '404' ? 'home' : pageKey;
  return `
    <div class="lang-switch" aria-label="${escapeHtml(COPY[safeLang].langSwitchLabel)}">
      ${SUPPORTED_LANGS.map((code, idx) => {
        const href = alternateLangHref(code, resolvedPage, slug, queryStr);
        const active = code === safeLang;
        const nativeName = LANG_META[code]?.nativeName || code.toUpperCase();
        return `${idx > 0 ? '<span aria-hidden="true">/</span>' : ''}<a href="${escapeHtml(href)}" data-set-lang="${code}" title="${escapeHtml(nativeName)}" aria-label="${escapeHtml(nativeName)}" class="${active ? 'is-active' : ''}" hreflang="${code}"${active ? ' aria-current="page"' : ''}>${code.toUpperCase()}</a>`;
      }).join('')}
    </div>
  `.trim();
}

function renderHeader(lang, pageKey, slug = '', queryStr = '', profile = null) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang].nav;
  const homeUrl = routePath(safeLang, 'home');
  const isHome = pageKey === 'home';
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const mailtoHref = buildMailtoHref(contactEmail, safeLang);
  const igUrl = profile?.instagramUrl || CREATOR.instagramUrl;
  const tgUrl = profile?.telegramUrl || CREATOR.telegramUrl;
  const displayName = profile?.name || CREATOR.name;

  const navItems = [
    { key: 'filmography', label: t.filmography, href: routePath(safeLang, 'filmography') },
    { key: 'projects', label: t.projects, href: routePath(safeLang, 'projects') },
    { key: 'about', label: t.about, href: routePath(safeLang, 'about') },
    { key: 'contact', label: t.contact, href: routePath(safeLang, 'contact') }
  ];

  const isNavActive = (key) => {
    if (key === 'filmography' && (pageKey === 'filmography' || pageKey === 'film')) return true;
    if (key === 'about' && (pageKey === 'about' || pageKey === 'awards' || pageKey === 'collaboration' || pageKey === 'collaborateJoin' || pageKey === 'collaborateIdea')) return true;
    return pageKey === key;
  };

  return `
    <header class="site-header site-header--dark ${isHome ? 'site-header--hero-overlay' : ''}" id="site-header">
      <div class="header-cinema-inner">
        <a href="${escapeHtml(homeUrl)}" class="brand-wordmark" aria-label="${escapeHtml(displayName)} — ${escapeHtml(t.home)}">
          <img src="/assets/icon-192.png?v=4" data-brand-logo alt="" class="brand-mark-img" width="28" height="28">
          <span>${escapeHtml(displayName)}</span>
        </a>

        <nav class="desktop-nav" aria-label="${escapeHtml(t.home)}">
          ${navItems.map((item) => {
            const active = isNavActive(item.key);
            return `<a href="${escapeHtml(item.href)}" class="nav-item-link ${active ? 'is-active' : ''}"${active ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
          }).join('')}
        </nav>

        <div class="header-mobile-actions">
          <button type="button" class="mobile-menu-trigger" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav-overlay" aria-label="${escapeHtml(t.menuBtn)}">
            <span class="hamburger-line hamburger-line--long" aria-hidden="true"></span>
            <span class="hamburger-line hamburger-line--short" aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </header>

    <div class="nav-overlay" id="mobile-nav-overlay" role="dialog" aria-modal="true" aria-hidden="true" aria-label="${escapeHtml(t.menuBtn)}">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>

      <div class="nav-overlay-top">
        <a href="${escapeHtml(homeUrl)}" class="brand-wordmark" aria-label="${escapeHtml(displayName)}">
          <img src="/assets/icon-192.png?v=4" data-brand-logo alt="" class="brand-mark-img" width="28" height="28">
          <span>${escapeHtml(displayName)}</span>
        </a>
        <button type="button" class="mobile-menu-trigger is-open" id="mobile-menu-close" aria-label="${escapeHtml(t.closeBtn)}">
          <span class="hamburger-line hamburger-line--long" aria-hidden="true"></span>
          <span class="hamburger-line hamburger-line--short" aria-hidden="true"></span>
        </button>
      </div>

      <nav class="mobile-overlay-links" aria-label="${escapeHtml(t.menuBtn)}">
        ${navItems.map((item, idx) => {
          const active = isNavActive(item.key);
          return `
          <span class="mobile-overlay-mask">
            <a href="${escapeHtml(item.href)}" class="mobile-overlay-link ${active ? 'is-active' : ''}"${active ? ' aria-current="page"' : ''}>
              <span class="mobile-overlay-num tabular">0${idx + 1}</span>
              <span class="mobile-overlay-label${active ? ' sheen' : ''}">${escapeHtml(item.label)}</span>
            </a>
          </span>`;
        }).join('')}
      </nav>

      <div class="nav-overlay-footer">
        <a href="${escapeHtml(mailtoHref)}" class="nav-overlay-email" data-contact-email>${escapeHtml(contactEmail)}</a>
        <div class="nav-overlay-bottom-line">
          ${renderLangSwitch(safeLang, pageKey, slug, queryStr)}
          <span class="footer-dot" aria-hidden="true">·</span>
          <a href="${escapeHtml(igUrl)}" data-social-instagram target="_blank" rel="noopener noreferrer">Instagram</a>
          <span class="footer-dot" aria-hidden="true">·</span>
          <a href="${escapeHtml(tgUrl)}" data-social-telegram target="_blank" rel="noopener noreferrer">Telegram</a>
        </div>
      </div>
    </div>
  `.trim();
}

function renderFooter(lang, pageKey, slug = '', queryStr = '', profile = null) {
  const safeLang = normalizeLang(lang);
  const f = COPY[safeLang].footer;
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const mailtoHref = buildMailtoHref(contactEmail, safeLang);
  const igUrl = profile?.instagramUrl || CREATOR.instagramUrl;
  const tgUrl = profile?.telegramUrl || CREATOR.telegramUrl;
  const imdbUrl = profile?.imdbUrl || CREATOR.imdbUrl;
  return `
    <footer class="site-footer theme-dark">
      <div class="wrap">
        <p class="footer-invitation">${escapeHtml(f.headline)}</p>

        <div class="footer-cta-row">
          <a href="${escapeHtml(routePath(safeLang, 'contact'))}" class="btn-swiss">${escapeHtml(f.cta)}</a>
          <a href="${escapeHtml(mailtoHref)}" class="footer-email-link" data-contact-email>${escapeHtml(contactEmail)}</a>
        </div>

        <div class="footer-bottom">
          <div class="footer-meta-line">
            <a href="${escapeHtml(routePath(safeLang, 'home'))}" class="footer-brand-lockup" aria-label="DP FILMS — ${escapeHtml(COPY[safeLang].nav.home)}"><img src="/assets/icon-192.png?v=4" data-brand-logo alt="" class="footer-brand-logo" width="28" height="28" loading="lazy"></a>
            <span dir="ltr">© 2026 Dominik Šuškevič</span>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(routePath(safeLang, 'collaboration'))}">${escapeHtml(COLLAB_COPY[safeLang]?.navCollab || 'Collaboration')}</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(routePath(safeLang, 'awards'))}">${escapeHtml(f.links.recognition)}</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(routePath(safeLang, 'sitemap'))}">${escapeHtml(f.links.sitemap)}</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(igUrl)}" data-social-instagram target="_blank" rel="noopener noreferrer">Instagram</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(tgUrl)}" data-social-telegram target="_blank" rel="noopener noreferrer">Telegram</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(imdbUrl)}" data-social-imdb target="_blank" rel="noopener noreferrer">IMDb</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(routePath(safeLang, 'privacy'))}">${escapeHtml(f.links.privacy)}</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(routePath(safeLang, 'terms'))}">${escapeHtml(f.links.terms)}</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <button type="button" class="footer-cookie-btn" data-open-cookie-settings>${escapeHtml(f.links.cookies)}</button>
            <span class="footer-dot" aria-hidden="true">·</span>
            ${renderLangSwitch(safeLang, pageKey, slug, queryStr)}
          </div>
        </div>
      </div>
    </footer>
  `.trim();
}

function renderCookieConsent(lang) {
  const safeLang = normalizeLang(lang);
  const c = COPY[safeLang].cookies;
  const privacyHref = routePath(safeLang, 'privacy');
  return `
    <aside class="cookie-consent"
           id="cookie-consent-bar"
           role="dialog"
           aria-modal="false"
           aria-labelledby="cookie-consent-title"
           aria-label="${escapeHtml(c.regionLabel)}"
           hidden>
      <div class="cookie-consent-head">
        <span class="cookie-consent-kicker">${escapeHtml(c.kicker)}</span>
        <button type="button"
                class="cookie-consent-close"
                id="cookie-close-btn"
                aria-label="${escapeHtml(c.close)}"
                hidden>${svgIcon('close')}</button>
      </div>

      <h2 class="cookie-consent-title" id="cookie-consent-title">${escapeHtml(c.title)}</h2>
      <p class="cookie-consent-copy">
        ${escapeHtml(c.summary)}
        <a href="${escapeHtml(privacyHref)}" class="cookie-consent-privacy">${escapeHtml(c.privacyLink)}</a>.
      </p>

      <div class="cookie-prefs" id="cookie-prefs-panel" hidden>
        <div class="cookie-pref-row">
          <div class="cookie-pref-info">
            <div class="cookie-pref-head">
              <span class="cookie-pref-num">01</span>
              <span class="cookie-pref-name">${escapeHtml(c.essentialTitle)}</span>
              <span class="cookie-pref-state">${escapeHtml(c.essentialStatus)}</span>
            </div>
            <p class="cookie-pref-desc">${escapeHtml(c.essentialDesc)}</p>
          </div>
        </div>

        <label class="cookie-pref-row cookie-pref-row--toggle" for="cookie-analytics-toggle">
          <span class="cookie-pref-info">
            <span class="cookie-pref-head">
              <span class="cookie-pref-num">02</span>
              <span class="cookie-pref-name">${escapeHtml(c.analyticsTitle)}</span>
            </span>
            <span class="cookie-pref-desc">${escapeHtml(c.analyticsDesc)}</span>
          </span>
          <span class="cookie-switch">
            <input type="checkbox"
                   id="cookie-analytics-toggle"
                   class="cookie-switch-input"
                   role="switch"
                   aria-label="${escapeHtml(c.analyticsToggleAria)}">
            <span class="cookie-switch-track" aria-hidden="true">
              <span class="cookie-switch-thumb"></span>
            </span>
          </span>
        </label>
      </div>

      <div class="cookie-consent-actions">
        <button type="button" class="btn-swiss cookie-btn-primary" id="cookie-accept-btn">${escapeHtml(c.acceptAll)}</button>
        <button type="button" class="btn-swiss-outline cookie-btn-secondary" id="cookie-reject-btn">${escapeHtml(c.rejectAll)}</button>
        <button type="button" class="btn-swiss cookie-btn-primary" id="cookie-save-btn" hidden>${escapeHtml(c.save)}</button>
        <button type="button"
                class="cookie-btn-manage"
                id="cookie-customize-btn"
                aria-expanded="false"
                aria-controls="cookie-prefs-panel">${escapeHtml(c.customize)}</button>
      </div>
    </aside>
  `.trim();
}

export function renderShell({
  lang,
  pageKey,
  slug = '',
  queryStr = '',
  title,
  description,
  ogImage = '/assets/og/dp-films-og-default.jpg',
  ogImageAlt = 'Dominik Šuškevič',
  ogType = 'website',
  robots = 'index, follow, max-image-preview:large',
  preloadImage = '',
  jsonLd = null,
  profile = null,
  mainHtml
}) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang];
  title = localizeCreatorName(title, safeLang);
  ogImageAlt = localizeCreatorName(ogImageAlt, safeLang);
  const is404 = pageKey === '404';
  const canonicalPath = is404 ? '' : `${routePath(safeLang, pageKey, slug)}${queryStr}`;
  const canonicalUrl = canonicalPath ? `${SITE_URL}${canonicalPath}` : '';
  const previewOg = toAbsoluteMediaUrl(ogImage);
  const altLinks = SUPPORTED_LANGS.map((code) => {
    const href = `${SITE_URL}${routePath(code, is404 ? 'home' : pageKey, slug)}`;
    return `<link rel="alternate" hreflang="${code}" href="${escapeHtml(href)}">`;
  }).join('\n  ');
  const xDefaultHref = `${SITE_URL}${routePath('en', is404 ? 'home' : pageKey, slug)}`;
  const altLocales = SUPPORTED_LANGS.filter((c) => c !== safeLang).map((c) => `<meta property="og:locale:alternate" content="${COPY[c].locale}">`).join('\n  ');

  const isRtl = isRtlLang(safeLang);
  // Arabic pages set body text and headings in the self-hosted Plex Arabic instead of Archivo 400.
  const preloadFonts = isRtl
    ? ['ibm-plex-sans-arabic-arabic-700-normal', 'ibm-plex-sans-arabic-arabic-400-normal', 'archivo-latin-800-normal']
    : ['archivo-latin-800-normal', 'archivo-latin-400-normal'];

  return `<!DOCTYPE html>
<html lang="${safeLang}" dir="${isRtl ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="author" content="Dominik Šuškevič">
  <meta name="robots" content="${escapeHtml(robots)}">
  <meta name="theme-color" content="#111313">
  ${canonicalUrl ? `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">` : ''}
  ${altLinks}
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(xDefaultHref)}">
  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:site_name" content="Dominik Šuškevič">
  <meta property="og:locale" content="${t.locale}">
  ${altLocales}
  ${canonicalUrl ? `<meta property="og:url" content="${escapeHtml(canonicalUrl)}">` : ''}
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:image" content="${escapeHtml(previewOg)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(previewOg)}">
  <meta name="twitter:image:alt" content="${escapeHtml(ogImageAlt)}">
  <link rel="icon" href="/favicon.ico?v=4" sizes="any">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png?v=4">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png?v=4">
  <link rel="manifest" href="/site.webmanifest?v=4">
  ${preloadImage ? `<link rel="preload" as="image" href="${escapeHtml(preloadImage)}" fetchpriority="high">` : ''}
  <script>
    (function (d, w) {
      if ('CSSViewTransitionRule' in w) d.classList.add('has-vt');
      if (!('IntersectionObserver' in w) || w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      d.classList.add('js-anim');
      setTimeout(function () { if (!w.__DP_BOOTED__) d.classList.remove('js-anim'); }, 4000);
    })(document.documentElement, window);
  </script>
  <link rel="modulepreload" href="/script.js?v=5">
  ${preloadFonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/${f}.woff2" crossorigin>`).join('\n  ')}
  <link rel="preload" as="style" href="/style.css?v=6">
  <link rel="stylesheet" href="/style.css?v=6">
  ${jsonLd ? `<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>` : ''}
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    (function () {
      var analyticsGranted = false;
      try {
        var raw = localStorage.getItem('dp_films_cookie_consent_v1');
        if (raw) {
          var parsed = JSON.parse(raw);
          analyticsGranted = Boolean(parsed && parsed.analytics === true);
        }
      } catch (e) {}
      gtag('consent', 'default', {
        analytics_storage: analyticsGranted ? 'granted' : 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        functionality_storage: 'granted',
        security_storage: 'granted',
        wait_for_update: 500
      });
      gtag('js', new Date());
      window.dataLayer.push({
        'gtm.start': new Date().getTime(),
        event: 'gtm.js',
        dp_consent_analytics: analyticsGranted
      });
    })();
  </script>
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-P87Z7HVG"></script>
</head>
<body data-lang="${safeLang}" data-page="${escapeHtml(pageKey)}" data-slug="${escapeHtml(slug)}">
  <a href="#main-content" class="skip-link">${escapeHtml(t.nav.skipToMain)}</a>
  ${renderHeader(safeLang, pageKey, slug, queryStr, profile)}
  <main id="main-content">
    ${mainHtml}
  </main>
  ${renderFooter(safeLang, pageKey, slug, queryStr, profile)}
  ${renderCookieConsent(safeLang)}
  <script type="module" src="/script.js?v=5"></script>
</body>
</html>`;
}

// --------------------------------------------------------------------------
// 1. HOME PAGE (/ | /en | /lt | /fr | /pl)
// --------------------------------------------------------------------------
export function renderHomePage(lang, catalog = FILMS, profile = null, projects = CREATIVE_PROJECTS) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang];
  const featuredFilms = catalog.filter((f) => f.featuredOnHome === true);
  const selectedFilms = featuredFilms.length
    ? featuredFilms
    : SELECTED_SLUGS.map((s) => catalog.find((f) => f.slug === s)).filter(Boolean);
  const firstFilm = selectedFilms[0] || catalog[0] || HERO_STILL;
  const firstFilmHref = routePath(safeLang, 'film', firstFilm.slug);
  const featuredFilmUrl = routePath(safeLang, 'film', 'frozen-time-what-if');
  const firstFilmExtUrl = firstFilm.youtubeId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(firstFilm.youtubeId)}`
    : (firstFilm.vimeoId ? `https://vimeo.com/${encodeURIComponent(firstFilm.vimeoId)}` : '');

  const heroHtml = `
    <section class="hero-cinema theme-dark" id="hero">
      <div class="hero-backdrop" aria-hidden="true">
        ${renderResilientImg(
          '/assets/media/frozen-time-01-1200.webp',
          HERO_STILL.fallback,
          HERO_STILL.title,
          'width="1600" height="900" fetchpriority="high"',
          '100vw'
        )}
      </div>
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>

      <p class="hero-award-note">
        ${escapeHtml(t.hero.figCaption)}<br>
        ${escapeHtml(t.hero.figMeta)}
      </p>

      <div class="hero-stage">
        <div class="hero-bottom-split">
          <h1 class="hero-cinema-h1" id="hero-headline-el">
            <span class="line l1"><span class="hero-title-rise">${escapeHtml(t.hero.words[0])}</span></span>
            <span class="line l2"><span class="sheen">${escapeHtml(t.hero.words[1])}</span></span>
            <span class="line l3"><span class="sheen">${escapeHtml(t.hero.words[2])}</span></span>
          </h1>

          <div class="hero-right-col">
            <p class="hero-cinema-lead fade" id="hero-substatement-el">${escapeHtml(t.hero.substatement)}</p>

            <div class="hero-cinema-actions fade2">
              <a href="${escapeHtml(featuredFilmUrl)}" class="btn-cinema-primary">
                <span>${escapeHtml(t.hero.ctaPrimary)}</span>
                ${svgIcon('arrow-right')}
              </a>
              <a href="${escapeHtml(routePath(safeLang, 'filmography'))}" class="btn-cinema-ghost">
                <span>${escapeHtml(t.hero.ctaSecondary)}</span>
                ${svgIcon('arrow-right')}
              </a>
            </div>

            <p class="hero-award-mobile">${escapeHtml(t.hero.figCaption)} · ${escapeHtml(t.hero.figMeta)}</p>
          </div>
        </div>
      </div>
    </section>
  `;

  // Section 2: Selected Works — Page First, Video Second (no following counter badge!)
  const filmographyHtml = `
    <section class="band theme-dark" id="selected-works">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeSelected.headingTop)}</span></span>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeSelected.headingBottom)}</span></span>
          </h2>
          <a href="${escapeHtml(routePath(safeLang, 'filmography'))}" class="sec-link"><span>${escapeHtml(t.homeSelected.allWorksLink)}</span>${svgIcon('arrow-right')}</a>
        </div>

        <p class="filmo-mobile-hint t-mono">${escapeHtml(t.homeSelected.mobileTapHint)}</p>

        <div class="filmo-split-layout">
          <ol class="filmo-index-list" id="home-filmo-index">
            ${selectedFilms.map((film, i) => {
              const filmHref = routePath(safeLang, 'film', film.slug);
              const displayTitle = filmDisplayTitle(film, safeLang);
              const filmNote = film.tagline?.[safeLang] || film.story?.[safeLang] || '';
              const extUrl = film.youtubeId
                ? `https://www.youtube.com/watch?v=${encodeURIComponent(film.youtubeId)}`
                : (film.vimeoId ? `https://vimeo.com/${encodeURIComponent(film.vimeoId)}` : '');
              const isFirst = i === 0;
              return `
                <li class="filmo-row ${isFirst ? 'is-active is-mobile-open' : ''}"
                    data-reveal-seq
                    data-slug="${escapeHtml(film.slug)}"
                    data-title="${escapeHtml(displayTitle)}"
                    data-year="${escapeHtml(film.year)}"
                    data-place="${escapeHtml(film.location?.[safeLang] || '')}"
                    data-role="${escapeHtml(film.primaryRole?.[safeLang] || '')}"
                    data-logline="${escapeHtml(filmNote)}"
                    data-poster="${escapeHtml(film.poster.primary)}"
                    data-fallback="${escapeHtml(film.poster.fallback)}"
                    data-href="${escapeHtml(filmHref)}"
                    data-ext-url="${escapeHtml(extUrl)}"
                    data-ext-label="${escapeHtml(film.youtubeId ? t.homeSelected.openYoutube : t.filmDetail.openVimeo)}">
                  <div class="filmo-row-head">
                    <a href="${escapeHtml(filmHref)}" class="filmo-row-btn">
                      <span class="filmo-row-num">${escapeHtml(film.index)}</span>
                      <span class="filmo-row-main">
                        <span class="filmo-row-title">${escapeHtml(displayTitle)}</span>
                        <span class="filmo-row-sub">${escapeHtml(film.location?.[safeLang] || '')} · ${escapeHtml(film.year)}</span>
                      </span>
                    </a>
                  </div>
                  <div class="filmo-mobile-drawer">
                    <a href="${escapeHtml(filmHref)}" class="frame-box ratio-wide filmo-drawer-poster">
                      ${renderResilientImg(film.poster.primary, film.poster.fallback, displayTitle, 'loading="lazy" width="1280" height="720"')}
                    </a>
                    ${filmNote ? `<p class="filmo-drawer-note">${escapeHtml(filmNote)}</p>` : ''}
                    <div class="film-action-group">
                      <a href="${escapeHtml(filmHref)}" class="btn-swiss"><span>${escapeHtml(t.homeSelected.openPage)}</span>${svgIcon('arrow-right')}</a>
                      ${extUrl ? `<a href="${escapeHtml(extUrl)}" target="_blank" rel="noopener noreferrer" class="btn-tertiary-link"><span>${escapeHtml(film.youtubeId ? t.homeSelected.openYoutube : t.filmDetail.openVimeo)}</span>${svgIcon('arrow-up-right')}</a>` : ''}
                    </div>
                  </div>
                </li>
              `;
            }).join('')}
          </ol>

          <aside class="filmo-sticky-stage">
            <a id="pinned-preview-img-link" href="${escapeHtml(firstFilmHref)}" class="frame-box ratio-wide" style="display:block;">
              <img id="pinned-preview-img"
                   class="preview-img-layer"
                   src="${escapeHtml(firstFilm.poster.primary)}"
                   data-fallback="${escapeHtml(firstFilm.poster.fallback)}"
                   alt="${escapeHtml(filmDisplayTitle(firstFilm, safeLang))}"
                   decoding="async"
                   referrerpolicy="no-referrer"
                   onerror="if(!this.dataset.fbApplied){this.dataset.fbApplied='1';this.src=this.dataset.fallback;}else{this.parentElement&&this.parentElement.classList.add('is-broken');}"
                   width="1280"
                   height="720">
              <div class="frame-fallback" aria-hidden="true">
                <span>${escapeHtml(filmDisplayTitle(firstFilm, safeLang))}</span>
              </div>
            </a>

            <h3 id="pinned-preview-title" class="preview-title-serif"><a id="pinned-preview-title-link" href="${escapeHtml(firstFilmHref)}">${escapeHtml(filmDisplayTitle(firstFilm, safeLang))}</a></h3>
            <p id="pinned-preview-logline" class="preview-logline-text" ${(firstFilm.tagline?.[safeLang] || firstFilm.story?.[safeLang]) ? '' : 'hidden'}>${escapeHtml(firstFilm.tagline?.[safeLang] || firstFilm.story?.[safeLang] || '')}</p>

            <dl class="preview-ledger">
              <div class="preview-ledger-cell">
                <dt>${escapeHtml(t.homeSelected.roleLabel)}</dt>
                <dd id="pinned-preview-role">${escapeHtml(firstFilm.primaryRole?.[safeLang] || '')}</dd>
              </div>
              <div class="preview-ledger-cell">
                <dt>${escapeHtml(t.homeSelected.locationYearLabel)}</dt>
                <dd id="pinned-preview-location-year">${escapeHtml(firstFilm.location?.[safeLang] || '')} · ${escapeHtml(firstFilm.year)}</dd>
              </div>
            </dl>

            <div class="film-action-group preview-actions">
              <a id="pinned-preview-link" href="${escapeHtml(firstFilmHref)}" class="btn-swiss"><span>${escapeHtml(t.homeSelected.openPage)}</span>${svgIcon('arrow-right')}</a>
              <a id="pinned-preview-ext" href="${escapeHtml(firstFilmExtUrl)}" target="_blank" rel="noopener noreferrer" class="btn-tertiary-link" ${firstFilmExtUrl ? '' : 'hidden'}><span>${escapeHtml(t.homeSelected.openYoutube)}</span>${svgIcon('arrow-up-right')}</a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;

  // Section 3: Projects & Photography Services
  const topProjects = projects.slice(0, 2);
  const renderProjectFigure = (proj, extraClass) => {
    const isExt = Boolean(proj.externalUrl);
    const href = isExt ? proj.externalUrl : (proj.pageKey ? routePath(safeLang, proj.pageKey) : routePath(safeLang, 'film', proj.slug || 'frozen-time-what-if'));
    const attrs = isExt ? 'target="_blank" rel="noopener noreferrer"' : '';
    const descText = proj.description?.[safeLang] || proj.description?.en || '';
    const titleText = proj.title?.[safeLang] || proj.title?.en || '';
    const metaText = proj.meta?.[safeLang] || proj.meta?.en || '';
    return `
      <a href="${escapeHtml(href)}" ${attrs} class="project-piece ${extraClass}" data-reveal-seq>
        <figure style="margin:0;">
          <div class="frame-box ${proj.ratioClass}">
            ${renderResilientImg(proj.image.primary, proj.image.fallback, titleText, `loading="lazy" width="1200" height="${proj.ratioClass === 'ratio-portrait' ? 1500 : 675}"`)}
          </div>
          <figcaption class="project-figcaption">
            <span class="project-figcaption-title">${escapeHtml(titleText)}</span>
            <span class="project-figcaption-meta">${escapeHtml(metaText)}${isExt ? ` ${svgIcon('arrow-up-right')}` : ''}</span>
          </figcaption>
          ${descText ? `<p class="project-figcaption-desc">${escapeHtml(descText)}</p>` : ''}
        </figure>
      </a>
    `;
  };

  const projectsHtml = `
    <section class="band theme-dark" id="projects-services">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeProjects.headingTop)}</span></span>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeProjects.headingBottom)}</span></span>
          </h2>
          <a href="${escapeHtml(routePath(safeLang, 'projects'))}" class="sec-link"><span>${escapeHtml(t.homeProjects.allProjectsLink)}</span>${svgIcon('arrow-right')}</a>
        </div>

        <p class="band-intro-copy">${escapeHtml(t.homeProjects.ratioNote)}</p>

        <div class="projects-top-row">
          ${topProjects.map((proj, idx) => renderProjectFigure(proj, idx === 0 ? 'project-piece--wide' : 'project-piece--portrait')).join('')}
        </div>
      </div>
    </section>
  `;

  // Section 4: Personal intro (no "Verified Profile" or facts table)
  const aboutHtml = `
    <section class="band theme-accent" id="about-creator">
      <div class="wrap about-editorial-grid" data-reveal>
        ${renderAboutBadge(safeLang, profile)}

        <div class="about-body-wrap">
          <span class="sec-kicker">${escapeHtml(t.homeAbout.kicker)}</span>
          <h2 class="about-display-name" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">Dominik</span></span>
            <span class="reveal-mask"><span class="reveal-rise">Šuškevič</span></span>
          </h2>
          <p class="about-bio-copy" id="home-about-bio">${escapeHtml(t.homeAbout.bio)}</p>
          <div>
            <a href="${escapeHtml(routePath(safeLang, 'about'))}" class="sec-link"><span>${escapeHtml(t.homeAbout.readProfile)}</span>${svgIcon('arrow-right')}</a>
          </div>
        </div>
      </div>
    </section>
  `;

  // Section 5: 3 Core Disciplines (Directing, Cinematography, Editing)
  const disciplinesHtml = `
    <section class="band theme-dark" id="disciplines">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeDisciplines.headingTop)}</span></span>
          </h2>
        </div>

        <div class="disciplines-accordion" id="disciplines-accordion" data-reveal>
          ${DISCIPLINES.map((disc, i) => `
            <div class="discipline-item ${i === 0 ? 'is-open' : ''}">
              <button type="button"
                      class="discipline-trigger"
                      aria-expanded="${i === 0 ? 'true' : 'false'}"
                      aria-controls="disc-panel-${disc.key}">
                <span class="discipline-num">${escapeHtml(disc.code)}</span>
                <span class="discipline-label">${escapeHtml(disc.label[safeLang] || disc.label.en)}</span>
                <span class="discipline-tag">${escapeHtml(disc.tag[safeLang] || disc.tag.en)}</span>
                <span class="discipline-plus" aria-hidden="true">${i === 0 ? svgIcon('minus') : svgIcon('plus')}</span>
              </button>
              <div class="discipline-panel" id="disc-panel-${disc.key}">
                <div class="discipline-panel-inner">
                  <p class="discipline-summary">${escapeHtml(disc.summary[safeLang] || disc.summary.en)}</p>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  const homeCollabHtml = renderHomeCollabSection(safeLang, { svgIcon, escapeHtml });

  const titles = {
    en: 'Dominik Šuškevič — Short Films from Lithuania',
    lt: 'Dominik Šuškevič — trumpi filmai iš Lietuvos',
    fr: 'Dominik Šuškevič — Courts métrages de Lituanie',
    pl: 'Dominik Šuškevič — krótkie filmy z Litwy',
    ar: 'Dominik Šuškevič — أفلام قصيرة من ليتوانيا'
  };
  const descriptions = {
    en: 'Short films by Dominik Šuškevič, director, cinematographer and editor in Lithuania. Watch Frozen Time: What If and the Winter series, or join a film project.',
    lt: 'Režisierius, operatorius ir montuotojas Dominik Šuškevič. Trumpi filmai iš Lietuvos: „Frozen Time: What If“, serija „Winter“ ir kino bendradarbiavimas.',
    fr: 'Courts métrages de Dominik Šuškevič, réalisateur, chef opérateur et monteur en Lituanie : Frozen Time: What If, la série Winter et des collaborations.',
    pl: 'Krótkie filmy Dominika Šuškeviča, reżysera, operatora i montażysty z Litwy. Zobacz Frozen Time: What If i serię Winter albo dołącz do projektu filmowego.',
    ar: 'أفلام قصيرة للمخرج ومدير التصوير دومينيك شوشكيفيتش (Dominik Šuškevič) من ليتوانيا: Frozen Time: What If وسلسلة Winter، مع فرصة للمشاركة في مشروع فيلم.'
  };

  return renderShell({
    lang: safeLang,
    pageKey: 'home',
    title: titles[safeLang],
    description: descriptions[safeLang],
    ogImage: '/assets/og/frozen-time-what-if-og.jpg',
    ogImageAlt: titles[safeLang],
    preloadImage: '/assets/media/frozen-time-01-1200.webp',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': buildWebsiteAndPersonNodes(safeLang, profile)
    },
    profile,
    mainHtml: `${heroHtml}${filmographyHtml}${projectsHtml}${aboutHtml}${disciplinesHtml}${homeCollabHtml}`
  });
}

// --------------------------------------------------------------------------
// 2. FILMOGRAPHY PAGE
// --------------------------------------------------------------------------
export function renderFilmographyPage(lang, activeRole = 'all', catalog = FILMS, profile = null, activeYear = 'all', activeGenre = 'all') {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang].filmographyPage;
  const validRoles = new Set(['all', 'directing', 'cinematography', 'editing']);
  const safeRole = validRoles.has(activeRole) ? activeRole : 'all';
  const validYears = new Set(['all', '2026', '2025', '2024']);
  const safeYear = validYears.has(String(activeYear)) ? String(activeYear) : 'all';
  const validGenres = new Set(['all', 'short-drama', 'visual-study']);
  const safeGenre = validGenres.has(activeGenre) ? activeGenre : 'all';
  const queryStr = safeRole === 'all' ? '' : `?role=${encodeURIComponent(safeRole)}`;

  const isFilmVisible = (film) => {
    const matchRole = safeRole === 'all' || (Array.isArray(film.disciplines) && film.disciplines.includes(safeRole));
    const matchYear = safeYear === 'all' || String(film.year) === safeYear;
    const matchGenre = safeGenre === 'all' || (film.genreKey || 'visual-study') === safeGenre;
    return matchRole && matchYear && matchGenre;
  };
  const visibleTotal = catalog.filter(isFilmVisible).length;
  const pageTitle = `${t.heading} (${catalog.length}) — Dominik Šuškevič`;
  const pageUrl = `${SITE_URL}${routePath(safeLang, 'filmography')}`;

  const filmographyJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        name: t.heading,
        numberOfItems: catalog.length,
        itemListElement: catalog.map((film, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${SITE_URL}${routePath(safeLang, 'film', film.slug)}`,
          name: filmDisplayTitle(film, safeLang)
        }))
      },
      buildBreadcrumbNode([
        { name: 'Dominik Šuškevič', url: `${SITE_URL}${routePath(safeLang, 'home')}` },
        { name: t.heading, url: pageUrl }
      ])
    ]
  };

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="hero-title-rise">${escapeHtml(t.heading)}</span></span></h1>
        <p class="band-intro-copy" style="margin-top: 20px;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-dark" style="padding-top: clamp(28px, 4vw, 48px);">
      <div class="wrap">
        <div class="filmo-filter-bar" role="group" aria-label="${escapeHtml(t.filterRoleLabel)}">
          <div class="filmo-filter-group">
            <span class="filmo-filter-label t-mono">${escapeHtml(t.filterRoleLabel)}</span>
            <div class="filmo-filter-btns" id="filmo-role-filters">
              ${t.filters.map((f) => `
                <button type="button" class="filter-btn ${safeRole === f.key ? 'is-active' : ''}" data-role="${escapeHtml(f.key)}" aria-pressed="${safeRole === f.key ? 'true' : 'false'}">
                  ${escapeHtml(f.label)}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="filmo-filter-group">
            <span class="filmo-filter-label t-mono">${escapeHtml(t.filterYearLabel)}</span>
            <div class="filmo-filter-btns" id="filmo-year-filters">
              ${t.yearFilters.map((f) => `
                <button type="button" class="filter-btn ${safeYear === f.key ? 'is-active' : ''}" data-year="${escapeHtml(f.key)}" aria-pressed="${safeYear === f.key ? 'true' : 'false'}">
                  ${escapeHtml(f.label)}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="filmo-filter-group">
            <span class="filmo-filter-label t-mono">${escapeHtml(t.filterGenreLabel)}</span>
            <div class="filmo-filter-btns" id="filmo-genre-filters">
              ${t.genreFilters.map((f) => `
                <button type="button" class="filter-btn ${safeGenre === f.key ? 'is-active' : ''}" data-genre="${escapeHtml(f.key)}" aria-pressed="${safeGenre === f.key ? 'true' : 'false'}">
                  ${escapeHtml(f.label)}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="filmo-archive-layout">
          <ol class="filmo-list-table" id="filmo-list-view">
            ${catalog.map((film) => {
              const visible = isFilmVisible(film);
              const displayTitle = filmDisplayTitle(film, safeLang);
              const filmHref = routePath(safeLang, 'film', film.slug);
              const extUrl = film.youtubeId
                ? `https://www.youtube.com/watch?v=${encodeURIComponent(film.youtubeId)}`
                : (film.vimeoId ? `https://vimeo.com/${encodeURIComponent(film.vimeoId)}` : '');
              return `
              <li class="filmo-list-item"
                  data-reveal-seq
                  data-slug="${escapeHtml(film.slug)}"
                  data-disciplines="${escapeHtml(film.disciplines.join(','))}"
                  data-year="${escapeHtml(film.year)}"
                  data-genre="${escapeHtml(film.genreKey || 'visual-study')}"
                  data-poster="${escapeHtml(film.poster?.primary || '')}"
                  data-fallback="${escapeHtml(film.poster?.fallback || '')}"
                  data-title="${escapeHtml(displayTitle)}"
                  ${visible ? '' : 'hidden'}>
                <a href="${escapeHtml(filmHref)}" class="filmo-list-row">
                  <span class="filmo-list-num tabular">${escapeHtml(film.index)}</span>
                  <span class="filmo-list-thumb" aria-hidden="true">
                    ${renderResilientImg(film.poster?.primary || '', film.poster?.fallback || '', '', 'loading="lazy" width="160" height="90"', '120px')}
                  </span>
                  <span class="filmo-list-content">
                    <span class="filmo-list-title">${escapeHtml(displayTitle)}</span>
                    <span class="filmo-list-meta tabular">${escapeHtml(film.location?.[safeLang] || '')} · ${escapeHtml(film.year)}</span>
                  </span>
                </a>
                <div class="filmo-list-actions film-action-group--list">
                  <a href="${escapeHtml(filmHref)}#film-player-stage" class="filmo-list-play">${svgIcon('play')}<span>${escapeHtml(COPY[safeLang].homeSelected.watchBtn)}</span></a>
                  ${extUrl ? `<a href="${escapeHtml(extUrl)}" target="_blank" rel="noopener noreferrer" class="btn-tertiary-link"><span>${escapeHtml(COPY[safeLang].filmDetail.openExternal)}</span>${svgIcon('arrow-up-right')}</a>` : ''}
                </div>
              </li>
            `;
            }).join('')}
          </ol>

          <div class="filmo-hover-preview" id="filmo-hover-preview" aria-hidden="true">
            <div class="frame-box ratio-wide">
              <img id="filmo-hover-img" alt="" decoding="async" referrerpolicy="no-referrer">
            </div>
            <div class="filmo-hover-caption t-mono" id="filmo-hover-caption"></div>
          </div>
        </div>

        <div id="filmo-empty-state" ${visibleTotal > 0 ? 'hidden' : ''} style="padding: 48px 0; border-top: 1px solid var(--line-dark); border-bottom: 1px solid var(--line-dark);">
          <h2 class="t-h3">${escapeHtml(t.emptyTitle)}</h2>
          <p style="margin: 12px 0 24px; max-width: 34em; color: var(--muted);">${escapeHtml(t.emptyBody)}</p>
          <div class="film-action-group">
            <button type="button" id="filmo-reset-filters-btn" class="btn-swiss">${escapeHtml(t.resetFilters)}</button>
            <a href="${escapeHtml(routePath(safeLang, 'contact'))}" class="btn-swiss-outline"><span>${escapeHtml(t.emptyCta)}</span>${svgIcon('arrow-right')}</a>
          </div>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey: 'filmography',
    queryStr,
    title: pageTitle,
    description: clipDescription(`${t.lead} ${t.winterIntro}`),
    ogImage: '/assets/og/dp-films-og-default.jpg',
    jsonLd: filmographyJsonLd,
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 3. FILM DETAIL PAGE — Inline Click-to-Play, NO Cinema Mode, Calm Layout
// --------------------------------------------------------------------------
export function renderFilmDetailPage(lang, film, catalog = FILMS, profile = null) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang].filmDetail;
  const idx = catalog.findIndex((f) => f.slug === film.slug);
  const prevFilm = catalog[(idx - 1 + catalog.length) % catalog.length] || film;
  const nextFilm = catalog[(idx + 1) % catalog.length] || film;
  const displayTitle = filmDisplayTitle(film, safeLang);
  const filmUrl = `${SITE_URL}${routePath(safeLang, 'film', film.slug)}`;
  const watchExternalUrl = film.youtubeId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(film.youtubeId)}`
    : (film.vimeoId ? `https://vimeo.com/${encodeURIComponent(film.vimeoId)}` : '');
  const rolesText = film.primaryRole?.[safeLang] || film.primaryRole?.en || '';
  const isWinterFilm = String(film.slug || '').startsWith('winter-');
  const taglineText = film.tagline?.[safeLang] || '';
  const storyText = film.story?.[safeLang] || '';
  const albumUrl = film.photoAlbum?.[safeLang] || '';
  const albumNote = film.photoAlbumNote?.[safeLang] || '';

  const metaDescription = buildFilmDescription(film, safeLang);

  const relatedFilms = catalog
    .filter((f) => f.slug !== film.slug)
    .sort((a, b) => {
      const aScore = (a.year === film.year ? 2 : 0) + (a.genreKey === film.genreKey ? 1 : 0);
      const bScore = (b.year === film.year ? 2 : 0) + (b.genreKey === film.genreKey ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 3);

  const movieJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildMovieNode(film, safeLang),
      buildBreadcrumbNode([
        { name: 'Dominik Šuškevič', url: `${SITE_URL}${routePath(safeLang, 'home')}` },
        { name: COPY[safeLang].nav.filmography, url: `${SITE_URL}${routePath(safeLang, 'filmography')}` },
        { name: displayTitle, url: filmUrl }
      ])
    ]
  };

  const inlineProvider = film.youtubeId ? 'youtube' : (film.vimeoId ? 'vimeo' : '');
  const inlineId = film.youtubeId || film.vimeoId || '';

  const stageSynopsisText = storyText || (isWinterFilm ? COPY[safeLang].filmographyPage.winterIntro : '');

  const mainHtml = `
    <section class="page-hero page-hero--film theme-dark">
      <div class="wrap page-hero-inner">
        <a href="${escapeHtml(routePath(safeLang, 'filmography'))}" class="sec-link" style="margin-bottom: 18px; display:inline-flex;">${svgIcon('arrow-left')}<span>${escapeHtml(t.backLink)}</span></a>
        <h1 class="page-hero-h1"><span class="line l1"><span class="hero-title-rise">${escapeHtml(displayTitle)}</span></span></h1>
        ${taglineText ? `<p class="film-hero-tagline">${escapeHtml(taglineText)}</p>` : ''}
        <p class="film-hero-meta">
          <span class="tabular">${escapeHtml(film.year)}</span>
          ${film.runtime?.[safeLang] ? `<span aria-hidden="true">·</span><span>${escapeHtml(film.runtime[safeLang])}</span>` : ''}
          ${film.location?.[safeLang] ? `<span aria-hidden="true">·</span><span>${escapeHtml(film.location[safeLang])}</span>` : ''}
        </p>
      </div>
    </section>

    <section class="player-stage theme-dark" id="film-player-stage">
      <div class="wrap player-stage-inner">
        <div class="player-frame ratio-wide" id="film-player-frame"
             ${inlineId ? `data-inline-provider="${inlineProvider}" data-inline-id="${escapeHtml(inlineId)}" data-inline-title="${escapeHtml(displayTitle)}"` : ''}>
          ${inlineId ? `
            <button type="button"
                    class="player-poster-btn"
                    id="film-inline-play-btn"
                    data-inline-play-trigger
                    aria-label="${escapeHtml(t.playPrompt)} — ${escapeHtml(displayTitle)}">
              ${renderResilientImg(film.poster.primary, film.poster.fallback, displayTitle, 'width="1600" height="900" fetchpriority="high"')}
            </button>
          ` : renderResilientImg(film.poster.primary, film.poster.fallback, displayTitle, 'width="1600" height="900" fetchpriority="high"')}
        </div>

        ${stageSynopsisText ? `<p class="${storyText ? 'film-stage-synopsis' : 'film-stage-synopsis film-stage-synopsis--muted'}">${escapeHtml(stageSynopsisText)}</p>` : ''}

        <div class="player-below-actions film-action-group film-action-group--detail">
          ${inlineId ? `<button type="button" class="btn-swiss" data-inline-play-trigger>${svgIcon('play')}<span>${escapeHtml(t.playPrompt)}</span></button>` : ''}
          ${watchExternalUrl ? `
            <a href="${escapeHtml(watchExternalUrl)}"
               target="_blank"
               rel="noopener noreferrer"
               class="btn-tertiary-link">
              <span>${escapeHtml(film.youtubeId ? t.openExternal : t.openVimeo)}</span>
              ${svgIcon('arrow-up-right')}
            </a>
          ` : ''}
        </div>

        ${albumUrl ? `
          <div class="winter-series-callout">
            ${albumNote ? `<p class="winter-series-note">${escapeHtml(albumNote)}</p>` : ''}
            <a href="${escapeHtml(albumUrl)}"
               target="_blank"
               rel="noopener"
               class="photo-album-btn"
               data-photo-album-slug="${escapeHtml(film.slug)}"
               data-photo-album-lang="${escapeHtml(safeLang)}">
              <span>${escapeHtml(t.photoAlbumLabel)}</span>
              ${svgIcon('arrow-up-right')}
            </a>
          </div>
        ` : ''}
      </div>
    </section>

    <section class="band theme-dark">
      <div class="wrap film-credits-split">
        <div class="film-credits-col" data-reveal>
          <span class="sec-kicker">${escapeHtml(t.creditsHeading)}</span>
          <table class="credits-ledger" style="margin-top: 24px;">
            <tbody>
              <tr>
                <th scope="row">${escapeHtml(t.labels.year)}</th>
                <td class="tabular">${escapeHtml(film.year)}</td>
              </tr>
              ${film.runtime?.[safeLang] ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.runtime)}</th>
                  <td>${escapeHtml(film.runtime[safeLang])}</td>
                </tr>
              ` : ''}
              ${rolesText ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.roles)}</th>
                  <td>${escapeHtml(rolesText)}</td>
                </tr>
              ` : ''}
              ${film.location?.[safeLang] ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.location)}</th>
                  <td>${escapeHtml(film.location[safeLang])}</td>
                </tr>
              ` : ''}
              ${film.music ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.music)}</th>
                  <td>${escapeHtml(film.music)}</td>
                </tr>
              ` : ''}
              ${film.award?.[safeLang] ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.award)}</th>
                  <td><a href="${escapeHtml(routePath(safeLang, 'awards'))}" style="text-decoration:underline;text-underline-offset:4px;">${escapeHtml(film.award[safeLang])}</a></td>
                </tr>
              ` : ''}
              ${film.imdbId ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.imdb)}</th>
                  <td><a href="https://www.imdb.com/title/${encodeURIComponent(film.imdbId)}/" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;text-decoration:underline;text-underline-offset:4px;"><span>${escapeHtml(film.imdbId)}</span>${svgIcon('arrow-up-right')}</a></td>
                </tr>
              ` : ''}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    ${film.stills && film.stills.length ? `
      <section class="band theme-dark">
        <div class="wrap">
          <div class="sec-head">
            <h2 class="t-monumental-h2" data-reveal-heading>
              <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.stillsHeading)}</span></span>
            </h2>
          </div>
          <div class="stills-stagger">
            ${film.stills.map((st) => `
              <div class="${st.layout}" data-reveal>
                <div class="frame-box ${st.ratio}">
                  ${renderResilientImg(st.primary, st.fallback, st.caption?.[safeLang] || displayTitle, 'loading="lazy" width="1200" height="800"')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    ` : ''}

    <section class="band theme-dark related-works-band">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-h2">${escapeHtml(t.relatedHeading)}</h2>
          <a href="${escapeHtml(routePath(safeLang, 'filmography'))}" class="sec-link"><span>${escapeHtml(COPY[safeLang].homeSelected.allWorksLink)}</span>${svgIcon('arrow-right')}</a>
        </div>
        <div class="related-works-grid" data-reveal>
          ${relatedFilms.map((rel) => {
            const relTitle = filmDisplayTitle(rel, safeLang);
            return `
              <a href="${escapeHtml(routePath(safeLang, 'film', rel.slug))}" class="related-work-card">
                <div class="frame-box ratio-wide">
                  ${renderResilientImg(rel.poster.primary, rel.poster.fallback, relTitle, 'loading="lazy" width="640" height="360"', '(max-width: 720px) 100vw, 33vw')}
                </div>
                <h3 class="related-work-title">${escapeHtml(relTitle)}</h3>
                <p class="related-work-meta tabular">${escapeHtml(rel.location?.[safeLang] || '')} · ${escapeHtml(rel.year)}</p>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <section class="next-work-strip">
      <nav class="wrap film-prev-next-nav" aria-label="${escapeHtml(t.relatedHeading)}">
        ${[[prevFilm, t.prevWork, 'arrow-left'], [nextFilm, t.nextWork, 'arrow-right']].map(([navFilm, label, icon]) => `
        <a href="${escapeHtml(routePath(safeLang, 'film', navFilm.slug))}" class="film-nav-row">
          <span class="film-nav-row-inner">
            <span class="film-nav-dir" style="display:inline-flex;align-items:center;gap:8px;">${icon === 'arrow-left' ? svgIcon(icon) : ''}<span>${escapeHtml(label)}</span>${icon === 'arrow-right' ? svgIcon(icon) : ''}</span>
            <span class="film-nav-title">${escapeHtml(filmDisplayTitle(navFilm, safeLang))}</span>
          </span>
        </a>`).join('')}
      </nav>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey: 'film',
    slug: film.slug,
    title: `${displayTitle} (${film.year}) — Dominik Šuškevič`,
    description: metaDescription,
    ogImage: resolveFilmOgImage(film),
    ogImageAlt: `${displayTitle} — Dominik Šuškevič`,
    ogType: 'video.movie',
    preloadImage: film.poster.primary,
    jsonLd: movieJsonLd,
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 4. PROJECTS & SERVICES PAGE
// --------------------------------------------------------------------------
export function renderProjectsPage(lang, profile = null, projects = CREATIVE_PROJECTS) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang].projectsPage;
  const pageUrl = `${SITE_URL}${routePath(safeLang, 'projects')}`;

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="hero-title-rise">${escapeHtml(t.heading)}</span></span></h1>
        <p class="band-intro-copy" style="margin-top: 20px;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-dark">
      <div class="wrap">
        <div class="projects-top-row">
          ${projects.map((proj, idx) => {
            const isExt = Boolean(proj.externalUrl);
            const href = isExt ? proj.externalUrl : (proj.pageKey ? routePath(safeLang, proj.pageKey) : routePath(safeLang, 'film', proj.slug || 'frozen-time-what-if'));
            const attrs = isExt ? 'target="_blank" rel="noopener noreferrer"' : '';
            const titleText = proj.title?.[safeLang] || proj.title?.en || '';
            const metaText = proj.meta?.[safeLang] || proj.meta?.en || '';
            const descText = proj.description?.[safeLang] || proj.description?.en || '';
            return `
              <a href="${escapeHtml(href)}" ${attrs} class="project-piece ${idx === 0 ? 'project-piece--wide' : 'project-piece--portrait'}" data-reveal-seq>
                <figure style="margin:0;">
                  <div class="frame-box ${proj.ratioClass}">
                    ${renderResilientImg(proj.image.primary, proj.image.fallback, titleText, 'loading="lazy" width="1200" height="675"')}
                  </div>
                  <figcaption class="project-figcaption">
                    <span class="project-figcaption-title">${escapeHtml(titleText)}</span>
                    <span class="project-figcaption-meta">${escapeHtml(metaText)}${isExt ? ` ${svgIcon('arrow-up-right')}` : ''}</span>
                  </figcaption>
                  ${descText ? `<p class="project-figcaption-desc">${escapeHtml(descText)}</p>` : ''}
                </figure>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <section class="band theme-accent">
      <div class="wrap grid-12" style="align-items: center;" data-reveal>
        <div class="col-1-7">
          <span class="sec-kicker">${escapeHtml(t.photoBannerTitle)}</span>
          <h2 class="t-h2" style="margin-top: 12px;">${escapeHtml(t.photoBannerHeading)}</h2>
          <p style="margin: 14px 0 0; max-width: 70ch; color: var(--muted);">${escapeHtml(t.photoBannerDesc)}</p>
        </div>
        <div class="col-8-12">
          <a href="${escapeHtml(CREATOR.servicesUrl)}" target="_blank" rel="noopener noreferrer" class="btn-swiss"><span>${escapeHtml(t.photoBannerServicesCta)}</span>${svgIcon('arrow-up-right')}</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey: 'projects',
    title: `${t.heading} — Dominik Šuškevič`,
    description: clipDescription(`${t.lead} ${t.photoBannerDesc}`),
    ogImage: '/assets/og/dp-films-og-default.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ...buildWebsiteAndPersonNodes(safeLang, profile),
        buildBreadcrumbNode([
          { name: 'Dominik Šuškevič', url: `${SITE_URL}${routePath(safeLang, 'home')}` },
          { name: t.heading, url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 5. PERSONAL PAGE (Me / Aš / Moi / Ja), RECOGNITION & COLLABORATION
// Zero duplication: Recognition shown cleanly ONCE with poster thumbnail.
// --------------------------------------------------------------------------
export function renderAboutPage(lang, profile = null, subPageKey = 'about') {
  const safeLang = normalizeLang(lang);
  if (subPageKey === 'collaboration') {
    return renderCollaborationHubPage(safeLang, profile, {
      renderShell,
      svgIcon,
      escapeHtml,
      renderResilientImg,
      buildWebsiteAndPersonNodes,
      buildBreadcrumbNode
    });
  }
  const t = COPY[safeLang].aboutPage;
  const displayName = profile?.name || CREATOR.name;
  const safeKey = ['about', 'awards'].includes(subPageKey) ? subPageKey : 'about';
  const pageUrl = `${SITE_URL}${routePath(safeLang, safeKey)}`;

  const headingBySub = {
    about: displayName,
    awards: t.awardsTitle,
    collaboration: t.collabTitle
  };
  const titleBySub = {
    about: `${displayName} — ${COPY[safeLang].nav.about}`,
    awards: `${t.awardsTitle} — ${displayName}`,
    collaboration: `${t.collabTitle} — ${displayName}`
  };
  const descBySub = {
    about: clipDescription(COPY[safeLang].homeAbout.bio),
    awards: clipDescription(`${AWARDS_LEDGER[0].work}. ${AWARDS_LEDGER[0].award[safeLang]}`),
    collaboration: t.collabTitle
  };

  const profileSection = `
    <section class="band theme-accent">
      <div class="wrap about-editorial-grid" data-reveal>
        ${renderAboutBadge(safeLang, profile)}
        <div class="about-body-wrap">
          <p class="about-bio-copy" style="font-weight: 600;">${escapeHtml(t.greeting)}</p>
          ${t.paragraphs.map((p) => `<p class="about-bio-copy">${escapeHtml(p)}</p>`).join('')}
          <div class="film-action-group" style="margin-top: 8px;">
            <a href="${escapeHtml(routePath(safeLang, 'filmography'))}" class="btn-swiss"><span>${escapeHtml(COPY[safeLang].nav.filmography)}</span>${svgIcon('arrow-right')}</a>
            <a href="${escapeHtml(CREATOR.servicesUrl)}" target="_blank" rel="noopener noreferrer" class="btn-swiss-outline"><span>${escapeHtml(t.servicesLinkLabel)}</span>${svgIcon('arrow-up-right')}</a>
          </div>
        </div>
      </div>
    </section>
  `;

  const disciplinesSection = `
    <section class="band theme-dark">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.disciplinesTitle)}</span></span>
          </h2>
        </div>
        <div class="terms-grid" data-reveal>
          ${DISCIPLINES.map((disc) => `
            <article class="term-card">
              <div class="term-num">${escapeHtml(disc.code)}</div>
              <h3 class="term-title">${escapeHtml(disc.label[safeLang] || disc.label.en)}</h3>
              <p class="term-desc">${escapeHtml(disc.summary[safeLang] || disc.summary.en)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  const timelineSection = `
    <section class="band theme-dark" id="creative-timeline">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.timelineTitle)}</span></span>
          </h2>
        </div>
        <ol class="timeline-ledger" id="about-timeline-list" data-reveal>
          ${CREATIVE_TIMELINE.map((entry) => `
            <li class="timeline-row">
              <span class="timeline-year t-mono tabular">${escapeHtml(entry.year)}</span>
              <div class="timeline-body">
                <h3 class="timeline-title">${escapeHtml(entry.title[safeLang] || entry.title.en)}</h3>
                <p class="timeline-detail">${escapeHtml(entry.detail[safeLang] || entry.detail.en)}</p>
              </div>
            </li>
          `).join('')}
        </ol>
      </div>
    </section>
  `;

  const awardsSection = `
    <section class="band theme-dark" id="awards-ledger">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.awardsTitle)}</span></span>
          </h2>
        </div>
        <div class="awards-clean-list" data-reveal>
          ${AWARDS_LEDGER.map((item) => `
            <article class="award-card">
              <a href="${escapeHtml(routePath(safeLang, 'film', item.slug))}" class="award-card-poster">
                ${renderResilientImg(item.poster.primary, item.poster.fallback, item.work, 'loading="lazy" width="160" height="200"', '140px')}
              </a>
              <div class="award-card-body">
                <div class="t-mono tabular award-card-year">${escapeHtml(item.year)}</div>
                <h3 class="award-card-title">
                  <a href="${escapeHtml(routePath(safeLang, 'film', item.slug))}">${escapeHtml(item.work)}</a>
                </h3>
                <p class="award-card-line">${escapeHtml(item.award[safeLang] || item.award.en)}</p>
                <div class="film-award-links" style="margin-top: 14px;">
                  <a href="${escapeHtml(item.festivalUrl)}" target="_blank" rel="noopener noreferrer" class="sec-link"><span>${escapeHtml(COPY[safeLang].filmDetail.festivalLink)}</span>${svgIcon('arrow-up-right')}</a>
                  <a href="${escapeHtml(CREATOR.imdbUrl)}" target="_blank" rel="noopener noreferrer" class="sec-link"><span>${escapeHtml(COPY[safeLang].filmDetail.awardLinks.imdb)}</span>${svgIcon('arrow-up-right')}</a>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  const collaborationSection = `
    <section class="band theme-dark" id="collaboration-guarantees">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.collabTitle)}</span></span>
          </h2>
        </div>
        <div class="terms-grid" data-reveal>
          ${t.guarantees.map((g) => `
            <article class="term-card">
              <div class="term-num">${escapeHtml(g.num)}</div>
              <h3 class="term-title">${escapeHtml(g.title)}</h3>
              <p class="term-desc">${escapeHtml(g.desc)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  let bodySections = `${profileSection}${disciplinesSection}${timelineSection}`;
  if (safeKey === 'awards') {
    bodySections = `${awardsSection}`;
  } else if (safeKey === 'collaboration') {
    bodySections = `${collaborationSection}`;
  }

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="hero-title-rise">${escapeHtml(headingBySub[safeKey])}</span></span></h1>
      </div>
    </section>
    ${bodySections}
  `;

  return renderShell({
    lang: safeLang,
    pageKey: safeKey,
    title: titleBySub[safeKey],
    description: descBySub[safeKey],
    ogImage: safeKey === 'awards' ? '/assets/og/frozen-time-what-if-og.jpg' : '/assets/og/portrait-og.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ...buildWebsiteAndPersonNodes(safeLang, profile),
        {
          '@type': 'ProfilePage',
          name: titleBySub[safeKey],
          url: pageUrl,
          description: descBySub[safeKey],
          mainEntity: { '@id': `${SITE_URL}/#person` }
        },
        buildBreadcrumbNode([
          { name: displayName, url: `${SITE_URL}${routePath(safeLang, 'home')}` },
          { name: headingBySub[safeKey], url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}

export function renderJoinProjectPage(lang, profile = null) {
  return renderJoinProjectView(lang, profile, {
    renderShell,
    svgIcon,
    escapeHtml,
    buildBreadcrumbNode
  });
}

export function renderPresentIdeaPage(lang, profile = null) {
  return renderPresentIdeaView(lang, profile, {
    renderShell,
    svgIcon,
    escapeHtml,
    buildBreadcrumbNode
  });
}

// --------------------------------------------------------------------------
// 6. CONTACT & FORM PAGE
// --------------------------------------------------------------------------
export function renderContactPage(lang, profile = null) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang].contactPage;
  const f = t.labels;
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const mailtoHref = buildMailtoHref(contactEmail, safeLang);
  const igUrl = profile?.instagramUrl || CREATOR.instagramUrl;
  const igHandle = profile?.instagramHandle || CREATOR.instagramHandle;
  const tgUrl = profile?.telegramUrl || CREATOR.telegramUrl;
  const tgHandle = profile?.telegramHandle || CREATOR.telegramHandle;
  const pageUrl = `${SITE_URL}${routePath(safeLang, 'contact')}`;

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="hero-title-rise">${escapeHtml(t.heading)}</span></span></h1>
      </div>
    </section>

    <section class="band theme-dark">
      <div class="wrap grid-12">
        <div class="col-1-5">
          <p class="band-intro-copy">${escapeHtml(t.lead)}</p>
          <span class="sec-kicker">${escapeHtml(t.channelsTitle)}</span>
          <dl class="about-facts">
            <div class="about-fact-row">
              <dt>${escapeHtml(t.emailLabel)}</dt>
              <dd><a href="${escapeHtml(mailtoHref)}" data-contact-email style="text-decoration:underline; text-underline-offset:4px;">${escapeHtml(contactEmail)}</a></dd>
            </div>
            <div class="about-fact-row">
              <dt>Telegram</dt>
              <dd><a href="${escapeHtml(tgUrl)}" data-social-telegram target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;"><span>${escapeHtml(tgHandle)}</span>${svgIcon('arrow-up-right')}</a></dd>
            </div>
            <div class="about-fact-row">
              <dt>Instagram</dt>
              <dd><a href="${escapeHtml(igUrl)}" data-social-instagram target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;"><span>${escapeHtml(igHandle)}</span>${svgIcon('arrow-up-right')}</a></dd>
            </div>
            <div class="about-fact-row">
              <dt>${escapeHtml(t.servicesLabel)}</dt>
              <dd><a href="${escapeHtml(CREATOR.servicesUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;"><span>dominikphotofficial.lt/services.html</span>${svgIcon('arrow-up-right')}</a></dd>
            </div>
          </dl>
        </div>

        <div class="col-6-12">
          <div class="contact-collab-callout">
            <span class="sec-kicker">${escapeHtml((COLLAB_COPY[safeLang] || COLLAB_COPY.en).homeSection.kicker)}</span>
            <div class="contact-collab-links">
              <a href="${escapeHtml(routePath(safeLang, 'collaborateJoin'))}" class="sec-link"><span>${escapeHtml((COLLAB_COPY[safeLang] || COLLAB_COPY.en).homeSection.joinCard.title)}</span>${svgIcon('arrow-right')}</a>
              <a href="${escapeHtml(routePath(safeLang, 'collaborateIdea'))}" class="sec-link"><span>${escapeHtml((COLLAB_COPY[safeLang] || COLLAB_COPY.en).homeSection.ideaCard.title)}</span>${svgIcon('arrow-right')}</a>
            </div>
          </div>
          <span class="sec-kicker">${escapeHtml(t.formTitle)}</span>
          <div id="form-alert-box" class="form-alert" role="alert" aria-live="polite" style="margin-top: 16px; margin-bottom: 16px;"></div>

          <form id="film-proposal-form" class="form-stack" style="margin-top: 24px;" novalidate>
            <input type="text" name="website_hp" style="display: none;" tabindex="-1" autocomplete="off" aria-hidden="true">

            <div class="field-group">
              <label for="input-name" class="field-label">${escapeHtml(f.name)}</label>
              <input type="text" id="input-name" name="name" class="field-input" placeholder="${escapeHtml(f.namePh)}" required aria-describedby="err-name">
              <span class="field-error" id="err-name"></span>
            </div>

            <div class="form-row-2">
              <div class="field-group">
                <label for="input-country" class="field-label">${escapeHtml(f.country)}</label>
                <input type="text" id="input-country" name="country" class="field-input" placeholder="${escapeHtml(f.countryPh)}" required aria-describedby="err-country">
                <span class="field-error" id="err-country"></span>
              </div>
              <div class="field-group">
                <label for="input-role" class="field-label">${escapeHtml(f.role)}</label>
                <select id="input-role" name="role" class="field-input">
                  ${t.roles.map((r) => `<option value="${escapeHtml(r.value)}">${escapeHtml(r.label)}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="form-row-2">
              <div class="field-group">
                <label for="input-type" class="field-label">${escapeHtml(f.type)}</label>
                <select id="input-type" name="type" class="field-input">
                  ${t.types.map((item) => `<option value="${escapeHtml(item.value)}">${escapeHtml(item.label)}</option>`).join('')}
                </select>
              </div>
              <div class="field-group">
                <label for="input-contact-type" class="field-label">${escapeHtml(f.contactType)}</label>
                <select id="input-contact-type" name="contactType" class="field-input">
                  ${t.contactTypes.map((ct) => `<option value="${escapeHtml(ct.value)}">${escapeHtml(ct.label)}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="field-group">
              <label for="input-handle" class="field-label">${escapeHtml(f.handle)}</label>
              <input type="text" id="input-handle" name="handle" class="field-input" placeholder="${escapeHtml(f.handlePh)}" required aria-describedby="err-handle">
              <span class="field-error" id="err-handle"></span>
            </div>

            <div class="field-group">
              <label for="input-message" class="field-label">${escapeHtml(f.message)}</label>
              <textarea id="input-message" name="message" class="field-input" placeholder="${escapeHtml(f.messagePh)}" required aria-describedby="err-message"></textarea>
              <span class="field-error" id="err-message"></span>
            </div>

            <div class="field-group">
              <label for="input-file" class="field-label">${escapeHtml(f.file)}</label>
              <input type="file" id="input-file" name="file" accept=".pdf,.doc,.docx,.txt" style="display: none;">
              <div id="file-drop-zone" class="dropzone-swiss" tabindex="0" role="button" aria-label="${escapeHtml(f.dropzone)}">
                ${escapeHtml(f.dropzone)}
              </div>
              <div id="file-selected-badge" class="file-selected-row">
                <span id="file-name-display"></span>
                <button type="button" id="btn-remove-file" aria-label="${escapeHtml(t.removeFileAria)}" style="display:inline-flex;align-items:center;justify-content:center;min-width:32px;min-height:32px;color:var(--light);">${svgIcon('close')}</button>
              </div>
              <div id="upload-progress-box" class="progress-track">
                <div id="upload-progress-bar" class="progress-fill"></div>
              </div>
            </div>

            <div class="consent-row">
              <div class="consent-row-line">
                <input type="checkbox" id="input-consent" name="consent" class="consent-checkbox" required aria-describedby="err-consent">
                <label for="input-consent" class="consent-text">
                  ${escapeHtml(f.consentPrefix)}
                  <a href="${escapeHtml(routePath(safeLang, 'privacy'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(COPY[safeLang].footer.links.privacy)}</a>
                  ${escapeHtml(f.consentAnd)}
                  <a href="${escapeHtml(routePath(safeLang, 'terms'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(COPY[safeLang].footer.links.terms)}</a>.
                </label>
              </div>
              <span class="field-error" id="err-consent"></span>
            </div>

            <div>
              <button type="submit" id="form-submit-btn" class="btn-swiss">${escapeHtml(f.submit)}</button>
            </div>
          </form>

          <div id="form-success-card" class="form-success-panel" style="margin-top: 24px;">
            <h2 class="t-h2" style="color: var(--light);">${escapeHtml(f.successTitle)}</h2>
            <p id="form-success-desc" style="margin:0; color:var(--light); max-width:70ch;">${escapeHtml(f.successBody)}</p>
            <div class="film-action-group" style="margin-top: 4px;">
              <a href="${escapeHtml(routePath(safeLang, 'filmography'))}" class="btn-swiss">${escapeHtml(COPY[safeLang].nav.filmography)}</a>
              <button type="button" id="btn-reset-form" class="btn-mono-outline">${escapeHtml(f.sendAnother)}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey: 'contact',
    title: `${t.heading} — Dominik Šuškevič`,
    description: t.lead,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ContactPage',
          name: `${t.heading} — Dominik Šuškevič`,
          url: pageUrl,
          description: t.lead,
          inLanguage: safeLang
        },
        buildBreadcrumbNode([
          { name: 'Dominik Šuškevič', url: `${SITE_URL}${routePath(safeLang, 'home')}` },
          { name: t.heading, url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 7. HTML SITEMAP PAGE (/en/sitemap | /lt/svetaines-zemelapis | /fr/plan-du-site | /pl/mapa-strony)
// --------------------------------------------------------------------------
export function renderSitemapPage(lang, catalog = FILMS, profile = null) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang].sitemapPage;
  const nav = COPY[safeLang].nav;
  const f = COPY[safeLang].footer.links;
  const pageUrl = `${SITE_URL}${routePath(safeLang, 'sitemap')}`;

  const cc = COLLAB_COPY[safeLang] || COLLAB_COPY.en;
  const mainPages = [
    { label: nav.home, href: routePath(safeLang, 'home') },
    { label: nav.filmography, href: routePath(safeLang, 'filmography') },
    { label: 'Winter', href: routePath(safeLang, 'winter') },
    { label: nav.projects, href: routePath(safeLang, 'projects') },
    { label: cc.hubPage.heading, href: routePath(safeLang, 'collaboration') },
    { label: cc.joinForm.pageTitle, href: routePath(safeLang, 'collaborateJoin') },
    { label: cc.ideaForm.pageTitle, href: routePath(safeLang, 'collaborateIdea') },
    { label: nav.about, href: routePath(safeLang, 'about') },
    { label: nav.awards, href: routePath(safeLang, 'awards') },
    { label: nav.contact, href: routePath(safeLang, 'contact') },
    { label: f.privacy, href: routePath(safeLang, 'privacy') },
    { label: f.terms, href: routePath(safeLang, 'terms') }
  ];

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="hero-title-rise">${escapeHtml(t.heading)}</span></span></h1>
        <p class="band-intro-copy" style="margin-top: 18px;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-dark">
      <div class="wrap sitemap-grid">
        <div>
          <h2 class="sec-kicker">${escapeHtml(t.sections.main)}</h2>
          <ul class="sitemap-list">
            ${mainPages.map((p) => `<li><a href="${escapeHtml(p.href)}">${escapeHtml(p.label)}</a></li>`).join('')}
          </ul>
        </div>
        <div>
          <h2 class="sec-kicker">${escapeHtml(t.sections.films)}</h2>
          <ul class="sitemap-list">
            ${catalog.map((film) => `<li><a href="${escapeHtml(routePath(safeLang, 'film', film.slug))}">${escapeHtml(filmDisplayTitle(film, safeLang))} <span class="tabular">(${escapeHtml(film.year)})</span></a></li>`).join('')}
          </ul>
        </div>
        <div>
          <h2 class="sec-kicker">${escapeHtml(t.sections.languages)}</h2>
          <ul class="sitemap-list">
            ${SUPPORTED_LANGS.map((code) => `<li><a href="${escapeHtml(routePath(code, 'home'))}" hreflang="${code}">${escapeHtml(COPY[code].langName)} (${code.toUpperCase()})</a></li>`).join('')}
          </ul>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey: 'sitemap',
    title: `${t.heading} — Dominik Šuškevič`,
    description: t.lead,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildBreadcrumbNode([
          { name: 'Dominik Šuškevič', url: `${SITE_URL}${routePath(safeLang, 'home')}` },
          { name: t.heading, url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 8. LEGAL PAGES (Privacy & Terms) + 404
// --------------------------------------------------------------------------
export function renderLegalPage(lang, kind, profile = null) {
  const safeLang = normalizeLang(lang);
  const isPrivacy = kind === 'privacy';
  const t = isPrivacy ? COPY[safeLang].privacyPage : COPY[safeLang].termsPage;
  const switchKind = isPrivacy ? 'terms' : 'privacy';

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="hero-title-rise">${escapeHtml(t.title)}</span></span></h1>
      </div>
    </section>

    <section class="band theme-dark" style="padding-top: clamp(32px, 4vw, 56px);">
      <div class="wrap">
        <p class="band-intro-copy">${escapeHtml(t.lead)}</p>

        <div class="legal-meta-bar">
          <div class="legal-meta-items">
            <span>${escapeHtml(t.updatedLabel)}: <strong style="color:var(--light); font-weight:500;">${escapeHtml(t.updatedValue)}</strong></span>
            <span>${escapeHtml(t.jurisdictionLabel)}: <strong style="color:var(--light); font-weight:500;">${escapeHtml(t.jurisdictionValue)}</strong></span>
          </div>
          <a href="${escapeHtml(routePath(safeLang, switchKind))}" class="sec-link">${escapeHtml(t.switchLabel)}</a>
        </div>

        <dl class="legal-summary-grid">
          ${t.summary.map((item) => `
            <div class="legal-summary-cell">
              <dt>${escapeHtml(item.label)}</dt>
              <dd>${escapeHtml(item.value)}</dd>
            </div>
          `).join('')}
        </dl>

        <div class="grid-12 legal-layout">
          <aside class="col-1-4 legal-sidebar" aria-label="${escapeHtml(t.indexTitle)}">
            <div>
              <span class="sec-kicker">${escapeHtml(t.indexTitle)}</span>
              <ul class="legal-toc">
                ${t.clauses.map((c) => `
                  <li>
                    <a href="#${escapeHtml(c.id)}" class="legal-toc-link">
                      <span class="tabular">${escapeHtml(c.num)}</span>
                      <span>${escapeHtml(c.title)}</span>
                    </a>
                  </li>
                `).join('')}
              </ul>
            </div>

            <div class="legal-side-box">
              <strong style="font-size: 17px; line-height: 1.35; color: var(--light);">${escapeHtml(t.sideTitle)}</strong>
              <p style="margin: 0; font-size: 15px; line-height: 1.55; color: var(--muted);">${escapeHtml(t.sideDesc)}</p>
              <a href="${escapeHtml(routePath(safeLang, 'contact'))}" class="sec-link">${escapeHtml(t.sideCta)}</a>
            </div>
          </aside>

          <div class="col-5-12 legal-clauses">
            ${t.clauses.map((c) => `
              <article class="legal-clause" id="${escapeHtml(c.id)}">
                <div class="legal-clause-head">
                  <span class="legal-clause-num tabular">${escapeHtml(c.num)}</span>
                  <h2 class="legal-clause-title">${escapeHtml(c.title)}</h2>
                </div>
                <div class="legal-clause-body">
                  ${c.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
                  ${Array.isArray(c.bullets) && c.bullets.length ? `
                    <ul class="legal-list">
                      ${c.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
                    </ul>
                  ` : ''}
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="band theme-accent">
      <div class="wrap grid-12" style="align-items: center;" data-reveal>
        <div class="col-1-7">
          <h2 class="t-h2">${escapeHtml(t.ctaHeading)}</h2>
          <p style="margin: 14px 0 0; max-width: 70ch; color: var(--muted);">${escapeHtml(t.ctaBody)}</p>
        </div>
        <div class="col-8-12 film-action-group">
          <a href="${escapeHtml(routePath(safeLang, 'contact'))}" class="btn-swiss">${escapeHtml(t.ctaPrimary)}</a>
          <a href="${escapeHtml(routePath(safeLang, switchKind))}" class="btn-swiss-outline">${escapeHtml(t.ctaSecondary)}</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey: isPrivacy ? 'privacy' : 'terms',
    title: `${t.title} — Dominik Šuškevič`,
    description: t.lead,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    profile,
    mainHtml
  });
}

export function render404Page(lang = 'en', profile = null) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang].notFound;
  return renderShell({
    lang: safeLang,
    pageKey: '404',
    title: '404 — Dominik Šuškevič',
    description: t.body,
    robots: 'noindex, nofollow',
    ogImage: '/assets/og/dp-films-og-default.jpg',
    profile,
    mainHtml: `
      <section class="page-hero notfound-hero theme-dark">
        <div class="glow g1" aria-hidden="true"></div>
        <div class="wrap page-hero-inner">
          <h1 class="t-display notfound-404"><span class="line l1"><span class="sheen">404</span></span></h1>
          <p class="hero-lead-text" style="margin: 24px 0 36px;">${escapeHtml(t.heading)}</p>
          <a href="${escapeHtml(routePath(safeLang, 'home'))}" class="btn-swiss">${escapeHtml(t.cta)}</a>
        </div>
      </section>
    `
  });
}

// --------------------------------------------------------------------------
// 9. INSTAGRAM LINK IN BIO & COLLECTIONS
// --------------------------------------------------------------------------
function resolveLocalizedField(val, lang = 'en') {
  if (!val) return '';
  if (typeof val === 'string') return val;
  return val[lang] || val.en || val.lt || '';
}

function resolvePostTarget(target, lang = 'en') {
  if (!target) return routePath(lang, 'filmography');
  if (typeof target === 'string') return target;
  return target[lang] || target.en || target.lt || routePath(lang, 'filmography');
}

export function renderLinksPage(lang = 'en', posts = [], profile = null) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang].linksPage;
  const visiblePosts = (Array.isArray(posts) ? posts : [])
    .filter((p) => p && p.visible !== false && p.id)
    .slice()
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  const mainHtml = `
    <section class="ig-links-hero theme-dark">
      <div class="wrap ig-links-hero-inner">
        <div class="ig-links-profile">
          <div class="ig-links-logo-box">
            <img src="/assets/icon-192.png?v=4" data-brand-logo alt="DP FILMS" class="ig-links-logo" width="52" height="52">
          </div>
          <div class="ig-links-identity">
            <h1 class="ig-links-handle" dir="ltr">${escapeHtml(t.handle)}</h1>
            <p class="ig-links-bio">${escapeHtml(t.bio)}</p>
          </div>
        </div>
        <a href="${escapeHtml(routePath(safeLang, 'filmography'))}" class="ig-links-all-films">
          <span>${escapeHtml(t.seeAllFilms)}</span>
          ${svgIcon('arrow-right')}
        </a>
      </div>
    </section>

    <section class="ig-links-feed theme-dark" aria-label="${escapeHtml(t.postsLabel)}">
      <div class="wrap">
        <div class="ig-links-grid">
          ${visiblePosts.map((post, idx) => {
            const title = resolveLocalizedField(post.title, safeLang);
            const subtitle = resolveLocalizedField(post.subtitle, safeLang);
            const href = resolvePostTarget(post.target, safeLang);
            const coverSrc = String(post.cover || `/assets/instagram/${post.id}.jpg`);
            const fetchAttrs = idx === 0 ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
            return `
              <a href="${escapeHtml(href)}"
                 class="ig-post-card"
                 data-ig-post-id="${escapeHtml(post.id)}"
                 aria-label="${escapeHtml(title)}">
                <div class="ig-post-media">
                  <img src="${escapeHtml(coverSrc)}"
                       alt="${escapeHtml(title)}"
                       width="1080"
                       height="1350"
                       ${fetchAttrs}>
                </div>
                <div class="ig-post-body">
                  <div class="ig-post-copy">
                    <h2 class="ig-post-title">${escapeHtml(title)}</h2>
                    ${subtitle ? `<p class="ig-post-subtitle">${escapeHtml(subtitle)}</p>` : ''}
                  </div>
                  <span class="ig-post-arrow" aria-hidden="true">${svgIcon('arrow-right')}</span>
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  const pageUrl = `${SITE_URL}${routePath(safeLang, 'links')}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#page`,
        url: pageUrl,
        name: t.title,
        description: t.description,
        inLanguage: safeLang,
        about: { '@id': `${SITE_URL}/#person` }
      },
      buildBreadcrumbNode([
        { name: COPY[safeLang].nav.home, url: `${SITE_URL}${routePath(safeLang, 'home')}` },
        { name: t.title, url: pageUrl }
      ])
    ]
  };

  return renderShell({
    lang: safeLang,
    pageKey: 'links',
    title: t.title,
    description: t.description,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    ogImageAlt: 'Dominik Šuškevič — @films.dominikphotofficial.lt',
    robots: 'noindex, follow',
    preloadImage: visiblePosts[0]?.cover || '/assets/instagram/winter.jpg',
    jsonLd,
    profile,
    mainHtml
  });
}

export function renderCollectionPage(lang = 'en', collection, catalog = FILMS, profile = null) {
  const safeLang = normalizeLang(lang);
  const t = COPY[safeLang].collectionPage;
  const pageKey = collection?.pageKey || 'winter';
  const pageUrl = `${SITE_URL}${routePath(safeLang, pageKey)}`;
  const colSlug = String(collection?.id || 'winter');
  const kicker = resolveLocalizedField(collection?.kicker, safeLang);
  const titleLead = resolveLocalizedField(collection?.titleLead, safeLang);
  const titleAccent = resolveLocalizedField(collection?.titleAccent, safeLang);
  const titlePunct = typeof collection?.titlePunct === 'string' ? collection.titlePunct : '.';
  const plainHeading = `${titleLead} ${titleAccent}${titlePunct}`.replace(/\s+/g, ' ').trim();
  const seoTitle = resolveLocalizedField(collection?.seoTitle, safeLang) || `${plainHeading} — Dominik Šuškevič`;
  const lead = resolveLocalizedField(collection?.lead, safeLang);
  const ogImage = collection?.ogImage || '/assets/og/winter-og.jpg';

  const items = (Array.isArray(collection?.films) ? collection.films : [])
    .map((entry) => {
      const film = catalog.find((f) => f.slug === entry.slug);
      if (!film) return null;
      return { film, mood: resolveLocalizedField(entry.mood, safeLang) };
    })
    .filter(Boolean);

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#collection`,
        url: pageUrl,
        name: seoTitle,
        description: lead,
        inLanguage: safeLang,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: items.length,
          itemListElement: items.map(({ film }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: `${SITE_URL}${routePath(safeLang, 'film', film.slug)}`,
            name: filmDisplayTitle(film, safeLang)
          }))
        }
      },
      buildBreadcrumbNode([
        { name: 'Dominik Šuškevič', url: `${SITE_URL}${routePath(safeLang, 'home')}` },
        { name: titleLead || plainHeading, url: pageUrl }
      ])
    ]
  };

  const mainHtml = `
    <section class="collection-hero theme-dark">
      <div class="wrap">
        <a href="${escapeHtml(routePath(safeLang, 'links'))}" class="collection-back-link">
          ${svgIcon('arrow-left')}
          <span>${escapeHtml(t.backToLinks)}</span>
        </a>
        ${kicker ? `<p class="collection-kicker t-mono">${escapeHtml(kicker)}</p>` : ''}
        <h1 class="collection-heading">${escapeHtml(titleLead)} <em class="t-editorial">${escapeHtml(titleAccent)}</em>${escapeHtml(titlePunct)}</h1>
        ${lead ? `<p class="collection-lead">${escapeHtml(lead)}</p>` : ''}
      </div>
    </section>

    <section class="collection-grid-section theme-dark">
      <div class="wrap">
        <div class="collection-grid">
          ${items.map(({ film, mood }, idx) => {
            const displayTitle = filmDisplayTitle(film, safeLang);
            const href = routePath(safeLang, 'film', film.slug);
            const locationText = film.location?.[safeLang] || film.location?.en || '';
            const fetchAttrs = idx === 0 ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
            return `
              <article class="collection-card">
                <a href="${escapeHtml(href)}"
                   class="collection-card-media ratio-wide"
                   data-collection-slug="${escapeHtml(colSlug)}"
                   data-winter-pick="${escapeHtml(displayTitle)}"
                   data-film-slug="${escapeHtml(film.slug)}"
                   aria-label="${escapeHtml(t.watchCta)} — ${escapeHtml(displayTitle)}">
                  ${renderResilientImg(film.poster?.primary || '', film.poster?.fallback || '', displayTitle, `width="1280" height="720" ${fetchAttrs}`)}
                </a>
                <div class="collection-card-body">
                  <div class="collection-card-meta t-mono tabular">
                    <span>${escapeHtml(locationText)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(film.year)}</span>
                  </div>
                  <h2 class="collection-card-title">
                    <a href="${escapeHtml(href)}"
                       data-collection-slug="${escapeHtml(colSlug)}"
                       data-winter-pick="${escapeHtml(displayTitle)}"
                       data-film-slug="${escapeHtml(film.slug)}">${escapeHtml(displayTitle)}</a>
                  </h2>
                  ${mood ? `<p class="collection-card-mood">${escapeHtml(mood)}</p>` : ''}
                  <a href="${escapeHtml(href)}"
                     class="collection-card-btn"
                     data-collection-slug="${escapeHtml(colSlug)}"
                     data-winter-pick="${escapeHtml(displayTitle)}"
                     data-film-slug="${escapeHtml(film.slug)}">
                    <span>${escapeHtml(t.watchCta)}</span>
                    ${svgIcon('arrow-right')}
                  </a>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey,
    title: seoTitle,
    description: lead,
    ogImage,
    ogImageAlt: `${plainHeading} — Dominik Šuškevič`,
    preloadImage: items[0]?.film?.poster?.primary || '',
    jsonLd: collectionJsonLd,
    profile,
    mainHtml
  });
}
