// ==========================================================================
// DP.FILMS — Swiss Kinetic Index SSR HTML Renderer
// Renders clean semantic HTML across EN/LT routes & [slug] pages
// ==========================================================================

import {
  SITE_URL,
  CREATOR,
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

const SVG_WORDMARK = `
<svg class="brand-svg" viewBox="0 0 216 24" fill="none" aria-hidden="true">
  <path d="M2 3H10.5C15.8 3 19.2 6.4 19.2 12C19.2 17.6 15.8 21 10.5 21H2V3ZM6.4 6.6V17.4H10.2C13.2 17.4 14.8 15.4 14.8 12C14.8 8.6 13.2 6.6 10.2 6.6H6.4Z" fill="currentColor"/>
  <path d="M23.5 3H32.2C36.6 3 39.2 5.4 39.2 9.1C39.2 12.8 36.6 15.2 32.2 15.2H27.9V21H23.5V3ZM27.9 6.5V11.8H31.8C33.8 11.8 34.9 10.8 34.9 9.1C34.9 7.4 33.8 6.5 31.8 6.5H27.9Z" fill="currentColor"/>
  <line x1="48" y1="12" x2="128" y2="12" stroke="currentColor" stroke-width="1.25"/>
  <line x1="88" y1="8.5" x2="88" y2="15.5" stroke="currentColor" stroke-width="1"/>
  <path d="M138 5H149V7.5H141V10.8H147.8V13.2H141V19H138V5Z" fill="currentColor"/>
  <path d="M153.5 5H156.5V19H153.5V5Z" fill="currentColor"/>
  <path d="M162.5 5H165.5V16.4H172.5V19H162.5V5Z" fill="currentColor"/>
  <path d="M176.8 5H180.6L184.5 14.3L188.4 5H192.2V19H189.4V9.7L185.6 18.6H183.4L179.6 9.7V19H176.8V5Z" fill="currentColor"/>
  <path d="M197.2 14.8H200.1C200.3 16.2 201.5 16.9 203.2 16.9C204.8 16.9 205.9 16.2 205.9 15C205.9 13.8 204.9 13.4 202.7 12.9C199.6 12.2 197.6 11.2 197.6 8.6C197.6 6.2 199.7 4.6 202.9 4.6C206.1 4.6 208.3 6.2 208.6 8.9H205.7C205.4 7.6 204.4 7 202.9 7C201.4 7 200.5 7.6 200.5 8.5C200.5 9.6 201.4 10 203.7 10.5C206.9 11.2 208.9 12.3 208.9 14.9C208.9 17.6 206.6 19.3 203.1 19.3C199.5 19.3 197.4 17.6 197.2 14.8Z" fill="currentColor"/>
</svg>`.trim();

function renderResilientImg(src, fallback, alt, attrs = '') {
  return `
    <img src="${escapeHtml(src)}"
         data-fallback="${escapeHtml(fallback)}"
         alt="${escapeHtml(alt)}"
         referrerpolicy="no-referrer"
         onerror="if(!this.dataset.fbApplied){this.dataset.fbApplied='1';this.src=this.dataset.fallback;}else{this.parentElement&&this.parentElement.classList.add('is-broken');}"
         ${attrs}>
    <div class="frame-fallback" aria-hidden="true">
      <span>DP.FILMS // ARCHIVE STILL</span>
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
    <header class="site-header">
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

function renderFooter(lang, pageKey, slug = '', queryStr = '') {
  const f = COPY[lang].footer;
  return `
    <footer class="site-footer theme-dark">
      <div class="wrap">
        <div class="footer-invite grid-12">
          <div class="col-1-8">
            <span class="sec-kicker">${escapeHtml(f.kicker)}</span>
            <h2 class="t-display footer-headline" style="margin-top: 14px;">${escapeHtml(f.headline)}</h2>
            <p style="margin-top: 20px; max-width: 52ch; color: var(--ui-muted);">${escapeHtml(f.subtext)}</p>
          </div>
          <div class="col-9-12" style="display: flex; flex-direction: column; justify-content: flex-end; gap: 14px;">
            <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss">${escapeHtml(f.cta)}</a>
            <a href="mailto:${CREATOR.email}" class="t-mono" style="color: var(--ui-muted); text-decoration: underline; text-underline-offset: 4px;">${CREATOR.email}</a>
          </div>
        </div>

        <div class="footer-cols">
          <div>
            <a href="${escapeHtml(routePath(lang, 'home'))}" class="brand-link" style="color: var(--bg-light);" aria-label="DP FILMS">
              ${SVG_WORDMARK}
            </a>
            <p class="t-mono" style="margin-top: 14px; color: var(--ui-muted);">SPACE · LIGHT · EMOTION</p>
            <p class="t-mono" style="margin-top: 6px; color: var(--ui-muted);">LT / INTERNATIONAL</p>
          </div>

          <div>
            <span class="sec-kicker">${escapeHtml(f.cols.nav)}</span>
            <ul class="footer-list">
              <li><a href="${escapeHtml(routePath(lang, 'filmography'))}">${escapeHtml(COPY[lang].nav.filmography)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'projects'))}">${escapeHtml(COPY[lang].nav.projects)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'about'))}">${escapeHtml(COPY[lang].nav.about)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'contact'))}">${escapeHtml(COPY[lang].nav.contact)}</a></li>
            </ul>
          </div>

          <div>
            <span class="sec-kicker">${escapeHtml(f.cols.works)}</span>
            <ul class="footer-list">
              <li><a href="${escapeHtml(routePath(lang, 'awards'))}">${escapeHtml(f.links.awards)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'collaboration'))}">${escapeHtml(f.links.collaboration)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'privacy'))}">${escapeHtml(f.links.privacy)}</a></li>
              <li><a href="${escapeHtml(routePath(lang, 'terms'))}">${escapeHtml(f.links.terms)}</a></li>
            </ul>
          </div>

          <div>
            <span class="sec-kicker">${escapeHtml(f.cols.channels)}</span>
            <ul class="footer-list">
              <li><a href="mailto:${CREATOR.email}">${CREATOR.email}</a></li>
              <li><a href="${CREATOR.instagramUrl}" target="_blank" rel="noopener noreferrer">Instagram (${CREATOR.instagramHandle}) -></a></li>
              <li><a href="${CREATOR.telegramUrl}" target="_blank" rel="noopener noreferrer">Telegram (${CREATOR.telegramHandle}) -></a></li>
              <li><a href="${CREATOR.photographyUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(f.links.photography)}</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span class="t-mono">${escapeHtml(f.copyright)}</span>
          ${renderLangSwitch(lang, pageKey, slug, queryStr)}
        </div>
      </div>
    </footer>
  `.trim();
}

export function renderShell({ lang, pageKey, slug = '', queryStr = '', title, description, ogImage, mainHtml }) {
  const safeLang = lang === 'lt' ? 'lt' : 'en';
  const t = COPY[safeLang];
  const canonicalUrl = `${SITE_URL}${routePath(safeLang, pageKey, slug)}${queryStr}`;
  const enAlt = `${SITE_URL}${routePath('en', pageKey, slug)}`;
  const ltAlt = `${SITE_URL}${routePath('lt', pageKey, slug)}`;
  const previewOg = ogImage || `${SITE_URL}/assets/hero-winter.jpg`;

  return `<!DOCTYPE html>
