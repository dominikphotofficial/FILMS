import express from 'express';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { firebaseConfig, isAuthorizedAdminEmail } from './firebase-config.js';
import {
  SITE_URL,
  FILMS,
  CREATIVE_PROJECTS,
  mergeCatalogFilms,
  mergeCmsProjects,
  findFilmBySlug
} from './catalog.js';
import { routePath } from './i18n.js';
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
} from './render.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Local fallback directory for emergency /api/submit-proposal only (no read endpoints exposed)
const DATA_DIR = path.join(__dirname, 'data');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(SUBMISSIONS_FILE)) {
  fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify([], null, 2), 'utf-8');
}

function getSubmissions() {
  try {
    const raw = fs.readFileSync(SUBMISSIONS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveSubmissions(list) {
  try {
    fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(list, null, 2), 'utf-8');
    return true;
  } catch {
    return false;
  }
}

// ==========================================================================
// Public Firestore REST CMS Loader (Named DB + structuredQuery published == true)
// 30s TTL cache with instant admin revalidation via POST /api/cms/revalidate
// ==========================================================================
let cmsCache = {
  expiresAt: 0,
  films: FILMS,
  projects: CREATIVE_PROJECTS,
  profile: null
};

function clearCmsCache() {
  cmsCache.expiresAt = 0;
}

function decodeFirestoreValue(val) {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    const arr = val.arrayValue.values || [];
    return arr.map(decodeFirestoreValue).filter((x) => x !== undefined);
  }
  if ('mapValue' in val) {
    const out = {};
    const fields = val.mapValue.fields || {};
    Object.entries(fields).forEach(([k, v]) => {
      out[k] = decodeFirestoreValue(v);
    });
    return out;
  }
  return undefined;
}

function decodeFirestoreDoc(docJson) {
  const fields = docJson?.fields;
  if (!fields) return null;
  const out = {};
  Object.entries(fields).forEach(([k, v]) => {
    out[k] = decodeFirestoreValue(v);
  });
  return out;
}

let lastCmsSyncMeta = {
  lastAttemptIso: null,
  source: 'static-fallback',
  filmsStatus: null,
  projectsStatus: null,
  siteContentStatus: null,
  error: null
};

async function queryPublishedCollection(baseDocUrl, collectionId, signal, limitCount = 100) {
  const res = await fetch(`${baseDocUrl}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'published' },
            op: 'EQUAL',
            value: { booleanValue: true }
          }
        },
        limit: limitCount
      }
    })
  });
  if (!res.ok) {
    return { docs: [], status: res.status };
  }
  const entries = await res.json();
  if (!Array.isArray(entries)) {
    return { docs: [], status: res.status };
  }
  return {
    docs: entries
      .map((item) => (item?.document ? decodeFirestoreDoc(item.document) : null))
      .filter(Boolean),
    status: res.status
  };
}

async function getLiveCmsState() {
  const now = Date.now();
  if (now < cmsCache.expiresAt) {
    return {
      films: cmsCache.films,
      projects: cmsCache.projects,
      profile: cmsCache.profile
    };
  }

  let films = FILMS;
  let projects = CREATIVE_PROJECTS;
  let profile = null;
  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${encodeURIComponent(dbId)}/documents`;

  const syncMeta = {
    lastAttemptIso: new Date().toISOString(),
    source: 'static-fallback',
    filmsStatus: null,
    projectsStatus: null,
    siteContentStatus: null,
    error: null
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);

    const [filmResult, projectResult, aboutRes, brandRes, contactsRes, awardsRes] = await Promise.all([
      queryPublishedCollection(base, 'films', controller.signal, 100),
      queryPublishedCollection(base, 'projects', controller.signal, 50),
      fetch(`${base}/siteContent/about`, { signal: controller.signal }),
      fetch(`${base}/siteContent/brand`, { signal: controller.signal }),
      fetch(`${base}/siteContent/contacts`, { signal: controller.signal }),
      fetch(`${base}/siteContent/awards`, { signal: controller.signal })
    ]);
    clearTimeout(timer);

    syncMeta.filmsStatus = filmResult.status;
    syncMeta.projectsStatus = projectResult.status;
    syncMeta.siteContentStatus = aboutRes.status;

    if (filmResult.docs.length > 0) {
      films = mergeCatalogFilms(filmResult.docs);
      syncMeta.source = 'firestore';
    }

    if (projectResult.docs.length > 0) {
      projects = mergeCmsProjects(projectResult.docs);
      syncMeta.source = 'firestore';
    }

    const mergedProfile = {};
    let hasSiteContent = false;
    for (const resp of [aboutRes, brandRes, contactsRes, awardsRes]) {
      if (resp.ok) {
        const docJson = await resp.json();
        const decoded = decodeFirestoreDoc(docJson);
        if (decoded && typeof decoded === 'object') {
          Object.assign(mergedProfile, decoded);
          hasSiteContent = true;
        }
      }
    }
    if (hasSiteContent) {
      profile = mergedProfile;
      syncMeta.source = 'firestore';
    }
  } catch (err) {
    syncMeta.error = err?.message || 'Firestore REST timeout or network failure';
  }

  lastCmsSyncMeta = syncMeta;
  cmsCache = {
    expiresAt: now + 30000,
    films,
    projects,
    profile
  };

  return { films, projects, profile };
}

async function verifyAdminBearer(req) {
  const authHeader = String(req.headers.authorization || '');
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken) {
    return { ok: false, status: 401, error: 'Missing Bearer token' };
  }

  const lookupRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    }
  );

  if (!lookupRes.ok) {
    return { ok: false, status: 401, error: 'Invalid Firebase token' };
  }

  const lookupJson = await lookupRes.json();
  const user = Array.isArray(lookupJson.users) ? lookupJson.users[0] : null;
  if (!user || !user.emailVerified || !isAuthorizedAdminEmail(user.email)) {
    return { ok: false, status: 403, error: 'Unauthorized account' };
  }

  return { ok: true, user };
}

