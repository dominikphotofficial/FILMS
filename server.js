import express from 'express';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { firebaseConfig, isAuthorizedAdminEmail } from './firebase-config.js';
import {
  SITE_URL,
  FILMS,
  CREATIVE_PROJECTS,
  mergeCatalogFilms,
  mergeCmsProjects,
  findFilmBySlug
} from './catalog.js';
import { SUPPORTED_LANGS, normalizeLang, routePath } from './i18n.js';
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
  renderCollectionPage,
  renderSitemapPage,
  renderJoinProjectPage,
  renderPresentIdeaPage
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
// Admin-Only Automatic Email Translation (Server-Side @google/genai)
// Supports translating drafts (e.g. Lithuanian) into EN / LT / FR / PL.
// ==========================================================================
const geminiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
});

const TRANSLATION_LANG_NAMES = {
  en: 'English',
  lt: 'Lithuanian',
  fr: 'French',
  pl: 'Polish',
  ar: 'Arabic'
};

app.post('/api/translate-email', async (req, res) => {
  try {
    const authCheck = await verifyAdminBearer(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        error: 'Translation API key is not configured on the server.'
      });
    }

    const body = req.body || {};
    const targetLang = String(body.targetLang || '').trim().toLowerCase();
    if (!TRANSLATION_LANG_NAMES[targetLang]) {
      return res.status(400).json({
        success: false,
        error: 'Invalid targetLang. Allowed: en, lt, fr, pl, ar.'
      });
    }

    const subject = String(body.subject || '').slice(0, 250);
    const text = String(body.text || '').slice(0, 15000);
    if (!subject.trim() && !text.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Provide a subject or body text to translate.'
      });
    }

    const langName = TRANSLATION_LANG_NAMES[targetLang];
    const interaction = await geminiClient.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction: `You are a professional translator for an independent filmmaker (Dominik Šuškevič). Translate the email subject and body accurately into natural, concise, polite ${langName}. Preserve line breaks, formatting, punctuation, email addresses, URLs, personal names, film titles, and any template placeholders like {{name}}, {{role}}, {{country}}, {{proposalType}} verbatim. Return only valid JSON with keys "subject" and "text".`,
      input: JSON.stringify({ subject, text }),
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            subject: { type: 'string' },
            text: { type: 'string' }
          },
          required: ['subject', 'text']
        }
      }
    });

    const rawJson = interaction.output_text?.trim() || '';
    const parsed = JSON.parse(rawJson);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      success: true,
      targetLang,
      subject: String(parsed.subject ?? subject).slice(0, 250),
      text: String(parsed.text ?? text).slice(0, 15000)
    });
  } catch (err) {
    console.error('[Translate] Email translation error:', err);
    return res.status(502).json({
      success: false,
      error: err?.message || 'Automatic translation failed.'
    });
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
      lang: normalizeLang(body.lang),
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
// Dynamic Sitemap (5 languages: EN / LT / FR / PL / AR with hreflang alternates)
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
    { key: 'collaboration', priority: '0.8', freq: 'monthly' },
    { key: 'collaborateJoin', priority: '0.8', freq: 'monthly' },
    { key: 'collaborateIdea', priority: '0.8', freq: 'monthly' },
    { key: 'contact', priority: '0.85', freq: 'weekly' },
    { key: 'sitemap', priority: '0.5', freq: 'monthly' },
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

  const hreflangLinks = (pageKey, slug = '') => {
    const enUrl = `${SITE_URL}${routePath('en', pageKey, slug)}`;
    const links = SUPPORTED_LANGS.map((code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${SITE_URL}${routePath(code, pageKey, slug)}"/>`);
    links.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}"/>`);
    return links.join('\n');
  };

  staticPairs.forEach(({ key, priority, freq }) => {
    const altXml = hreflangLinks(key);
    SUPPORTED_LANGS.forEach((code) => {
      const loc = `${SITE_URL}${routePath(code, key)}`;
      urls.push(`  <url>
    <loc>${loc}</loc>
${altXml}
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`);
    });
  });

  films.forEach((film) => {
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
      urls.push(`  <url>
    <loc>${loc}</loc>
${altXml}
    <changefreq>monthly</changefreq>
    <priority>${prio}</priority>${videoTag}
  </url>`);
    });
  });

  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${urls.join('\n')}\n</urlset>\n`);
});

// ==========================================================================
// SSR 5-Language Routes (EN / LT / FR / PL / AR) + Static Assets
// ==========================================================================
function readJsonDataFile(filename, fallback) {
  try {
    const raw = fs.readFileSync(path.join(DATA_DIR, filename), 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

app.get(['/', '/index.html'], async (req, res) => {
  const { films, projects, profile } = await getLiveCmsState();
  res.type('html').send(renderHomePage('en', films, profile, projects));
});

const LANG_ROUTE_MAP = [
  { code: 'en', film: '/en/filmography', proj: '/en/projects', about: '/en/about', awards: '/en/awards', collab: '/en/collaboration', collabJoin: '/en/collaboration/join-project', collabIdea: '/en/collaboration/present-idea', contact: ['/en/contact', '/en/contact/', '/en/submit', '/en/submit/'], privacy: '/en/privacy', terms: '/en/terms', links: '/en/links', winter: '/en/winter', sitemap: '/en/sitemap' },
  { code: 'lt', film: '/lt/filmografija', proj: '/lt/projektai', about: '/lt/apie', awards: '/lt/apdovanojimai', collab: '/lt/bendradarbiavimas', collabJoin: '/lt/bendradarbiavimas/prisijungti', collabIdea: '/lt/bendradarbiavimas/pasiulyti-ideja', contact: ['/lt/kontaktai', '/lt/kontaktai/', '/lt/pateikti', '/lt/pateikti/'], privacy: '/lt/privatumas', terms: '/lt/salygos', links: '/lt/nuorodos', winter: '/lt/ziema', sitemap: '/lt/svetaines-zemelapis' },
  { code: 'fr', film: '/fr/filmographie', proj: '/fr/projets', about: '/fr/moi', awards: '/fr/recompenses', collab: '/fr/collaboration', collabJoin: '/fr/collaboration/rejoindre-projet', collabIdea: '/fr/collaboration/proposer-idee', contact: ['/fr/contact', '/fr/contact/'], privacy: '/fr/confidentialite', terms: '/fr/conditions', links: '/fr/liens', winter: '/fr/hiver', sitemap: '/fr/plan-du-site' },
  { code: 'pl', film: '/pl/filmografia', proj: '/pl/projekty', about: '/pl/ja', awards: '/pl/wyroznienia', collab: '/pl/wspolpraca', collabJoin: '/pl/wspolpraca/dolacz-do-projektu', collabIdea: '/pl/wspolpraca/zglos-pomysl', contact: ['/pl/kontakt', '/pl/kontakt/'], privacy: '/pl/prywatnosc', terms: '/pl/regulamin', links: '/pl/linki', winter: '/pl/zima', sitemap: '/pl/mapa-strony' },
  { code: 'ar', film: '/ar/filmography', proj: '/ar/projects', about: '/ar/about', awards: '/ar/awards', collab: '/ar/collaboration', collabJoin: '/ar/collaboration/join-project', collabIdea: '/ar/collaboration/present-idea', contact: ['/ar/contact', '/ar/contact/'], privacy: '/ar/privacy', terms: '/ar/terms', links: '/ar/links', winter: '/ar/winter', sitemap: '/ar/sitemap' }
];

LANG_ROUTE_MAP.forEach((r) => {
  app.get([`/${r.code}`, `/${r.code}/`, `/${r.code}/index.html`], async (req, res) => {
    const { films, projects, profile } = await getLiveCmsState();
    res.type('html').send(renderHomePage(r.code, films, profile, projects));
  });

  app.get([r.film, `${r.film}/`], async (req, res) => {
    const { films, profile } = await getLiveCmsState();
    res.type('html').send(renderFilmographyPage(r.code, String(req.query.role || 'all'), films, profile, String(req.query.year || 'all'), String(req.query.genre || 'all')));
  });

  app.get(`${r.film}/:slug`, async (req, res) => {
    const { films, profile } = await getLiveCmsState();
    const film = findFilmBySlug(req.params.slug, films);
    if (!film) return res.status(404).type('html').send(render404Page(r.code, profile));
    if (req.params.slug !== film.slug) {
      return res.redirect(301, `${r.film}/${film.slug}`);
    }
    return res.type('html').send(renderFilmDetailPage(r.code, film, films, profile));
  });

  app.get([r.proj, `${r.proj}/`], async (req, res) => {
    const { projects, profile } = await getLiveCmsState();
    res.type('html').send(renderProjectsPage(r.code, profile, projects));
  });

  app.get([r.about, `${r.about}/`], async (req, res) => {
    const { profile } = await getLiveCmsState();
    res.type('html').send(renderAboutPage(r.code, profile, 'about'));
  });

  app.get([r.awards, `${r.awards}/`], async (req, res) => {
    const { profile } = await getLiveCmsState();
    res.type('html').send(renderAboutPage(r.code, profile, 'awards'));
  });

  app.get([r.collab, `${r.collab}/`], async (req, res) => {
    const { profile } = await getLiveCmsState();
    res.type('html').send(renderAboutPage(r.code, profile, 'collaboration'));
  });

  app.get([r.collabJoin, `${r.collabJoin}/`], async (req, res) => {
    const { profile } = await getLiveCmsState();
    res.type('html').send(renderJoinProjectPage(r.code, profile));
  });

  app.get([r.collabIdea, `${r.collabIdea}/`], async (req, res) => {
    const { profile } = await getLiveCmsState();
    res.type('html').send(renderPresentIdeaPage(r.code, profile));
  });

  app.get(r.contact, async (req, res) => {
    const { profile } = await getLiveCmsState();
    res.type('html').send(renderContactPage(r.code, profile));
  });

  app.get([r.privacy, `${r.privacy}/`], async (req, res) => {
    const { profile } = await getLiveCmsState();
    res.type('html').send(renderLegalPage(r.code, 'privacy', profile));
  });

  app.get([r.terms, `${r.terms}/`], async (req, res) => {
    const { profile } = await getLiveCmsState();
    res.type('html').send(renderLegalPage(r.code, 'terms', profile));
  });

  app.get([r.links, `${r.links}/`], async (req, res) => {
    const { profile } = await getLiveCmsState();
    const posts = readJsonDataFile('instagram-posts.json', []);
    res.type('html').send(renderLinksPage(r.code, posts, profile));
  });

  app.get([r.winter, `${r.winter}/`], async (req, res) => {
    const { films, profile } = await getLiveCmsState();
    const collections = readJsonDataFile('collections.json', []);
    const winterCol = collections.find((c) => c.id === 'winter');
    if (!winterCol) return res.status(404).type('html').send(render404Page(r.code, profile));
    return res.type('html').send(renderCollectionPage(r.code, winterCol, films, profile));
  });

  app.get([r.sitemap, `${r.sitemap}/`], async (req, res) => {
    const { films, profile } = await getLiveCmsState();
    res.type('html').send(renderSitemapPage(r.code, films, profile));
  });
});

app.get(['/links', '/links/'], (req, res) => {
  const qIndex = req.originalUrl.indexOf('?');
  const qs = qIndex >= 0 ? req.originalUrl.slice(qIndex) : '';
  res.redirect(301, `/en/links/${qs}`);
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

// Branded 404 handler (detects EN / LT / FR / PL / AR prefix)
app.use(async (req, res) => {
  const firstSeg = (req.path.split('/')[1] || '').toLowerCase();
  const errLang = SUPPORTED_LANGS.includes(firstSeg) ? firstSeg : 'en';
  res.status(404).type('html').send(render404Page(errLang));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
