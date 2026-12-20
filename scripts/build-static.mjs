import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { FILMS, CREATIVE_PROJECTS, SITE_URL } from '../catalog.js';
import {
  renderHomePage,
  renderFilmographyPage,
  renderFilmDetailPage,
  renderProjectsPage,
  renderAboutPage,
  renderJoinProjectPage,
  renderPresentIdeaPage,
  renderContactPage,
  renderLegalPage,
  render404Page,
  renderLinksPage,
  renderCollectionPage,
  renderSitemapPage
} from '../render.js';
import { SUPPORTED_LANGS, routePath } from '../i18n.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function writeHtmlFile(relPath, html) {
  const fullPath = path.join(ROOT_DIR, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf-8');
}

function renderRedirectPage(targetPath, title) {
  const abs = `${SITE_URL}${targetPath}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — Dominik Šuškevič</title>
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0;url=${targetPath}">
  <link rel="canonical" href="${abs}">
  <link rel="icon" href="/favicon.ico?v=4" sizes="any">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png?v=4">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png?v=4">
  <link rel="stylesheet" href="/style.css?v=4">
</head>
<body class="theme-dark">
  <main class="wrap" style="padding-block: 64px;">
    <p class="t-mono">Redirecting to <a id="redirect-link" href="${targetPath}" style="text-decoration: underline;">${targetPath}</a>...</p>
  </main>
  <script>
    (function () {
      var target = ${JSON.stringify(targetPath)} + (window.location.search || '') + (window.location.hash || '');
      var link = document.getElementById('redirect-link');
      if (link) link.href = target;
      window.location.replace(target);
    })();
  </script>
</body>
</html>
`;
}

const instagramPosts = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'instagram-posts.json'), 'utf-8'));
const collections = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'collections.json'), 'utf-8'));
const winterCollection = collections.find((c) => c.id === 'winter');

const trimSlash = (p) => p.replace(/^\/+|\/+$/g, '');

// 1. Generate complete 4-language static HTML (EN / LT / FR / PL)
writeHtmlFile('.nojekyll', '');

SUPPORTED_LANGS.forEach((lang) => {
  const homeHtml = renderHomePage(lang, FILMS, null, CREATIVE_PROJECTS);
  const filmoHtml = renderFilmographyPage(lang, 'all', FILMS, null);
  const projectsHtml = renderProjectsPage(lang, null, CREATIVE_PROJECTS);
  const aboutHtml = renderAboutPage(lang, null, 'about');
  const awardsHtml = renderAboutPage(lang, null, 'awards');
  const collabHtml = renderAboutPage(lang, null, 'collaboration');
  const collabJoinHtml = renderJoinProjectPage(lang, null);
  const collabIdeaHtml = renderPresentIdeaPage(lang, null);
  const contactHtml = renderContactPage(lang, null);
  const privacyHtml = renderLegalPage(lang, 'privacy', null);
  const termsHtml = renderLegalPage(lang, 'terms', null);
  const linksHtml = renderLinksPage(lang, instagramPosts, null);
  const winterHtml = winterCollection ? renderCollectionPage(lang, winterCollection, FILMS, null) : '';
  const sitemapHtml = renderSitemapPage(lang, FILMS, null);

  if (lang === 'en') {
    writeHtmlFile('index.html', homeHtml);
  }
  writeHtmlFile(`${lang}/index.html`, homeHtml);

  const pages = [
    ['filmography', filmoHtml],
    ['projects', projectsHtml],
    ['about', aboutHtml],
    ['awards', awardsHtml],
    ['collaboration', collabHtml],
    ['collaborateJoin', collabJoinHtml],
    ['collaborateIdea', collabIdeaHtml],
    ['contact', contactHtml],
    ['privacy', privacyHtml],
    ['terms', termsHtml],
    ['links', linksHtml],
    ['sitemap', sitemapHtml]
  ];
  if (winterHtml) {
    pages.push(['winter', winterHtml]);
  }

  pages.forEach(([key, html]) => {
    const seg = trimSlash(routePath(lang, key));
    writeHtmlFile(`${seg}/index.html`, html);
    if (key !== 'links' && key !== 'winter') {
      writeHtmlFile(`${seg}.html`, html);
    }
  });

  FILMS.forEach((film) => {
    const filmHtml = renderFilmDetailPage(lang, film, FILMS, null);
    const seg = trimSlash(routePath(lang, 'film', film.slug));
    writeHtmlFile(`${seg}/index.html`, filmHtml);
    writeHtmlFile(`${seg}.html`, filmHtml);
  });
});

// Legacy root & EN/LT .html mirrors
const enHome = renderHomePage('en', FILMS, null, CREATIVE_PROJECTS);
const enFilmo = renderFilmographyPage('en', 'all', FILMS, null);
const enAbout = renderAboutPage('en', null, 'about');
const enAwards = renderAboutPage('en', null, 'awards');
const enContact = renderContactPage('en', null);
const enPrivacy = renderLegalPage('en', 'privacy', null);
const enTerms = renderLegalPage('en', 'terms', null);
const enFrozen = renderFilmDetailPage('en', FILMS[0], FILMS, null);
const ltFrozen = renderFilmDetailPage('lt', FILMS[0], FILMS, null);
const ltAbout = renderAboutPage('lt', null, 'about');
const ltAwards = renderAboutPage('lt', null, 'awards');
const ltContact = renderContactPage('lt', null);
const ltPrivacy = renderLegalPage('lt', 'privacy', null);
const ltTerms = renderLegalPage('lt', 'terms', null);
const ltFilmo = renderFilmographyPage('lt', 'all', FILMS, null);