// ==========================================================================
// System Diagnostics Endpoint (Non-PII Live Infrastructure Check)
// ==========================================================================
app.get('/api/diagnostics', async (req, res) => {
  const startedAt = Date.now();
  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${encodeURIComponent(dbId)}/documents`;

  const probeEndpoint = async (url, options = {}) => {
    const t0 = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const r = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timer);
      const bodyText = await r.text();
      let statusReason = '';
      try {
        const parsed = JSON.parse(bodyText);
        const first = Array.isArray(parsed) ? parsed[0] : parsed;
        statusReason = first?.error?.status || first?.error?.message || '';
      } catch {
        statusReason = '';
      }
      return {
        ok: r.ok,
        rulesAllowRead: r.ok || r.status === 404,
        exists: r.ok,
        httpStatus: r.status,
        ms: Date.now() - t0,
        reason: statusReason
      };
    } catch (err) {
      clearTimeout(timer);
      return {
        ok: false,
        httpStatus: 0,
        ms: Date.now() - t0,
        reason: err?.message || 'Network/Timeout error'
      };
    }
  };

  const [connProbe, filmsProbe, projectsProbe, siteContentProbe] = await Promise.all([
    probeEndpoint(`${base}/test/connection`),
    probeEndpoint(`${base}:runQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'films' }],
          where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } },
          limit: 1
        }
      })
    }),
    probeEndpoint(`${base}:runQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'projects' }],
          where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } },
          limit: 1
        }
      })
    }),
    probeEndpoint(`${base}/siteContent/about`)
  ]);

  let fallbackQueueCount = 0;
  let fallbackWritable = false;
  try {
    fallbackQueueCount = getSubmissions().length;
    fs.accessSync(SUBMISSIONS_FILE, fs.constants.W_OK);
    fallbackWritable = true;
  } catch {
    fallbackWritable = false;
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    checkedAtIso: new Date().toISOString(),
    totalMs: Date.now() - startedAt,
    server: {
      nodeVersion: process.version,
      uptimeSec: Math.round(process.uptime()),
      cmsSync: lastCmsSyncMeta,
      fallbackStore: {
        writable: fallbackWritable,
        queuedCount: fallbackQueueCount
      }
    },
    firebase: {
      projectId: firebaseConfig.projectId,
      databaseId: dbId,
      authDomain: firebaseConfig.authDomain,
      storageBucket: firebaseConfig.storageBucket,
      publicRestProbes: {
        testConnection: connProbe,
        filmsPublishedQuery: filmsProbe,
        projectsPublishedQuery: projectsProbe,
        siteContentAbout: siteContentProbe
      }
    }
  });
});

// ==========================================================================
// Verified Admin CMS Cache Revalidation, Fallback Queue & Rules Bundle
// ==========================================================================
app.post('/api/cms/revalidate', async (req, res) => {
  try {
    const authCheck = await verifyAdminBearer(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }

    clearCmsCache();
    await getLiveCmsState();
    return res.status(200).json({ success: true, revalidated: true, syncMeta: lastCmsSyncMeta });
  } catch (err) {
    console.error('[CMS] Revalidate error:', err);
    return res.status(500).json({ success: false, error: 'Failed to revalidate cache' });
  }
});

app.get('/api/cms/fallback-submissions', async (req, res) => {
  try {
    const authCheck = await verifyAdminBearer(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ success: true, items: getSubmissions() });
  } catch (err) {
    console.error('[CMS] Fallback list error:', err);
    return res.status(500).json({ success: false, error: 'Failed to read fallback submissions' });
  }
});

app.delete('/api/cms/fallback-submissions/:id', async (req, res) => {
  try {
    const authCheck = await verifyAdminBearer(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }
    const targetId = String(req.params.id || '').trim();
    const list = getSubmissions();
    const next = list.filter((item) => item.id !== targetId);
    saveSubmissions(next);
    return res.status(200).json({ success: true, remaining: next.length });
  } catch (err) {
    console.error('[CMS] Fallback delete error:', err);
    return res.status(500).json({ success: false, error: 'Failed to remove fallback submission' });
  }
});

app.get('/api/cms/rules-bundle', async (req, res) => {
  try {
    const authCheck = await verifyAdminBearer(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }
    const firestoreRules = fs.existsSync(path.join(__dirname, 'firestore.rules'))
      ? fs.readFileSync(path.join(__dirname, 'firestore.rules'), 'utf-8')
      : '';
    const storageRules = fs.existsSync(path.join(__dirname, 'storage.rules'))
      ? fs.readFileSync(path.join(__dirname, 'storage.rules'), 'utf-8')
      : '';
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ success: true, firestoreRules, storageRules });
  } catch (err) {
    console.error('[CMS] Rules bundle error:', err);
    return res.status(500).json({ success: false, error: 'Failed to load rules bundle' });
  }
});

// ==========================================================================
// Public Emergency Fallback Submission Endpoint (Write-only, rate-capped)
// ==========================================================================
app.post('/api/submit-proposal', (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim().slice(0, 120);
    const handle = String(body.handle || body.contact || '').trim().slice(0, 200);
    const message = String(body.message || '').trim().slice(0, 8000);

    if (!name || !message || !handle) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields (name, handle, message)'
      });
    }

    const submissions = getSubmissions();
    const newId = `sub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newSubmission = {
      id: newId,
      name,
      country: String(body.country || 'Global').trim().slice(0, 120),
      role: String(body.role || 'Other').trim().slice(0, 80),
      category: String(body.category || 'Crew').trim().slice(0, 40),
      type: String(body.type || 'Join the Film Team').trim().slice(0, 80),
      contactType: String(body.contactType || 'Email').trim().slice(0, 40),
      handle,
      contact: String(body.contact || `${body.contactType || 'Email'}: ${handle}`).slice(0, 250),
      message,
      status: 'new',
      unread: true,
      notes: '',
      lang: body.lang === 'lt' ? 'lt' : 'en',
      fileName: body.fileName ? String(body.fileName).slice(0, 255) : null,
      fileSizeBytes: typeof body.fileSizeBytes === 'number' ? body.fileSizeBytes : null,
      fileMimeType: body.fileMimeType ? String(body.fileMimeType).slice(0, 120) : null,
      storagePath: body.storagePath ? String(body.storagePath).slice(0, 500) : null,
      emailNotificationQueued: Boolean(body.emailNotificationQueued),
      firestoreError: body.firestoreError ? String(body.firestoreError).slice(0, 400) : null,
      mailError: body.mailError ? String(body.mailError).slice(0, 400) : null,
      storageError: body.storageError ? String(body.storageError).slice(0, 400) : null,
      diagnosticStage: body.diagnosticStage ? String(body.diagnosticStage).slice(0, 80) : 'api-fallback',
      createdAtIso: new Date().toISOString()
    };

    submissions.unshift(newSubmission);
    const savedOk = saveSubmissions(submissions.slice(0, 500));
    if (!savedOk) {
      return res.status(500).json({
        success: false,
        error: 'Failed to write fallback submissions file on server'
      });
    }

    return res.status(200).json({
      success: true,
      id: newId,
      emailNotificationQueued: newSubmission.emailNotificationQueued,
      message: 'Proposal successfully recorded'
    });
  } catch (err) {
    console.error('[API] Error in /api/submit-proposal:', err);
    return res.status(500).json({
      success: false,
      error: 'Internal server error saving proposal'
    });
  }
});

