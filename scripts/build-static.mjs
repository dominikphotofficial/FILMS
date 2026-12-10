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
  render404Page
} from '../render.js';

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
  <link rel="canonical" href="${abs}">
  <link rel="icon" type="image/svg+xml" href="/assets/dp-films-logo.svg">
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
const enAboutHtml = renderAboutPage('en', null);
const ltAboutHtml = renderAboutPage('lt', null);
const enContactHtml = renderContactPage('en', null);
const ltContactHtml = renderContactPage('lt', null);
const enPrivacyHtml = renderLegalPage('en', 'privacy', null);
const ltPrivacyHtml = renderLegalPage('lt', 'privacy', null);
const enTermsHtml = renderLegalPage('en', 'terms', null);
const ltTermsHtml = renderLegalPage('lt', 'terms', null);

// Root & canonical language homepages
writeHtmlFile('index.html', enHomeHtml);
writeHtmlFile('en/index.html', enHomeHtml);
writeHtmlFile('lt/index.html', ltHomeHtml);
writeHtmlFile('.nojekyll', '');

// Clean directory URLs (/en/... and /lt/...) + sibling .html mirrors (prevents GitHub Pages 301 hops and preserves query params like ?diag=1)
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

['about', 'awards', 'collaboration', 'services'].forEach((sub) => {
  if (sub !== 'services') writeHtmlFile(`en/${sub}/index.html`, enAboutHtml);
  writeHtmlFile(`en/${sub}.html`, enAboutHtml);
});
['apie', 'apdovanojimai', 'bendradarbiavimas'].forEach((sub) => {
  writeHtmlFile(`lt/${sub}/index.html`, ltAboutHtml);
  writeHtmlFile(`lt/${sub}.html`, ltAboutHtml);
});
['about', 'awards', 'services'].forEach((sub) => {
  writeHtmlFile(`lt/${sub}.html`, ltAboutHtml);
});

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

// 2. Branded root 404
writeHtmlFile('404.html', render404Page('en', null));

// 3. Full HTML aliases for legacy root flat .html entry points
writeHtmlFile('films.html', enFilmographyHtml);
writeHtmlFile('frozen-time.html', renderFilmDetailPage('en', FILMS[0], FILMS, null));
writeHtmlFile('about.html', enAboutHtml);
writeHtmlFile('awards.html', enAboutHtml);
writeHtmlFile('services.html', enAboutHtml);
writeHtmlFile('contact.html', enContactHtml);
writeHtmlFile('submit.html', enContactHtml);
writeHtmlFile('privacy.html', enPrivacyHtml);
writeHtmlFile('terms.html', enTermsHtml);

// Keep helper exported/referenced only if needed for non-static legacy aliases
void renderRedirectPage;

console.log(`Static SSG build complete: generated full bilingual HTML across root, EN, LT routes, ${FILMS.length} films, and 404.html.`);