void enHome;
writeHtmlFile('links/index.html', renderRedirectPage('/en/links/', 'Links'));
writeHtmlFile('en/films.html', enFilmo);
writeHtmlFile('en/services.html', enAbout);
writeHtmlFile('en/submit.html', enContact);
writeHtmlFile('en/frozen-time.html', enFrozen);
writeHtmlFile('lt/films.html', ltFilmo);
writeHtmlFile('lt/about.html', ltAbout);
writeHtmlFile('lt/services.html', ltAbout);
writeHtmlFile('lt/awards.html', ltAwards);
writeHtmlFile('lt/contact.html', ltContact);
writeHtmlFile('lt/submit.html', ltContact);
writeHtmlFile('lt/privacy.html', ltPrivacy);
writeHtmlFile('lt/terms.html', ltTerms);
writeHtmlFile('lt/frozen-time.html', ltFrozen);

// 2. Branded root 404
writeHtmlFile('404.html', render404Page('en', null));

// 3. Full HTML aliases for legacy root flat .html entry points
writeHtmlFile('films.html', enFilmo);
writeHtmlFile('frozen-time.html', enFrozen);
writeHtmlFile('about.html', enAbout);
writeHtmlFile('awards.html', enAwards);
writeHtmlFile('services.html', enAbout);
writeHtmlFile('contact.html', enContact);
writeHtmlFile('submit.html', enContact);
writeHtmlFile('privacy.html', enPrivacy);
writeHtmlFile('terms.html', enTerms);

// 4. Static sitemap.xml (4 languages: EN / LT / FR / PL with hreflang alternates)
const escapeXml = (s) => String(s || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const sitemapPairs = [
  { key: 'home', priority: '1.0', freq: 'weekly' },
  { key: 'filmography', priority: '0.9', freq: 'weekly' },
  { key: 'winter', priority: '0.85', freq: 'monthly' },
  { key: 'projects', priority: '0.85', freq: 'monthly' },
  { key: 'about', priority: '0.85', freq: 'monthly' },
  { key: 'awards', priority: '0.75', freq: 'monthly' },
  { key: 'collaboration', priority: '0.8', freq: 'monthly' },
  { key: 'collaborateJoin', priority: '0.8', freq: 'monthly' },
  { key: 'collaborateIdea', priority: '0.8', freq: 'monthly' },
  { key: 'contact', priority: '0.85', freq: 'weekly' },
  { key: 'sitemap', priority: '0.5', freq: 'monthly' },
  { key: 'privacy', priority: '0.4', freq: 'monthly' },
  { key: 'terms', priority: '0.4', freq: 'monthly' }
];

const hreflangLinks = (pageKey, slug = '') => {
  const enUrl = `${SITE_URL}${routePath('en', pageKey, slug)}`;
  const links = SUPPORTED_LANGS.map((code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${SITE_URL}${routePath(code, pageKey, slug)}"/>`);
  links.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}"/>`);
  return links.join('\n');
};

const sitemapUrls = [];
sitemapPairs.forEach(({ key, priority, freq }) => {
  const altXml = hreflangLinks(key);
  SUPPORTED_LANGS.forEach((code) => {
    const loc = `${SITE_URL}${routePath(code, key)}`;
    sitemapUrls.push(`  <url>
    <loc>${loc}</loc>
${altXml}
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`);
  });
});

FILMS.forEach((film) => {
  const prio = film.slug === 'frozen-time-what-if' ? '0.9' : '0.8';
  const thumb = film.slug === 'frozen-time-what-if'
    ? `${SITE_URL}/assets/og/frozen-time-what-if-og.jpg`
    : (film.poster?.primary?.startsWith('http') ? film.poster.primary : `${SITE_URL}${film.poster?.primary || '/assets/og/dp-films-og-default.jpg'}`);
  const altXml = hreflangLinks('film', film.slug);
  SUPPORTED_LANGS.forEach((lang) => {
    const loc = `${SITE_URL}${routePath(lang, 'film', film.slug)}`;
    const desc = film.tagline?.[lang] || film.story?.[lang] || `${film.title} (${film.year}) — ${film.primaryRole?.[lang] || 'Short film'} by Dominik Šuškevič`;
    const videoTag = film.youtubeId
      ? `\n    <video:video>
      <video:thumbnail_loc>${escapeXml(thumb)}</video:thumbnail_loc>
      <video:title>${escapeXml(film.title)}</video:title>
      <video:description>${escapeXml(desc)}</video:description>
      <video:player_loc>https://www.youtube.com/watch?v=${encodeURIComponent(film.youtubeId)}</video:player_loc>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>`
      : '';
    sitemapUrls.push(`  <url>
    <loc>${loc}</loc>
${altXml}
    <changefreq>monthly</changefreq>
    <priority>${prio}</priority>${videoTag}
  </url>`);
  });
});

writeHtmlFile(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${sitemapUrls.join('\n')}\n</urlset>\n`
);

console.log(`Static SSG build complete: generated EN/LT/FR/PL/AR HTML routes (incl. collaboration hub & Form A/B), ${FILMS.length} films per language, HTML sitemaps, sitemap.xml, and 404.html.`);
