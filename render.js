// ==========================================================================
// DP FILMS — Swiss Kinetic Index SSR HTML Renderer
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
  AWARDS_LEDGER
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

function safeJsonLd(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

const SVG_WORDMARK = `
<svg class="brand-svg" viewBox="0 0 138 24" fill="none" aria-hidden="true">
  <path d="M2 3H10.6C16.1 3 19.6 6.4 19.6 12C19.6 17.6 16.1 21 10.6 21H2V3ZM6.5 6.7V17.3H10.3C13.4 17.3 15.1 15.3 15.1 12C15.1 8.7 13.4 6.7 10.3 6.7H6.5Z" fill="currentColor"/>
  <path d="M23.5 3H32.5C37.1 3 39.8 5.4 39.8 9.2C39.8 13 37.1 15.4 32.5 15.4H28V21H23.5V3ZM28 6.6V11.8H32.1C34.2 11.8 35.3 10.8 35.3 9.2C35.3 7.6 34.2 6.6 32.1 6.6H28Z" fill="currentColor"/>
  <path d="M51 3H65.5V6.8H55.5V10.4H64V14.1H55.5V21H51V3Z" fill="currentColor"/>
  <path d="M69.5 3H74V21H69.5V3Z" fill="currentColor"/>
  <path d="M79.5 3H84V17.1H93.2V21H79.5V3Z" fill="currentColor"/>
  <path d="M97 3H102.3L106.7 14.3L111.1 3H116.4V21H112.2V9.8L108 20.6H105.4L101.2 9.8V21H97V3Z" fill="currentColor"/>
  <path d="M120.2 15.5H124.5C124.7 17.1 126 17.9 128.1 17.9C130 17.9 131.2 17.1 131.2 15.8C131.2 14.4 130.1 13.9 127.4 13.3C123.7 12.5 120.9 11.3 120.9 7.9C120.9 4.7 123.6 2.7 127.7 2.7C131.9 2.7 134.7 4.7 135 8.1H130.7C130.4 6.7 129.3 6 127.6 6C125.9 6 125 6.7 125 7.7C125 8.9 126.1 9.4 128.8 10C132.7 10.8 135.4 12 135.4 15.5C135.4 19 132.5 21.3 128 21.3C123.3 21.3 120.5 19.1 120.2 15.5Z" fill="currentColor"/>
</svg>`.trim();

function toAbsoluteMediaUrl(src) {
  if (!src) return `https://i.ytimg.com/vi/bcLq-VXBpzI/maxresdefault.jpg`;
  if (/^https?:\/\//i.test(src)) return src;
  return `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`;
}

function buildOrganizationPersonGraph(lang, profile = null) {
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  const portraitAbs = toAbsoluteMediaUrl(profile?.portraitUrl || '/assets/media/portrait-1200.jpg');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'DP FILMS',
        url: SITE_URL,
        logo: `${SITE_URL}/assets/dp-films-logo.svg`,
        email: contactEmail,
        founder: { '@id': `${SITE_URL}/#person` },
        sameAs: [
          CREATOR.instagramUrl,
          CREATOR.telegramUrl,
          CREATOR.photographyUrl,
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
          : (profile?.titleEn || 'Independent Filmmaker, Director, Cinematographer & Photographer'),
        nationality: 'LT',
        worksFor: { '@id': `${SITE_URL}/#organization` },
        award: '1st Place, Student Category — Ąžuolynas International Film Festival (2026)',
        sameAs: [
          CREATOR.instagramUrl,
          CREATOR.telegramUrl,
          CREATOR.photographyUrl,
          CREATOR.imdbUrl
        ]
      }
    ]
  };
}

