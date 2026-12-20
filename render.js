// ==========================================================================
// DP FILMS — Auteur Cinema Portfolio SSR HTML Renderer
// Semantic HTML + Bilingual EN/LT SEO + Schema.org JSON-LD + CMS Support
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
  CREATIVE_TIMELINE,
  filmDisplayTitle
} from './catalog.js';
import { COPY, routePath, alternateLangHref } from './i18n.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function svgIcon(name, className = '') {
  const extra = className ? ` ${className}` : '';
  switch (name) {
    case 'play':
      return `<svg class="icon-svg icon-svg--play${extra}" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M6 4.5L20 12L6 19.5Z"/></svg>`;
    case 'arrow-right':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M4 12H20M14 6L20 12L14 18"/></svg>`;
    case 'arrow-left':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M20 12H4M10 6L4 12L10 18"/></svg>`;
    case 'arrow-up-right':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M7 17L17 7M9 7H17V15"/></svg>`;
    case 'close':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg>`;
    case 'menu':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M3 7H21M3 12H21M3 17H21"/></svg>`;
    case 'chevron-left':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M15 6L9 12L15 18"/></svg>`;
    case 'chevron-right':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M9 6L15 12L9 18"/></svg>`;
    case 'plus':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M12 5V19M5 12H19"/></svg>`;
    case 'minus':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M5 12H19"/></svg>`;
    case 'flip':
      return `<svg class="icon-svg${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M21 12A9 9 0 1 1 18.3 5.7M21 4V9H16"/></svg>`;
    default:
      return '';
  }
}

function firstSentence(text, maxLen = 160) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const match = clean.match(/^.+?[.!?](?=\s|$)/);
  const sentence = match ? match[0].trim() : clean;
  if (sentence.length <= maxLen) return sentence;
  return `${sentence.slice(0, maxLen - 3).trimEnd()}...`;
}

