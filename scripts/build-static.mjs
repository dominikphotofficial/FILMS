import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { FILMS, CREATIVE_PROJECTS, SITE_URL } from '../src/catalog.js';
import {
  renderHomePage,
  renderFilmographyPage,
  renderFilmDetailPage,
  renderProjectsPage,
  renderAboutPage,
  renderContactPage,
  renderLegalPage,
  render404Page
} from '../src/render.js';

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
<body class="theme-light">
  <main class="wrap" style="padding-block: 64px;">
    <p class="t-mono">Redirecting to <a href="${targetPath}" style="text-decoration: underline;">${targetPath}</a>...</p>
  </main>
  <script>window.location.replace(${JSON.stringify(targetPath)});</script>
</body>
</html>
`;
}

// 1. Canonical EN & LT directory pages (SSG parity with Express SSR)
writeHtmlFile('en/index.html', renderHomePage('en', FILMS, null, CREATIVE_PROJECTS));
writeHtmlFile('lt/index.html', renderHomePage('lt', FILMS, null, CREATIVE_PROJECTS));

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

// 2. Branded root 404 & root index redirect
writeHtmlFile('404.html', render404Page('en', null));
writeHtmlFile('index.html', renderRedirectPage('/en/', 'DP FILMS'));

// 3. Clean redirect stubs replacing legacy static .html pages
const LEGACY_STATIC_REDIRECTS = [
  ['films.html', '/en/filmography/', 'Filmography'],
  ['about.html', '/en/about/', 'About'],
  ['awards.html', '/en/awards/', 'Awards'],
  ['services.html', '/en/collaboration/', 'Collaboration'],
  ['contact.html', '/en/contact/', 'Contact'],
  ['submit.html', '/en/contact/', 'Submit Collaboration Brief'],
  ['frozen-time.html', '/en/filmography/frozen-time-what-if/', 'Frozen Time: What If'],
  ['privacy.html', '/en/privacy/', 'Privacy Policy'],
  ['terms.html', '/en/terms/', 'Terms of Service'],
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

LEGACY_STATIC_REDIRECTS.forEach(([file, target, title]) => {
  writeHtmlFile(file, renderRedirectPage(target, title));
});

console.log(`Static SSG build complete: generated bilingual Swiss Kinetic Index pages (${FILMS.length} films) and 404.html.`);