<html lang="${safeLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(enAlt)}">
  <link rel="alternate" hreflang="lt" href="${escapeHtml(ltAlt)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:image" content="${escapeHtml(previewOg)}">
  <link rel="icon" type="image/svg+xml" href="/assets/dp-films-logo.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700;800&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@1,6..72,400;1,6..72,500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
</head>
<body data-lang="${safeLang}" data-page="${escapeHtml(pageKey)}" data-slug="${escapeHtml(slug)}">
  <a href="#main-content" class="skip-link">${escapeHtml(t.nav.skipToMain)}</a>
  ${renderHeader(safeLang, pageKey, slug, queryStr)}
  <main id="main-content">
    ${mainHtml}
  </main>
  ${renderFooter(safeLang, pageKey, slug, queryStr)}
  <script type="module" src="/script.js"></script>
</body>
</html>`;
}

// --------------------------------------------------------------------------
// 1. HOMEPAGE (7 Sections, Alternating Surfaces)
// --------------------------------------------------------------------------
export function renderHomePage(lang) {
  const t = COPY[lang];
  const selectedFilms = SELECTED_SLUGS.map((s) => FILMS.find((f) => f.slug === s)).filter(Boolean);
  const firstFilm = selectedFilms[0] || FILMS[0];

  // Section 2: Hero Intro (#F1F0EB)
  const heroHtml = `
    <section class="hero-band theme-light">
      <div class="wrap grid-12">
        <div class="col-1-7 hero-copy-col">
          <div>
            <span class="sec-kicker">${escapeHtml(t.hero.kicker)}</span>
            <h1 class="t-display hero-headline" style="margin-top: 18px;">${escapeHtml(t.hero.headline)}</h1>
            <p class="t-editorial hero-subcopy" style="margin-top: 24px;">${escapeHtml(t.hero.substatement)}</p>
          </div>

          <div style="display: flex; flex-direction: column; gap: 24px;">
            <div class="hero-ctas">
              <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="btn-swiss">${escapeHtml(t.hero.ctaPrimary)}</a>
              <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss btn-swiss-outline">${escapeHtml(t.hero.ctaSecondary)}</a>
            </div>
            <div class="hero-meta-strip">
              ${t.hero.meta.map((m) => `
                <div class="hero-meta-cell">
                  <span class="t-mono t-caps">${escapeHtml(m.label)}</span>
                  <strong>${escapeHtml(m.value)}</strong>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="col-8-12 hero-media-col">
          <div class="frame-box ratio-portrait">
            ${renderResilientImg(
              'https://i.postimg.cc/qqYn2qPw/winter-album-cirkliskis-07.jpg',
              '/assets/hero-winter.jpg',
              'Frozen Time: What If — Cirkliškis Winter Frame',
              'width="1000" height="1250" fetchpriority="high"'
            )}
          </div>
          <div class="hero-caption t-mono">
            <span>${escapeHtml(t.hero.figCaption)}</span>
            <span>2026</span>
          </div>
        </div>
      </div>
    </section>
  `;

  // Section 3: Selected Filmography (#111313)
  const selectedHtml = `
    <section class="band theme-dark" id="selected-filmography">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <span class="sec-kicker">${escapeHtml(t.homeSelected.kicker)}</span>
            <h2 class="t-h2" style="margin-top: 8px;">${escapeHtml(t.homeSelected.heading)}</h2>
          </div>
          <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="sec-link">${escapeHtml(t.homeSelected.allWorksLink)}</a>
        </div>

        <div class="grid-12" style="align-items: start;">
          <div class="col-1-7 filmo-index-list" id="home-filmo-index">
            ${selectedFilms.map((film, i) => `
              <div class="filmo-row ${i === 0 ? 'is-active' : ''}"
                   data-slug="${escapeHtml(film.slug)}"
                   data-title="${escapeHtml(film.title)}"
                   data-year="${escapeHtml(film.year)}"
                   data-role="${escapeHtml(film.primaryRole[lang])}"
                   data-logline="${escapeHtml(film.logline[lang])}"
                   data-poster="${escapeHtml(film.poster.primary)}"
                   data-fallback="${escapeHtml(film.poster.fallback)}"
                   data-href="${escapeHtml(routePath(lang, 'film', film.slug))}">
                <button type="button" class="filmo-row-btn" aria-expanded="${i === 0 ? 'true' : 'false'}">
                  <span class="filmo-row-num">${escapeHtml(film.index)}</span>
                  <span class="filmo-row-title">${escapeHtml(film.title)}</span>
                  <span class="filmo-row-role">${escapeHtml(film.primaryRole[lang])}</span>
                  <span class="filmo-row-year">${escapeHtml(film.year)}</span>
                  <span class="filmo-row-arrow" aria-hidden="true">-&gt;</span>
                </button>
                <div class="filmo-mobile-drawer">
                  <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="frame-box ratio-wide" style="display:block; margin-bottom:12px;">
                    ${renderResilientImg(film.poster.primary, film.poster.fallback, film.title, 'loading="lazy" width="1280" height="720"')}
                  </a>
                  <p class="t-mono" style="margin: 0 0 10px; color: var(--ui-muted);">${escapeHtml(film.primaryRole[lang])} · ${escapeHtml(film.logline[lang])}</p>
                  <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="sec-link">${escapeHtml(t.homeSelected.openPage)}</a>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="col-8-12 filmo-sticky-stage">
            <div class="preview-frame-wrap frame-box ratio-wide" id="pinned-preview-box">
              <img id="pinned-preview-img"
                   class="preview-img-layer"
                   src="${escapeHtml(firstFilm.poster.primary)}"
                   data-fallback="${escapeHtml(firstFilm.poster.fallback)}"
                   alt="${escapeHtml(firstFilm.title)}"
                   referrerpolicy="no-referrer"
                   onerror="if(!this.dataset.fbApplied){this.dataset.fbApplied='1';this.src=this.dataset.fallback;}"
                   width="1280"
                   height="720">
            </div>
            <div class="preview-meta-panel">
              <div class="t-mono" style="display: flex; justify-content: space-between; color: var(--ui-muted);">
                <span id="pinned-preview-role">${escapeHtml(firstFilm.primaryRole[lang])}</span>
                <span id="pinned-preview-year">${escapeHtml(firstFilm.year)}</span>
              </div>
              <p id="pinned-preview-logline" style="margin: 0; font-size: 0.95rem;">${escapeHtml(firstFilm.logline[lang])}</p>
              <div style="padding-top: 6px;">
                <a id="pinned-preview-link" href="${escapeHtml(routePath(lang, 'film', firstFilm.slug))}" class="sec-link">${escapeHtml(t.homeSelected.openPage)}</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  // Section 4: Creative Projects (#F1F0EB)
  const projectsHtml = `
    <section class="band theme-light">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <span class="sec-kicker">${escapeHtml(t.homeProjects.kicker)}</span>
            <h2 class="t-h2" style="margin-top: 8px;">${escapeHtml(t.homeProjects.heading)}</h2>
          </div>
          <a href="${escapeHtml(routePath(lang, 'projects'))}" class="sec-link">${escapeHtml(t.homeProjects.allProjectsLink)}</a>
        </div>

        <div class="projects-editorial-grid">
          ${CREATIVE_PROJECTS.map((proj) => `
            <a href="${escapeHtml(routePath(lang, 'film', proj.slug))}" class="project-piece ${proj.layoutClass}">
              <div class="frame-box ${proj.ratioClass}">
                ${renderResilientImg(proj.image.primary, proj.image.fallback, proj.title[lang], 'loading="lazy"')}
              </div>
              <div class="project-caption-bar">
                <div>
                  <span class="t-mono" style="color: var(--accent); margin-right: 10px;">${escapeHtml(proj.index)} · ${escapeHtml(proj.ratioLabel)}</span>
                  <span class="project-caption-title">${escapeHtml(proj.title[lang])}</span>
                </div>
                <span class="t-mono">${escapeHtml(proj.meta[lang])}</span>
              </div>
            </a>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  // Section 5: About the Creator (#113939 Deep Green)
  const aboutHtml = `
    <section class="band theme-accent">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <span class="sec-kicker">${escapeHtml(t.homeAbout.kicker)}</span>
            <h2 class="t-h2" style="margin-top: 8px;">${escapeHtml(t.homeAbout.heading)}</h2>
          </div>
          <a href="${escapeHtml(routePath(lang, 'about'))}" class="sec-link">${escapeHtml(t.homeAbout.readProfile)}</a>
        </div>

        <div class="grid-12" style="align-items: start;">
          <div class="col-1-5">
            <div class="frame-box ratio-portrait">
              ${renderResilientImg(
                CREATOR.portrait.primary,
                CREATOR.portrait.fallback,
                'Dominik Šuškevič — Filmmaker & Cinematographer',
                'loading="lazy" width="1200" height="1500"'
              )}
            </div>
          </div>

          <div class="col-6-12">
            <blockquote class="about-quote">${escapeHtml(t.homeAbout.quote)}</blockquote>
            <p style="max-width: 60ch; color: var(--bg-light); margin: 0;">${escapeHtml(t.homeAbout.bio)}</p>

            <dl class="about-facts">
              ${t.homeAbout.facts.map((fact) => `
                <div class="about-fact-row">
                  <dt>${escapeHtml(fact.label)}</dt>
                  <dd>${escapeHtml(fact.value)}</dd>
                </div>
              `).join('')}
            </dl>
          </div>
        </div>
      </div>
    </section>
  `;

  // Section 6: Creative Disciplines (#D9DAD5 / #F1F0EB Accordion)
  const disciplinesHtml = `
    <section class="band theme-muted">
      <div class="wrap">
        <div class="sec-head" style="border-bottom-color: var(--bg-dark);">
          <div>
            <span class="sec-kicker">${escapeHtml(t.homeDisciplines.kicker)}</span>
            <h2 class="t-h2" style="margin-top: 8px;">${escapeHtml(t.homeDisciplines.heading)}</h2>
          </div>
          <span class="t-mono">01 — 06</span>
        </div>

        <div class="disciplines-list" id="disciplines-accordion">
          ${DISCIPLINES.map((disc, idx) => `
            <div class="discipline-item ${idx === 0 ? 'is-open' : ''}">
              <button type="button" class="discipline-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="disc-panel-${disc.key}">
                <span class="t-mono tabular">${escapeHtml(disc.code)}</span>
                <span class="discipline-name">${escapeHtml(disc.label[lang])}</span>
                <span class="t-mono discipline-code">${escapeHtml(disc.tag[lang])}</span>
                <span class="discipline-plus" aria-hidden="true">+</span>
              </button>
              <div class="discipline-panel" id="disc-panel-${disc.key}">
                <p style="margin: 0; max-width: 58ch;">${escapeHtml(disc.summary[lang])}</p>
                <a href="${escapeHtml(routePath(lang, 'filmography'))}?role=${escapeHtml(disc.key)}" class="btn-swiss btn-swiss-outline">
                  ${escapeHtml(t.homeDisciplines.filterLinkPrefix)}
                </a>
              </div>
            </div>
          `).join('')}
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
      ? 'Nepriklausomo kino kūrėjo Dominik Šuškevič svetainė — trumpo metro kinas, kinematografija ir vizualinės studijos.'
      : 'Swiss Kinetic Index portfolio of independent filmmaker and cinematographer Dominik Šuškevič.',
    mainHtml: `${heroHtml}${selectedHtml}${projectsHtml}${aboutHtml}${disciplinesHtml}`
  });
}

// --------------------------------------------------------------------------
// 2. FILMOGRAPHY INDEX (/en/filmography | /lt/filmografija)
// --------------------------------------------------------------------------
export function renderFilmographyPage(lang, activeRole = 'all') {
  const t = COPY[lang].filmographyPage;
  const roleKeys = ['all', ...DISCIPLINES.map((d) => d.key)];
  const safeRole = roleKeys.includes(activeRole) ? activeRole : 'all';
  const queryStr = safeRole !== 'all' ? `?role=${encodeURIComponent(safeRole)}` : '';

  const mainHtml = `
    <section class="page-hero theme-light">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
        <h1 class="t-display" style="font-size: clamp(2.5rem, 6vw, 5.25rem); margin-top: 14px;">${escapeHtml(t.heading)}</h1>
        <p class="t-editorial" style="font-size: clamp(1.1rem, 1.6vw, 1.45rem); max-width: 56ch; margin: 18px 0 0;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-light" style="padding-top: 28px;">
      <div class="wrap">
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

        <div class="t-mono" style="display:flex; justify-content:space-between; margin-bottom: 24px;">
          <span>${escapeHtml(t.countLabel)}: <strong id="filmo-visible-count" class="tabular">${FILMS.length}</strong></span>
          <span>2024 — 2026</span>
        </div>

        <div class="filmo-grid-cards" id="filmo-grid-view">
          ${FILMS.map((film) => `
            <article class="filmo-card" data-disciplines="${escapeHtml(film.disciplines.join(','))}">
              <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="frame-box ratio-wide">
                ${renderResilientImg(film.poster.primary, film.poster.fallback, film.title, 'loading="lazy" width="1280" height="720"')}
              </a>
              <div class="filmo-card-meta t-mono">
                <span>${escapeHtml(film.index)} · ${escapeHtml(film.primaryRole[lang])}</span>
                <span>${escapeHtml(film.year)}</span>
              </div>
              <h2 class="filmo-card-title">
                <a href="${escapeHtml(routePath(lang, 'film', film.slug))}">${escapeHtml(film.title)}</a>
              </h2>
              <p style="margin: 0; font-size: 0.94rem;">${escapeHtml(film.logline[lang])}</p>
              ${film.award ? `<p class="t-mono" style="margin: 10px 0 0; color: var(--accent);">${escapeHtml(film.award[lang])}</p>` : ''}
              <div class="filmo-card-actions">
                <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="sec-link">${escapeHtml(COPY[lang].homeSelected.openPage)}</a>
                <button type="button" class="sec-link" data-youtube-id="${escapeHtml(film.youtubeId)}" data-film-title="${escapeHtml(film.title)}">${escapeHtml(COPY[lang].homeSelected.watchBtn)}</button>
              </div>
            </article>
          `).join('')}
        </div>

        <div class="filmo-list-table" id="filmo-list-view" hidden>
          ${FILMS.map((film) => `
            <div class="filmo-list-row" data-disciplines="${escapeHtml(film.disciplines.join(','))}">
              <span class="t-mono tabular">${escapeHtml(film.index)}</span>
              <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="t-h3" style="font-size: 1.15rem;">${escapeHtml(film.title)}</a>
              <span class="col-hide-sm" style="font-size: 0.9rem;">${escapeHtml(film.primaryRole[lang])}</span>
              <span class="t-mono tabular col-hide-sm">${escapeHtml(film.year)}</span>
              <a href="${escapeHtml(routePath(lang, 'film', film.slug))}" class="sec-link" style="text-align:right;">${escapeHtml(COPY[lang].homeSelected.openPage)}</a>
            </div>
          `).join('')}
        </div>

        <div id="filmo-empty-state" hidden style="padding: 48px 0; border-top: 1px solid var(--bg-dark); border-bottom: 1px solid var(--bg-dark);">
          <h2 class="t-h3">${escapeHtml(t.emptyTitle)}</h2>
          <p style="margin: 12px 0 24px; max-width: 56ch;">${escapeHtml(t.emptyBody)}</p>
          <a href="${escapeHtml(routePath(lang, 'contact'))}" class="btn-swiss">${escapeHtml(t.emptyCta)}</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: 'filmography',
    queryStr,
    title: `${t.title} — DP FILMS`,
    description: t.lead,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 3. INDIVIDUAL FILM DETAIL PAGE (/en/filmography/[slug] | /lt/filmografija/[slug])
// --------------------------------------------------------------------------
export function renderFilmDetailPage(lang, film) {
  const t = COPY[lang].filmDetail;
  const idx = FILMS.findIndex((f) => f.slug === film.slug);
  const prevFilm = FILMS[(idx - 1 + FILMS.length) % FILMS.length];
  const nextFilm = FILMS[(idx + 1) % FILMS.length];

  const mainHtml = `
    <section class="page-hero theme-light" style="padding-bottom: 36px;">
      <div class="wrap">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; margin-bottom:24px;">
          <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="sec-link">${escapeHtml(t.backLink)}</a>
          <span class="t-mono">${escapeHtml(film.index)} · ${escapeHtml(film.date)} · ${escapeHtml(film.location[lang])}</span>
        </div>

        <h1 class="t-display" style="font-size: clamp(2.4rem, 6.2vw, 5.5rem);">${escapeHtml(film.title)}</h1>
        <p class="t-editorial" style="font-size: clamp(1.15rem, 1.8vw, 1.55rem); max-width: 58ch; margin: 18px 0 0;">${escapeHtml(film.logline[lang])}</p>
      </div>
    </section>

    <section class="player-stage theme-dark">
      <div class="wrap">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:16px;">
          <span class="t-mono" style="color: var(--ui-muted);">${escapeHtml(film.primaryRole[lang])}</span>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="view-btn is-active" id="btn-ratio-wide" style="color:var(--bg-light); border-color:var(--line-dark);">${escapeHtml(t.ratioWide)}</button>
            <button type="button" class="view-btn" id="btn-ratio-scope" style="color:var(--bg-light); border-color:var(--line-dark);">${escapeHtml(t.ratioScope)}</button>
          </div>
        </div>

        <div class="player-frame ratio-wide" id="film-player-frame">
          <button type="button"
                  class="player-poster-btn"
                  id="film-poster-trigger"
                  data-inline-youtube="${escapeHtml(film.youtubeId)}"
                  data-film-title="${escapeHtml(film.title)}"
                  aria-label="${escapeHtml(t.playPrompt)} — ${escapeHtml(film.title)}">
            ${renderResilientImg(film.poster.primary, film.poster.fallback, film.title, 'width="1600" height="900"')}
            <span class="player-play-overlay">
              <span class="player-play-label">${escapeHtml(t.playPrompt)}</span>
            </span>
          </button>
        </div>

        <div style="display:flex; justify-content:flex-end; padding-top:14px;">
          <a href="https://www.youtube.com/watch?v=${escapeHtml(film.youtubeId)}" target="_blank" rel="noopener noreferrer" class="sec-link">${escapeHtml(t.openExternal)}</a>
        </div>
      </div>
    </section>

    <section class="band theme-light">
      <div class="wrap grid-12">
        <div class="col-1-5">
          <span class="sec-kicker">${escapeHtml(t.creditsHeading)}</span>
          <dl class="about-facts" style="border-top-color: var(--bg-dark); margin-top: 16px;">
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">${escapeHtml(t.labels.year)}</dt>
              <dd style="color: var(--bg-dark);">${escapeHtml(film.date)}</dd>
            </div>
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">${escapeHtml(t.labels.location)}</dt>
              <dd style="color: var(--bg-dark);">${escapeHtml(film.location[lang])}</dd>
            </div>
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">${escapeHtml(t.labels.roles)}</dt>
              <dd style="color: var(--bg-dark);">${escapeHtml(film.roles[lang].join(' · '))}</dd>
            </div>
            ${film.music ? `
              <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
                <dt style="color: var(--accent);">${escapeHtml(t.labels.music)}</dt>
                <dd style="color: var(--bg-dark);">${escapeHtml(film.music)}</dd>
              </div>
            ` : ''}
            ${film.award ? `
              <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
                <dt style="color: var(--accent);">${escapeHtml(t.labels.award)}</dt>
                <dd style="color: var(--bg-dark);">${escapeHtml(film.award[lang])}</dd>
              </div>
            ` : ''}
            ${film.imdbId ? `
              <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
                <dt style="color: var(--accent);">${escapeHtml(t.labels.imdb)}</dt>
                <dd style="color: var(--bg-dark);"><a href="${CREATOR.imdbUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(film.imdbId)} -></a></dd>
              </div>
            ` : ''}
          </dl>
        </div>

        <div class="col-7-12">
          <span class="sec-kicker">${escapeHtml(t.noteHeading)}</span>
          <p class="t-editorial" style="font-size: clamp(1.35rem, 2.2vw, 2rem); margin: 16px 0 0;">
            ${escapeHtml(film.editorialNote[lang])}
          </p>
        </div>
      </div>
    </section>

    ${film.stills && film.stills.length ? `
      <section class="band theme-muted">
        <div class="wrap">
          <div class="sec-head" style="border-bottom-color: var(--bg-dark);">
            <div>
              <span class="sec-kicker">Stills · ${escapeHtml(film.title)}</span>
              <h2 class="t-h2" style="margin-top: 8px;">${escapeHtml(t.stillsHeading)}</h2>
            </div>
            <span class="t-mono">01 — 0${film.stills.length}</span>
          </div>
          <div class="stills-stagger">
            ${film.stills.map((st) => `
              <figure class="${st.layout}" style="margin: 0;">
                <div class="frame-box ${st.ratio}">
                  ${renderResilientImg(st.primary, st.fallback, st.caption[lang], 'loading="lazy"')}
                </div>
                <figcaption class="t-mono" style="padding-top: 10px; border-top: 1px solid var(--bg-dark); margin-top: 10px;">
                  ${escapeHtml(st.caption[lang])}
                </figcaption>
              </figure>
            `).join('')}
          </div>
        </div>
      </section>
    ` : ''}

    <section class="band theme-light" style="padding-block: 36px;">
      <div class="wrap" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:16px;">
        <a href="${escapeHtml(routePath(lang, 'film', prevFilm.slug))}" class="btn-swiss btn-swiss-outline">
          ${escapeHtml(t.prevWork)}: ${escapeHtml(prevFilm.title)}
        </a>
        <a href="${escapeHtml(routePath(lang, 'film', nextFilm.slug))}" class="btn-swiss">
          ${escapeHtml(t.nextWork)}: ${escapeHtml(nextFilm.title)}
        </a>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: 'film',
    slug: film.slug,
    title: `${film.title} (${film.year}) — DP FILMS`,
    description: film.logline[lang],
    ogImage: film.poster.primary,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 4. PROJECTS PAGE (/en/projects | /lt/projektai)
// --------------------------------------------------------------------------
export function renderProjectsPage(lang) {
  const t = COPY[lang].projectsPage;
  const mainHtml = `
    <section class="page-hero theme-light">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
        <h1 class="t-display" style="font-size: clamp(2.5rem, 6vw, 5.25rem); margin-top: 14px;">${escapeHtml(t.heading)}</h1>
        <p class="t-editorial" style="font-size: clamp(1.1rem, 1.6vw, 1.45rem); max-width: 56ch; margin: 18px 0 0;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-light">
      <div class="wrap projects-editorial-grid">
        ${CREATIVE_PROJECTS.map((proj) => `
          <a href="${escapeHtml(routePath(lang, 'film', proj.slug))}" class="project-piece ${proj.layoutClass}">
            <div class="frame-box ${proj.ratioClass}">
              ${renderResilientImg(proj.image.primary, proj.image.fallback, proj.title[lang], 'loading="lazy"')}
            </div>
            <div class="project-caption-bar">
              <div>
                <span class="t-mono" style="color: var(--accent); margin-right: 10px;">${escapeHtml(proj.index)} · ${escapeHtml(proj.ratioLabel)}</span>
                <span class="project-caption-title">${escapeHtml(proj.title[lang])}</span>
              </div>
              <span class="t-mono">${escapeHtml(proj.meta[lang])}</span>
            </div>
          </a>
        `).join('')}
      </div>
    </section>

    <section class="band theme-accent">
      <div class="wrap grid-12" style="align-items:center;">
        <div class="col-1-8">
          <span class="sec-kicker">${escapeHtml(t.photoBannerTitle)}</span>
          <h2 class="t-h2" style="margin-top: 10px;">portfolio.dominikphotofficial.lt</h2>
          <p style="margin-top: 14px; max-width: 56ch;">${escapeHtml(t.photoBannerDesc)}</p>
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
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 5. ABOUT, AWARDS & COLLABORATION PAGES
// --------------------------------------------------------------------------
export function renderAboutPage(lang) {
  const t = COPY[lang].aboutPage;
  const h = COPY[lang].homeAbout;
  const mainHtml = `
    <section class="page-hero theme-light">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
        <h1 class="t-display" style="font-size: clamp(2.5rem, 6vw, 5.25rem); margin-top: 14px;">${escapeHtml(t.heading)}</h1>
        <p class="t-editorial" style="font-size: clamp(1.1rem, 1.6vw, 1.45rem); max-width: 58ch; margin: 18px 0 0;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-accent">
      <div class="wrap grid-12">
        <div class="col-1-5">
          <div class="frame-box ratio-portrait">
            ${renderResilientImg(CREATOR.portrait.primary, CREATOR.portrait.fallback, 'Dominik Šuškevič', 'width="1200" height="1500"')}
          </div>
        </div>
        <div class="col-6-12">
          <span class="sec-kicker">${escapeHtml(t.profileTitle)}</span>
          <blockquote class="about-quote" style="margin-top:14px;">${escapeHtml(h.quote)}</blockquote>
          <p style="max-width:60ch; color:var(--bg-light); margin:0;">${escapeHtml(h.bio)}</p>
          <dl class="about-facts">
            ${h.facts.map((fact) => `
              <div class="about-fact-row">
                <dt>${escapeHtml(fact.label)}</dt>
                <dd>${escapeHtml(fact.value)}</dd>
              </div>
            `).join('')}
          </dl>
        </div>
      </div>
    </section>

    <section class="band theme-light">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <span class="sec-kicker">2026</span>
            <h2 class="t-h2" style="margin-top: 8px;">${escapeHtml(t.awardsTitle)}</h2>
          </div>
        </div>
        <div class="filmo-list-table">
          ${AWARDS_LEDGER.map((item) => `
            <div class="filmo-list-row" style="grid-template-columns: 110px 1fr 1.2fr 1.4fr;">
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
        <div class="sec-head" style="border-bottom-color: var(--bg-dark);">
          <div>
            <span class="sec-kicker">${escapeHtml(t.collabTitle)}</span>
            <h2 class="t-h2" style="margin-top: 8px;">${escapeHtml(t.collabTitle)}</h2>
          </div>
        </div>
        <div class="grid-12">
          ${t.guarantees.map((g, i) => `
            <div class="${i % 2 === 0 ? 'col-1-6' : 'col-7-12'}" style="border-top:1px solid var(--bg-dark); padding-top:18px; margin-bottom:18px;">
              <span class="t-mono" style="color:var(--accent);">${escapeHtml(g.num)}</span>
              <h3 class="t-h3" style="margin:8px 0;">${escapeHtml(g.title)}</h3>
              <p style="margin:0;">${escapeHtml(g.desc)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang,
    pageKey: 'about',
    title: `${t.heading} — DP FILMS`,
    description: t.lead,
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 6. CONTACT & FIREBASE SUBMISSION PAGE (/en/contact | /lt/kontaktai)
// Preserves full #film-proposal-form IDs and names for Firebase integration
// --------------------------------------------------------------------------
export function renderContactPage(lang) {
  const t = COPY[lang].contactPage;
  const f = t.labels;
  const mainHtml = `
    <section class="page-hero theme-light">
      <div class="wrap">
        <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
        <h1 class="t-display" style="font-size: clamp(2.5rem, 6vw, 5.25rem); margin-top: 14px;">${escapeHtml(t.heading)}</h1>
        <p class="t-editorial" style="font-size: clamp(1.1rem, 1.6vw, 1.45rem); max-width: 58ch; margin: 18px 0 0;">${escapeHtml(t.lead)}</p>
      </div>
    </section>

    <section class="band theme-light">
      <div class="wrap grid-12">
        <div class="col-1-5">
          <span class="sec-kicker">${escapeHtml(t.channelsTitle)}</span>
          <dl class="about-facts" style="border-top-color: var(--bg-dark); margin-top: 18px;">
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">Email</dt>
              <dd style="color: var(--bg-dark);"><a href="mailto:${CREATOR.email}" style="text-decoration:underline;">${CREATOR.email}</a></dd>
            </div>
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">Telegram</dt>
              <dd style="color: var(--bg-dark);"><a href="${CREATOR.telegramUrl}" target="_blank" rel="noopener noreferrer">${CREATOR.telegramHandle} -></a></dd>
            </div>
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">Instagram</dt>
              <dd style="color: var(--bg-dark);"><a href="${CREATOR.instagramUrl}" target="_blank" rel="noopener noreferrer">${CREATOR.instagramHandle} -></a></dd>
            </div>
            <div class="about-fact-row" style="border-bottom-color: var(--line-light);">
              <dt style="color: var(--accent);">Stills</dt>
              <dd style="color: var(--bg-dark);"><a href="${CREATOR.photographyUrl}" target="_blank" rel="noopener noreferrer">portfolio.dominikphotofficial.lt -></a></dd>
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
            <div>
              <a href="${escapeHtml(routePath(lang, 'filmography'))}" class="btn-swiss">${escapeHtml(COPY[lang].nav.filmography)}</a>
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
    mainHtml
  });
}

// --------------------------------------------------------------------------
// 7. LEGAL PAGES (Privacy & Terms) + 404
// --------------------------------------------------------------------------
export function renderLegalPage(lang, kind) {
  const isPrivacy = kind === 'privacy';
  const title = isPrivacy ? COPY[lang].footer.links.privacy : COPY[lang].footer.links.terms;

  const content = isPrivacy
    ? (lang === 'lt'
      ? `
        <p>Asmens duomenis, pateiktus per <code>films.dominikphotofficial.lt</code>, valdo <strong>Dominik Šuškevič (DP.FILMS)</strong>, Lietuva (${CREATOR.email}).</p>
        <p>Renkami tik jūsų savanoriškai pateikti duomenys: vardas, šalis, pasirinkta rolė, kontaktas, žinutė ir pasirinktinis scenarijaus failas. Duomenys tvarkomi tik gavus jūsų sutikimą (BDAR 6 str. 1 d. a p.) ir saugomi „Google Firebase“ aplinkoje iki 12 mėn.</p>
      `
      : `
        <p>Personal data submitted through <code>films.dominikphotofficial.lt</code> is controlled by <strong>Dominik Šuškevič (DP.FILMS)</strong>, Lithuania (${CREATOR.email}).</p>
        <p>Only information you explicitly provide (name, location, role, preferred contact, message, and optional script files) is processed under GDPR Article 6(1)(a) to review collaboration proposals and retained in Google Firebase for up to 12 months unless erased earlier upon request.</p>
      `)
    : (lang === 'lt'
      ? `
        <p>Pateikdami scenarijų ar idėją per DP.FILMS, <strong>išlaikote 100 % autorinių ir turtinių teisių</strong> į savo originalų kūrinį. Joks projektas nepradedamas be abipusio rašytinio susitarimo.</p>
        <p>Filmas <em>Frozen Time: What If</em> pelnė I vietą studentų kategorijoje „Ąžuolyno“ tarptautiniame kino festivalyje (2026 m. balandžio 30 d.). Ši svetainė yra asmeninis portfolio ir nepriima paraiškų pačiam festivaliui.</p>
      `
      : `
        <p>Submitting a screenplay or treatment via DP.FILMS does not transfer ownership. <strong>You retain 100% copyright and moral authorship</strong> over your original creative material; production proceeds only under a mutually signed bilateral deal memo.</p>
        <p><em>Frozen Time: What If</em> won 1st place in the student category at Ąžuolynas International Film Festival (30 April 2026). This site is Dominik Šuškevič's personal portfolio and does not process festival competition entries.</p>
      `);

  return renderShell({
    lang,
    pageKey: isPrivacy ? 'privacy' : 'terms',
    title: `${title} — DP FILMS`,
    description: title,
    mainHtml: `
      <section class="page-hero theme-light">
        <div class="wrap">
          <span class="sec-kicker">DP.FILMS · 2026</span>
          <h1 class="t-display" style="font-size: clamp(2.2rem, 5vw, 4.25rem); margin-top: 14px;">${escapeHtml(title)}</h1>
        </div>
      </section>
      <section class="band theme-light">
        <div class="wrap" style="max-width: 72ch;">
          ${content}
        </div>
      </section>
    `
  });
}

export function render404Page(lang = 'en') {
  const t = COPY[lang].notFound;
  return renderShell({
    lang,
    pageKey: 'home',
    title: '404 — DP FILMS',
    description: t.body,
    mainHtml: `
      <section class="page-hero theme-light" style="min-height: 55vh; display:flex; align-items:center;">
        <div class="wrap">
          <span class="sec-kicker">${escapeHtml(t.kicker)}</span>
          <h1 class="t-display" style="font-size: clamp(2.5rem, 6vw, 5rem); margin-top: 14px;">${escapeHtml(t.heading)}</h1>
          <p style="margin: 18px 0 28px; max-width: 52ch;">${escapeHtml(t.body)}</p>
          <a href="${escapeHtml(routePath(lang, 'home'))}" class="btn-swiss">${escapeHtml(t.cta)}</a>
        </div>
      </section>
    `
  });
}