function buildMovieSchema(film, lang) {
  const filmUrl = `${SITE_URL}${routePath(lang, 'film', film.slug)}`;
  const isDirected = Array.isArray(film.disciplines) && film.disciplines.includes('directing');
  const ytFallbackImg = film.youtubeId ? `https://i.ytimg.com/vi/${film.youtubeId}/maxresdefault.jpg` : '/assets/media/frozen-time-01-1200.jpg';
  const posterAbs = toAbsoluteMediaUrl(film.poster?.primary || ytFallbackImg);
  const movie = {
    '@type': 'Movie',
    name: film.title,
    url: filmUrl,
    dateCreated: film.date || film.year,
    description: film.logline?.[lang] || film.logline?.en || '',
    image: posterAbs,
    inLanguage: lang,
    genre: isDirected ? 'Short Narrative Film' : 'Cinematography Study',
    creator: {
      '@type': 'Person',
      name: CREATOR.name,
      url: `${SITE_URL}${routePath(lang, 'about')}`
    },
    director: {
      '@type': 'Person',
      name: CREATOR.name
    },
    contentLocation: {
      '@type': 'Place',
      name: film.location?.[lang] || film.location?.en || 'Lithuania'
    }
  };
  if (film.award?.[lang] || film.award?.en) {
    movie.award = film.award[lang] || film.award.en;
  }
  if (film.imdbId) {
    movie.sameAs = `https://www.imdb.com/title/${film.imdbId}/`;
  }
  if (film.youtubeId) {
    movie.trailer = {
      '@type': 'VideoObject',
      name: film.title,
      description: film.logline?.[lang] || film.logline?.en || film.title,
      thumbnailUrl: posterAbs,
      uploadDate: `${film.year}-01-01`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${film.youtubeId}`
    };
  }
  return movie;
}

function renderResilientImg(src, fallback, alt, attrs = '', sizes = '(max-width: 920px) 100vw, 55vw') {
  const cleanSrc = String(src || '').trim();
  const cleanFallback = String(fallback || '').trim();
  if (!cleanSrc) {
    return `
      <div class="frame-fallback" style="display:flex;" aria-label="${escapeHtml(alt)}">
        <span>DP FILMS // VERIFIED RECORD</span>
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
      <span>DP FILMS // ARCHIVE</span>
      <span>${escapeHtml(alt)}</span>
    </div>
  `.trim();
}

function renderLangSwitch(lang, pageKey, slug, queryStr = '') {
  const enHref = lang === 'en'
    ? `${routePath('en', pageKey, slug)}${queryStr}`
    : alternateLangHref('lt', pageKey, slug, queryStr);
  const ltHref = lang === 'lt'
    ? `${routePath('lt', pageKey, slug)}${queryStr}`
    : alternateLangHref('en', pageKey, slug, queryStr);

  return `
    <div class="lang-switch" aria-label="${lang === 'lt' ? 'Kalbos pasirinkimas' : 'Language selector'}">
      <a href="${escapeHtml(enHref)}" class="${lang === 'en' ? 'is-active' : ''}" hreflang="en">EN</a>
      <span aria-hidden="true">/</span>
      <a href="${escapeHtml(ltHref)}" class="${lang === 'lt' ? 'is-active' : ''}" hreflang="lt">LT</a>
    </div>
  `.trim();
}

function renderHeader(lang, pageKey, slug = '', queryStr = '') {
  const t = COPY[lang].nav;
  const homeUrl = routePath(lang, 'home');
  const navItems = [
    { key: 'filmography', label: t.filmography, href: routePath(lang, 'filmography') },
    { key: 'projects', label: t.projects, href: routePath(lang, 'projects') },
    { key: 'about', label: t.about, href: routePath(lang, 'about') },
    { key: 'contact', label: t.contact, href: routePath(lang, 'contact') }
  ];

  const isNavActive = (key) => {
    if (key === 'filmography' && (pageKey === 'filmography' || pageKey === 'film')) return true;
    return pageKey === key;
  };

  return `
    <header class="site-header site-header--dark">
      <div class="wrap header-inner">
        <a href="${escapeHtml(homeUrl)}" class="brand-link" aria-label="DP FILMS — ${lang === 'lt' ? 'Pradžia' : 'Home'}">
          ${SVG_WORDMARK}
        </a>

        <nav class="desktop-nav" aria-label="${lang === 'lt' ? 'Pagrindinė navigacija' : 'Primary navigation'}">
          ${navItems.map((item) => `
            <a href="${escapeHtml(item.href)}" class="nav-item-link ${isNavActive(item.key) ? 'is-active' : ''}">${escapeHtml(item.label)}</a>
          `).join('')}
        </nav>

        <div class="header-actions">
          ${renderLangSwitch(lang, pageKey, slug, queryStr)}
          <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav-overlay">
            ${escapeHtml(t.menuBtn)}
          </button>
        </div>
      </div>
    </header>

    <div class="nav-overlay" id="mobile-nav-overlay" role="dialog" aria-modal="true" aria-hidden="true" aria-label="${lang === 'lt' ? 'Mobilioji navigacija' : 'Mobile navigation'}">
      <div class="nav-overlay-top">
        <a href="${escapeHtml(homeUrl)}" class="brand-link" style="color: var(--bg-light);" aria-label="DP FILMS">
          ${SVG_WORDMARK}
        </a>
        <button type="button" class="nav-overlay-close" id="mobile-menu-close">${escapeHtml(t.closeBtn)}</button>
      </div>

      <nav class="mobile-overlay-links" aria-label="${lang === 'lt' ? 'Mobilus meniu' : 'Mobile menu'}">
        ${navItems.map((item, idx) => `
          <a href="${escapeHtml(item.href)}" class="mobile-overlay-link ${isNavActive(item.key) ? 'is-active' : ''}">
            <span>${escapeHtml(item.label)}</span>
            <span class="tabular">0${idx + 1}</span>
          </a>
        `).join('')}
      </nav>

      <div class="nav-overlay-footer">
        ${renderLangSwitch(lang, pageKey, slug, queryStr)}
        <a href="mailto:${CREATOR.email}" class="t-mono">${CREATOR.email}</a>
      </div>
    </div>
  `.trim();
}

function renderFooter(lang, pageKey, slug = '', queryStr = '', profile = null) {
  const f = COPY[lang].footer;
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  return `
    <footer class="site-footer theme-dark">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(f.kicker)}</span>
        <a href="mailto:${escapeHtml(contactEmail)}" class="footer-email-hero">${escapeHtml(contactEmail)}</a>

        <div class="footer-cta-row">
          <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss">${escapeHtml(f.cta)}</a>
          <a href="${CREATOR.photographyUrl}" target="_blank" rel="noopener noreferrer" class="btn-mono-outline">${escapeHtml(f.links.photography)}</a>
        </div>

        <div class="footer-cols">
          <div>
            <span class="footer-col-label">${escapeHtml(f.cols.nav)}</span>
            <ul class="footer-list">
              <li><a href="${escapeHtml(routePath(lang, 'filmography'))}">${escapeHtml(COPY[lang].nav.filmography)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'projects'))}">${escapeHtml(COPY[lang].nav.projects)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'about'))}">${escapeHtml(COPY[lang].nav.about)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'contact'))}">${escapeHtml(COPY[lang].nav.contact)}</a></li>
            </ul>
          </div>

          <div>
            <span class="footer-col-label">${escapeHtml(f.cols.works)}</span>
            <ul class="footer-list">
              <li><a href="${escapeHtml(routePath(lang, 'privacy'))}">${escapeHtml(f.links.privacy)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'terms'))}">${escapeHtml(f.links.terms)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'awards'))}">${escapeHtml(f.links.awards)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'collaboration'))}">${escapeHtml(f.links.collaboration)}</a></li>
            </ul>
          </div>

          <div>
            <span class="footer-col-label">${escapeHtml(f.cols.channels)}</span>
            <ul class="footer-list">
              <li><a href="${CREATOR.telegramUrl}" target="_blank" rel="noopener noreferrer">Telegram · ${CREATOR.telegramHandle} ↗</a></li>
              <li><a href="${CREATOR.instagramUrl}" target="_blank" rel="noopener noreferrer">Instagram · ${CREATOR.instagramHandle} ↗</a></li>
              <li><a href="${CREATOR.imdbUrl}" target="_blank" rel="noopener noreferrer">IMDb · tt42315532 ↗</a></li>
              <li><a href="mailto:${escapeHtml(contactEmail)}">${escapeHtml(contactEmail)}</a></li>
            </ul>
          </div>
        </div>

        <div aria-hidden="true" class="footer-wordmark-wrap">
          <div class="footer-monumental-brand">DP FILMS</div>
        </div>

        <div class="footer-bottom">
          <span>${escapeHtml(f.copyright)}</span>
          <span>${escapeHtml(COPY[lang].hero.trio)}</span>
          ${renderLangSwitch(lang, pageKey, slug, queryStr)}
        </div>
      </div>
    </footer>
  `.trim();
}

export function renderShell({
  lang,
  pageKey,
  slug = '',
  queryStr = '',
  title,
  description,
  keywords = '',
  ogImage,
  ogType = 'website',
  jsonLd = null,
  profile = null,
  mainHtml
}) {
  const safeLang = lang === 'lt' ? 'lt' : 'en';
  const t = COPY[safeLang];
  const canonicalUrl = `${SITE_URL}${routePath(safeLang, pageKey, slug)}${queryStr}`;
  const enAlt = `${SITE_URL}${routePath('en', pageKey, slug)}`;
  const ltAlt = `${SITE_URL}${routePath('lt', pageKey, slug)}`;
  const previewOg = ogImage ? toAbsoluteMediaUrl(ogImage) : 'https://i.ytimg.com/vi/bcLq-VXBpzI/maxresdefault.jpg';
  const defaultKeywords = safeLang === 'lt'
    ? 'DP FILMS, Dominik Šuškevič, Erdvė Šviesa Emocija, kino režisierius, kinematografija, Frozen Time What If, nepriklausomas kinas Lietuvoje'
    : 'DP FILMS, Dominik Šuškevič, Space Light Emotion, independent filmmaker, cinematography Lithuania, Frozen Time What If, director DOP, short film';
  const resolvedKeywords = keywords || defaultKeywords;

  return `<!DOCTYPE html>
<html lang="${safeLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="keywords" content="${escapeHtml(resolvedKeywords)}">
  <meta name="author" content="Dominik Šuškevič">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(enAlt)}">
  <link rel="alternate" hreflang="lt" href="${escapeHtml(ltAlt)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(enAlt)}">
  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:site_name" content="DP FILMS">
  <meta property="og:locale" content="${safeLang === 'lt' ? 'lt_LT' : 'en_US'}">
  <meta property="og:locale:alternate" content="${safeLang === 'lt' ? 'en_US' : 'lt_LT'}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:image" content="${escapeHtml(previewOg)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(previewOg)}">
  <link rel="icon" type="image/svg+xml" href="/assets/dp-films-logo.svg">
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/archivo-latin-800-normal.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/archivo-latin-400-normal.woff2" crossorigin>
  <link rel="preload" as="style" href="/style.css">
  <link rel="stylesheet" href="/style.css">
  ${jsonLd ? `<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>` : ''}
</head>
<body data-lang="${safeLang}" data-page="${escapeHtml(pageKey)}" data-slug="${escapeHtml(slug)}">
  <a href="#main-content" class="skip-link">${escapeHtml(t.nav.skipToMain)}</a>
  ${renderHeader(safeLang, pageKey, slug, queryStr)}
  <main id="main-content">
    ${mainHtml}
  </main>
  ${renderFooter(safeLang, pageKey, slug, queryStr, profile)}
  <script type="module" src="/script.js"></script>
