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
  <meta http-equiv="refresh" content="0; url=${targetPath}">
  <link rel="canonical" href="${abs}">
  <link rel="icon" type="image/svg+xml" href="/assets/dp-films-logo.svg">
  <link rel="stylesheet" href="/style.css">
</head>
<body class="theme-dark">
  <main class="wrap" style="padding-block: 64px;">
    <p class="t-mono">Redirecting to <a href="${targetPath}" style="text-decoration: underline;">${targetPath}</a>...</p>
  </main>
  <script>window.location.replace(${JSON.stringify(targetPath)});</script>
</body>
</html>
`;
}

// 1. Canonical Root, EN & LT directory pages (SSG parity with Express SSR)
const enHomeHtml = renderHomePage('en', FILMS, null, CREATIVE_PROJECTS);
const ltHomeHtml = renderHomePage('lt', FILMS, null, CREATIVE_PROJECTS);

writeHtmlFile('index.html', enHomeHtml);
writeHtmlFile('en/index.html', enHomeHtml);
writeHtmlFile('lt/index.html', ltHomeHtml);

writeHtmlFile('en/filmography/index.html', renderFilmographyPage('en', 'all', FILMS, null));
writeHtmlFile('lt/filmografija/index.html', renderFilmographyPage('lt', 'all', FILMS, null));

FILMS.forEach((film) => {
  writeHtmlFile(`en/filmography/${film.slug}/index.html`, renderFilmDetailPage('en', film, FILMS, null));
  writeHtmlFile(`lt/filmografija/${film.slug}/index.html`, renderFilmDetailPage('lt', film, FILMS, null));
});

writeHtmlFile('en/projects/index.html', renderProjectsPage('en', null, CREATIVE_PROJECTS));
writeHtmlFile('lt/projektai/index.html', renderProjectsPage('lt', null, CREATIVE_PROJECTS));

['about', 'awards', 'collaboration'].forEach((sub) => {
  writeHtmlFile(`en/${sub}/index.html`, renderAboutPage('en', null));
});
['apie', 'apdovanojimai', 'bendradarbiavimas'].forEach((sub) => {
  writeHtmlFile(`lt/${sub}/index.html`, renderAboutPage('lt', null));
});

writeHtmlFile('en/contact/index.html', renderContactPage('en', null));
writeHtmlFile('lt/kontaktai/index.html', renderContactPage('lt', null));

writeHtmlFile('en/privacy/index.html', renderLegalPage('en', 'privacy', null));
writeHtmlFile('lt/privatumas/index.html', renderLegalPage('lt', 'privacy', null));
writeHtmlFile('en/terms/index.html', renderLegalPage('en', 'terms', null));
writeHtmlFile('lt/salygos/index.html', renderLegalPage('lt', 'terms', null));

// 2. Branded root 404
writeHtmlFile('404.html', render404Page('en', null));

// 3. Full HTML aliases for legacy flat .html entry points so static hosts show real content immediately
writeHtmlFile('films.html', renderFilmographyPage('en', 'all', FILMS, null));
writeHtmlFile('frozen-time.html', renderFilmDetailPage('en', FILMS[0], FILMS, null));
writeHtmlFile('about.html', renderAboutPage('en', null));
writeHtmlFile('awards.html', renderAboutPage('en', null));
writeHtmlFile('services.html', renderAboutPage('en', null));
writeHtmlFile('contact.html', renderContactPage('en', null));
writeHtmlFile('submit.html', renderContactPage('en', null));
writeHtmlFile('privacy.html', renderLegalPage('en', 'privacy', null));
writeHtmlFile('terms.html', renderLegalPage('en', 'terms', null));

const LEGACY_SUBDIR_REDIRECTS = [
  ['en/films.html', '/en/filmography/', 'Filmography'],
  ['en/about.html', '/en/about/', 'About'],
  ['en/awards.html', '/en/awards/', 'Awards'],
  ['en/services.html', '/en/collaboration/', 'Collaboration'],
  ['en/contact.html', '/en/contact/', 'Contact'],
  ['en/submit.html', '/en/contact/', 'Submit Collaboration Brief'],
  ['en/frozen-time.html', '/en/filmography/frozen-time-what-if/', 'Frozen Time: What If'],
  ['en/privacy.html', '/en/privacy/', 'Privacy Policy'],
  ['en/terms.html', '/en/terms/', 'Terms of Service'],
  ['lt/films.html', '/lt/filmografija/', 'Filmografija'],
  ['lt/about.html', '/lt/apie/', 'Apie'],
  ['lt/awards.html', '/lt/apdovanojimai/', 'Apdovanojimai'],
  ['lt/services.html', '/lt/bendradarbiavimas/', 'Bendradarbiavimas'],
  ['lt/contact.html', '/lt/kontaktai/', 'Kontaktai'],
  ['lt/submit.html', '/lt/kontaktai/', 'Pateikti paraišką'],
  ['lt/frozen-time.html', '/lt/filmografija/frozen-time-what-if/', 'Frozen Time: What If'],
  ['lt/privacy.html', '/lt/privatumas/', 'Privatumo politika'],
  ['lt/terms.html', '/lt/salygos/', 'Naudojimo sąlygos']
];

LEGACY_SUBDIR_REDIRECTS.forEach(([file, target, title]) => {
  writeHtmlFile(file, renderRedirectPage(target, title));
});

console.log(`Static SSG build complete: generated full root index.html, legacy root pages, bilingual EN/LT routes (${FILMS.length} films), and 404.html.`);