// Reject all deprecated unauthenticated /api/admin/* endpoints cleanly
app.all('/api/admin/*', (req, res) => {
  res.status(410).json({
    success: false,
    error: 'Legacy admin endpoints disabled. Use Google OAuth + Firestore in /admin.html.'
  });
});

// ==========================================================================
// Dynamic Sitemap (Auto-includes all published CMS films in EN & LT)
// ==========================================================================
app.get('/sitemap.xml', async (req, res) => {
  const { films } = await getLiveCmsState();
  const staticPairs = [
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

  const urls = [];
  const escapeXml = (s) => String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

  staticPairs.forEach(({ key, priority, freq }) => {
    const enUrl = `${SITE_URL}${routePath('en', key)}`;
    const ltUrl = `${SITE_URL}${routePath('lt', key)}`;
    [enUrl, ltUrl].forEach((loc) => {
      urls.push(`  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>
    <xhtml:link rel="alternate" hreflang="lt" href="${ltUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}"/>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`);
    });
  });

  films.forEach((film) => {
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
      urls.push(`  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>
    <xhtml:link rel="alternate" hreflang="lt" href="${ltUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}"/>
    <changefreq>monthly</changefreq>
    <priority>${prio}</priority>${videoTag}
  </url>`);
    });
  });

  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${urls.join('\n')}\n</urlset>\n`);
});

// ==========================================================================
// SSR Bilingual Routes (Swiss Kinetic Index) + Static Assets
// ==========================================================================

app.get(['/', '/index.html'], async (req, res) => {
  const { films, projects, profile } = await getLiveCmsState();
  res.type('html').send(renderHomePage('en', films, profile, projects));
});

app.get(['/en', '/en/', '/en/index.html'], async (req, res) => {
  const { films, projects, profile } = await getLiveCmsState();
  res.type('html').send(renderHomePage('en', films, profile, projects));
});
app.get(['/lt', '/lt/', '/lt/index.html'], async (req, res) => {
  const { films, projects, profile } = await getLiveCmsState();
  res.type('html').send(renderHomePage('lt', films, profile, projects));
});

app.get(['/en/filmography', '/en/filmography/'], async (req, res) => {
  const { films, profile } = await getLiveCmsState();
  res.type('html').send(renderFilmographyPage('en', String(req.query.role || 'all'), films, profile, String(req.query.year || 'all'), String(req.query.genre || 'all')));
});
app.get(['/lt/filmografija', '/lt/filmografija/'], async (req, res) => {
  const { films, profile } = await getLiveCmsState();
  res.type('html').send(renderFilmographyPage('lt', String(req.query.role || 'all'), films, profile, String(req.query.year || 'all'), String(req.query.genre || 'all')));
});

app.get('/en/filmography/:slug', async (req, res) => {
  const { films, profile } = await getLiveCmsState();
  const film = findFilmBySlug(req.params.slug, films);
  if (!film) return res.status(404).type('html').send(render404Page('en', profile));
  if (req.params.slug !== film.slug) {
    return res.redirect(301, `/en/filmography/${film.slug}`);
  }
  return res.type('html').send(renderFilmDetailPage('en', film, films, profile));
});
app.get('/lt/filmografija/:slug', async (req, res) => {
  const { films, profile } = await getLiveCmsState();
  const film = findFilmBySlug(req.params.slug, films);
  if (!film) return res.status(404).type('html').send(render404Page('lt', profile));
  if (req.params.slug !== film.slug) {
    return res.redirect(301, `/lt/filmografija/${film.slug}`);
  }
  return res.type('html').send(renderFilmDetailPage('lt', film, films, profile));
});

app.get(['/en/projects', '/en/projects/'], async (req, res) => {
  const { projects, profile } = await getLiveCmsState();
  res.type('html').send(renderProjectsPage('en', profile, projects));
});
app.get(['/lt/projektai', '/lt/projektai/'], async (req, res) => {
  const { projects, profile } = await getLiveCmsState();
  res.type('html').send(renderProjectsPage('lt', profile, projects));
});

app.get(['/en/about', '/en/about/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderAboutPage('en', profile, 'about'));
});
app.get(['/en/awards', '/en/awards/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderAboutPage('en', profile, 'awards'));
});
app.get(['/en/collaboration', '/en/collaboration/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderAboutPage('en', profile, 'collaboration'));
});
app.get(['/lt/apie', '/lt/apie/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderAboutPage('lt', profile, 'about'));
});
app.get(['/lt/apdovanojimai', '/lt/apdovanojimai/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderAboutPage('lt', profile, 'awards'));
});
app.get(['/lt/bendradarbiavimas', '/lt/bendradarbiavimas/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderAboutPage('lt', profile, 'collaboration'));
});

app.get(['/en/contact', '/en/contact/', '/en/submit', '/en/submit/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderContactPage('en', profile));
});
app.get(['/lt/kontaktai', '/lt/kontaktai/', '/lt/pateikti', '/lt/pateikti/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderContactPage('lt', profile));
});

app.get(['/en/privacy', '/en/privacy/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderLegalPage('en', 'privacy', profile));
});
app.get(['/lt/privatumas', '/lt/privatumas/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderLegalPage('lt', 'privacy', profile));
});
app.get(['/en/terms', '/en/terms/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderLegalPage('en', 'terms', profile));
});
app.get(['/lt/salygos', '/lt/salygos/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  res.type('html').send(renderLegalPage('lt', 'terms', profile));
});

// Instagram Link in Bio (/links -> 301 /en/links/) & Reusable Collections (/en/winter/ | /lt/ziema/)
function readJsonDataFile(filename, fallback) {
  try {
    const raw = fs.readFileSync(path.join(DATA_DIR, filename), 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

app.get(['/links', '/links/'], (req, res) => {
  const qIndex = req.originalUrl.indexOf('?');
  const qs = qIndex >= 0 ? req.originalUrl.slice(qIndex) : '';
  res.redirect(301, `/en/links/${qs}`);
});
app.get(['/en/links', '/en/links/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  const posts = readJsonDataFile('instagram-posts.json', []);
  res.type('html').send(renderLinksPage('en', posts, profile));
});
app.get(['/lt/nuorodos', '/lt/nuorodos/'], async (req, res) => {
  const { profile } = await getLiveCmsState();
  const posts = readJsonDataFile('instagram-posts.json', []);
  res.type('html').send(renderLinksPage('lt', posts, profile));
});

app.get(['/en/winter', '/en/winter/'], async (req, res) => {
  const { films, profile } = await getLiveCmsState();
  const collections = readJsonDataFile('collections.json', []);
  const winterCol = collections.find((c) => c.id === 'winter');
  if (!winterCol) return res.status(404).type('html').send(render404Page('en', profile));
  return res.type('html').send(renderCollectionPage('en', winterCol, films, profile));
});
app.get(['/lt/ziema', '/lt/ziema/'], async (req, res) => {
  const { films, profile } = await getLiveCmsState();
  const collections = readJsonDataFile('collections.json', []);
  const winterCol = collections.find((c) => c.id === 'winter');
  if (!winterCol) return res.status(404).type('html').send(render404Page('lt', profile));
  return res.type('html').send(renderCollectionPage('lt', winterCol, films, profile));
});

// Legacy .html & shorthand redirects
const LEGACY_REDIRECTS = {
  '/filmography': '/en/filmography',
  '/films': '/en/filmography',
  '/films.html': '/en/filmography',
  '/en/films': '/en/filmography',
  '/en/films.html': '/en/filmography',
  '/lt/films': '/lt/filmografija',
  '/lt/films.html': '/lt/filmografija',
  '/frozen-time': '/en/filmography/frozen-time-what-if',
  '/frozen-time.html': '/en/filmography/frozen-time-what-if',
  '/en/frozen-time.html': '/en/filmography/frozen-time-what-if',
  '/lt/frozen-time.html': '/lt/filmografija/frozen-time-what-if',
  '/awards/frozen-time': '/en/filmography/frozen-time-what-if',
  '/awards/frozen-time.html': '/en/filmography/frozen-time-what-if',
  '/about': '/en/about',
  '/about.html': '/en/about',
  '/en/about.html': '/en/about',
  '/lt/about': '/lt/apie',
  '/lt/about.html': '/lt/apie',
  '/awards': '/en/awards',
  '/awards.html': '/en/awards',
  '/en/awards.html': '/en/awards',
  '/lt/awards': '/lt/apdovanojimai',
  '/lt/awards.html': '/lt/apdovanojimai',
  '/services': '/en/collaboration',
  '/services.html': '/en/collaboration',
  '/en/services.html': '/en/collaboration',
  '/lt/services': '/lt/bendradarbiavimas',
  '/lt/services.html': '/lt/bendradarbiavimas',
  '/contact': '/en/contact',
  '/contact.html': '/en/contact',
  '/en/contact.html': '/en/contact',
  '/lt/contact': '/lt/kontaktai',
  '/lt/contact.html': '/lt/kontaktai',
  '/submit': '/en/contact',
  '/submit.html': '/en/contact',
  '/en/submit.html': '/en/contact',
  '/lt/submit': '/lt/kontaktai',
  '/lt/submit.html': '/lt/kontaktai',
  '/privacy': '/en/privacy',
  '/privacy.html': '/en/privacy',
  '/en/privacy.html': '/en/privacy',
  '/lt/privacy': '/lt/privatumas',
  '/lt/privacy.html': '/lt/privatumas',
  '/terms': '/en/terms',
  '/terms.html': '/en/terms',
  '/en/terms.html': '/en/terms',
  '/lt/terms': '/lt/salygos',
  '/lt/terms.html': '/lt/salygos'
};

Object.entries(LEGACY_REDIRECTS).forEach(([fromPath, toPath]) => {
  app.get(fromPath, (req, res) => {
    const qIndex = req.originalUrl.indexOf('?');
    const qs = qIndex >= 0 ? req.originalUrl.slice(qIndex) : '';
    res.redirect(301, `${toPath}${qs}`);
  });
});

// Admin Portal (No caching for protected portal HTML)
app.get('/admin/', (req, res) => {
  const qIndex = req.originalUrl.indexOf('?');
  const qs = qIndex >= 0 ? req.originalUrl.slice(qIndex) : '';
  res.redirect(301, `/admin.html${qs}`);
});
app.get(['/admin', '/admin.html'], (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Block private/config/rules/server artifacts from public HTTP access
app.use([
  '/data',
  '/scripts',
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/metadata.json',
  '/.env',
  '/.env.example',
  '/firestore.rules',
  '/firestore.rules.test.ts',
  '/storage.rules',
  '/firebase.json',
  '/firebase-blueprint.json',
  '/firebase-applet-config.json',
  '/eslint.config.js',
  '/security_spec.md'
], (req, res) => {
  res.status(404).end();
});

// Long-lived immutable caching for self-hosted fonts and processed responsive media
app.use('/assets/fonts', express.static(path.join(__dirname, 'assets', 'fonts'), { maxAge: '365d', immutable: true, etag: true }));
app.use('/assets/media', express.static(path.join(__dirname, 'assets', 'media'), { maxAge: '365d', immutable: true, etag: true }));
app.use('/assets', express.static(path.join(__dirname, 'assets'), { maxAge: '7d', etag: true }));
app.use(express.static(__dirname, { index: false, maxAge: '1h', etag: true }));

// Branded 404 handler
app.use(async (req, res) => {
  const isLt = req.path.startsWith('/lt');
  res.status(404).type('html').send(render404Page(isLt ? 'lt' : 'en'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