</body>
</html>`;
}

function renderWatchAttr(film) {
  if (film.youtubeId) return `data-youtube-id="${escapeHtml(film.youtubeId)}"`;
  if (film.vimeoId) return `data-vimeo-id="${escapeHtml(film.vimeoId)}"`;
  return '';
}

function renderPlatformCode(film) {
  if (film.youtubeId) return `youtube/${escapeHtml(film.youtubeId)}`;
  if (film.vimeoId) return `vimeo/${escapeHtml(film.vimeoId)}`;
  return 'ARCHIVE';
}

// --------------------------------------------------------------------------
// 1. HOMEPAGE (Swiss Editorial Dark/Light/Accent/Muted Alternation)
// --------------------------------------------------------------------------
export function renderHomePage(lang, catalog = FILMS, profile = null, projects = CREATIVE_PROJECTS) {
  const t = COPY[lang];
  const cmsFeatured = catalog.filter((f) => f.featuredOnHome === true);
  const selectedFilms = (cmsFeatured.length
    ? cmsFeatured
    : SELECTED_SLUGS.map((s) => catalog.find((f) => f.slug === s)).filter(Boolean)
  ).slice(0, 6);
  const firstFilm = selectedFilms[0] || catalog[0] || FILMS[0];
  const totalCount = catalog.length;
  const selectedCountStr = String(selectedFilms.length).padStart(2, '0');
  const allWorksText = lang === 'lt'
    ? `${selectedCountStr} iš ${totalCount} — Visi darbai →`
    : `${selectedCountStr} of ${totalCount} — View all →`;

  const customHeadline = lang === 'lt' ? profile?.heroHeadlineLt : profile?.heroHeadlineEn;
  let headlineLead = t.hero.headlineLead;
  let headlineTail = t.hero.headlineTail;
  if (customHeadline && customHeadline.trim() && customHeadline.trim() !== t.hero.headline) {
    const words = customHeadline.trim().split(/\s+/);
    headlineLead = words[0];
    headlineTail = words.slice(1).join(' ');
  }

  // Section 1: Monumental Screening Hero (#111313)
  const heroHtml = `
    <section class="hero-screening theme-dark">
      <div class="wrap">
        <div class="hero-top-meta">
          <span>DP FILMS · Dominik Šuškevič</span>
          <span>${escapeHtml(t.hero.roleLine)}</span>
          <span>${escapeHtml(t.hero.practiceLine)}</span>
          <span>${totalCount} ${escapeHtml(t.hero.filmsUnit)}</span>
        </div>

        <div class="hero-trio-banner">
          <span class="hero-trio-words">${escapeHtml(t.hero.trio)}</span>
          <span class="hero-trio-location">${lang === 'lt' ? 'Nepriklausomas kinas · Lietuva' : 'Independent Cinema · Lithuania'}</span>
        </div>

        <div class="hero-frame-stage">
          <a href="${escapeHtml(routePath(lang, 'film', HERO_STILL.slug))}" class="hero-frame-link frame-box ratio-wide">
            ${renderResilientImg(
              HERO_STILL.primary,
              HERO_STILL.fallback,
              `${HERO_STILL.title} — YouTube Cover`,
              'width="1280" height="720" fetchpriority="high"',
              '(max-width: 920px) 100vw, 94vw'
            )}
            <div class="hero-frame-overlay-top">
              <span>${escapeHtml(t.hero.figCaption)}</span>
              <span>${escapeHtml(t.hero.figMeta)}</span>
            </div>
          </a>

          <button type="button"
                  class="hero-play-trigger"
                  data-youtube-id="${escapeHtml(HERO_STILL.youtubeId)}"
                  data-film-title="${escapeHtml(HERO_STILL.title)}">
            ${escapeHtml(t.filmDetail.playPrompt)}
          </button>

          <h1 class="hero-monumental-h1">
            ${escapeHtml(headlineLead)}${headlineTail ? `<span class="hero-monumental-h1-tail">${escapeHtml(headlineTail)}</span>` : ''}
          </h1>
        </div>

        <div class="hero-lower-grid">
          <div class="hero-lead-col">
            <p class="hero-lead-text">${escapeHtml(t.hero.substatement)}</p>
            <div class="hero-ctas">
              <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="btn-swiss">${escapeHtml(t.hero.ctaPrimary)}</a>
              <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss btn-swiss-outline">${escapeHtml(t.hero.ctaSecondary)}</a>
            </div>
          </div>

          <dl class="hero-kpi-grid">
            ${t.hero.meta.map((m) => `
              <div class="hero-kpi-cell">
                <dt>${escapeHtml(m.label)}</dt>
                <dd>${escapeHtml(m.value)}</dd>
              </div>
            `).join('')}
          </dl>
        </div>
      </div>
    </section>

    <a href="${escapeHtml(routePath(lang, 'film', HERO_STILL.slug))}" class="award-ribbon">
      <div class="wrap award-ribbon-inner">
        <span>${escapeHtml(t.hero.awardRibbon.date)}</span>
        <span>${escapeHtml(t.hero.awardRibbon.work)}</span>
        <span>${escapeHtml(t.hero.awardRibbon.award)}</span>
        <span>${escapeHtml(t.hero.awardRibbon.festival)} ↗</span>
      </div>
    </a>
  `;

  // Section 2: Selected Filmography (#111313)
  const firstWatchAttr = renderWatchAttr(firstFilm);
  const selectedHtml = `
    <section class="band theme-dark" id="selected-filmography">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2">${escapeHtml(t.homeSelected.headingTop)}<br>${escapeHtml(t.homeSelected.headingBottom)}</h2>
          <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="sec-link">${escapeHtml(allWorksText)}</a>
        </div>

        <p class="filmo-mobile-hint t-mono">${escapeHtml(t.homeSelected.mobileTapHint)}</p>

        <div class="filmo-split-layout">
          <ol class="filmo-index-list" id="home-filmo-index">
            ${selectedFilms.map((film, i) => {
              const watchAttr = renderWatchAttr(film);
              const isFirst = i === 0;
              return `
                <li class="filmo-row ${isFirst ? 'is-active is-mobile-open' : ''}"
                    data-slug="${escapeHtml(film.slug)}"
                    data-num="${escapeHtml(film.index)}"
                    data-title="${escapeHtml(film.title)}"
                    data-year="${escapeHtml(film.year)}"
                    data-place="${escapeHtml(film.location[lang])}"
                    data-role="${escapeHtml(film.primaryRole[lang])}"
                    ${film.youtubeId ? `data-youtube-id="${escapeHtml(film.youtubeId)}"` : ''}
                    ${film.vimeoId ? `data-vimeo-id="${escapeHtml(film.vimeoId)}"` : ''}
                    data-logline="${escapeHtml(film.logline[lang])}"
                    data-poster="${escapeHtml(film.poster.primary)}"
                    data-fallback="${escapeHtml(film.poster.fallback)}"
                    data-href="${escapeHtml(routePath(lang, 'film', film.slug))}">
                  <button type="button" class="filmo-row-btn" aria-expanded="${isFirst ? 'true' : 'false'}">
                    <span class="filmo-row-num">${escapeHtml(film.index)}</span>
                    <span class="filmo-row-main">
                      <span class="filmo-row-title">${escapeHtml(film.title)}</span>
                      <span class="filmo-row-sub">${escapeHtml(film.location[lang])} · ${escapeHtml(film.primaryRole[lang])}</span>
                    </span>
                    <span class="filmo-row-year">${escapeHtml(film.year)}</span>
                    <span class="filmo-row-mobile-ind" aria-hidden="true">${isFirst ? '−' : '+'}</span>
                  </button>
                  <div class="filmo-mobile-drawer">
                    <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="frame-box ratio-wide" style="display:block; margin-bottom:14px;">
                      ${renderResilientImg(film.poster.primary, film.poster.fallback, film.title, 'loading="lazy" width="1280" height="720"')}
                    </a>
                    <p style="margin: 0 0 14px; font-size: 0.9375rem; line-height: 1.5; color: var(--ui-muted);">${escapeHtml(film.logline[lang])}</p>
                    <div style="display:flex; flex-wrap:wrap; gap:10px 14px; align-items:center;">
                      <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="btn-swiss">${escapeHtml(t.homeSelected.openPage)}</a>
                      ${watchAttr ? `<button type="button" class="btn-mono-outline" ${watchAttr} data-film-title="${escapeHtml(film.title)}">${escapeHtml(t.homeSelected.watchBtn)}</button>` : ''}
                    </div>
                  </div>
                </li>
              `;
            }).join('')}
          </ol>

          <aside class="filmo-sticky-stage">
            <div class="frame-box ratio-wide" id="pinned-preview-box">
              <img id="pinned-preview-img"
                   class="preview-img-layer"
                   src="${escapeHtml(firstFilm.poster.primary)}"
                   data-fallback="${escapeHtml(firstFilm.poster.fallback)}"
                   alt="${escapeHtml(firstFilm.title)}"
                   decoding="async"
                   referrerpolicy="no-referrer"
                   onerror="if(!this.dataset.fbApplied){this.dataset.fbApplied='1';this.src=this.dataset.fallback;}"
                   width="1280"
                   height="720">
            </div>

            <div class="preview-bar">
              <span id="pinned-preview-num">${escapeHtml(t.homeSelected.nowViewing)} · ${escapeHtml(firstFilm.index)}</span>
              <span id="pinned-preview-yt">${renderPlatformCode(firstFilm)}</span>
            </div>

            <h3 id="pinned-preview-title" class="preview-title-serif">${escapeHtml(firstFilm.title)}</h3>
            <p id="pinned-preview-logline" class="preview-logline-text">${escapeHtml(firstFilm.logline[lang])}</p>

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
              <a id="pinned-preview-link" href="${escapeHtml(routePath(lang, 'film', firstFilm.slug))}" class="btn-swiss">${escapeHtml(t.homeSelected.openPage)}</a>
              <button type="button"
                      id="pinned-preview-play"
                      class="btn-mono-outline"
                      ${firstWatchAttr}
                      data-film-title="${escapeHtml(firstFilm.title)}"
                      ${firstWatchAttr ? '' : 'hidden'}>
                ${escapeHtml(t.homeSelected.watchBtn)}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;

  // Section 3: Creative Projects (#F1F0EB) — Authentic Ratios
  const topProjects = projects.slice(0, 2);
  const tailProjects = projects.slice(2);
  const renderProjectFigure = (proj, extraClass) => `
    <a href="${escapeHtml(routePath(lang, 'film', proj.slug))}" class="project-piece ${extraClass}">
      <figure style="margin: 0;">
        <div class="frame-box ${proj.ratioClass}">
          ${renderResilientImg(proj.image.primary, proj.image.fallback, proj.title[lang], 'loading="lazy" width="1400" height="800"')}
        </div>
        <figcaption class="project-figcaption">
          <span class="project-figcaption-title">${escapeHtml(proj.title[lang])}</span>
          <span class="t-mono" style="color: var(--accent);">${escapeHtml(proj.index)} · ${escapeHtml(proj.ratioLabel)} · ${escapeHtml(proj.meta[lang])}</span>
        </figcaption>
      </figure>
    </a>
  `;

  const projectsHtml = `
    <section class="band theme-light" id="creative-projects">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2">${escapeHtml(t.homeProjects.headingTop)}<br>${escapeHtml(t.homeProjects.headingBottom)}</h2>
          <span class="t-mono">${escapeHtml(t.homeProjects.ratioNote)}</span>
        </div>

        <div class="projects-top-row">
          ${topProjects.map((proj, idx) => renderProjectFigure(
            proj,
            proj.ratioClass === 'ratio-portrait' || idx === 1 ? 'project-piece--portrait' : 'project-piece--wide'
          )).join('')}
        </div>

        ${tailProjects.map((proj) => renderProjectFigure(proj, 'project-piece--offset')).join('')}

        <a href="${CREATOR.photographyUrl}" target="_blank" rel="noopener noreferrer" class="portfolio-banner-link">
          <span class="t-mono">${escapeHtml(t.homeProjects.portfolioKicker)}</span>
          <span class="portfolio-banner-domain">portfolio.dominikphotofficial.lt →</span>
        </a>
      </div>
    </section>
  `;

  // Section 4: About the Creator (#113939 Deep Green)
  const aboutPortraitSrc = profile?.portraitUrl || CREATOR.portrait.primary;
  const aboutQuote = (lang === 'lt' ? profile?.quoteLt : profile?.quoteEn) || t.homeAbout.quote;
  const aboutBio = (lang === 'lt' ? profile?.bioLt : profile?.bioEn) || t.homeAbout.bio;

  const aboutHtml = `
    <section class="band theme-accent" id="about-creator">
      <div class="wrap about-editorial-grid">
        <div class="about-portrait-wrap">
          <div class="frame-box ratio-portrait">
            ${renderResilientImg(
              aboutPortraitSrc,
              CREATOR.portrait.fallback,
              'Dominik Šuškevič — Filmmaker & Cinematographer',
              'loading="lazy" width="1200" height="1500"',
              '(max-width: 920px) 100vw, 440px'
            )}
          </div>
        </div>

        <div class="about-body-wrap">
          <span class="sec-kicker">${escapeHtml(t.homeAbout.kicker)}</span>
          <h2 class="about-display-name">Dominik<br>Šuškevič</h2>
          <blockquote class="about-quote">${escapeHtml(aboutQuote)}</blockquote>
          <p class="about-bio-copy">${escapeHtml(aboutBio)}</p>

          <dl class="about-facts-2col">
            ${t.homeAbout.facts.map((fact) => {
              const isImdb = fact.label.toUpperCase() === 'IMDb'.toUpperCase();
              return `
                <div class="about-facts-2col-cell">
                  <dt>${escapeHtml(fact.label)}</dt>
                  <dd>${isImdb
                    ? `<a href="${CREATOR.imdbUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; text-underline-offset:4px;">${escapeHtml(fact.value)} ↗</a>`
                    : escapeHtml(fact.value)}</dd>
                </div>
              `;
            }).join('')}
          </dl>

          <div>
            <a href="${escapeHtml(routePath(lang, 'about'))}" class="sec-link">${escapeHtml(t.homeAbout.readProfile)}</a>
          </div>
        </div>
      </div>
    </section>
  `;

  // Section 5: Creative Disciplines + Collaboration Terms (#D9DAD5 Accordion)
  const guarantees = COPY[lang].aboutPage.guarantees;
  const disciplinesHtml = `
    <section class="band theme-muted" id="disciplines">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2">${escapeHtml(t.homeDisciplines.headingTop)}<br>${escapeHtml(t.homeDisciplines.headingBottom)}</h2>
          <span class="t-mono">${escapeHtml(t.homeDisciplines.practicesCount)}</span>
        </div>

        <ul class="disciplines-list" id="disciplines-accordion">
          ${DISCIPLINES.map((disc, idx) => `
            <li class="discipline-item ${idx === 0 ? 'is-open' : ''}">
              <button type="button" class="discipline-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="disc-panel-${disc.key}">
                <span class="discipline-num">${escapeHtml(disc.code)}</span>
                <span class="discipline-name">${escapeHtml(disc.label[lang])}</span>
                <span class="discipline-plus" aria-hidden="true">${idx === 0 ? '−' : '+'}</span>
              </button>
              <div class="discipline-panel" id="disc-panel-${disc.key}">
                <p style="margin: 0; max-width: 58ch; font-size: 1.0625rem; line-height: 1.55;">${escapeHtml(disc.summary[lang])}</p>
                <div class="discipline-panel-links">
                  <span>${escapeHtml(disc.tag[lang])}</span>
                  <a href="${escapeHtml(routePath(lang, 'filmography'))}?role=${escapeHtml(disc.key)}">${escapeHtml(t.homeDisciplines.filterLinkPrefix)}</a>
                  <a href="${escapeHtml(routePath(lang, 'contact'))}">${escapeHtml(t.homeDisciplines.proposeLink)}</a>
                </div>
              </div>
            </li>
          `).join('')}
        </ul>

        <div class="terms-block">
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
      ? 'Erdvė. Šviesa. Emocija. Nepriklausomo kino kūrėjo Dominik Šuškevič svetainė — trumpo metro kinas, kinematografija ir vizualinės studijos.'
      : 'Space. Light. Emotion. Independent cinema, cinematography, and visual studies by Lithuanian filmmaker Dominik Šuškevič — DP FILMS.',
    jsonLd: buildOrganizationPersonGraph(lang, profile),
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

export function renderFilmographyPage(lang, activeRole = 'all', catalog = FILMS, profile = null, activeYear = 'all') {
  const t = COPY[lang].filmographyPage;
  const roleKeys = ['all', ...DISCIPLINES.map((d) => d.key)];
  const safeRole = roleKeys.includes(activeRole) ? activeRole : 'all';

  // Extract sorted chronological years (ensuring 2024–2026 baseline + any CMS years)
  const yearsSet = new Set(['2024', '2025', '2026']);
  catalog.forEach((f) => {
    const y = String(f.year || '').trim();
    if (/^\d{4}$/.test(y)) yearsSet.add(y);
  });
  const sortedYears = Array.from(yearsSet).sort((a, b) => Number(a) - Number(b));
  const yearKeys = ['all', ...sortedYears];
  const safeYear = yearKeys.includes(String(activeYear)) ? String(activeYear) : 'all';

  const params = new URLSearchParams();
  if (safeRole !== 'all') params.set('role', safeRole);
  if (safeYear !== 'all') params.set('year', safeYear);
  const queryStr = params.toString() ? `?${params.toString()}` : '';

  const stops = yearKeys.map((key) => {
    const matchingRoleFilms = catalog.filter((f) => safeRole === 'all' || (Array.isArray(f.disciplines) && f.disciplines.includes(safeRole)));
    const count = key === 'all'
      ? matchingRoleFilms.length
      : matchingRoleFilms.filter((f) => String(f.year) === key).length;
    const maxCount = Math.max(1, catalog.length);
    return {
      key,
      label: key === 'all' ? t.timelineAllShort : key,
      fullLabel: key === 'all' ? t.timelineAll : key,
      count,
      countLabel: formatWorksCountLabel(count, lang),
      barPct: Math.round((count / maxCount) * 100)
    };
  });

  const activeStopIdx = Math.max(0, stops.findIndex((s) => s.key === safeYear));
  const progressPct = stops.length > 1 ? (activeStopIdx / (stops.length - 1)) * 100 : 0;

  const isFilmVisible = (film) => {
    const roleMatch = safeRole === 'all' || (Array.isArray(film.disciplines) && film.disciplines.includes(safeRole));
    const yearMatch = safeYear === 'all' || String(film.year) === safeYear;
    return roleMatch && yearMatch;
  };
  const visibleTotal = catalog.filter(isFilmVisible).length;

  const pageTitle = lang === 'lt'
    ? `Filmografijos archyvas (${catalog.length} darbai) — DP FILMS`
    : `Filmography Index (${catalog.length} Works) — DP FILMS`;

  const filmographyJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: pageTitle,
    url: `${SITE_URL}${routePath(lang, 'filmography')}`,
    description: t.lead,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: catalog.length,
      itemListElement: catalog.map((film, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: buildMovieSchema(film, lang)
      }))
    }
  };

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
        <h1 class="t-monumental-h2" style="margin-top: 18px;">${escapeHtml(t.heading)}</h1>
        <p class="hero-lead-text" style="max-width: 58ch; margin-top: 22px;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-light" style="padding-top: clamp(24px, 3vw, 36px);">
      <div class="wrap">
        <div class="filmo-control-deck">
          <section
            class="timeline-scrubber-panel"
            id="filmo-timeline-panel"
            data-label-all="${escapeHtml(t.timelineAll)}"
            aria-label="${escapeHtml(t.timelineLabel)}"
          >
            <div class="timeline-head">
              <div class="timeline-head-title">
                <span class="sec-kicker" style="color: var(--accent);">${escapeHtml(t.timelineLabel)}</span>
                <div class="timeline-active-readout">
                  <strong id="timeline-active-year" class="tabular">${escapeHtml(stops[activeStopIdx]?.fullLabel || t.timelineAll)}</strong>
                  <span class="timeline-sep" aria-hidden="true">·</span>
                  <span id="timeline-active-count" class="t-mono tabular">${escapeHtml(formatWorksCountLabel(visibleTotal, lang))}</span>
                </div>
              </div>

              <div class="timeline-step-controls">
                <span class="t-mono timeline-hint-text">${escapeHtml(t.timelineScrubHint)}</span>
                <div class="timeline-nav-btns">
                  <button type="button" class="timeline-step-btn" id="timeline-prev-btn" aria-label="${escapeHtml(t.timelinePrevAria)}" ${activeStopIdx <= 0 ? 'disabled' : ''}>‹</button>
                  <button type="button" class="timeline-step-btn" id="timeline-next-btn" aria-label="${escapeHtml(t.timelineNextAria)}" ${activeStopIdx >= stops.length - 1 ? 'disabled' : ''}>›</button>
                  <button type="button" class="timeline-reset-btn" id="timeline-reset-year" ${safeYear === 'all' ? 'hidden' : ''}>${escapeHtml(t.timelineAllShort)}</button>
                </div>
              </div>
            </div>

            <div class="timeline-track-shell">
              <div class="timeline-ruler" aria-hidden="true">
                ${Array.from({ length: 25 }).map((_, i) => `<span class="timeline-tick ${i % 8 === 0 ? 'is-major' : ''}"></span>`).join('')}
              </div>
              <div class="timeline-progress-track" aria-hidden="true">
                <div class="timeline-progress-fill" id="timeline-progress-fill" style="width: ${progressPct}%;"></div>
                <div class="timeline-playhead" id="timeline-playhead" style="left: ${progressPct}%;"></div>
              </div>
              <input
                type="range"
                id="filmo-year-range"
                class="timeline-range-input"
                min="0"
                max="${Math.max(1, stops.length - 1)}"
                step="1"
                value="${activeStopIdx}"
                aria-label="${escapeHtml(t.timelineLabel)}"
                aria-valuetext="${escapeHtml(stops[activeStopIdx]?.fullLabel || t.timelineAll)}"
              >
            </div>

            <div class="timeline-stops" id="filmo-timeline-stops" role="group" aria-label="${escapeHtml(t.timelineLabel)}">
              ${stops.map((stop, idx) => `
                <button
                  type="button"
                  class="timeline-stop-btn ${stop.key === safeYear ? 'is-active' : ''} ${stop.count === 0 ? 'is-empty-stop' : ''}"
                  data-year="${escapeHtml(stop.key)}"
                  data-stop-index="${idx}"
                  aria-pressed="${stop.key === safeYear ? 'true' : 'false'}"
                >
                  <span class="timeline-stop-top">
                    <span class="timeline-stop-year tabular">${escapeHtml(stop.label)}</span>
                    <span class="timeline-stop-meta tabular" data-stop-count-for="${escapeHtml(stop.key)}">${escapeHtml(stop.countLabel)}</span>
                  </span>
                  <span class="timeline-stop-bar" aria-hidden="true"><span style="width: ${stop.barPct}%"></span></span>
                </button>
              `).join('')}
            </div>
          </section>

          <div class="filter-toolbar">
            <div class="filter-group" id="filmo-role-filters" role="group" aria-label="${lang === 'lt' ? 'Filtruoti pagal discipliną' : 'Filter by discipline'}">
              <button type="button" class="filter-btn ${safeRole === 'all' ? 'is-active' : ''}" data-role="all">${escapeHtml(t.filterAll)}</button>
              ${DISCIPLINES.map((d) => `
                <button type="button" class="filter-btn ${safeRole === d.key ? 'is-active' : ''}" data-role="${escapeHtml(d.key)}">
                  ${escapeHtml(d.label[lang])}
                </button>
              `).join('')}
            </div>

            <div class="view-toggle" role="group" aria-label="${lang === 'lt' ? 'Rodinio tipas' : 'View mode'}">
              <button type="button" class="view-btn is-active" data-view="grid">${escapeHtml(t.viewGrid)}</button>
              <button type="button" class="view-btn" data-view="list">${escapeHtml(t.viewList)}</button>
            </div>
          </div>
        </div>

        <div class="filmo-status-bar t-mono">
          <span>${escapeHtml(t.countLabel)}: <strong id="filmo-visible-count" class="tabular">${visibleTotal}</strong> / <span class="tabular">${catalog.length}</span></span>
          <span id="filmo-range-readout" class="tabular">${escapeHtml(safeYear === 'all' ? `${sortedYears[0]} — ${sortedYears[sortedYears.length - 1]}` : safeYear)}</span>
        </div>

        <div class="filmo-grid-cards" id="filmo-grid-view">
          ${catalog.map((film) => {
            const watchAttr = renderWatchAttr(film);
            const visible = isFilmVisible(film);
            return `
            <article class="filmo-card" data-disciplines="${escapeHtml(film.disciplines.join(','))}" data-year="${escapeHtml(film.year)}" ${visible ? '' : 'hidden'}>
              <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="frame-box ratio-wide">
                ${renderResilientImg(film.poster.primary, film.poster.fallback, film.title, 'loading="lazy" width="1280" height="720"')}
              </a>
              <div class="filmo-card-meta t-mono">
                <span>${escapeHtml(film.index)} · ${escapeHtml(film.primaryRole[lang])}</span>
                <span class="tabular">${escapeHtml(film.year)}</span>
              </div>
              <h2 class="filmo-card-title">
                <a href="${escapeHtml(routePath(lang, 'film', film.slug))}">${escapeHtml(film.title)}</a>
              </h2>
              <p style="margin: 0; font-size: 0.94rem;">${escapeHtml(film.logline[lang])}</p>
              ${film.award ? `<p class="t-mono" style="margin: 10px 0 0; color: var(--accent);">${escapeHtml(film.award[lang])}</p>` : ''}
              <div class="filmo-card-actions">
                <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="sec-link">${escapeHtml(COPY[lang].homeSelected.openPage)}</a>
                ${watchAttr ? `<button type="button" class="sec-link" ${watchAttr} data-film-title="${escapeHtml(film.title)}">${escapeHtml(COPY[lang].homeSelected.watchBtn)}</button>` : ''}
              </div>
            </article>
          `;
          }).join('')}
        </div>

        <div class="filmo-list-table" id="filmo-list-view" hidden>
          ${catalog.map((film) => {
            const visible = isFilmVisible(film);
            return `
            <div class="filmo-list-row" data-disciplines="${escapeHtml(film.disciplines.join(','))}" data-year="${escapeHtml(film.year)}" ${visible ? '' : 'hidden'}>
              <span class="t-mono tabular">${escapeHtml(film.index)}</span>
              <div class="filmo-list-main">
                <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="t-h3" style="font-size: 1.15rem;">${escapeHtml(film.title)}</a>
                <span class="filmo-list-mobile-meta t-mono tabular">${escapeHtml(film.year)} · ${escapeHtml(film.primaryRole[lang])}</span>
              </div>
              <span class="col-hide-sm" style="font-size: 0.9rem;">${escapeHtml(film.primaryRole[lang])}</span>
              <span class="t-mono tabular col-hide-sm">${escapeHtml(film.year)}</span>
              <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="sec-link filmo-list-open">${escapeHtml(COPY[lang].homeSelected.openPage)}</a>
            </div>
          `;
          }).join('')}
        </div>

        <div id="filmo-empty-state" ${visibleTotal > 0 ? 'hidden' : ''} style="padding: 48px 0; border-top: 1px solid var(--bg-dark); border-bottom: 1px solid var(--bg-dark);">
          <h2 class="t-h3">${escapeHtml(t.emptyTitle)}</h2>
          <p style="margin: 12px 0 24px; max-width: 56ch;">${escapeHtml(t.emptyBody)}</p>
          <div style="display:flex; flex-wrap:wrap; gap:12px;">
            <button type="button" id="filmo-reset-filters-btn" class="btn-swiss">${escapeHtml(t.timelineResetFilters)}</button>
            <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss btn-swiss-outline">${escapeHtml(t.emptyCta)}</a>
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
    jsonLd: filmographyJsonLd,
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 3. INDIVIDUAL FILM DETAIL PAGE (/en/filmography/[slug] | /lt/filmografija/[slug])
// --------------------------------------------------------------------------
function formatDetailHeadline(title) {
  const clean = String(title || '').trim();
  const colonIdx = clean.indexOf(':');
  if (colonIdx > 0 && colonIdx < clean.length - 1) {
    const head = clean.slice(0, colonIdx + 1);
    const tail = clean.slice(colonIdx + 1).trim();
    return `${escapeHtml(head)}<span class="film-detail-h1-sub">${escapeHtml(tail)}</span>`;
  }
  const pipeIdx = clean.indexOf('|');
  if (pipeIdx > 0 && pipeIdx < clean.length - 1) {
    const head = clean.slice(0, pipeIdx + 1);
    const tail = clean.slice(pipeIdx + 1).trim();
    return `${escapeHtml(head)}<span class="film-detail-h1-sub">${escapeHtml(tail)}</span>`;
  }
  return escapeHtml(clean);
}

export function renderFilmDetailPage(lang, film, catalog = FILMS, profile = null) {
  const t = COPY[lang].filmDetail;
  const idx = catalog.findIndex((f) => f.slug === film.slug);
  const prevFilm = catalog[(idx - 1 + catalog.length) % catalog.length] || film;
  const nextFilm = catalog[(idx + 1) % catalog.length] || film;
  const totalPadded = String(catalog.length).padStart(2, '0');

  const movieJsonLd = {
    '@context': 'https://schema.org',
    ...buildMovieSchema(film, lang)
  };

  const watchExternalUrl = film.youtubeId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(film.youtubeId)}`
    : (film.vimeoId ? `https://vimeo.com/${encodeURIComponent(film.vimeoId)}` : '');

  const rolesList = Array.isArray(film.roles?.[lang]) && film.roles[lang].length
    ? film.roles[lang]
    : [film.primaryRole[lang]];

  const mainHtml = `
    <div class="film-detail-top">
      <div class="wrap">
        <div class="film-detail-crumb">
          <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="sec-link">${escapeHtml(t.backLink)}</a>
          <span>${escapeHtml(film.index)} / ${escapeHtml(totalPadded)}</span>
        </div>

        <h1 class="film-detail-h1">${formatDetailHeadline(film.title)}</h1>

        <dl class="film-detail-meta-grid">
          <div class="film-detail-meta-cell">
            <dt>${escapeHtml(t.labels.year)}</dt>
            <dd>${escapeHtml(film.date)}</dd>
          </div>
          <div class="film-detail-meta-cell">
            <dt>${escapeHtml(t.labels.location)}</dt>
            <dd>${escapeHtml(film.location[lang])}</dd>
          </div>
          <div class="film-detail-meta-cell">
            <dt>${escapeHtml(film.music ? t.labels.music : t.labels.roles)}</dt>
            <dd>${escapeHtml(film.music || film.primaryRole[lang])}</dd>
          </div>
          <div class="film-detail-meta-cell">
            <dt>${escapeHtml(film.imdbId ? t.labels.imdb : t.labels.format)}</dt>
            <dd>${film.imdbId
              ? `<a href="${escapeHtml(film.imdbId === 'tt42315532' ? CREATOR.imdbUrl : `https://www.imdb.com/title/${encodeURIComponent(film.imdbId)}/`)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; text-underline-offset:4px;">${escapeHtml(film.imdbId)} ↗</a>`
              : '16:9 · Digital Archive'}</dd>
          </div>
        </dl>
      </div>
    </div>

    <section class="player-stage theme-dark">
      <div class="wrap">
        <div class="player-frame ratio-wide" id="film-player-frame">
          <button type="button"
                  class="player-poster-btn"
                  id="film-poster-trigger"
                  ${film.youtubeId ? `data-inline-youtube="${escapeHtml(film.youtubeId)}"` : ''}
                  ${film.vimeoId ? `data-inline-vimeo="${escapeHtml(film.vimeoId)}"` : ''}
                  data-film-title="${escapeHtml(film.title)}"
                  aria-label="${escapeHtml(t.playPrompt)} — ${escapeHtml(film.title)}">
            ${renderResilientImg(film.poster.primary, film.poster.fallback, film.title, 'width="1600" height="900" fetchpriority="high"')}
            <span class="player-play-overlay">
              <span class="player-play-label">${escapeHtml(t.playPrompt)}</span>
            </span>
          </button>
        </div>

        <div class="player-note-row">
          <span>${escapeHtml(t.privacyNote)}</span>
          ${watchExternalUrl ? `
            <a href="${escapeHtml(watchExternalUrl)}" target="_blank" rel="noopener noreferrer" class="sec-link">
              ${escapeHtml(film.vimeoId && !film.youtubeId ? 'Open on Vimeo ↗' : t.openExternal)}
            </a>
          ` : ''}
        </div>
      </div>
    </section>

    <section class="band theme-dark">
      <div class="wrap film-credits-split">
        <div class="film-credits-col">
          <span class="sec-kicker">${escapeHtml(t.creditsHeading)}</span>
          <table class="credits-ledger" style="margin-top: 24px;">
            <tbody>
              ${rolesList.map((roleLabel) => `
                <tr>
                  <th scope="row">${escapeHtml(roleLabel)}</th>
                  <td>${escapeHtml(CREATOR.name)}</td>
                </tr>
              `).join('')}
              ${film.music ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.music)}</th>
                  <td>${escapeHtml(film.music)}</td>
                </tr>
              ` : ''}
            </tbody>
          </table>
        </div>

        <div class="film-credits-col">
          <span class="sec-kicker">${escapeHtml(t.noteHeading)}</span>
          <blockquote class="director-note-serif" style="margin-top: 24px;">
            “${escapeHtml(film.editorialNote[lang])}”
          </blockquote>
          <p style="margin: 24px 0 0; font-size: 1rem; line-height: 1.6; color: var(--ui-muted);">
            ${escapeHtml(film.logline[lang])}
          </p>
        </div>
      </div>
    </section>

    ${film.award ? `
      <section class="film-award-band">
        <div class="wrap film-award-inner">
          <span class="sec-kicker" style="color: var(--bg-light);">${escapeHtml(t.awardPrefix)} · ${escapeHtml(film.date)}</span>
          <h2 class="film-award-title">${escapeHtml(film.award[lang])}</h2>
          <a href="${CREATOR.festivalUrl}" target="_blank" rel="noopener noreferrer" class="sec-link" style="color: var(--bg-light);">${escapeHtml(t.festivalLink)}</a>
        </div>
      </section>
    ` : ''}

    ${film.stills && film.stills.length ? `
      <section class="band theme-dark">
        <div class="wrap">
          <div class="sec-head">
            <h2 class="t-monumental-h2">${escapeHtml(t.stillsHeading)}</h2>
            <span class="t-mono">01 — 0${film.stills.length}</span>
          </div>
          <div class="stills-stagger">
            ${film.stills.map((st) => `
              <figure class="${st.layout}" style="margin: 0;">
                <div class="frame-box ${st.ratio}">
                  ${renderResilientImg(st.primary, st.fallback, st.caption[lang], 'loading="lazy" width="1400" height="800"')}
                </div>
                <figcaption class="t-mono" style="padding-top: 12px; color: var(--ui-muted);">
                  ${escapeHtml(st.caption[lang])}
                </figcaption>
              </figure>
            `).join('')}
          </div>
        </div>
      </section>
    ` : ''}

    <nav class="film-prev-next-nav" aria-label="${lang === 'lt' ? 'Kiti filmai' : 'Adjacent films'}">
      <div class="wrap film-prev-next-grid">
        <a href="${escapeHtml(routePath(lang, 'film', prevFilm.slug))}" class="film-nav-half">
          <span class="t-mono" style="color: var(--ui-muted);">← ${escapeHtml(t.prevWork)} · ${escapeHtml(prevFilm.index)}</span>
          <span class="film-nav-title">${escapeHtml(prevFilm.title)}</span>
        </a>
        <a href="${escapeHtml(routePath(lang, 'film', nextFilm.slug))}" class="film-nav-half film-nav-half--next">
          <span class="t-mono" style="color: var(--ui-muted);">${escapeHtml(t.nextWork)} · ${escapeHtml(nextFilm.index)} →</span>
          <span class="film-nav-title">${escapeHtml(nextFilm.title)}</span>
        </a>
      </div>
    </nav>
  `;

  return renderShell({
    lang,
    pageKey: 'film',
    slug: film.slug,
    title: `${film.title} (${film.year}) — DP FILMS`,
    description: film.logline[lang],
    ogImage: film.poster.primary,
    ogType: 'video.movie',
    jsonLd: movieJsonLd,
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 4. PROJECTS PAGE (/en/projects | /lt/projektai)
// --------------------------------------------------------------------------
export function renderProjectsPage(lang, profile = null, projects = CREATIVE_PROJECTS) {
  const t = COPY[lang].projectsPage;
  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
        <h1 class="t-monumental-h2" style="margin-top: 18px;">${escapeHtml(t.heading)}</h1>
        <p class="hero-lead-text" style="max-width: 58ch; margin-top: 22px;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-light">
      <div class="wrap projects-editorial-grid">
        ${projects.map((proj) => `
          <a href="${escapeHtml(routePath(lang, 'film', proj.slug))}" class="project-piece ${proj.layoutClass}">
            <figure style="margin: 0;">
              <div class="frame-box ${proj.ratioClass}">
                ${renderResilientImg(proj.image.primary, proj.image.fallback, proj.title[lang], 'loading="lazy" width="1400" height="800"')}
              </div>
              <figcaption class="project-figcaption">
                <span class="project-figcaption-title">${escapeHtml(proj.title[lang])}</span>
                <span class="t-mono" style="color: var(--accent);">${escapeHtml(proj.index)} · ${escapeHtml(proj.ratioLabel)} · ${escapeHtml(proj.meta[lang])}</span>
              </figcaption>
            </figure>
          </a>
        `).join('')}
      </div>
    </section>

    <section class="band theme-accent">
      <div class="wrap grid-12" style="align-items:center;">
        <div class="col-1-8">
          <span class="sec-kicker">${escapeHtml(t.photoBannerTitle)}</span>
          <h2 class="t-h2" style="margin-top: 10px;">portfolio.dominikphotofficial.lt</h2>
          <p style="margin-top: 14px; max-width: 56ch; color: var(--ui-muted);">${escapeHtml(t.photoBannerDesc)}</p>
        </div>
        <div class="col-9-12" style="display:flex; justify-content:flex-end;">
          <a href="${CREATOR.photographyUrl}" target="_blank" rel="noopener noreferrer" class="btn-swiss">${escapeHtml(t.photoBannerCta)}</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: 'projects',
    title: `${t.heading} — DP FILMS`,
    description: t.lead,
    jsonLd: buildOrganizationPersonGraph(lang, profile),
    profile,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 5. ABOUT, AWARDS & COLLABORATION PAGES
// --------------------------------------------------------------------------
export function renderAboutPage(lang, profile = null) {
  const t = COPY[lang].aboutPage;
  const h = COPY[lang].homeAbout;
  const displayName = profile?.name || t.heading;
  const aboutPortraitSrc = profile?.portraitUrl || CREATOR.portrait.primary;
  const aboutQuote = (lang === 'lt' ? profile?.quoteLt : profile?.quoteEn) || h.quote;
  const aboutBio = (lang === 'lt' ? profile?.bioLt : profile?.bioEn) || h.bio;
  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
        <h1 class="t-monumental-h2" style="margin-top: 18px;">${escapeHtml(displayName)}</h1>
        <p class="hero-lead-text" style="max-width: 58ch; margin-top: 22px;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-accent">
      <div class="wrap about-editorial-grid">
        <div class="about-portrait-wrap">
          <div class="frame-box ratio-portrait">
            ${renderResilientImg(aboutPortraitSrc, CREATOR.portrait.fallback, 'Dominik Šuškevič', 'width="1200" height="1500"', '(max-width: 920px) 100vw, 440px')}
          </div>
        </div>
        <div class="about-body-wrap">
          <span class="sec-kicker">${escapeHtml(t.profileTitle)}</span>
          <blockquote class="about-quote">${escapeHtml(aboutQuote)}</blockquote>
          <p class="about-bio-copy">${escapeHtml(aboutBio)}</p>
          <dl class="about-facts-2col">
            ${h.facts.map((fact) => {
              const isImdb = fact.label.toUpperCase() === 'IMDb'.toUpperCase();
              return `
                <div class="about-facts-2col-cell">
                  <dt>${escapeHtml(fact.label)}</dt>
                  <dd>${isImdb
                    ? `<a href="${CREATOR.imdbUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; text-underline-offset:4px;">${escapeHtml(fact.value)} ↗</a>`
                    : escapeHtml(fact.value)}</dd>
                </div>
              `;
            }).join('')}
          </dl>
        </div>
      </div>
    </section>

    <section class="band theme-light">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <div>
            <span class="sec-kicker">2026</span>
            <h2 class="t-h2" style="margin-top: 8px;">${escapeHtml(t.awardsTitle)}</h2>
          </div>
        </div>
        <div class="filmo-list-table">
          ${AWARDS_LEDGER.map((item) => `
            <div class="filmo-list-row about-awards-row">
              <span class="t-mono tabular">${escapeHtml(item.year)}</span>
              <a href="${escapeHtml(routePath(lang, 'film', item.slug))}" class="t-h3" style="font-size: 1.05rem;">${escapeHtml(item.work)}</a>
              <span>${escapeHtml(item.award[lang])}</span>
              <span class="t-mono">${escapeHtml(item.festival[lang])}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="band theme-muted">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2">${escapeHtml(t.collabTitle)}</h2>
          <span class="t-mono">01 — 0${t.guarantees.length}</span>
        </div>
        <div class="terms-grid">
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

  return renderShell({
    lang,
    pageKey: 'about',
    title: `${displayName} — DP FILMS`,
    description: t.lead,
    jsonLd: buildOrganizationPersonGraph(lang, profile),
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
  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
        <h1 class="t-monumental-h2" style="margin-top: 18px;">${escapeHtml(t.heading)}</h1>
        <p class="hero-lead-text" style="max-width: 58ch; margin-top: 22px;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-light">
      <div class="wrap grid-12">
        <div class="col-1-5">
          <span class="sec-kicker">${escapeHtml(t.channelsTitle)}</span>
          <dl class="about-facts" style="border-top-color: var(--bg-dark); margin-top: 18px;">
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">Email</dt>
              <dd style="color: var(--bg-dark);"><a href="mailto:${escapeHtml(contactEmail)}" style="text-decoration:underline;">${escapeHtml(contactEmail)}</a></dd>
            </div>
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">Telegram</dt>
              <dd style="color: var(--bg-dark);"><a href="${CREATOR.telegramUrl}" target="_blank" rel="noopener noreferrer">${CREATOR.telegramHandle} ↗</a></dd>
            </div>
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">Instagram</dt>
              <dd style="color: var(--bg-dark);"><a href="${CREATOR.instagramUrl}" target="_blank" rel="noopener noreferrer">${CREATOR.instagramHandle} ↗</a></dd>
            </div>
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">Stills</dt>
              <dd style="color: var(--bg-dark);"><a href="${CREATOR.photographyUrl}" target="_blank" rel="noopener noreferrer">portfolio.dominikphotofficial.lt ↗</a></dd>
            </div>
          </dl>
        </div>

        <div class="col-6-12">
          <span class="sec-kicker">${escapeHtml(t.formTitle)}</span>
          <div id="form-alert-box" class="form-alert" role="alert" aria-live="polite" style="margin-top: 16px; margin-bottom: 16px;"></div>

          <form id="film-proposal-form" class="form-stack" style="margin-top: 18px;">
            <input type="text" name="website_hp" style="display: none;" tabindex="-1" autocomplete="off">

            <div>
              <label for="input-name" class="field-label">${escapeHtml(f.name)}</label>
              <input type="text" id="input-name" name="name" class="field-input" placeholder="${escapeHtml(f.namePh)}" required>
            </div>

            <div class="form-row-2">
              <div>
                <label for="input-country" class="field-label">${escapeHtml(f.country)}</label>
                <input type="text" id="input-country" name="country" class="field-input" placeholder="${escapeHtml(f.countryPh)}" required>
              </div>
              <div>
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
              <div>
                <label for="input-type" class="field-label">${escapeHtml(f.type)}</label>
                <select id="input-type" name="type" class="field-input">
                  <option value="Join the Film Team">${lang === 'lt' ? 'Prisijungti prie komandos' : 'Join the Film Team'}</option>
                  <option value="Film Idea">${lang === 'lt' ? 'Filmo idėja' : 'Film Idea'}</option>
                  <option value="Screenplay">${lang === 'lt' ? 'Scenarijus' : 'Screenplay'}</option>
                  <option value="Commercial/Videography Collaboration">${lang === 'lt' ? 'Komercinis filmavimas' : 'Commercial Collaboration'}</option>
                  <option value="Other">${lang === 'lt' ? 'Kita' : 'Other'}</option>
                </select>
              </div>
              <div>
                <label for="input-contact-type" class="field-label">${escapeHtml(f.contactType)}</label>
                <select id="input-contact-type" name="contactType" class="field-input">
                  <option value="Email">${lang === 'lt' ? 'El. paštas' : 'Email'}</option>
                  <option value="Telegram">Telegram</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Phone / WhatsApp">${lang === 'lt' ? 'Telefonas / WhatsApp' : 'Phone / WhatsApp'}</option>
                </select>
              </div>
            </div>

            <div>
              <label for="input-handle" class="field-label">${escapeHtml(f.handle)}</label>
              <input type="text" id="input-handle" name="handle" class="field-input" placeholder="${escapeHtml(f.handlePh)}" required>
            </div>

            <div>
              <label for="input-message" class="field-label">${escapeHtml(f.message)}</label>
              <textarea id="input-message" name="message" class="field-input" placeholder="${escapeHtml(f.messagePh)}" required></textarea>
            </div>

            <div>
              <label for="input-file" class="field-label">${escapeHtml(f.file)}</label>
              <input type="file" id="input-file" name="file" accept=".pdf,.doc,.docx,.txt" style="display: none;">
              <div id="file-drop-zone" class="dropzone-swiss" tabindex="0" role="button" aria-label="${escapeHtml(f.dropzone)}">
                ${escapeHtml(f.dropzone)}
              </div>
              <div id="file-selected-badge" class="file-selected-row">
                <span id="file-name-display"></span>
                <button type="button" id="btn-remove-file" aria-label="${lang === 'lt' ? 'Pašalinti failą' : 'Remove file'}" style="font-size:1.1rem; min-width:32px; min-height:32px;">&times;</button>
              </div>
              <div id="upload-progress-box" class="progress-track">
                <div id="upload-progress-bar" class="progress-fill"></div>
              </div>
            </div>

            <div style="display:flex; align-items:flex-start; gap:10px;">
              <input type="checkbox" id="input-consent" name="consent" required style="width:18px; height:18px; margin-top:2px; accent-color:var(--accent);">
              <label for="input-consent" style="font-size: 0.875rem;">
                ${escapeHtml(f.consentPrefix)}
                <a href="${escapeHtml(routePath(lang, 'privacy'))}" target="_blank" style="text-decoration:underline; color:var(--accent);">${escapeHtml(COPY[lang].footer.links.privacy)}</a>
                ${escapeHtml(f.consentAnd)}
                <a href="${escapeHtml(routePath(lang, 'terms'))}" target="_blank" style="text-decoration:underline; color:var(--accent);">${escapeHtml(COPY[lang].footer.links.terms)}</a>.
              </label>
            </div>

            <div>
              <button type="submit" id="form-submit-btn" class="btn-swiss">${escapeHtml(f.submit)}</button>
            </div>
          </form>

          <div id="form-success-card" class="form-success-panel" style="margin-top: 18px;">
            <span class="sec-kicker">OK · 200</span>
            <h2 class="t-h2" style="color: var(--bg-light);">${escapeHtml(f.successTitle)}</h2>
            <p id="form-success-desc" style="margin:0; color:var(--bg-light);">${escapeHtml(f.successBody)}</p>
            <div id="form-success-diag" class="t-mono" style="font-size:0.75rem; color:rgba(241,240,235,0.85); border-top:1px solid rgba(241,240,235,0.28); padding-top:12px; display:none;"></div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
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
  const contactEmail = profile?.publicContactEmail || CREATOR.email;

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
        <h1 class="t-monumental-h2" style="margin-top: 18px;">${escapeHtml(t.title)}</h1>
        <p class="hero-lead-text" style="max-width: 60ch; margin-top: 22px;">${escapeHtml(t.lead)}</p>

        <div class="legal-meta-bar">
          <div class="legal-meta-items">
            <span>${escapeHtml(t.updatedLabel)}: <strong style="color:var(--bg-light); font-weight:500;">${escapeHtml(t.updatedValue)}</strong></span>
            <span>${escapeHtml(t.jurisdictionLabel)}: <strong style="color:var(--bg-light); font-weight:500;">${escapeHtml(t.jurisdictionValue)}</strong></span>
          </div>
          <a href="${escapeHtml(routePath(lang, switchKind))}" class="btn-mono-outline">${escapeHtml(t.switchLabel)}</a>
        </div>
      </div>
    </section>

    <section class="band theme-muted" style="padding-block: clamp(32px, 4vw, 48px);">
      <div class="wrap">
        <dl class="legal-summary-grid">
          ${t.summary.map((item) => `
            <div class="legal-summary-cell">
              <dt>${escapeHtml(item.label)}</dt>
              <dd>${escapeHtml(item.value)}</dd>
            </div>
          `).join('')}
        </dl>
      </div>
    </section>

    <section class="band theme-light">
      <div class="wrap grid-12 legal-layout">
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
            <span class="sec-kicker" style="color: var(--accent);">DP FILMS · ${escapeHtml(contactEmail)}</span>
            <strong style="font-size: 1rem; line-height: 1.3;">${escapeHtml(t.sideTitle)}</strong>
            <p style="margin: 0; font-size: 0.9rem; line-height: 1.5; color: rgba(17, 19, 19, 0.85);">${escapeHtml(t.sideDesc)}</p>
            <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss" style="width: 100%; margin-top: 4px;">${escapeHtml(t.sideCta)}</a>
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
    </section>

    <section class="band theme-accent">
      <div class="wrap grid-12" style="align-items: center;">
        <div class="col-1-7">
          <h2 class="t-h2">${escapeHtml(t.ctaHeading)}</h2>
          <p style="margin: 14px 0 0; max-width: 56ch; color: var(--ui-muted);">${escapeHtml(t.ctaBody)}</p>
        </div>
        <div class="col-8-12" style="display:flex; flex-wrap:wrap; gap:12px; justify-content:flex-start;">
          <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss">${escapeHtml(t.ctaPrimary)}</a>
          <a href="${escapeHtml(routePath(lang, switchKind))}" class="btn-swiss btn-swiss-outline">${escapeHtml(t.ctaSecondary)}</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: isPrivacy ? 'privacy' : 'terms',
    title: `${t.title} — DP FILMS`,
    description: t.lead,
    profile,
    mainHtml
  });
}

export function render404Page(lang = 'en', profile = null) {
  const t = COPY[lang].notFound;
  return renderShell({
    lang,
    pageKey: 'home',
    title: '404 — DP FILMS',
    description: t.body,
    profile,
    mainHtml: `
      <section class="page-hero theme-dark" style="min-height: 55vh; display:flex; align-items:center;">
        <div class="wrap">
          <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
          <h1 class="t-monumental-h2" style="margin-top: 18px;">${escapeHtml(t.heading)}</h1>
          <p class="hero-lead-text" style="margin: 22px 0 32px; max-width: 52ch;">${escapeHtml(t.body)}</p>
          <a href="${escapeHtml(routePath(lang, 'home'))}" class="btn-swiss">${escapeHtml(t.cta)}</a>
        </div>
      </section>
    `
  });
}