function safeJsonLd(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function toAbsoluteMediaUrl(src) {
  if (!src) return `${SITE_URL}/assets/og/dp-films-og-default.jpg`;
  if (/^https?:\/\//i.test(src)) return src;
  return `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`;
}

function resolveFilmOgImage(film) {
  if (!film) return `${SITE_URL}/assets/og/dp-films-og-default.jpg`;
  if (film.slug === 'frozen-time-what-if') {
    return `${SITE_URL}/assets/og/frozen-time-what-if-og.jpg`;
  }
  const poster = String(film.poster?.primary || '').trim();
  if (poster.startsWith('/assets/media/frozen-time-01')) return `${SITE_URL}/assets/og/frozen-time-still-og.jpg`;
  if (poster.startsWith('/assets/media/azuolynas-03')) return `${SITE_URL}/assets/og/azuolynas-og.jpg`;
  if (poster.startsWith('/assets/media/portrait')) return `${SITE_URL}/assets/og/portrait-og.jpg`;
  return toAbsoluteMediaUrl(poster || '/assets/og/dp-films-og-default.jpg');
}

function buildWebsiteAndPersonNodes(lang, profile = null) {
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const portraitAbs = toAbsoluteMediaUrl(profile?.portraitUrl || '/assets/og/portrait-og.jpg');
  return [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'DP FILMS',
      inLanguage: ['en', 'lt'],
      publisher: { '@id': `${SITE_URL}/#organization` }
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'DP FILMS',
      url: SITE_URL,
      logo: `${SITE_URL}/assets/dp-films-logo.png`,
      email: contactEmail,
      founder: { '@id': `${SITE_URL}/#person` },
      sameAs: [
        CREATOR.instagramUrl,
        CREATOR.telegramUrl,
        CREATOR.servicesUrl,
        CREATOR.imdbUrl
      ]
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: profile?.name || CREATOR.name,
      url: `${SITE_URL}${routePath(lang, 'about')}`,
      image: portraitAbs,
      email: contactEmail,
      jobTitle: lang === 'lt'
        ? (profile?.titleLt || 'Kino režisierius, kinematografas ir fotografas')
        : (profile?.titleEn || 'Filmmaker, Director, Cinematographer & Photographer'),
      nationality: 'LT',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      award: '1st Place, Student Category — 6th Ąžuolynas International Student Film Festival (FEST 2026)',
      sameAs: [
        CREATOR.instagramUrl,
        CREATOR.telegramUrl,
        CREATOR.servicesUrl,
        CREATOR.imdbUrl
      ]
    }
  ];
}

function buildMovieNode(film, lang) {
  const filmUrl = `${SITE_URL}${routePath(lang, 'film', film.slug)}`;
  const isDirected = Array.isArray(film.disciplines) && film.disciplines.includes('directing');
  const ogImg = resolveFilmOgImage(film);
  const uploadIso = /^\d{4}\.\d{2}\.\d{2}$/.test(String(film.date || ''))
    ? String(film.date).replace(/\./g, '-')
    : (/^\d{4}-\d{2}$/.test(String(film.date || '')) ? String(film.date) : `${film.year}-01-01`);
  const storyText = film.story?.[lang] || film.story?.en || '';

  const movie = {
    '@type': 'Movie',
    '@id': `${filmUrl}#movie`,
    name: film.title,
    url: filmUrl,
    dateCreated: film.slug === 'frozen-time-what-if' ? '2026-01' : uploadIso,
    description: film.logline?.[lang] || film.logline?.en || '',
    image: ogImg,
    inLanguage: lang,
    genre: isDirected ? 'Short Narrative Film' : 'Cinematography Study',
    creator: { '@id': `${SITE_URL}/#person`, '@type': 'Person', name: CREATOR.name },
    director: { '@type': 'Person', name: CREATOR.name },
    contentLocation: {
      '@type': 'Place',
      name: film.location?.[lang] || film.location?.en || 'Lithuania'
    }
  };

  if (storyText) {
    movie.abstract = storyText;
  }
  if (film.award?.[lang] || film.award?.en) {
    movie.award = film.award[lang] || film.award.en;
  }
  if (film.imdbId) {
    movie.sameAs = `https://www.imdb.com/title/${film.imdbId}/`;
  }
  const albumUrl = film.photoAlbum?.[lang] || '';
  if (albumUrl) {
    movie.subjectOf = {
      '@type': 'ImageGallery',
      name: `${COPY[lang].filmDetail.photoAlbumLabel} — ${film.title}`,
      url: albumUrl
    };
  }
  if (film.youtubeId) {
    movie.trailer = {
      '@type': 'VideoObject',
      name: film.title,
      description: film.logline?.[lang] || film.logline?.en || film.title,
      thumbnailUrl: ogImg,
      uploadDate: uploadIso,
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
    return `
      <div class="frame-fallback" style="display:flex;" aria-label="${escapeHtml(alt)}">
        <span>${escapeHtml(alt)}</span>
      </div>
    `.trim();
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

  return `
    ${mediaMarkup}
    <div class="frame-fallback" aria-hidden="true">
      <span>${escapeHtml(alt)}</span>
    </div>
  `.trim();
}

function renderAboutBadge(lang, profile = null) {
  const b = COPY[lang].aboutPage.badge;
  const aboutPortraitSrc = profile?.portraitUrl || CREATOR.portrait.primary;
  const logoSrc = profile?.logoUrl || CREATOR.logoUrl || '/assets/dp-films-logo.png';
  const displayName = profile?.name || CREATOR.name;
  const roleText = (lang === 'lt' ? profile?.titleLt : profile?.titleEn) || b.role;
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const altText = lang === 'lt'
    ? `${displayName} — kino kūrėjas ir fotografas`
    : `${displayName} — Filmmaker & Cinematographer`;

  return `
    <div class="about-badge-col">
      <div class="lanyard-stage" data-lanyard-stage>
        <div class="lanyard-mount" aria-hidden="true">
          <span class="lanyard-mount-rivet"></span>
        </div>
        <div class="lanyard-rig" data-lanyard-rig>
          <div class="lanyard-strap" aria-hidden="true">
            <span class="lanyard-strap-tag">DP FILMS</span>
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
                  <span class="lanyard-brand-lockup">
                    <img src="${escapeHtml(logoSrc)}" data-brand-logo alt="" class="lanyard-brand-logo" width="20" height="20" draggable="false">
                    <span>DP FILMS</span>
                  </span>
                  <span class="lanyard-pass-code">${escapeHtml(b.kicker)}</span>
                </div>
                <div class="lanyard-portrait">
                  <span class="lanyard-crop-tick lanyard-crop-tick--tl" aria-hidden="true"></span>
                  <span class="lanyard-crop-tick lanyard-crop-tick--br" aria-hidden="true"></span>
                  ${renderResilientImg(
                    aboutPortraitSrc,
                    CREATOR.portrait.fallback,
                    altText,
                    'loading="lazy" draggable="false" data-lanyard-portrait',
                    '(max-width: 520px) 84vw, 320px'
                  )}
                </div>
                <div class="lanyard-card-foot">
                  <div class="lanyard-card-name">${escapeHtml(displayName)}</div>
                  <div class="lanyard-card-role">${escapeHtml(roleText)}</div>
                  <div class="lanyard-card-meta">
                    <span>${escapeHtml(b.location)}</span>
                    <span class="lanyard-flip-cue">${svgIcon('flip')}<span>${escapeHtml(b.hint)}</span></span>
                  </div>
                </div>
              </div>
              <div class="lanyard-face lanyard-face--back">
                <div class="lanyard-slot" aria-hidden="true"></div>
                <div class="lanyard-card-head">
                  <span class="lanyard-brand-lockup">
                    <img src="${escapeHtml(logoSrc)}" data-brand-logo alt="" class="lanyard-brand-logo" width="20" height="20" draggable="false">
                    <span>DP FILMS</span>
                  </span>
                  <span class="lanyard-pass-code">2024–2026</span>
                </div>
                <dl class="lanyard-back-ledger">
                  <div class="lanyard-back-row">
                    <dt>${escapeHtml(b.awardLabel)}</dt>
                    <dd>${escapeHtml(b.awardValue)}</dd>
                  </div>
                  <div class="lanyard-back-row">
                    <dt>${escapeHtml(b.mediumLabel)}</dt>
                    <dd>${escapeHtml(b.mediumValue)}</dd>
                  </div>
                  <div class="lanyard-back-row">
                    <dt>${lang === 'lt' ? 'El. paštas' : 'Email'}</dt>
                    <dd>${escapeHtml(contactEmail)}</dd>
                  </div>
                  <div class="lanyard-back-row">
                    <dt>${lang === 'lt' ? 'Domenas' : 'Domain'}</dt>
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
  const resolvedPage = pageKey === '404' ? 'home' : pageKey;
  const enHref = lang === 'en'
    ? `${routePath('en', resolvedPage, slug)}${queryStr}`
    : alternateLangHref('lt', resolvedPage, slug, queryStr);
  const ltHref = lang === 'lt'
    ? `${routePath('lt', resolvedPage, slug)}${queryStr}`
    : alternateLangHref('en', resolvedPage, slug, queryStr);

  return `
    <div class="lang-switch" aria-label="${lang === 'lt' ? 'Kalbos pasirinkimas' : 'Language selector'}">
      <a href="${escapeHtml(enHref)}" class="${lang === 'en' ? 'is-active' : ''}" hreflang="en"${lang === 'en' ? ' aria-current="page"' : ''}>EN</a>
      <span aria-hidden="true">/</span>
      <a href="${escapeHtml(ltHref)}" class="${lang === 'lt' ? 'is-active' : ''}" hreflang="lt"${lang === 'lt' ? ' aria-current="page"' : ''}>LT</a>
    </div>
  `.trim();
}

function renderHeader(lang, pageKey, slug = '', queryStr = '', profile = null) {
  const t = COPY[lang].nav;
  const homeUrl = routePath(lang, 'home');
  const isHome = pageKey === 'home';
  const logoSrc = profile?.logoUrl || CREATOR.logoUrl || '/assets/dp-films-logo.png';
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const igUrl = profile?.instagramUrl || CREATOR.instagramUrl;
  const tgUrl = profile?.telegramUrl || CREATOR.telegramUrl;
  const navItems = [
    { key: 'filmography', label: t.filmography, href: routePath(lang, 'filmography') },
    { key: 'projects', label: t.projects, href: routePath(lang, 'projects') },
    { key: 'about', label: t.about, href: routePath(lang, 'about') },
    { key: 'contact', label: t.contact, href: routePath(lang, 'contact') }
  ];

  const isNavActive = (key) => {
    if (key === 'filmography' && (pageKey === 'filmography' || pageKey === 'film')) return true;
    if (key === 'about' && (pageKey === 'about' || pageKey === 'awards' || pageKey === 'collaboration')) return true;
    return pageKey === key;
  };

  return `
    <header class="site-header site-header--dark ${isHome ? 'site-header--hero-overlay' : ''}" id="site-header">
      <div class="header-cinema-inner">
        <a href="${escapeHtml(homeUrl)}" class="brand-wordmark" aria-label="DP FILMS — ${lang === 'lt' ? 'Pradžia' : 'Home'}">
          <img src="${escapeHtml(logoSrc)}" data-brand-logo alt="" class="brand-mark-img" width="24" height="24">
          <span>DP FILMS</span>
        </a>

        <nav class="desktop-nav" aria-label="${lang === 'lt' ? 'Pagrindinė navigacija' : 'Primary navigation'}">
          ${navItems.map((item) => {
            const active = isNavActive(item.key);
            return `<a href="${escapeHtml(item.href)}" class="nav-item-link ${active ? 'is-active' : ''}"${active ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
          }).join('')}
          ${renderLangSwitch(lang, pageKey, slug, queryStr)}
        </nav>

        <div class="header-mobile-actions">
          ${renderLangSwitch(lang, pageKey, slug, queryStr)}
          <button type="button" class="mobile-menu-trigger" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav-overlay" aria-label="${escapeHtml(t.menuBtn)}">
            <span class="hamburger-line hamburger-line--long" aria-hidden="true"></span>
            <span class="hamburger-line hamburger-line--short" aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </header>

    <div class="nav-overlay" id="mobile-nav-overlay" role="dialog" aria-modal="true" aria-hidden="true" aria-label="${lang === 'lt' ? 'Mobilioji navigacija' : 'Mobile navigation'}">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>

      <div class="nav-overlay-top">
        <a href="${escapeHtml(homeUrl)}" class="brand-wordmark" aria-label="DP FILMS">
          <img src="${escapeHtml(logoSrc)}" data-brand-logo alt="" class="brand-mark-img" width="24" height="24">
          <span>DP FILMS</span>
        </a>
        <button type="button" class="mobile-menu-trigger is-open" id="mobile-menu-close" aria-label="${escapeHtml(t.closeBtn)}">
          <span class="hamburger-line hamburger-line--long" aria-hidden="true"></span>
          <span class="hamburger-line hamburger-line--short" aria-hidden="true"></span>
        </button>
      </div>

      <nav class="mobile-overlay-links" aria-label="${lang === 'lt' ? 'Mobilus meniu' : 'Mobile menu'}">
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
        <a href="mailto:${escapeHtml(contactEmail)}" class="nav-overlay-email" data-contact-email>${escapeHtml(contactEmail)}</a>
        <div class="nav-overlay-bottom-line">
          ${renderLangSwitch(lang, pageKey, slug, queryStr)}
          <span class="footer-dot" aria-hidden="true">·</span>
          <a href="${escapeHtml(igUrl)}" data-social-instagram target="_blank" rel="noopener noreferrer">Instagram</a>
          <span class="footer-dot" aria-hidden="true">·</span>
          <a href="${escapeHtml(tgUrl)}" data-social-telegram target="_blank" rel="noopener noreferrer">Telegram</a>
        </div>
      </div>
    </div>
  `.trim();
}

function renderFooter(lang, _pageKey, _slug = '', _queryStr = '', profile = null) {
  const f = COPY[lang].footer;
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const logoSrc = profile?.logoUrl || CREATOR.logoUrl || '/assets/dp-films-logo.png';
  const igUrl = profile?.instagramUrl || CREATOR.instagramUrl;
  const tgUrl = profile?.telegramUrl || CREATOR.telegramUrl;
  const imdbUrl = profile?.imdbUrl || CREATOR.imdbUrl;
  return `
    <footer class="site-footer theme-dark">
      <div class="wrap">
        <p class="footer-invitation">${escapeHtml(f.headline)}</p>

        <div class="footer-cta-row">
          <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss">${escapeHtml(f.cta)}</a>
          <a href="mailto:${escapeHtml(contactEmail)}" class="footer-email-link" data-contact-email>${escapeHtml(contactEmail)}</a>
        </div>

        <div class="footer-bottom">
          <div class="footer-meta-line">
            <a href="${escapeHtml(routePath(lang, 'home'))}" class="footer-brand-lockup" aria-label="DP FILMS">
              <img src="${escapeHtml(logoSrc)}" data-brand-logo alt="DP FILMS" class="footer-brand-logo" width="24" height="24">
              <span>DP FILMS</span>
            </a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <span>© 2026 Dominik Šuškevič</span>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(igUrl)}" data-social-instagram target="_blank" rel="noopener noreferrer">Instagram</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(tgUrl)}" data-social-telegram target="_blank" rel="noopener noreferrer">Telegram</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(imdbUrl)}" data-social-imdb target="_blank" rel="noopener noreferrer">IMDb</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(routePath(lang, 'privacy'))}">${escapeHtml(f.links.privacy)}</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(routePath(lang, 'terms'))}">${escapeHtml(f.links.terms)}</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <button type="button" class="footer-cookie-btn" data-open-cookie-settings>${escapeHtml(f.links.cookies)}</button>
          </div>
        </div>
      </div>
    </footer>
  `.trim();
}

function renderCookieConsent(lang) {
  const c = COPY[lang].cookies;
  const privacyHref = routePath(lang, 'privacy');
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
  ogImageAlt = 'DP FILMS — Dominik Šuškevič',
  ogType = 'website',
  robots = 'index, follow, max-image-preview:large',
  preloadImage = '',
  jsonLd = null,
  profile = null,
  mainHtml
}) {
  const safeLang = lang === 'lt' ? 'lt' : 'en';
  const t = COPY[safeLang];
  const is404 = pageKey === '404';
  const canonicalPath = is404 ? '' : `${routePath(safeLang, pageKey, slug)}${queryStr}`;
  const canonicalUrl = canonicalPath ? `${SITE_URL}${canonicalPath}` : '';
  const enAlt = is404 ? `${SITE_URL}/en` : `${SITE_URL}${routePath('en', pageKey, slug)}`;
  const ltAlt = is404 ? `${SITE_URL}/lt` : `${SITE_URL}${routePath('lt', pageKey, slug)}`;
  const previewOg = toAbsoluteMediaUrl(ogImage);

  return `<!DOCTYPE html>
<html lang="${safeLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="author" content="Dominik Šuškevič">
  <meta name="robots" content="${escapeHtml(robots)}">
  <meta name="theme-color" content="#111313">
  ${canonicalUrl ? `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">` : ''}
  <link rel="alternate" hreflang="en" href="${escapeHtml(enAlt)}">
  <link rel="alternate" hreflang="lt" href="${escapeHtml(ltAlt)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(enAlt)}">
  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:site_name" content="DP FILMS">
  <meta property="og:locale" content="${safeLang === 'lt' ? 'lt_LT' : 'en_US'}">
  <meta property="og:locale:alternate" content="${safeLang === 'lt' ? 'en_US' : 'lt_LT'}">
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
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  ${preloadImage ? `<link rel="preload" as="image" href="${escapeHtml(preloadImage)}" fetchpriority="high">` : ''}
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/archivo-latin-800-normal.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/archivo-latin-400-normal.woff2" crossorigin>
  <link rel="preload" as="style" href="/style.css?v=20261220b">
  <link rel="stylesheet" href="/style.css?v=20261220b">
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
  <script type="module" src="/script.js?v=20261220b"></script>
</body>
</html>`;
}

function renderWatchAttr(film) {
  if (film.youtubeId) return `data-youtube-id="${escapeHtml(film.youtubeId)}"`;
  if (film.vimeoId) return `data-vimeo-id="${escapeHtml(film.vimeoId)}"`;
  return '';
}

function projectHref(lang, proj) {
  if (proj.externalUrl) {
    return {
      href: proj.externalUrl,
      attrs: 'target="_blank" rel="noopener noreferrer"'
    };
  }
  if (proj.pageKey) {
    return {
      href: routePath(lang, proj.pageKey),
      attrs: ''
    };
  }
  return {
    href: routePath(lang, 'film', proj.slug || 'frozen-time-what-if'),
    attrs: ''
  };
}

// --------------------------------------------------------------------------
// 1. HOMEPAGE (First Screen Design Board + Editorial Dark/Light/Green/Muted)
// --------------------------------------------------------------------------
export function renderHomePage(lang, catalog = FILMS, profile = null, projects = CREATIVE_PROJECTS) {
  const t = COPY[lang];
  const cmsFeatured = catalog.filter((f) => f.featuredOnHome === true);
  const selectedFilms = (cmsFeatured.length
    ? cmsFeatured
    : SELECTED_SLUGS.map((s) => catalog.find((f) => f.slug === s)).filter(Boolean)
  ).slice(0, 6);
  const firstFilm = selectedFilms[0] || catalog[0] || FILMS[0];

  const heroWords = Array.isArray(t.hero.words) && t.hero.words.length === 3
    ? t.hero.words
    : ['Space.', 'Light.', 'Emotion.'];

  const featuredFilmUrl = routePath(lang, 'film', HERO_STILL.slug);
  const firstWatchAttr = renderWatchAttr(firstFilm);

  const heroSubstatement = (lang === 'lt' ? profile?.heroSubLt : profile?.heroSubEn) || t.hero.substatement;

  // Section 1: Atmospheric Full-Bleed First Screen Hero (#111313)
  const heroHtml = `
    <section class="hero-cinema theme-dark" id="hero">
      <div class="hero-backdrop" aria-hidden="true">
        <picture>
          <source type="image/avif" srcset="/assets/media/frozen-time-01-640.avif 640w, /assets/media/frozen-time-01-1200.avif 1200w" sizes="100vw">
          <source type="image/webp" srcset="/assets/media/frozen-time-01-640.webp 640w, /assets/media/frozen-time-01-1200.webp 1200w" sizes="100vw">
          <img src="/assets/media/frozen-time-01-1200.jpg"
               class="hero-backdrop-motion"
               alt="${lang === 'lt' ? 'Frozen Time: What If — Cirkliškio dvaro žiemos šviesos kadras' : 'Frozen Time: What If — Cirkliškis Manor winter light frame'}"
               width="1200"
               height="675"
               fetchpriority="high"
               decoding="async">
        </picture>
      </div>
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>

      <p class="hero-award-note fade2">
        ${escapeHtml(t.hero.awardDesktopLines[0])}<br>
        ${escapeHtml(t.hero.awardDesktopLines[1])}
      </p>

      <div class="hero-stage">
        <div class="hero-bottom-split">
          <h1 class="hero-cinema-h1" id="hero-headline-el">
            <span class="line l1"><span class="sheen">${escapeHtml(heroWords[0])}</span></span>
            <span class="line l2"><span class="sheen">${escapeHtml(heroWords[1])}</span></span>
            <span class="line l3"><span class="sheen">${escapeHtml(heroWords[2])}</span></span>
          </h1>

          <div class="hero-right-col">
            <p class="hero-cinema-lead fade" id="hero-substatement-el">${escapeHtml(heroSubstatement)}</p>

            <div class="hero-cinema-actions fade2">
              <button type="button"
                      class="btn-cinema-primary"
                      ${firstWatchAttr || `data-youtube-id="${escapeHtml(HERO_STILL.youtubeId)}"`}
                      data-film-title="${escapeHtml(firstFilm.title)}">
                ${svgIcon('play')}
                <span>${escapeHtml(t.hero.ctaPrimary)}</span>
              </button>
              <a href="${escapeHtml(featuredFilmUrl)}" class="btn-cinema-ghost">
                <span>${escapeHtml(t.hero.ctaSecondary)}</span>
                ${svgIcon('arrow-right')}
              </a>
            </div>

            <p class="hero-award-mobile fade2">${escapeHtml(t.hero.awardMobileLine)}</p>
          </div>
        </div>
      </div>
    </section>
  `;

  // Section 2: Selected Filmography (#111313)
  const firstFilmHref = routePath(lang, 'film', firstFilm.slug);
  const selectedHtml = `
    <section class="band theme-dark" id="selected-filmography">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeSelected.headingTop)}</span></span>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeSelected.headingBottom)}</span></span>
          </h2>
          <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="sec-link" data-reveal><span>${escapeHtml(t.homeSelected.allWorksLink)}</span>${svgIcon('arrow-right')}</a>
        </div>

        <p class="filmo-mobile-hint t-mono">${escapeHtml(t.homeSelected.mobileTapHint)}</p>

        <div class="filmo-scroll-counter" id="home-scroll-counter" aria-live="off">
          <span class="filmo-scroll-counter-num tabular">01 / ${String(selectedFilms.length).padStart(2, '0')}</span>
          <span class="filmo-scroll-counter-title">${escapeHtml(filmDisplayTitle(firstFilm, lang))}</span>
        </div>

        <div class="filmo-split-layout">
          <ol class="filmo-index-list" id="home-filmo-index" data-scroll-focus-list data-counter-id="home-scroll-counter">
            ${selectedFilms.map((film, i) => {
              const watchAttr = renderWatchAttr(film);
              const filmHref = routePath(lang, 'film', film.slug);
              const displayTitle = filmDisplayTitle(film, lang);
              const filmNote = film.logline?.[lang] || film.quote?.[lang] || '';
              const isFirst = i === 0;
              return `
                <li class="filmo-row ${isFirst ? 'is-active is-mobile-open' : ''}"
                    data-reveal-seq
                    data-slug="${escapeHtml(film.slug)}"
                    data-num="${escapeHtml(film.index)}"
                    data-title="${escapeHtml(displayTitle)}"
                    data-year="${escapeHtml(film.year)}"
                    data-place="${escapeHtml(film.location[lang])}"
                    data-role="${escapeHtml(film.primaryRole[lang])}"
                    ${film.youtubeId ? `data-youtube-id="${escapeHtml(film.youtubeId)}"` : ''}
                    ${film.vimeoId ? `data-vimeo-id="${escapeHtml(film.vimeoId)}"` : ''}
                    data-logline="${escapeHtml(filmNote)}"
                    data-poster="${escapeHtml(film.poster.primary)}"
                    data-fallback="${escapeHtml(film.poster.fallback)}"
                    data-href="${escapeHtml(filmHref)}">
                  <div class="filmo-row-head">
                    <a href="${escapeHtml(filmHref)}" class="filmo-row-btn">
                      <span class="filmo-row-num">${escapeHtml(film.index)}</span>
                      <span class="filmo-row-main">
                        <span class="filmo-row-title">${escapeHtml(displayTitle)}</span>
                        <span class="filmo-row-sub">${escapeHtml(film.location[lang])} · ${escapeHtml(film.year)}</span>
                      </span>
                    </a>
                    <button type="button"
                            class="filmo-row-mobile-ind"
                            aria-expanded="${isFirst ? 'true' : 'false'}"
                            aria-label="${escapeHtml(displayTitle)} — ${escapeHtml(t.homeSelected.openPage)}">
                      ${isFirst ? svgIcon('minus') : svgIcon('plus')}
                    </button>
                  </div>
                  <div class="filmo-mobile-drawer">
                    <a href="${escapeHtml(filmHref)}" class="frame-box ratio-wide filmo-drawer-poster">
                      ${renderResilientImg(film.poster.primary, film.poster.fallback, displayTitle, 'loading="lazy" width="1280" height="720"')}
                    </a>
                    ${filmNote ? `<p class="filmo-drawer-note">${escapeHtml(filmNote)}</p>` : ''}
                    <div class="film-action-group">
                      <a href="${escapeHtml(filmHref)}" class="btn-swiss"><span>${escapeHtml(t.homeSelected.openPage)}</span>${svgIcon('arrow-right')}</a>
                      ${watchAttr ? `<button type="button" class="btn-mono-outline" ${watchAttr} data-film-title="${escapeHtml(displayTitle)}">${svgIcon('play')}<span>${escapeHtml(t.homeSelected.watchBtn)}</span></button>` : ''}
                      ${film.youtubeId ? `<a href="https://www.youtube.com/watch?v=${encodeURIComponent(film.youtubeId)}" target="_blank" rel="noopener" class="btn-tertiary-link"><span>${escapeHtml(t.filmDetail.openExternal)}</span>${svgIcon('arrow-up-right')}</a>` : (film.vimeoId ? `<a href="https://vimeo.com/${encodeURIComponent(film.vimeoId)}" target="_blank" rel="noopener" class="btn-tertiary-link"><span>Vimeo</span>${svgIcon('arrow-up-right')}</a>` : '')}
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
                   alt="${escapeHtml(filmDisplayTitle(firstFilm, lang))}"
                   decoding="async"
                   referrerpolicy="no-referrer"
                   onerror="if(!this.dataset.fbApplied){this.dataset.fbApplied='1';this.src=this.dataset.fallback;}else{this.parentElement&&this.parentElement.classList.add('is-broken');}"
                   width="1280"
                   height="720">
              <div class="frame-fallback" aria-hidden="true">
                <span>${escapeHtml(filmDisplayTitle(firstFilm, lang))}</span>
              </div>
            </a>

            <h3 id="pinned-preview-title" class="preview-title-serif"><a id="pinned-preview-title-link" href="${escapeHtml(firstFilmHref)}">${escapeHtml(filmDisplayTitle(firstFilm, lang))}</a></h3>
            <p id="pinned-preview-logline" class="preview-logline-text" ${(firstFilm.logline?.[lang] || firstFilm.quote?.[lang]) ? '' : 'hidden'}>${escapeHtml(firstFilm.logline?.[lang] || firstFilm.quote?.[lang] || '')}</p>

            <dl class="preview-ledger">
              <div class="preview-ledger-cell">
                <dt>${escapeHtml(t.homeSelected.roleLabel)}</dt>
                <dd id="pinned-preview-role">${escapeHtml(firstFilm.primaryRole[lang])}</dd>
              </div>
              <div class="preview-ledger-cell">
                <dt>${escapeHtml(t.homeSelected.locationYearLabel)}</dt>
                <dd id="pinned-preview-location-year">${escapeHtml(firstFilm.location[lang])} · ${escapeHtml(firstFilm.year)}</dd>
              </div>
            </dl>

            <div class="preview-actions">
              <a id="pinned-preview-link" href="${escapeHtml(firstFilmHref)}" class="btn-swiss"><span>${escapeHtml(t.homeSelected.openPage)}</span>${svgIcon('arrow-right')}</a>
              <button type="button"
                      id="pinned-preview-play"
                      class="btn-mono-outline"
                      ${firstWatchAttr}
                      data-film-title="${escapeHtml(filmDisplayTitle(firstFilm, lang))}"
                      ${firstWatchAttr ? '' : 'hidden'}>
                ${svgIcon('play')}
                <span>${escapeHtml(t.homeSelected.watchBtn)}</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;

  // Section 3: Photography Services & Creative Projects (#111313)
  const topProjects = projects.slice(0, 2);
  const tailProjects = projects.slice(2);
  const renderProjectFigure = (proj, extraClass) => {
    const link = projectHref(lang, proj);
    const imgW = 1200;
    const imgH = proj.ratioClass === 'ratio-portrait' ? 1500 : 675;
    const descText = proj.description?.[lang] || '';
    return `
      <a href="${escapeHtml(link.href)}" ${link.attrs} class="project-piece ${extraClass}" data-reveal-seq>
        <figure style="margin: 0;">
          <div class="frame-box ${proj.ratioClass}">
            ${renderResilientImg(proj.image.primary, proj.image.fallback, proj.title[lang], `loading="lazy" width="${imgW}" height="${imgH}"`)}
          </div>
          <figcaption class="project-figcaption">
            <span class="project-figcaption-title" style="display:inline-flex;align-items:center;gap:6px;"><span>${escapeHtml(proj.title[lang])}</span>${proj.externalUrl ? svgIcon('arrow-up-right') : ''}</span>
            <span class="project-figcaption-meta">${escapeHtml(proj.meta[lang])}</span>
            ${descText ? `<span class="project-figcaption-desc">${escapeHtml(descText)}</span>` : ''}
          </figcaption>
        </figure>
      </a>
    `;
  };

  const projectsHtml = `
    <section class="band theme-dark" id="creative-projects">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeProjects.headingTop)}</span></span>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeProjects.headingBottom)}</span></span>
          </h2>
          <a href="${escapeHtml(routePath(lang, 'projects'))}" class="sec-link" data-reveal><span>${escapeHtml(t.homeProjects.allProjectsLink)}</span>${svgIcon('arrow-right')}</a>
        </div>

        <div id="home-projects-grid">
          <div class="projects-top-row">
            ${topProjects.map((proj, idx) => renderProjectFigure(
              proj,
              proj.ratioClass === 'ratio-portrait' || (idx === 1 && proj.ratioClass !== 'ratio-wide')
                ? 'project-piece--portrait'
                : (idx === 0 ? 'project-piece--wide' : 'project-piece--portrait')
            )).join('')}
          </div>

          ${tailProjects.length > 1
            ? `<div class="projects-tail-row">${tailProjects.map((proj) => renderProjectFigure(proj, 'project-piece--tail')).join('')}</div>`
            : tailProjects.map((proj) => renderProjectFigure(proj, 'project-piece--offset')).join('')}
        </div>

        <div class="portfolio-banners-stack" data-reveal>
          <a href="${escapeHtml(CREATOR.servicesUrl)}" target="_blank" rel="noopener noreferrer" class="portfolio-banner-link">
            <span class="t-mono" style="color: var(--muted);">${escapeHtml(t.homeProjects.servicesKicker)}</span>
            <span class="portfolio-banner-domain" style="display:inline-flex;align-items:center;gap:12px;"><span>dominikphotofficial.lt/services.html</span>${svgIcon('arrow-up-right')}</span>
          </a>
        </div>
      </div>
    </section>
  `;

  // Section 4: About the Creator (#113939 Deep Green + Interactive Swinging Lanyard Badge)
  const aboutQuote = (lang === 'lt' ? profile?.quoteLt : profile?.quoteEn) || t.homeAbout.quote || '';
  const aboutBio = (lang === 'lt' ? profile?.bioLt : profile?.bioEn) || t.homeAbout.bio;

  const aboutHtml = `
    <section class="band theme-accent" id="about-creator">
      <div class="wrap about-editorial-grid" data-reveal>
        ${renderAboutBadge(lang, profile)}

        <div class="about-body-wrap">
          <span class="sec-kicker">${escapeHtml(t.homeAbout.kicker)}</span>
          <h2 class="about-display-name" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">Dominik</span></span>
            <span class="reveal-mask"><span class="reveal-rise">Šuškevič</span></span>
          </h2>
          ${aboutQuote ? `<blockquote class="about-quote" id="home-about-quote">${escapeHtml(aboutQuote)}</blockquote>` : '<blockquote class="about-quote" id="home-about-quote" hidden></blockquote>'}
          <p class="about-bio-copy" id="home-about-bio">${escapeHtml(aboutBio)}</p>

          <dl class="about-facts-2col">
            ${t.homeAbout.facts.map((fact) => {
              const isImdb = fact.label.toUpperCase() === 'IMDB';
              return `
                <div class="about-facts-2col-cell">
                  <dt>${escapeHtml(fact.label)}</dt>
                  <dd>${isImdb
                    ? `<a href="${CREATOR.imdbUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;text-decoration:underline;text-underline-offset:4px;"><span>${escapeHtml(fact.value)}</span>${svgIcon('arrow-up-right')}</a>`
                    : escapeHtml(fact.value)}</dd>
                </div>
              `;
            }).join('')}
          </dl>

          <div>
            <a href="${escapeHtml(routePath(lang, 'about'))}" class="sec-link"><span>${escapeHtml(t.homeAbout.readProfile)}</span>${svgIcon('arrow-right')}</a>
          </div>
        </div>
      </div>
    </section>
  `;

  // Section 5: Creative Disciplines + Collaboration Terms (#111313)
  const guarantees = COPY[lang].aboutPage.guarantees;
  const disciplinesHtml = `
    <section class="band theme-dark" id="disciplines">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeDisciplines.headingTop)}</span></span>
            ${t.homeDisciplines.headingBottom ? `<span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeDisciplines.headingBottom)}</span></span>` : ''}
          </h2>
        </div>

        <ul class="disciplines-list" id="disciplines-accordion" data-reveal>
          ${DISCIPLINES.map((disc, idx) => `
            <li class="discipline-item ${idx === 0 ? 'is-open' : ''}">
              <button type="button" class="discipline-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="disc-panel-${disc.key}">
                <span class="discipline-num">${escapeHtml(disc.code)}</span>
                <span class="discipline-name">${escapeHtml(disc.label[lang])}</span>
                <span class="discipline-plus" aria-hidden="true">${idx === 0 ? svgIcon('minus') : svgIcon('plus')}</span>
              </button>
              <div class="discipline-panel" id="disc-panel-${disc.key}">
                <p>${escapeHtml(disc.summary[lang])}</p>
                <div class="discipline-panel-links">
                  <span>${escapeHtml(disc.tag[lang])}</span>
                  <a href="${escapeHtml(routePath(lang, 'filmography'))}?role=${escapeHtml(disc.key)}">${escapeHtml(t.homeDisciplines.filterLinkPrefix)}</a>
                  <a href="${escapeHtml(routePath(lang, 'contact'))}">${escapeHtml(t.homeDisciplines.proposeLink)}</a>
                </div>
              </div>
            </li>
          `).join('')}
        </ul>

        <div class="terms-block" data-reveal>
          <span class="sec-kicker">${escapeHtml(t.homeDisciplines.termsTitle)}</span>
          <div class="terms-grid">
            ${guarantees.map((g) => `
              <article class="term-card">
                <div class="term-num">${escapeHtml(g.num)}</div>
                <h3 class="term-title">${escapeHtml(g.title)}</h3>
                <p class="term-desc">${escapeHtml(g.desc)}</p>
              </article>
            `).join('')}
          </div>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: 'home',
    title: lang === 'lt'
      ? 'DP FILMS — Dominik Šuškevič | Erdvė. Šviesa. Emocija.'
      : 'DP FILMS — Dominik Šuškevič | Space. Light. Emotion.',
    description: lang === 'lt'
      ? 'Erdvė. Šviesa. Emocija. Trumpi Dominik Šuškevič filmai iš Kauno, Cirkliškio, Šventos ir Kauno marių — nufilmuoti telefonu natūralioje šviesoje.'
      : 'Space. Light. Emotion. Short films by Lithuanian filmmaker Dominik Šuškevič shot on a phone across Kaunas, Cirkliškis, Šventa, and Kauno Marios.',
    ogImage: '/assets/og/dp-films-og-default.jpg',
    ogImageAlt: lang === 'lt'
      ? 'DP FILMS — Dominik Šuškevič: Erdvė. Šviesa. Emocija.'
      : 'DP FILMS — Dominik Šuškevič: Space. Light. Emotion.',
    preloadImage: '/assets/media/frozen-time-01-1200.webp',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': buildWebsiteAndPersonNodes(lang, profile)
    },
    profile,
    mainHtml: `${heroHtml}${selectedHtml}${projectsHtml}${aboutHtml}${disciplinesHtml}`
  });
}

