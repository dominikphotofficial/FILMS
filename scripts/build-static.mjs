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
  renderContactPage,
  renderLegalPage,
  render404Page,
  renderLinksPage,
  renderCollectionPage
} from '../render.js';
import { routePath } from '../i18n.js';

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
  <title>${title} — DP FILMS</title>
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0;url=${targetPath}">
  <link rel="canonical" href="${abs}">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
  <link rel="stylesheet" href="/style.css">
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

// 1. Pre-render core bilingual HTML payloads once (SSG parity with Express SSR)
const enHomeHtml = renderHomePage('en', FILMS, null, CREATIVE_PROJECTS);
const ltHomeHtml = renderHomePage('lt', FILMS, null, CREATIVE_PROJECTS);
const enFilmographyHtml = renderFilmographyPage('en', 'all', FILMS, null);
const ltFilmographyHtml = renderFilmographyPage('lt', 'all', FILMS, null);
const enProjectsHtml = renderProjectsPage('en', null, CREATIVE_PROJECTS);
const ltProjectsHtml = renderProjectsPage('lt', null, CREATIVE_PROJECTS);
const enAboutHtml = renderAboutPage('en', null, 'about');
const ltAboutHtml = renderAboutPage('lt', null, 'about');
const enAwardsHtml = renderAboutPage('en', null, 'awards');
const ltAwardsHtml = renderAboutPage('lt', null, 'awards');
const enCollabHtml = renderAboutPage('en', null, 'collaboration');
const ltCollabHtml = renderAboutPage('lt', null, 'collaboration');
const enContactHtml = renderContactPage('en', null);
const ltContactHtml = renderContactPage('lt', null);
const enPrivacyHtml = renderLegalPage('en', 'privacy', null);
const ltPrivacyHtml = renderLegalPage('lt', 'privacy', null);
const enTermsHtml = renderLegalPage('en', 'terms', null);
const ltTermsHtml = renderLegalPage('lt', 'terms', null);

const instagramPosts = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'instagram-posts.json'), 'utf-8'));
const collections = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'collections.json'), 'utf-8'));
const winterCollection = collections.find((c) => c.id === 'winter');

const enLinksHtml = renderLinksPage('en', instagramPosts, null);
const ltLinksHtml = renderLinksPage('lt', instagramPosts, null);
const enWinterHtml = winterCollection ? renderCollectionPage('en', winterCollection, FILMS, null) : '';
const ltWinterHtml = winterCollection ? renderCollectionPage('lt', winterCollection, FILMS, null) : '';

// Root & canonical language homepages
writeHtmlFile('index.html', enHomeHtml);
writeHtmlFile('en/index.html', enHomeHtml);
writeHtmlFile('lt/index.html', ltHomeHtml);
writeHtmlFile('.nojekyll', '');

// Clean directory URLs (/en/... and /lt/...) + sibling .html mirrors
writeHtmlFile('en/filmography/index.html', enFilmographyHtml);
writeHtmlFile('en/filmography.html', enFilmographyHtml);
writeHtmlFile('en/films.html', enFilmographyHtml);

writeHtmlFile('lt/filmografija/index.html', ltFilmographyHtml);
writeHtmlFile('lt/filmografija.html', ltFilmographyHtml);
writeHtmlFile('lt/films.html', ltFilmographyHtml);

FILMS.forEach((film) => {
  const enFilmHtml = renderFilmDetailPage('en', film, FILMS, null);
  const ltFilmHtml = renderFilmDetailPage('lt', film, FILMS, null);
  writeHtmlFile(`en/filmography/${film.slug}/index.html`, enFilmHtml);
  writeHtmlFile(`en/filmography/${film.slug}.html`, enFilmHtml);
  writeHtmlFile(`lt/filmografija/${film.slug}/index.html`, ltFilmHtml);
  writeHtmlFile(`lt/filmografija/${film.slug}.html`, ltFilmHtml);
});

writeHtmlFile('en/projects/index.html', enProjectsHtml);
writeHtmlFile('en/projects.html', enProjectsHtml);
writeHtmlFile('lt/projektai/index.html', ltProjectsHtml);
writeHtmlFile('lt/projektai.html', ltProjectsHtml);

writeHtmlFile('en/about/index.html', enAboutHtml);
writeHtmlFile('en/about.html', enAboutHtml);
writeHtmlFile('en/services.html', enAboutHtml);
writeHtmlFile('en/awards/index.html', enAwardsHtml);
writeHtmlFile('en/awards.html', enAwardsHtml);
writeHtmlFile('en/collaboration/index.html', enCollabHtml);
writeHtmlFile('en/collaboration.html', enCollabHtml);

writeHtmlFile('lt/apie/index.html', ltAboutHtml);
writeHtmlFile('lt/apie.html', ltAboutHtml);
writeHtmlFile('lt/about.html', ltAboutHtml);
writeHtmlFile('lt/services.html', ltAboutHtml);
writeHtmlFile('lt/apdovanojimai/index.html', ltAwardsHtml);
writeHtmlFile('lt/apdovanojimai.html', ltAwardsHtml);
writeHtmlFile('lt/awards.html', ltAwardsHtml);
writeHtmlFile('lt/bendradarbiavimas/index.html', ltCollabHtml);
writeHtmlFile('lt/bendradarbiavimas.html', ltCollabHtml);

