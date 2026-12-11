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
        : (profile?.titleEn || 'Filmmaker, Director, Cinematographer & Photographer'),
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
  ];
}

function buildMovieNode(film, lang) {
  const filmUrl = `${SITE_URL}${routePath(lang, 'film', film.slug)}`;
  const isDirected = Array.isArray(film.disciplines) && film.disciplines.includes('directing');
  const ogImg = resolveFilmOgImage(film);
  const uploadIso = /^\d{4}\.\d{2}\.\d{2}$/.test(String(film.date || ''))
    ? String(film.date).replace(/\./g, '-')
    : `${film.year}-01-01`;

  const movie = {
    '@type': 'Movie',
    '@id': `${filmUrl}#movie`,
    name: film.title,
    url: filmUrl,
    dateCreated: uploadIso,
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

function renderHeader(lang, pageKey, slug = '', queryStr = '') {
  const t = COPY[lang].nav;
  const homeUrl = routePath(lang, 'home');
  const isHome = pageKey === 'home';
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
          DP FILMS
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
          DP FILMS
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
        ${renderLangSwitch(lang, pageKey, slug, queryStr)}
        <a href="mailto:${CREATOR.email}">${CREATOR.email}</a>
        <a href="${CREATOR.instagramUrl}" target="_blank" rel="noopener noreferrer">Instagram</a>
        <a href="${CREATOR.telegramUrl}" target="_blank" rel="noopener noreferrer">Telegram</a>
      </div>
    </div>
  `.trim();
}

function renderFooter(lang, _pageKey, _slug = '', _queryStr = '', profile = null) {
  const f = COPY[lang].footer;
  const contactEmail = profile?.publicContactEmail || CREATOR.email;
  return `
    <footer class="site-footer theme-dark">
      <div class="wrap">
        <p class="footer-invitation">${escapeHtml(f.headline)}</p>

        <div class="footer-cta-row">
          <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss">${escapeHtml(f.cta)}</a>
          <a href="mailto:${escapeHtml(contactEmail)}" class="footer-email-link">${escapeHtml(contactEmail)}</a>
        </div>

        <div class="footer-bottom">
          <div class="footer-meta-line">
            <span>© 2026 DP FILMS</span>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${CREATOR.instagramUrl}" target="_blank" rel="noopener noreferrer">Instagram</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${CREATOR.telegramUrl}" target="_blank" rel="noopener noreferrer">Telegram</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${CREATOR.imdbUrl}" target="_blank" rel="noopener noreferrer">IMDb</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(routePath(lang, 'privacy'))}">${escapeHtml(f.links.privacy)}</a>
            <span class="footer-dot" aria-hidden="true">·</span>
            <a href="${escapeHtml(routePath(lang, 'terms'))}">${escapeHtml(f.links.terms)}</a>
          </div>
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
  <link rel="icon" type="image/svg+xml" href="/assets/dp-films-logo.svg">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  ${preloadImage ? `<link rel="preload" as="image" href="${escapeHtml(preloadImage)}" fetchpriority="high">` : ''}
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

  // Section 1: Atmospheric Full-Bleed First Screen Hero (#111313)
  const heroHtml = `
    <section class="hero-cinema theme-dark" id="hero">
      <div class="hero-backdrop" aria-hidden="true">
        <picture>
          <source type="image/avif" srcset="/assets/media/frozen-time-01-640.avif 640w, /assets/media/frozen-time-01-1200.avif 1200w" sizes="100vw">
          <source type="image/webp" srcset="/assets/media/frozen-time-01-640.webp 640w, /assets/media/frozen-time-01-1200.webp 1200w" sizes="100vw">
          <img src="/assets/media/frozen-time-01-1200.jpg"
               alt="Frozen Time: What If — Cirkliškis Manor winter light frame"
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
          <h1 class="hero-cinema-h1">
            <span class="line l1"><span class="sheen">${escapeHtml(heroWords[0])}</span></span>
            <span class="line l2"><span class="sheen">${escapeHtml(heroWords[1])}</span></span>
            <span class="line l3"><span class="sheen">${escapeHtml(heroWords[2])}</span></span>
          </h1>

          <div class="hero-right-col">
            <p class="hero-cinema-lead fade">${escapeHtml(t.hero.substatement)}</p>

            <div class="hero-cinema-actions fade2">
              <a href="${escapeHtml(featuredFilmUrl)}" class="btn-cinema-primary">
                <svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14"><path d="M0 0L12 7L0 14Z" fill="currentColor"></path></svg>
                <span>${escapeHtml(t.hero.ctaPrimary)}</span>
              </a>
              <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="btn-cinema-ghost">
                <span>${escapeHtml(t.hero.ctaSecondary)}</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>

            <p class="hero-award-mobile fade2">${escapeHtml(t.hero.awardMobileLine)}</p>
          </div>
        </div>
      </div>
    </section>
  `;

  // Section 2: Selected Filmography (#111313)
  const selectedHtml = `
    <section class="band theme-dark" id="selected-filmography">
      <div class="wrap">
        <div class="sec-head">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeSelected.headingTop)}</span></span>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.homeSelected.headingBottom)}</span></span>
          </h2>
          <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="sec-link" data-reveal>${escapeHtml(t.homeSelected.allWorksLink)}</a>
        </div>

        <p class="filmo-mobile-hint t-mono">${escapeHtml(t.homeSelected.mobileTapHint)}</p>

        <div class="filmo-split-layout" data-reveal>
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
                      <span class="filmo-row-sub">${escapeHtml(film.location[lang])} · ${escapeHtml(film.year)}</span>
                    </span>
                    <span class="filmo-row-end">
                      <span class="filmo-row-cue" aria-hidden="true">${watchAttr ? escapeHtml(t.homeSelected.watchBtn) : '→'}</span>
                      <span class="filmo-row-mobile-ind" aria-hidden="true">${isFirst ? '−' : '+'}</span>
                    </span>
                  </button>
                  <div class="filmo-mobile-drawer">
                    <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="frame-box ratio-wide" style="display:block; margin-bottom:14px;">
                      ${renderResilientImg(film.poster.primary, film.poster.fallback, film.title, 'loading="lazy" width="1280" height="720"')}
                    </a>
                    <p style="margin: 0 0 16px; font-size: 16px; line-height: 1.55; color: var(--muted);">${escapeHtml(film.logline[lang])}</p>
                    <div class="preview-actions" style="margin-top: 0;">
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
                   onerror="if(!this.dataset.fbApplied){this.dataset.fbApplied='1';this.src=this.dataset.fallback;}else{this.parentElement&&this.parentElement.classList.add('is-broken');}"
                   width="1280"
                   height="720">
              <div class="frame-fallback" aria-hidden="true">
                <span>${escapeHtml(firstFilm.title)}</span>
              </div>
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

  // Section 3: Creative Projects (#111313) — Unique Destinations per Card
  const topProjects = projects.slice(0, 2);
  const tailProjects = projects.slice(2);
  const renderProjectFigure = (proj, extraClass) => {
    const link = projectHref(lang, proj);
    const imgW = 1200;
    const imgH = proj.ratioClass === 'ratio-portrait' ? 1500 : 675;
    return `
      <a href="${escapeHtml(link.href)}" ${link.attrs} class="project-piece ${extraClass}" data-reveal>
        <figure style="margin: 0;">
          <div class="frame-box ${proj.ratioClass}">
            ${renderResilientImg(proj.image.primary, proj.image.fallback, proj.title[lang], `loading="lazy" width="${imgW}" height="${imgH}"`)}
          </div>
          <figcaption class="project-figcaption">
            <span class="project-figcaption-title">${escapeHtml(proj.title[lang])}${proj.externalUrl ? ' ↗' : ''}</span>
            <span class="project-figcaption-meta">${escapeHtml(proj.meta[lang])}</span>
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
          <a href="${escapeHtml(routePath(lang, 'projects'))}" class="sec-link" data-reveal>${escapeHtml(t.homeProjects.allProjectsLink)}</a>
        </div>

        <div class="projects-top-row">
          ${topProjects.map((proj, idx) => renderProjectFigure(
            proj,
            proj.ratioClass === 'ratio-portrait' || idx === 1 ? 'project-piece--portrait' : 'project-piece--wide'
          )).join('')}
        </div>

        ${tailProjects.map((proj) => renderProjectFigure(proj, 'project-piece--offset')).join('')}

        <a href="${CREATOR.photographyUrl}" target="_blank" rel="noopener noreferrer" class="portfolio-banner-link" data-reveal>
          <span class="t-mono" style="color: var(--muted);">${escapeHtml(t.homeProjects.portfolioKicker)}</span>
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
      <div class="wrap about-editorial-grid" data-reveal>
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
          <h2 class="about-display-name" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">Dominik</span></span>
            <span class="reveal-mask"><span class="reveal-rise">Šuškevič</span></span>
          </h2>
          <blockquote class="about-quote">${escapeHtml(aboutQuote)}</blockquote>
          <p class="about-bio-copy">${escapeHtml(aboutBio)}</p>

          <dl class="about-facts-2col">
            ${t.homeAbout.facts.map((fact) => {
              const isImdb = fact.label.toUpperCase() === 'IMDB';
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
                <span class="discipline-plus" aria-hidden="true">${idx === 0 ? '−' : '+'}</span>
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

export function renderFilmographyPage(lang, activeRole = 'all', catalog = FILMS, profile = null, activeYear = 'all') {
  const t = COPY[lang].filmographyPage;
  const roleKeys = ['all', ...DISCIPLINES.map((d) => d.key)];
  const safeRole = roleKeys.includes(activeRole) ? activeRole : 'all';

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
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="sheen">${escapeHtml(t.heading)}</span></span></h1>
      </div>
    </section>

    <section class="band theme-dark" style="padding-top: clamp(32px, 4vw, 56px);">
      <div class="wrap">
        <p class="band-intro-copy">${escapeHtml(t.lead)}</p>

        <div class="filmo-control-deck">
          <section
            class="timeline-scrubber-panel"
            id="filmo-timeline-panel"
            data-label-all="${escapeHtml(t.timelineAll)}"
            aria-label="${escapeHtml(t.timelineLabel)}"
          >
            <div class="timeline-head">
              <div class="timeline-head-title">
                <span class="sec-kicker">${escapeHtml(t.timelineLabel)}</span>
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
          <span>${escapeHtml(t.countLabel)}: <strong id="filmo-visible-count" class="tabular">${visibleTotal}</strong></span>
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
                <span>${escapeHtml(film.location[lang])} · ${escapeHtml(film.primaryRole[lang])}</span>
                <span class="tabular">${escapeHtml(film.year)}</span>
              </div>
              <h2 class="filmo-card-title">
                <a href="${escapeHtml(routePath(lang, 'film', film.slug))}">${escapeHtml(film.title)}</a>
              </h2>
              <p class="filmo-card-logline">${escapeHtml(film.logline[lang])}</p>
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
            <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="filmo-list-row" data-disciplines="${escapeHtml(film.disciplines.join(','))}" data-year="${escapeHtml(film.year)}" ${visible ? '' : 'hidden'}>
              <span class="t-mono tabular" style="color: var(--muted);">${escapeHtml(film.index)}</span>
              <span class="filmo-list-main">
                <span class="filmo-list-title">${escapeHtml(film.title)}</span>
                <span class="filmo-list-mobile-meta t-mono tabular">${escapeHtml(film.location[lang])} · ${escapeHtml(film.year)}</span>
              </span>
              <span class="t-mono tabular col-hide-sm" style="color: var(--muted);">${escapeHtml(film.location[lang])} · ${escapeHtml(film.year)}</span>
              <span class="t-mono filmo-list-open" aria-hidden="true">→</span>
            </a>
          `;
          }).join('')}
        </div>

        <div id="filmo-empty-state" ${visibleTotal > 0 ? 'hidden' : ''} style="padding: 48px 0; border-top: 1px solid var(--line-dark); border-bottom: 1px solid var(--line-dark);">
          <h2 class="t-h3">${escapeHtml(t.emptyTitle)}</h2>
          <p style="margin: 12px 0 24px; max-width: 56ch; color: var(--muted);">${escapeHtml(t.emptyBody)}</p>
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
  const filmUrl = `${SITE_URL}${routePath(lang, 'film', film.slug)}`;

  const movieJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildMovieNode(film, lang),
      buildBreadcrumbNode([
        { name: 'DP FILMS', url: `${SITE_URL}${routePath(lang, 'home')}` },
        { name: COPY[lang].nav.filmography, url: `${SITE_URL}${routePath(lang, 'filmography')}` },
        { name: film.title, url: filmUrl }
      ])
    ]
  };

  const watchExternalUrl = film.youtubeId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(film.youtubeId)}`
    : (film.vimeoId ? `https://vimeo.com/${encodeURIComponent(film.vimeoId)}` : '');

  const rolesList = Array.isArray(film.roles?.[lang]) && film.roles[lang].length
    ? film.roles[lang]
    : [film.primaryRole[lang]];

  const mainHtml = `
    <section class="page-hero page-hero--film theme-dark">
      <div class="hero-backdrop" aria-hidden="true">
        ${renderResilientImg(film.poster.primary, film.poster.fallback, film.title, 'width="1600" height="900" fetchpriority="high"', '100vw')}
      </div>
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>

      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="sheen">${escapeHtml(film.title)}</span></span></h1>
        <p class="film-hero-meta">
          <span class="tabular">${escapeHtml(film.year)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(film.location[lang])}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(film.primaryRole[lang])}</span>
        </p>
      </div>
    </section>

    <section class="player-stage theme-dark">
      <div class="wrap">
        <div style="margin-bottom: 18px;">
          <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="sec-link">${escapeHtml(t.backLink)}</a>
        </div>

        <div class="player-frame ratio-wide" id="film-player-frame">
          <button type="button"
                  class="player-poster-btn"
                  id="film-poster-trigger"
                  ${film.youtubeId ? `data-inline-youtube="${escapeHtml(film.youtubeId)}"` : ''}
                  ${film.vimeoId ? `data-inline-vimeo="${escapeHtml(film.vimeoId)}"` : ''}
                  data-film-title="${escapeHtml(film.title)}"
                  aria-label="${escapeHtml(t.playPrompt)} — ${escapeHtml(film.title)}">
            ${renderResilientImg(film.poster.primary, film.poster.fallback, film.title, 'width="1600" height="900"')}
            <span class="player-play-overlay">
              <span class="player-play-label">${escapeHtml(t.playPrompt)}</span>
            </span>
          </button>
        </div>

        ${watchExternalUrl ? `
          <div class="player-note-row">
            <span></span>
            <a href="${escapeHtml(watchExternalUrl)}" target="_blank" rel="noopener noreferrer" class="sec-link">
              ${escapeHtml(film.vimeoId && !film.youtubeId ? 'Vimeo ↗' : t.openExternal)}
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
              ${film.imdbId ? `
                <tr>
                  <th scope="row">${escapeHtml(t.labels.imdb)}</th>
                  <td><a href="${escapeHtml(film.imdbId === 'tt42315532' ? CREATOR.imdbUrl : `https://www.imdb.com/title/${encodeURIComponent(film.imdbId)}/`)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; text-underline-offset:4px;">${escapeHtml(film.title)} ↗</a></td>
                </tr>
              ` : ''}
            </tbody>
          </table>
        </div>

        <div class="film-credits-col" data-reveal>
          <span class="sec-kicker">${escapeHtml(t.noteHeading)}</span>
          <blockquote class="director-note-serif" style="margin-top: 24px;">
            “${escapeHtml(film.editorialNote[lang])}”
          </blockquote>
          <p style="margin: 24px 0 0; font-size: clamp(17px, 1.1vw, 18px); line-height: 1.55; max-width: 70ch; color: var(--muted);">
            ${escapeHtml(film.logline[lang])}
          </p>
        </div>
      </div>
    </section>

    ${film.award ? `
      <section class="film-award-band">
        <div class="wrap film-award-inner" data-reveal>
          <span class="sec-kicker" style="color: var(--light);">${escapeHtml(t.awardPrefix)} · ${escapeHtml(film.year)}</span>
          <h2 class="film-award-title">${escapeHtml(film.award[lang])}</h2>
          <a href="${CREATOR.festivalUrl}" target="_blank" rel="noopener noreferrer" class="sec-link">${escapeHtml(t.festivalLink)}</a>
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

    <nav class="film-prev-next-nav" aria-label="${lang === 'lt' ? 'Kiti filmai' : 'Adjacent films'}">
      <a href="${escapeHtml(routePath(lang, 'film', prevFilm.slug))}" class="film-nav-row">
        <div class="wrap film-nav-row-inner">
          <span class="film-nav-dir">← ${escapeHtml(t.prevWork)}</span>
          <span class="film-nav-title">${escapeHtml(prevFilm.title)}</span>
        </div>
      </a>
      <a href="${escapeHtml(routePath(lang, 'film', nextFilm.slug))}" class="film-nav-row">
        <div class="wrap film-nav-row-inner">
          <span class="film-nav-dir">${escapeHtml(t.nextWork)} →</span>
          <span class="film-nav-title">${escapeHtml(nextFilm.title)}</span>
        </div>
      </a>
    </nav>
  `;

  return renderShell({
    lang,
    pageKey: 'film',
    slug: film.slug,
    title: `${film.title} (${film.year}) — DP FILMS`,
    description: film.logline[lang],
    ogImage: resolveFilmOgImage(film),
    ogImageAlt: `${film.title} — DP FILMS`,
    ogType: 'video.movie',
    preloadImage: film.poster?.primary || '',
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
  const pageUrl = `${SITE_URL}${routePath(lang, 'projects')}`;

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="sheen">${escapeHtml(t.heading)}</span></span></h1>
      </div>
    </section>

    <section class="band theme-dark">
      <div class="wrap">
        <p class="band-intro-copy">${escapeHtml(t.lead)}</p>

        <div class="projects-editorial-grid">
          ${projects.map((proj) => {
            const link = projectHref(lang, proj);
            const imgW = 1200;
            const imgH = proj.ratioClass === 'ratio-portrait' ? 1500 : 675;
            return `
            <a href="${escapeHtml(link.href)}" ${link.attrs} class="project-piece ${proj.layoutClass}" data-reveal>
              <figure style="margin: 0;">
                <div class="frame-box ${proj.ratioClass}">
                  ${renderResilientImg(proj.image.primary, proj.image.fallback, proj.title[lang], `loading="lazy" width="${imgW}" height="${imgH}"`)}
                </div>
                <figcaption class="project-figcaption">
                  <span class="project-figcaption-title">${escapeHtml(proj.title[lang])}${proj.externalUrl ? ' ↗' : ''}</span>
                  <span class="project-figcaption-meta">${escapeHtml(proj.meta[lang])}</span>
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
        <div class="col-1-8">
          <span class="sec-kicker">${escapeHtml(t.photoBannerTitle)}</span>
          <h2 class="t-h2" style="margin-top: 10px;">portfolio.dominikphotofficial.lt</h2>
          <p style="margin-top: 14px; max-width: 70ch; color: var(--muted);">${escapeHtml(t.photoBannerDesc)}</p>
        </div>
        <div class="col-9-12" style="display:flex; justify-content:flex-start;">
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
  const aboutPortraitSrc = profile?.portraitUrl || CREATOR.portrait.primary;
  const aboutQuote = (lang === 'lt' ? profile?.quoteLt : profile?.quoteEn) || h.quote;
  const aboutBio = (lang === 'lt' ? profile?.bioLt : profile?.bioEn) || h.bio;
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
      ? 'I vieta studentų kategorijoje „Ąžuolyno“ tarptautiniame kino festivalyje (2026) už filmą „Frozen Time: What If“.'
      : '1st Place, Student Category at Ąžuolynas International Film Festival (2026) for Frozen Time: What If.',
    collaboration: lang === 'lt'
      ? '100 % autorinės teisės, garantuoti titrai, rašytinis susitarimas ir kadrai jūsų darbų rinkiniui.'
      : '100% author copyright, guaranteed screen credits, written deal memos, and deliverables for crew and collaborators.'
  };

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="sheen">${escapeHtml(headingBySub[safeKey])}</span></span></h1>
      </div>
    </section>

    <section class="band theme-accent">
      <div class="wrap about-editorial-grid" data-reveal>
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
              const isImdb = fact.label.toUpperCase() === 'IMDB';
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

    <section class="band theme-dark" id="awards-ledger">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(t.awardsTitle)}</span></span>
          </h2>
        </div>
        <div class="filmo-list-table" data-reveal>
          ${AWARDS_LEDGER.map((item) => `
            <a href="${escapeHtml(routePath(lang, 'film', item.slug))}" class="filmo-list-row about-awards-row">
              <span class="t-mono tabular" style="color: var(--muted);">${escapeHtml(item.year)}</span>
              <span class="filmo-list-title">${escapeHtml(item.work)}</span>
              <span style="color: var(--light);">${escapeHtml(item.award[lang])}</span>
              <span class="t-mono" style="color: var(--muted);">${escapeHtml(item.festival[lang])} →</span>
            </a>
          `).join('')}
        </div>
      </div>
    </section>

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
  const pageUrl = `${SITE_URL}${routePath(lang, 'contact')}`;

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <h1 class="page-hero-h1"><span class="line l1"><span class="sheen">${escapeHtml(t.heading)}</span></span></h1>
      </div>
    </section>

    <section class="band theme-dark">
      <div class="wrap grid-12">
        <div class="col-1-5">
          <p class="band-intro-copy">${escapeHtml(t.lead)}</p>
          <span class="sec-kicker">${escapeHtml(t.channelsTitle)}</span>
          <dl class="about-facts">
            <div class="about-fact-row">
              <dt>Email</dt>
              <dd><a href="mailto:${escapeHtml(contactEmail)}" style="text-decoration:underline; text-underline-offset:4px;">${escapeHtml(contactEmail)}</a></dd>
            </div>
            <div class="about-fact-row">
              <dt>Telegram</dt>
              <dd><a href="${CREATOR.telegramUrl}" target="_blank" rel="noopener noreferrer">${CREATOR.telegramHandle} ↗</a></dd>
            </div>
            <div class="about-fact-row">
              <dt>Instagram</dt>
              <dd><a href="${CREATOR.instagramUrl}" target="_blank" rel="noopener noreferrer">${CREATOR.instagramHandle} ↗</a></dd>
            </div>
            <div class="about-fact-row">
              <dt>Photography</dt>
              <dd><a href="${CREATOR.photographyUrl}" target="_blank" rel="noopener noreferrer">portfolio.dominikphotofficial.lt ↗</a></dd>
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
                <button type="button" id="btn-remove-file" aria-label="${lang === 'lt' ? 'Pašalinti failą' : 'Remove file'}" style="font-size:18px; min-width:32px; min-height:32px; color:var(--light);">&times;</button>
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
        <h1 class="page-hero-h1"><span class="line l1"><span class="sheen">${escapeHtml(t.title)}</span></span></h1>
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