// --------------------------------------------------------------------------
// 2. FILMOGRAPHY INDEX (/en/filmography | /lt/filmografija)
// --------------------------------------------------------------------------
function formatWorksCountLabel(count, lang) {
  const n = Number(count) || 0;
  if (lang === 'lt') {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} darbas`;
    if (mod10 >= 2 && mod10 <= 9 && (mod100 < 10 || mod100 >= 20)) return `${n} darbai`;
    return `${n} darbų`;
  }
  return n === 1 ? '1 work' : `${n} works`;
}

export function renderFilmographyPage(lang, activeRole = 'all', catalog = FILMS, profile = null, activeYear = 'all', activeGenre = 'all') {
  const t = COPY[lang].filmographyPage;
  const roleKeys = ['all', ...DISCIPLINES.map((d) => d.key)];
  const yearKeys = ['all', '2026', '2025', '2024'];
  const genreKeys = ['all', 'short-drama', 'visual-study'];
  const safeRole = roleKeys.includes(activeRole) ? activeRole : 'all';
  const safeYear = yearKeys.includes(String(activeYear)) ? String(activeYear) : 'all';
  const safeGenre = genreKeys.includes(activeGenre) ? activeGenre : 'all';

  const params = new URLSearchParams();
  if (safeRole !== 'all') params.set('role', safeRole);
  if (safeYear !== 'all') params.set('year', safeYear);
  if (safeGenre !== 'all') params.set('genre', safeGenre);
  const queryStr = params.toString() ? `?${params.toString()}` : '';

  const isFilmVisible = (film) => {
    const okRole = safeRole === 'all' || (Array.isArray(film.disciplines) && film.disciplines.includes(safeRole));
    const okYear = safeYear === 'all' || String(film.year) === safeYear;
    const okGenre = safeGenre === 'all' || String(film.genreKey || 'visual-study') === safeGenre;
    return okRole && okYear && okGenre;
  };
  const visibleTotal = catalog.filter(isFilmVisible).length;

  const pageTitle = lang === 'lt'
    ? `Filmografija (${catalog.length} filmai) — DP FILMS`
    : `Filmography (${catalog.length} Short Films) — DP FILMS`;

  const pageUrl = `${SITE_URL}${routePath(lang, 'filmography')}`;
  const filmographyJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: pageTitle,
        url: pageUrl,
        description: t.lead,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: catalog.length,
          itemListElement: catalog.map((film, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: buildMovieNode(film, lang)
          }))
        }
      },
      buildBreadcrumbNode([
        { name: 'DP FILMS', url: `${SITE_URL}${routePath(lang, 'home')}` },
        { name: COPY[lang].nav.filmography, url: pageUrl }
      ])
    ]
  };

  const mainHtml = `
    <section class="page-hero page-hero--filmography theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1 page-hero-h1--display"><span class="line l1"><span class="hero-title-rise">${escapeHtml(t.heading)}</span></span></h1>
      </div>
    </section>

    <section class="band theme-dark filmo-archive-band">
      <div class="wrap">
        <p class="band-intro-copy">${escapeHtml(t.lead)}</p>

        <div class="filter-toolbar filter-toolbar--multi">
          <div class="filter-block">
            <span class="filter-block-label">${escapeHtml(t.filterRoleLabel)}</span>
            <div class="filter-group" id="filmo-role-filters" role="group" aria-label="${escapeHtml(t.filterRoleLabel)}">
              ${t.filters.map((f) => `
                <button type="button" class="filter-btn ${safeRole === f.key ? 'is-active' : ''}" data-role="${escapeHtml(f.key)}" aria-pressed="${safeRole === f.key ? 'true' : 'false'}">
                  ${escapeHtml(f.label)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="filter-block">
            <span class="filter-block-label">${escapeHtml(t.filterYearLabel)}</span>
            <div class="filter-group" id="filmo-year-filters" role="group" aria-label="${escapeHtml(t.filterYearLabel)}">
              ${t.yearFilters.map((f) => `
                <button type="button" class="filter-btn ${safeYear === f.key ? 'is-active' : ''}" data-year="${escapeHtml(f.key)}" aria-pressed="${safeYear === f.key ? 'true' : 'false'}">
                  ${escapeHtml(f.label)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="filter-block">
            <span class="filter-block-label">${escapeHtml(t.filterGenreLabel)}</span>
            <div class="filter-group" id="filmo-genre-filters" role="group" aria-label="${escapeHtml(t.filterGenreLabel)}">
              ${t.genreFilters.map((f) => `
                <button type="button" class="filter-btn ${safeGenre === f.key ? 'is-active' : ''}" data-genre="${escapeHtml(f.key)}" aria-pressed="${safeGenre === f.key ? 'true' : 'false'}">
                  ${escapeHtml(f.label)}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="filmo-scroll-counter" id="filmo-scroll-counter" aria-live="off" ${visibleTotal > 0 ? '' : 'hidden'}>
          <span class="filmo-scroll-counter-num tabular">01 / ${String(Math.max(1, visibleTotal)).padStart(2, '0')}</span>
          <span class="filmo-scroll-counter-title">${escapeHtml(catalog.find((f) => isFilmVisible(f)) ? filmDisplayTitle(catalog.find((f) => isFilmVisible(f)), lang) : '')}</span>
        </div>

        <div class="filmo-archive-layout">
          <ol class="filmo-list-table" id="filmo-list-view" data-scroll-focus-list data-counter-id="filmo-scroll-counter">
            ${catalog.map((film, filmIdx) => {
              const visible = isFilmVisible(film);
              const watchAttr = renderWatchAttr(film);
              const displayTitle = filmDisplayTitle(film, lang);
              const albumHref = film.photoAlbum?.[lang] || '';
              return `
              <li class="filmo-list-item ${filmIdx === 0 ? 'is-scroll-active' : ''}"
                  data-reveal-seq
                  data-slug="${escapeHtml(film.slug)}"
                  data-disciplines="${escapeHtml(film.disciplines.join(','))}"
                  data-year="${escapeHtml(film.year)}"
                  data-genre="${escapeHtml(film.genreKey || 'visual-study')}"
                  data-poster="${escapeHtml(film.poster?.primary || '')}"
                  data-fallback="${escapeHtml(film.poster?.fallback || '')}"
                  data-title="${escapeHtml(displayTitle)}"
                  ${visible ? '' : 'hidden'}>
                <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="filmo-list-row">
                  <span class="filmo-list-num tabular">${escapeHtml(film.index)}</span>
                  <span class="filmo-list-thumb" aria-hidden="true">
                    ${renderResilientImg(film.poster?.primary || '', film.poster?.fallback || '', '', 'loading="lazy" width="160" height="90"', '120px')}
                  </span>
                  <span class="filmo-list-content">
                    <span class="filmo-list-title">${escapeHtml(displayTitle)}</span>
                    <span class="filmo-list-meta tabular">${escapeHtml(film.location[lang])} · ${escapeHtml(film.year)}</span>
                  </span>
                </a>
                <div class="filmo-list-actions film-action-group--list">
                  ${albumHref ? `<a href="${escapeHtml(albumHref)}" target="_blank" rel="noopener" class="photo-album-btn photo-album-btn--compact" data-photo-album-slug="${escapeHtml(film.slug)}" data-photo-album-lang="${escapeHtml(lang)}"><span>${escapeHtml(COPY[lang].filmDetail.photoAlbumLabel)}</span>${svgIcon('arrow-up-right')}</a>` : ''}
                  ${watchAttr ? `<button type="button" class="filmo-list-play" ${watchAttr} data-film-title="${escapeHtml(displayTitle)}" aria-label="${escapeHtml(COPY[lang].filmDetail.playPrompt)} — ${escapeHtml(displayTitle)}">${svgIcon('play')}<span>${escapeHtml(COPY[lang].homeSelected.watchBtn)}</span></button>` : ''}
                </div>
              </li>
            `;
            }).join('')}
          </ol>

          <div class="filmo-hover-preview" id="filmo-hover-preview" aria-hidden="true">
            <div class="frame-box ratio-wide">
              <img id="filmo-hover-img" src="" alt="" decoding="async" referrerpolicy="no-referrer">
            </div>
            <div class="filmo-hover-caption t-mono" id="filmo-hover-caption"></div>
          </div>
        </div>

        <div id="filmo-empty-state" ${visibleTotal > 0 ? 'hidden' : ''} style="padding: 48px 0; border-top: 1px solid var(--line-dark); border-bottom: 1px solid var(--line-dark);">
          <h2 class="t-h3">${escapeHtml(t.emptyTitle)}</h2>
          <p style="margin: 12px 0 24px; max-width: 34em; color: var(--muted);">${escapeHtml(t.emptyBody)}</p>
          <div style="display:flex; flex-wrap:wrap; gap:12px;">
            <button type="button" id="filmo-reset-filters-btn" class="btn-swiss">${escapeHtml(t.resetFilters)}</button>
            <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss-outline"><span>${escapeHtml(t.emptyCta)}</span>${svgIcon('arrow-right')}</a>
          </div>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: 'filmography',
    queryStr,
    title: pageTitle,
    description: t.lead,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    jsonLd: filmographyJsonLd,
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 3. INDIVIDUAL FILM DETAIL PAGE (/en/filmography/[slug] | /lt/filmografija/[slug])
// --------------------------------------------------------------------------
export function renderFilmDetailPage(lang, film, catalog = FILMS, profile = null) {
  const t = COPY[lang].filmDetail;
  const idx = catalog.findIndex((f) => f.slug === film.slug);
  const prevFilm = catalog[(idx - 1 + catalog.length) % catalog.length] || film;
  const nextFilm = catalog[(idx + 1) % catalog.length] || film;
  const displayTitle = filmDisplayTitle(film, lang);
  const filmUrl = `${SITE_URL}${routePath(lang, 'film', film.slug)}`;
  const festivalUrl = film.festivalUrl || CREATOR.festivalUrl;

  const movieJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildMovieNode(film, lang),
      buildBreadcrumbNode([
        { name: 'DP FILMS', url: `${SITE_URL}${routePath(lang, 'home')}` },
        { name: COPY[lang].nav.filmography, url: `${SITE_URL}${routePath(lang, 'filmography')}` },
        { name: displayTitle, url: filmUrl }
      ])
    ]
  };

  const watchExternalUrl = film.youtubeId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(film.youtubeId)}`
    : (film.vimeoId ? `https://vimeo.com/${encodeURIComponent(film.vimeoId)}` : '');

  const rolesList = Array.isArray(film.roles?.[lang]) && film.roles[lang].length
    ? film.roles[lang]
    : [film.primaryRole[lang]];

  const isWinterFilm = String(film.slug || '').startsWith('winter-');
  const rawStory = film.story?.[lang] || '';
  const storyParagraphs = rawStory
    ? rawStory.split(/\n\n+/).map((p) => p.trim()).filter(Boolean)
    : [];
  const activeQuote = film.quote?.[lang] || film.quote?.en || film.quote?.lt || '';
  const hasQuote = Boolean(activeQuote);
  const albumUrl = film.photoAlbum?.[lang] || '';
  const hasNoteOrLogline = Boolean(film.editorialNote?.[lang] || film.logline?.[lang]);
  const showStorySection = isWinterFilm || storyParagraphs.length > 0 || hasQuote;
  const watchAttr = renderWatchAttr(film);
  const factualSummary = [
    `${displayTitle} (${film.year})`,
    film.runtime?.[lang] || '',
    film.genre?.[lang] || '',
    film.award ? (lang === 'lt' ? '1 vieta FEST 2026' : '1st Place FEST 2026') : '',
    film.shotOnNote?.[lang] || (film.shotOn ? `${t.shotOnPrefix} ${film.shotOn}` : ''),
    film.location?.[lang] || ''
  ].filter(Boolean).join(' · ');
  const metaDescription = storyParagraphs.length
    ? firstSentence(storyParagraphs[0], 160)
    : factualSummary.slice(0, 160);

  const relatedFilms = catalog
    .filter((f) => f.slug !== film.slug)
    .sort((a, b) => {
      const aScore = (a.year === film.year ? 2 : 0) + (a.genreKey === film.genreKey ? 1 : 0);
      const bScore = (b.year === film.year ? 2 : 0) + (b.genreKey === film.genreKey ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 3);

  const mainHtml = `
    <section class="page-hero page-hero--film theme-dark">
      <div class="hero-backdrop" aria-hidden="true">
        ${renderResilientImg(film.poster.primary, film.poster.fallback, displayTitle, 'width="1600" height="900" fetchpriority="high"', '100vw')}
      </div>
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>

      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="hero-title-rise">${escapeHtml(displayTitle)}</span></span></h1>
        ${film.award ? `<p class="film-hero-award">${escapeHtml(film.award[lang])}</p>` : ''}
        <p class="film-hero-meta">
          <span class="tabular">${escapeHtml(film.year)}</span>
          ${film.runtime?.[lang] ? `<span aria-hidden="true">·</span><span>${escapeHtml(film.runtime[lang])}</span>` : ''}
          ${film.genre?.[lang] ? `<span aria-hidden="true">·</span><span>${escapeHtml(film.genre[lang])}</span>` : ''}
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(film.location[lang])}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(film.primaryRole[lang])}</span>
        </p>
        ${film.shotOnNote?.[lang]
          ? `<p class="film-hero-shotnote">${escapeHtml(film.shotOnNote[lang])}</p>`
          : (film.shotOn ? `<p class="film-hero-shotnote">${escapeHtml(t.shotOnPrefix)} ${escapeHtml(film.shotOn)}</p>` : '')}
      </div>
    </section>

    <section class="player-stage theme-dark" id="film-player-stage">
      <div class="theater-backdrop" id="theater-backdrop" aria-hidden="true"></div>
      <div class="wrap player-stage-inner">
        <div class="player-stage-bar">
          <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="sec-link">${svgIcon('arrow-left')}<span>${escapeHtml(t.backLink)}</span></a>
          <button type="button"
                  class="btn-mono-outline theater-mode-btn"
                  id="film-theater-toggle"
                  aria-pressed="false"
                  data-label-enter="${escapeHtml(t.theaterEnter)}"
                  data-label-exit="${escapeHtml(t.theaterExit)}">
            <span>${escapeHtml(t.theaterEnter)}</span>
          </button>
        </div>

        <div class="player-frame ratio-wide" id="film-player-frame">
          <button type="button"
                  class="player-poster-btn"
                  id="film-poster-trigger"
                  ${watchAttr}
                  data-film-title="${escapeHtml(displayTitle)}"
                  aria-label="${escapeHtml(t.playPrompt)} — ${escapeHtml(displayTitle)}">
            ${renderResilientImg(film.poster.primary, film.poster.fallback, displayTitle, 'width="1600" height="900"')}
            <span class="player-play-overlay">
              <span class="player-play-label">${svgIcon('play')}<span>${escapeHtml(t.playPrompt)}</span></span>
            </span>
          </button>
        </div>
        ${(watchAttr || watchExternalUrl || albumUrl) ? `
          <div class="player-below-actions film-action-group film-action-group--detail">
            ${watchAttr ? `<button type="button" class="btn-swiss" ${watchAttr} data-film-title="${escapeHtml(displayTitle)}">${svgIcon('play')}<span>${escapeHtml(t.playPrompt)}</span></button>` : ''}
            ${albumUrl ? `
              <a href="${escapeHtml(albumUrl)}"
                 target="_blank"
                 rel="noopener"
                 class="photo-album-btn"
                 data-photo-album-slug="${escapeHtml(film.slug)}"
                 data-photo-album-lang="${escapeHtml(lang)}">
                <span>${escapeHtml(t.photoAlbumLabel)}</span>
                ${svgIcon('arrow-up-right')}
              </a>
            ` : ''}
            ${watchExternalUrl ? `
              <a href="${escapeHtml(watchExternalUrl)}"
                 target="_blank"
                 rel="noopener"
                 class="btn-tertiary-link">
                <span>${escapeHtml(film.youtubeId ? t.openExternal : 'Vimeo')}</span>
                ${svgIcon('arrow-up-right')}
              </a>
            ` : ''}
          </div>
        ` : ''}
      </div>
    </section>

    ${showStorySection ? `
      <section class="band theme-dark film-story-band">
        <div class="wrap film-story-wrap" data-reveal>
          ${hasQuote ? `
            <figure class="film-epigraph">
              <blockquote class="film-quote-block">
                <p class="film-quote-original">${escapeHtml(activeQuote)}</p>
              </blockquote>
              <figcaption class="film-quote-caption t-mono tabular">${escapeHtml(displayTitle)} · ${escapeHtml(film.year)}</figcaption>
            </figure>
          ` : ''}
          ${storyParagraphs.length ? `<span class="sec-kicker">${escapeHtml(t.storyHeading)}</span>` : ''}
          ${isWinterFilm ? `<p class="film-story-series">${escapeHtml(COPY[lang].filmographyPage.winterIntro)}</p>` : ''}
          ${storyParagraphs.map((para, pIdx) => `<p class="${pIdx === 0 ? 'film-story-lead' : 'film-story-body'}">${escapeHtml(para)}</p>`).join('')}
        </div>
      </section>
    ` : ''}

    <section class="band theme-dark">
      <div class="wrap film-credits-split">
        <div class="film-credits-col" data-reveal>
          <span class="sec-kicker">${escapeHtml(t.creditsHeading)}</span>
          <table class="credits-ledger" style="margin-top: 24px;">
            <tbody>
              ${rolesList.map((roleLabel) => `
                <tr>
                  <th scope="row">${escapeHtml(roleLabel)}</th>
                  <td>${escapeHtml(CREATOR.name)}</td>
                </tr>
              `).join('')}
              ${film.runtime?.[lang] ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.runtime)}</th>
                  <td>${escapeHtml(film.runtime[lang])}</td>
                </tr>
              ` : ''}
              ${film.genre?.[lang] ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.genre)}</th>
                  <td>${escapeHtml(film.genre[lang])}</td>
                </tr>
              ` : ''}
              ${(film.shotOnNote?.[lang] || film.shotOn) ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.shotOn)}</th>
                  <td>${escapeHtml(film.shotOnNote?.[lang] || film.shotOn)}</td>
                </tr>
              ` : ''}
              ${film.music ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.music)}</th>
                  <td>${escapeHtml(film.music)}</td>
                </tr>
              ` : ''}
              ${film.imdbId ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.imdb)}</th>
                  <td><a href="${escapeHtml(film.imdbId === 'tt42315532' ? CREATOR.imdbUrl : `https://www.imdb.com/title/${encodeURIComponent(film.imdbId)}/`)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;text-decoration:underline;text-underline-offset:4px;"><span>${escapeHtml(displayTitle)}</span>${svgIcon('arrow-up-right')}</a></td>
                </tr>
              ` : ''}
            </tbody>
          </table>
        </div>

        ${hasNoteOrLogline ? `
          <div class="film-credits-col" data-reveal>
            <span class="sec-kicker">${escapeHtml(t.noteHeading)}</span>
            ${film.editorialNote?.[lang] ? `<blockquote class="director-note-serif" style="margin-top: 24px;">“${escapeHtml(film.editorialNote[lang])}”</blockquote>` : ''}
            ${film.logline?.[lang] ? `<p style="margin: 24px 0 0; font-size: clamp(17px, 1.1vw, 18px); line-height: 1.55; max-width: 70ch; color: var(--muted);">${escapeHtml(film.logline[lang])}</p>` : ''}
          </div>
        ` : ''}
      </div>
    </section>

    ${film.award ? `
      <section class="film-award-band">
        <div class="wrap film-award-inner" data-reveal>
          <span class="sec-kicker" style="color: var(--light);">${escapeHtml(t.awardPrefix)} · ${escapeHtml(film.year)}</span>
          <h2 class="film-award-title">${escapeHtml(film.award[lang])}</h2>
          <p class="film-award-body">${escapeHtml(t.awardBody)}</p>
          <div class="film-award-links">
            <a href="${CREATOR.imdbUrl}" target="_blank" rel="noopener noreferrer" class="sec-link"><span>${escapeHtml(t.awardLinks.imdb)}</span>${svgIcon('arrow-up-right')}</a>
            ${watchExternalUrl ? `<a href="${escapeHtml(watchExternalUrl)}" target="_blank" rel="noopener noreferrer" class="sec-link"><span>${escapeHtml(t.awardLinks.youtube)}</span>${svgIcon('arrow-up-right')}</a>` : ''}
            <a href="${escapeHtml(festivalUrl)}" target="_blank" rel="noopener noreferrer" class="sec-link"><span>${escapeHtml(t.awardLinks.festival)}</span>${svgIcon('arrow-up-right')}</a>
          </div>
        </div>
      </section>
    ` : ''}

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
                  ${renderResilientImg(st.primary, st.fallback, st.caption[lang], 'loading="lazy" width="1200" height="800"')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    ` : ''}

    ${relatedFilms.length ? `
      <section class="band theme-dark related-works-band">
        <div class="wrap">
          <span class="sec-kicker">${escapeHtml(t.relatedHeading)}</span>
          <div class="related-works-grid">
            ${relatedFilms.map((rel) => {
              const relTitle = filmDisplayTitle(rel, lang);
              const relHref = routePath(lang, 'film', rel.slug);
              return `
                <article class="related-work-card" data-reveal-seq>
                  <a href="${escapeHtml(relHref)}" class="frame-box ratio-wide" style="display:block;">
                    ${renderResilientImg(rel.poster?.primary || '', rel.poster?.fallback || '', relTitle, 'loading="lazy" width="1280" height="720"')}
                  </a>
                  <div class="related-work-meta">
                    <a href="${escapeHtml(relHref)}" class="related-work-title">${escapeHtml(relTitle)}</a>
                    <span class="t-mono related-work-sub">${escapeHtml(rel.location[lang])} · ${escapeHtml(rel.year)}</span>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    ` : ''}

    <nav class="film-prev-next-nav" aria-label="${lang === 'lt' ? 'Kiti filmai' : 'Adjacent films'}">
      <a href="${escapeHtml(routePath(lang, 'film', prevFilm.slug))}" class="film-nav-row">
        <div class="wrap film-nav-row-inner">
          <span class="film-nav-dir" style="display:inline-flex;align-items:center;gap:8px;">${svgIcon('arrow-left')}<span>${escapeHtml(t.prevWork)}</span></span>
          <span class="film-nav-title">${escapeHtml(filmDisplayTitle(prevFilm, lang))}</span>
        </div>
      </a>
      <a href="${escapeHtml(routePath(lang, 'film', nextFilm.slug))}" class="film-nav-row">
        <div class="wrap film-nav-row-inner">
          <span class="film-nav-dir" style="display:inline-flex;align-items:center;gap:8px;"><span>${escapeHtml(t.nextWork)}</span>${svgIcon('arrow-right')}</span>
          <span class="film-nav-title">${escapeHtml(filmDisplayTitle(nextFilm, lang))}</span>
        </div>
      </a>
    </nav>
  `;

  return renderShell({
    lang,
    pageKey: 'film',
    slug: film.slug,
    title: `${displayTitle} (${film.year}) — DP FILMS`,
    description: metaDescription,
    ogImage: resolveFilmOgImage(film),
    ogImageAlt: `${displayTitle} — DP FILMS`,
    ogType: 'video.movie',
    preloadImage: film.poster?.primary || '',
    jsonLd: movieJsonLd,
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 4. PROJECTS & SERVICES PAGE (/en/projects | /lt/projektai)
// --------------------------------------------------------------------------
export function renderProjectsPage(lang, profile = null, projects = CREATIVE_PROJECTS) {
  const t = COPY[lang].projectsPage;
  const pageUrl = `${SITE_URL}${routePath(lang, 'projects')}`;

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="hero-title-rise">${escapeHtml(t.heading)}</span></span></h1>
      </div>
    </section>

    <section class="band theme-dark">
      <div class="wrap">
        <p class="band-intro-copy">${escapeHtml(t.lead)}</p>

        <div class="projects-editorial-grid" id="projects-page-grid">
          ${projects.map((proj, idx) => {
            const link = projectHref(lang, proj);
            const imgW = 1200;
            const imgH = proj.ratioClass === 'ratio-portrait' ? 1500 : 675;
            const descText = proj.description?.[lang] || '';
            const layoutCls = proj.layoutClass || (idx === 0 ? 'project-piece-wide' : 'project-piece-portrait');
            return `
            <a href="${escapeHtml(link.href)}" ${link.attrs} class="project-piece ${layoutCls}" data-reveal>
              <figure style="margin: 0;">
                <div class="frame-box ${proj.ratioClass}">
                  ${renderResilientImg(proj.image.primary, proj.image.fallback, proj.title[lang], `loading="lazy" width="${imgW}" height="${imgH}"`)}
                </div>
                <figcaption class="project-figcaption">
                  <span class="project-figcaption-title" style="display:inline-flex;align-items:center;gap:6px;"><span>${escapeHtml(proj.title[lang])}</span>${proj.externalUrl ? svgIcon('arrow-up-right') : ''}</span>
                  <span class="project-figcaption-meta">${escapeHtml(proj.meta[lang])}</span>
                  ${descText ? `<span class="project-figcaption-desc">${escapeHtml(descText)}</span>` : ''}
                </figcaption>
              </figure>
            </a>
          `;
          }).join('')}
        </div>
      </div>
    </section>

    <section class="band theme-accent">
      <div class="wrap grid-12" style="align-items:center;" data-reveal>
        <div class="col-1-7">
          <span class="sec-kicker">${escapeHtml(t.photoBannerTitle)}</span>
          <h2 class="t-h2" style="margin-top: 10px;">${escapeHtml(t.photoBannerHeading)}</h2>
          <p style="margin-top: 14px; max-width: 70ch; color: var(--muted);">${escapeHtml(t.photoBannerDesc)}</p>
        </div>
        <div class="col-8-12" style="display:flex; flex-wrap:wrap; gap:14px; justify-content:flex-start; align-items:center;">
          <a href="${escapeHtml(CREATOR.servicesUrl)}" target="_blank" rel="noopener noreferrer" class="btn-swiss"><span>${escapeHtml(t.photoBannerServicesCta)}</span>${svgIcon('arrow-up-right')}</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: 'projects',
    title: `${t.heading} — DP FILMS`,
    description: t.lead,
    ogImage: '/assets/og/azuolynas-og.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ...buildWebsiteAndPersonNodes(lang, profile),
        buildBreadcrumbNode([
          { name: 'DP FILMS', url: `${SITE_URL}${routePath(lang, 'home')}` },
          { name: COPY[lang].nav.projects, url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 5. ABOUT, AWARDS & COLLABORATION PAGES
// --------------------------------------------------------------------------
export function renderAboutPage(lang, profile = null, subPageKey = 'about') {
  const safeKey = ['about', 'awards', 'collaboration'].includes(subPageKey) ? subPageKey : 'about';
  const t = COPY[lang].aboutPage;
  const h = COPY[lang].homeAbout;
  const displayName = profile?.name || t.heading;
  const aboutQuote = (lang === 'lt' ? profile?.quoteLt : profile?.quoteEn) || h.quote || '';
  const aboutBio = (lang === 'lt' ? profile?.bioLt : profile?.bioEn) || h.bio;
  const awardsList = Array.isArray(profile?.awardsLedger) && profile.awardsLedger.length ? profile.awardsLedger : AWARDS_LEDGER;
  const timelineList = Array.isArray(profile?.timeline) && profile.timeline.length ? profile.timeline : CREATIVE_TIMELINE;
  const pageUrl = `${SITE_URL}${routePath(lang, safeKey)}`;

  const headingBySub = {
    about: displayName,
    awards: t.awardsTitle,
    collaboration: t.collabTitle
  };

  const titleBySub = {
    about: `${displayName} — DP FILMS`,
    awards: lang === 'lt' ? 'Apdovanojimai ir įvertinimai — DP FILMS' : 'Awards & Recognition — DP FILMS',
    collaboration: lang === 'lt' ? 'Bendradarbiavimo sąlygos — DP FILMS' : 'Collaboration Terms — DP FILMS'
  };

  const descBySub = {
    about: t.lead,
    awards: lang === 'lt'
      ? '1 vieta, studentų kategorija — 6-asis „Ąžuolyno“ tarptautinis mokinių kino festivalis (FEST 2026), Kaunas International Gymnasium, už filmą „Frozen Time: What If“.'
      : '1st Place, Student Category — 6th Ąžuolynas International Student Film Festival (FEST 2026), hosted by Kaunas International Gymnasium, for Frozen Time: What If.',
    collaboration: lang === 'lt'
      ? '100 % autorinės teisės, garantuoti titrai, rašytinis susitarimas ir kadrai jūsų darbų rinkiniui.'
      : '100% author copyright, guaranteed screen credits, written deal memos, and deliverables for crew and collaborators.'
  };

  const profileSection = `
    <section class="band theme-accent">
      <div class="wrap about-editorial-grid" data-reveal>
        ${renderAboutBadge(lang, profile)}
        <div class="about-body-wrap">
          <span class="sec-kicker">${escapeHtml(t.profileTitle)}</span>
          ${aboutQuote ? `<blockquote class="about-quote" id="about-page-quote">${escapeHtml(aboutQuote)}</blockquote>` : '<blockquote class="about-quote" id="about-page-quote" hidden></blockquote>'}
          <p class="about-bio-copy" id="about-page-bio">${escapeHtml(aboutBio)}</p>
          <p class="about-bio-copy">${escapeHtml(h.beginnings)}</p>
          <dl class="about-facts-2col">
            ${h.facts.map((fact) => {
              const isImdb = fact.label.toUpperCase() === 'IMDB';
              return `
                <div class="about-facts-2col-cell">
                  <dt>${escapeHtml(fact.label)}</dt>
                  <dd>${isImdb
                    ? `<a href="${CREATOR.imdbUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;text-decoration:underline;text-underline-offset:4px;"><span>${escapeHtml(fact.value)}</span>${svgIcon('arrow-up-right')}</a>`
                    : escapeHtml(fact.value)}</dd>
                </div>
              `;
            }).join('')}
          </dl>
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
          ${timelineList.map((entry) => `
            <li class="timeline-row">
              <span class="timeline-year t-mono tabular">${escapeHtml(entry.year)}</span>
              <div class="timeline-body">
                <h3 class="timeline-title">${escapeHtml(entry.title?.[lang] || entry.titleEn || entry.title || '')}</h3>
                <p class="timeline-detail">${escapeHtml(entry.detail?.[lang] || entry.detailEn || entry.detail || '')}</p>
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
        <div class="filmo-list-table" id="about-awards-list" data-reveal>
          ${awardsList.map((item) => `
            <div class="filmo-list-item filmo-list-item--static">
              <a href="${escapeHtml(routePath(lang, 'film', item.slug || 'frozen-time-what-if'))}" class="filmo-list-row about-awards-row">
                <span class="t-mono tabular" style="color: var(--muted);">${escapeHtml(item.year)}</span>
                <span class="filmo-list-title">${escapeHtml(item.work)}</span>
                <span style="color: var(--light);">${escapeHtml(item.award?.[lang] || item.awardEn || item.award || '')}</span>
                <span class="t-mono" style="color: var(--muted); display:inline-flex; align-items:center; gap:8px;"><span>${escapeHtml(item.festival?.[lang] || item.festivalEn || item.festival || '')}</span>${svgIcon('arrow-right')}</span>
              </a>
            </div>
          `).join('')}
        </div>
        <div style="margin-top: 28px; display: flex; flex-direction: column; gap: 18px;" data-reveal>
          <p class="film-award-body" style="color: var(--muted);">${escapeHtml(COPY[lang].filmDetail.awardBody)}</p>
          <div class="film-award-links">
            <a href="${CREATOR.imdbUrl}" target="_blank" rel="noopener noreferrer" class="sec-link"><span>${escapeHtml(COPY[lang].filmDetail.awardLinks.imdb)}</span>${svgIcon('arrow-up-right')}</a>
            <a href="https://www.youtube.com/watch?v=${encodeURIComponent(HERO_STILL.youtubeId)}" target="_blank" rel="noopener noreferrer" class="sec-link"><span>${escapeHtml(COPY[lang].filmDetail.awardLinks.youtube)}</span>${svgIcon('arrow-up-right')}</a>
            <a href="${CREATOR.festivalUrl}" target="_blank" rel="noopener noreferrer" class="sec-link"><span>${escapeHtml(COPY[lang].filmDetail.awardLinks.festival)}</span>${svgIcon('arrow-up-right')}</a>
          </div>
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

  let bodySections = `${profileSection}${timelineSection}${awardsSection}${collaborationSection}`;
  if (safeKey === 'awards') {
    bodySections = `${awardsSection}${timelineSection}${collaborationSection}`;
  } else if (safeKey === 'collaboration') {
    bodySections = `${collaborationSection}${awardsSection}`;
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
    lang,
    pageKey: safeKey,
    title: titleBySub[safeKey],
    description: descBySub[safeKey],
    ogImage: safeKey === 'awards' ? '/assets/og/frozen-time-what-if-og.jpg' : '/assets/og/portrait-og.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ...buildWebsiteAndPersonNodes(lang, profile),
        {
          '@type': 'AboutPage',
          name: titleBySub[safeKey],
          url: pageUrl,
          description: descBySub[safeKey],
          mainEntity: { '@id': `${SITE_URL}/#person` }
        },
        buildBreadcrumbNode([
          { name: 'DP FILMS', url: `${SITE_URL}${routePath(lang, 'home')}` },
          { name: headingBySub[safeKey], url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 6. CONTACT & FIREBASE SUBMISSION PAGE (/en/contact | /lt/kontaktai)
// Preserves full #film-proposal-form IDs and names for Firebase integration
// --------------------------------------------------------------------------
export function renderContactPage(lang, profile = null) {
  const t = COPY[lang].contactPage;
  const f = t.labels;
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const igUrl = profile?.instagramUrl || CREATOR.instagramUrl;
  const igHandle = profile?.instagramHandle || CREATOR.instagramHandle;
  const tgUrl = profile?.telegramUrl || CREATOR.telegramUrl;
  const tgHandle = profile?.telegramHandle || CREATOR.telegramHandle;
  const pageUrl = `${SITE_URL}${routePath(lang, 'contact')}`;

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
              <dt>${lang === 'lt' ? 'El. paštas' : 'Email'}</dt>
              <dd><a href="mailto:${escapeHtml(contactEmail)}" data-contact-email style="text-decoration:underline; text-underline-offset:4px;">${escapeHtml(contactEmail)}</a></dd>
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
              <dt>${lang === 'lt' ? 'Paslaugos' : 'Services'}</dt>
              <dd><a href="${escapeHtml(CREATOR.servicesUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;"><span>dominikphotofficial.lt/services.html</span>${svgIcon('arrow-up-right')}</a></dd>
            </div>
          </dl>
        </div>

        <div class="col-6-12">
          <span class="sec-kicker">${escapeHtml(t.formTitle)}</span>
          <div id="form-alert-box" class="form-alert" role="alert" aria-live="polite" style="margin-top: 16px; margin-bottom: 16px;"></div>

          <form id="film-proposal-form" class="form-stack" style="margin-top: 24px;" novalidate>
            <input type="text" name="website_hp" style="display: none;" tabindex="-1" autocomplete="off">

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
                  <option value="Screenwriter">${lang === 'lt' ? 'Scenaristas (-ė)' : 'Screenwriter'}</option>
                  <option value="Actor">${lang === 'lt' ? 'Aktorius (-ė)' : 'Actor / Performer'}</option>
                  <option value="Director">${lang === 'lt' ? 'Režisierius (-ė)' : 'Co-Director / Director'}</option>
                  <option value="Sound Designer / Composer">${lang === 'lt' ? 'Garso režisierius / Kompozitorius' : 'Sound Designer / Composer'}</option>
                  <option value="Crew / Producer">${lang === 'lt' ? 'Techninė komanda / Prodiuseris' : 'Technical Crew / Producer'}</option>
                </select>
              </div>
            </div>

            <div class="form-row-2">
              <div class="field-group">
                <label for="input-type" class="field-label">${escapeHtml(f.type)}</label>
                <select id="input-type" name="type" class="field-input">
                  <option value="Join the Film Team">${lang === 'lt' ? 'Prisijungti prie komandos' : 'Join the Film Team'}</option>
                  <option value="Film Idea">${lang === 'lt' ? 'Filmo idėja' : 'Film Idea'}</option>
                  <option value="Screenplay">${lang === 'lt' ? 'Scenarijus' : 'Screenplay'}</option>
                  <option value="Commercial/Videography Collaboration">${lang === 'lt' ? 'Komercinis filmavimas' : 'Commercial Collaboration'}</option>
                  <option value="Other">${lang === 'lt' ? 'Kita' : 'Other'}</option>
                </select>
              </div>
              <div class="field-group">
                <label for="input-contact-type" class="field-label">${escapeHtml(f.contactType)}</label>
                <select id="input-contact-type" name="contactType" class="field-input">
                  <option value="Email">${lang === 'lt' ? 'El. paštas' : 'Email'}</option>
                  <option value="Telegram">Telegram</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Phone / WhatsApp">${lang === 'lt' ? 'Telefonas / WhatsApp' : 'Phone / WhatsApp'}</option>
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
                <button type="button" id="btn-remove-file" aria-label="${lang === 'lt' ? 'Pašalinti failą' : 'Remove file'}" style="display:inline-flex;align-items:center;justify-content:center;min-width:32px;min-height:32px;color:var(--light);">${svgIcon('close')}</button>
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
                  <a href="${escapeHtml(routePath(lang, 'privacy'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(COPY[lang].footer.links.privacy)}</a>
                  ${escapeHtml(f.consentAnd)}
                  <a href="${escapeHtml(routePath(lang, 'terms'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(COPY[lang].footer.links.terms)}</a>.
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
            <div id="form-success-diag" class="t-mono" style="font-size:12px; color:var(--muted); border-top:1px solid var(--line-dark); padding-top:12px; display:none;"></div>
            <div class="preview-actions" style="margin-top: 4px;">
              <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="btn-swiss">${escapeHtml(COPY[lang].nav.filmography)}</a>
              <button type="button" id="btn-reset-form" class="btn-mono-outline">${escapeHtml(f.sendAnother)}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: 'contact',
    title: `${t.heading} — DP FILMS`,
    description: t.lead,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ContactPage',
          name: `${t.heading} — DP FILMS`,
          url: pageUrl,
          description: t.lead
        },
        buildBreadcrumbNode([
          { name: 'DP FILMS', url: `${SITE_URL}${routePath(lang, 'home')}` },
          { name: COPY[lang].nav.contact, url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 7. LEGAL PAGES (Privacy & Terms) + 404
// --------------------------------------------------------------------------
export function renderLegalPage(lang, kind, profile = null) {
  const isPrivacy = kind === 'privacy';
  const t = isPrivacy ? COPY[lang].privacyPage : COPY[lang].termsPage;
  const switchKind = isPrivacy ? 'terms' : 'privacy';

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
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
          <a href="${escapeHtml(routePath(lang, switchKind))}" class="sec-link">${escapeHtml(t.switchLabel)}</a>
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
              <a href="${escapeHtml(routePath(lang, 'contact'))}" class="sec-link">${escapeHtml(t.sideCta)}</a>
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
        <div class="col-8-12" style="display:flex; flex-wrap:wrap; gap:12px; justify-content:flex-start;">
          <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss">${escapeHtml(t.ctaPrimary)}</a>
          <a href="${escapeHtml(routePath(lang, switchKind))}" class="btn-swiss-outline">${escapeHtml(t.ctaSecondary)}</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: isPrivacy ? 'privacy' : 'terms',
    title: `${t.title} — DP FILMS`,
    description: t.lead,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    profile,
    mainHtml
  });
}

export function render404Page(lang = 'en', profile = null) {
  const t = COPY[lang].notFound;
  return renderShell({
    lang,
    pageKey: '404',
    title: '404 — DP FILMS',
    description: t.body,
    robots: 'noindex, nofollow',
    ogImage: '/assets/og/dp-films-og-default.jpg',
    profile,
    mainHtml: `
      <section class="page-hero notfound-hero theme-dark">
        <div class="glow g1" aria-hidden="true"></div>
        <div class="glow g2" aria-hidden="true"></div>
        <div class="wrap page-hero-inner">
          <h1 class="t-display notfound-404"><span class="line l1"><span class="sheen">404</span></span></h1>
          <p class="hero-lead-text" style="margin: 24px 0 36px;">${escapeHtml(t.heading)}</p>
          <a href="${escapeHtml(routePath(lang, 'home'))}" class="btn-swiss">${escapeHtml(t.cta)}</a>
        </div>
      </section>
    `
  });
}

// --------------------------------------------------------------------------
// 8. INSTAGRAM LINK IN BIO HUB (/en/links/ | /lt/nuorodos/)
// Pre-rendered from /data/instagram-posts.json — zero JS required, noindex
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
  const safeLang = lang === 'lt' ? 'lt' : 'en';
  const t = COPY[safeLang].linksPage;
  const logoSrc = profile?.logoUrl || CREATOR.logoUrl || '/assets/dp-films-logo.png';
  const visiblePosts = (Array.isArray(posts) ? posts : [])
    .filter((p) => p && p.visible !== false && p.id)
    .slice()
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  const mainHtml = `
    <section class="ig-links-hero theme-dark">
      <div class="wrap ig-links-hero-inner">
        <div class="ig-links-profile">
          <div class="ig-links-logo-box">
            <img src="${escapeHtml(logoSrc)}" alt="DP FILMS" class="ig-links-logo" width="44" height="44">
          </div>
          <div class="ig-links-identity">
            <h1 class="ig-links-handle">${escapeHtml(t.handle)}</h1>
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

  return renderShell({
    lang: safeLang,
    pageKey: 'links',
    title: t.title,
    description: t.description,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    ogImageAlt: 'DP FILMS — @films.dominikphotofficial.lt',
    robots: 'noindex, follow',
    preloadImage: visiblePosts[0]?.cover || '/assets/instagram/winter.jpg',
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 9. REUSABLE FILM COLLECTION PAGE (/en/winter/ | /lt/ziema/)
// Driven by /data/collections.json + verified catalog.js records
// --------------------------------------------------------------------------
export function renderCollectionPage(lang = 'en', collection, catalog = FILMS, profile = null) {
  const safeLang = lang === 'lt' ? 'lt' : 'en';
  const t = COPY[safeLang].collectionPage;
  const pageKey = collection?.pageKey || 'winter';
  const pageUrl = `${SITE_URL}${routePath(safeLang, pageKey)}`;
  const colSlug = String(collection?.id || 'winter');
  const kicker = resolveLocalizedField(collection?.kicker, safeLang);
  const titleLead = resolveLocalizedField(collection?.titleLead, safeLang);
  const titleAccent = resolveLocalizedField(collection?.titleAccent, safeLang);
  const titlePunct = typeof collection?.titlePunct === 'string' ? collection.titlePunct : '.';
  const plainHeading = `${titleLead} ${titleAccent}${titlePunct}`.replace(/\s+/g, ' ').trim();
  const seoTitle = resolveLocalizedField(collection?.seoTitle, safeLang) || `${plainHeading} — DP FILMS`;
  const lead = resolveLocalizedField(collection?.lead, safeLang);
  const ogImage = collection?.ogImage || '/assets/og/winter-og.jpg';

  const items = (Array.isArray(collection?.films) ? collection.films : [])
    .map((entry) => {
      const film = catalog.find((f) => f.slug === entry.slug);
      if (!film) return null;
      return {
        film,
        mood: resolveLocalizedField(entry.mood, safeLang)
      };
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
        { name: 'DP FILMS', url: `${SITE_URL}${routePath(safeLang, 'home')}` },
        { name: titleAccent ? titleAccent.charAt(0).toUpperCase() + titleAccent.slice(1) : plainHeading, url: pageUrl }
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
                    ${svgIcon('play')}
                    <span>${escapeHtml(t.watchCta)}</span>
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
    ogImageAlt: `${plainHeading} — DP FILMS`,
    preloadImage: items[0]?.film?.poster?.primary || '',
    jsonLd: collectionJsonLd,
    profile,
    mainHtml
  });
}