writeHtmlFile('en/contact/index.html', enContactHtml);
writeHtmlFile('en/contact.html', enContactHtml);
writeHtmlFile('en/submit.html', enContactHtml);

writeHtmlFile('lt/kontaktai/index.html', ltContactHtml);
writeHtmlFile('lt/kontaktai.html', ltContactHtml);
writeHtmlFile('lt/contact.html', ltContactHtml);
writeHtmlFile('lt/submit.html', ltContactHtml);

writeHtmlFile('en/privacy/index.html', enPrivacyHtml);
writeHtmlFile('en/privacy.html', enPrivacyHtml);
writeHtmlFile('lt/privatumas/index.html', ltPrivacyHtml);
writeHtmlFile('lt/privatumas.html', ltPrivacyHtml);
writeHtmlFile('lt/privacy.html', ltPrivacyHtml);

writeHtmlFile('en/terms/index.html', enTermsHtml);
writeHtmlFile('en/terms.html', enTermsHtml);
writeHtmlFile('lt/salygos/index.html', ltTermsHtml);
writeHtmlFile('lt/salygos.html', ltTermsHtml);
writeHtmlFile('lt/terms.html', ltTermsHtml);

writeHtmlFile('en/frozen-time.html', renderFilmDetailPage('en', FILMS[0], FILMS, null));
writeHtmlFile('lt/frozen-time.html', renderFilmDetailPage('lt', FILMS[0], FILMS, null));

// Instagram Link in Bio (/links -> /en/links/, /lt/nuorodos/) & Collections (/en/winter/, /lt/ziema/)
writeHtmlFile('links/index.html', renderRedirectPage('/en/links/', 'Links'));
writeHtmlFile('en/links/index.html', enLinksHtml);
writeHtmlFile('lt/nuorodos/index.html', ltLinksHtml);
if (enWinterHtml && ltWinterHtml) {
  writeHtmlFile('en/winter/index.html', enWinterHtml);
  writeHtmlFile('lt/ziema/index.html', ltWinterHtml);
}

// 2. Branded root 404
writeHtmlFile('404.html', render404Page('en', null));

// 3. Full HTML aliases for legacy root flat .html entry points
writeHtmlFile('films.html', enFilmographyHtml);
writeHtmlFile('frozen-time.html', renderFilmDetailPage('en', FILMS[0], FILMS, null));
writeHtmlFile('about.html', enAboutHtml);
writeHtmlFile('awards.html', enAwardsHtml);
writeHtmlFile('services.html', enAboutHtml);
writeHtmlFile('contact.html', enContactHtml);
writeHtmlFile('submit.html', enContactHtml);
writeHtmlFile('privacy.html', enPrivacyHtml);
writeHtmlFile('terms.html', enTermsHtml);

// 4. Static sitemap.xml (parity with dynamic /sitemap.xml route)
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
  { key: 'collaboration', priority: '0.75', freq: 'monthly' },
  { key: 'contact', priority: '0.85', freq: 'weekly' },
  { key: 'privacy', priority: '0.4', freq: 'monthly' },
  { key: 'terms', priority: '0.4', freq: 'monthly' }
];

const sitemapUrls = [];
sitemapPairs.forEach(({ key, priority, freq }) => {
  const enUrl = `${SITE_URL}${routePath('en', key)}`;
  const ltUrl = `${SITE_URL}${routePath('lt', key)}`;
  [enUrl, ltUrl].forEach((loc) => {
    sitemapUrls.push(`  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>
    <xhtml:link rel="alternate" hreflang="lt" href="${ltUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}"/>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`);
  });
});

FILMS.forEach((film) => {
  const enUrl = `${SITE_URL}${routePath('en', 'film', film.slug)}`;
  const ltUrl = `${SITE_URL}${routePath('lt', 'film', film.slug)}`;
  const prio = film.slug === 'frozen-time-what-if' ? '0.9' : '0.8';
  const thumb = film.slug === 'frozen-time-what-if'
    ? `${SITE_URL}/assets/og/frozen-time-what-if-og.jpg`
    : (film.poster?.primary?.startsWith('http') ? film.poster.primary : `${SITE_URL}${film.poster?.primary || '/assets/og/dp-films-og-default.jpg'}`);
  [
    { loc: enUrl, lang: 'en' },
    { loc: ltUrl, lang: 'lt' }
  ].forEach(({ loc, lang }) => {
    const desc = film.logline?.[lang] || film.story?.[lang] || `${film.title} (${film.year}) — ${film.primaryRole?.[lang] || 'Short film'} by Dominik Šuškevič`;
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
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>
    <xhtml:link rel="alternate" hreflang="lt" href="${ltUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}"/>
    <changefreq>monthly</changefreq>
    <priority>${prio}</priority>${videoTag}
  </url>`);
  });
});

writeHtmlFile(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${sitemapUrls.join('\n')}\n</urlset>\n`
);

// Keep helper exported/referenced only if needed for non-static legacy aliases
void renderRedirectPage;

console.log(`Static SSG build complete: generated full bilingual HTML across root, EN, LT routes, ${FILMS.length} films, sitemap.xml, and 404.html.`);

