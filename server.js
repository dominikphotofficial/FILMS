import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

// Body parsers with high limit for document & PDF uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// File storage directory for persistent submissions
const DATA_DIR = path.join(__dirname, 'data');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');
const TEAM_FILE = path.join(DATA_DIR, 'team.json');
const PROFILE_FILE = path.join(DATA_DIR, 'profile.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure submissions file exists with valid JSON array
if (!fs.existsSync(SUBMISSIONS_FILE)) {
  fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify([], null, 2), 'utf-8');
}

const DEFAULT_TEAM = [
  {
    id: 'team_owner',
    name: 'Dominik Šuškevič',
    email: 'dominikphotofficial.lt@gmail.com',
    role: 'Director & Cinematographer',
    permission: 'Owner / Full Admin',
    status: 'Active',
    addedAt: new Date().toISOString()
  }
];

if (!fs.existsSync(TEAM_FILE)) {
  fs.writeFileSync(TEAM_FILE, JSON.stringify(DEFAULT_TEAM, null, 2), 'utf-8');
}

function getTeam() {
  try {
    const raw = fs.readFileSync(TEAM_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_TEAM;
  }
}

function saveTeam(list) {
  try {
    fs.writeFileSync(TEAM_FILE, JSON.stringify(list, null, 2), 'utf-8');
    return true;
  } catch (e) {
    return false;
  }
}

const DEFAULT_PROFILE = {
  name: 'Dominik Šuškevič',
  email: 'dominikphotofficial.lt@gmail.com',
  title: 'Filmmaker & Photographer',
  publicContactEmail: 'info@dominikphotofficial.lt',
  updatedAt: new Date().toISOString()
};

if (!fs.existsSync(PROFILE_FILE)) {
  fs.writeFileSync(PROFILE_FILE, JSON.stringify(DEFAULT_PROFILE, null, 2), 'utf-8');
}

function getProfile() {
  try {
    const raw = fs.readFileSync(PROFILE_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_PROFILE;
  }
}

function saveProfile(prof) {
  try {
    fs.writeFileSync(PROFILE_FILE, JSON.stringify(prof, null, 2), 'utf-8');
    return true;
  } catch (e) {
    return false;
  }
}

// Helper to safely read submissions
function getSubmissions() {
  try {
    const raw = fs.readFileSync(SUBMISSIONS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading submissions file:', e);
    return [];
  }
}

// Helper to safely write submissions
function saveSubmissions(list) {
  try {
    fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(list, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.error('Error saving submissions file:', e);
    return false;
  }
}

// ==========================================================================
// API Endpoints
// ==========================================================================

// 1. Submit Proposal (Fail-proof endpoint for client fallback)
app.post('/api/submit-proposal', (req, res) => {
  try {
    const body = req.body || {};
    const {
      name,
      country,
      role,
      type,
      contactType,
      handle,
      contact,
      message,
      status,
      unread,
      notes,
      lang,
      fileName,
      fileSizeBytes,
      fileMimeType,
      fileUrl,
      fileDataUrl,
      storageMethod,
      storagePath
    } = body;

    if (!name || !message || (!handle && !contact)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields (name, handle, message)'
      });
    }

    const submissions = getSubmissions();
    const newId = `sub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newSubmission = {
      id: newId,
      name: String(name).trim(),
      country: country || 'Global',
      role: role || 'Other',
      type: type || 'Join the Film Team',
      contactType: contactType || 'Email',
      handle: String(handle || contact).trim(),
      contact: contact || `${contactType}: ${handle}`,
      message: String(message).trim(),
      status: status || 'new',
      unread: unread !== false,
      notes: notes || '',
      lang: lang || 'en',
      fileName: fileName || null,
      fileSizeBytes: fileSizeBytes || null,
      fileMimeType: fileMimeType || null,
      fileUrl: fileUrl || null,
      fileDataUrl: fileDataUrl || null,
      storageMethod: storageMethod || (fileDataUrl ? 'server_base64' : 'server_meta'),
      storagePath: storagePath || null,
      firestoreError: body.firestoreError || null,
      emailNotificationQueued: body.emailNotificationQueued !== undefined ? Boolean(body.emailNotificationQueued) : null,
      createdAtIso: new Date().toISOString(),
      createdAt: {
        seconds: Math.floor(Date.now() / 1000),
        nanoseconds: 0
      }
    };

    submissions.unshift(newSubmission);
    saveSubmissions(submissions);

    console.log(`[API] New proposal received from ${name} (${contactType}: ${handle}) - ID: ${newId}`);
    if (body.firestoreError) {
      console.warn(`[API] Proposal ${newId} saved via fallback after Firestore error: ${body.firestoreError} (Trigger Email NOT queued)`);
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

// 2. Admin Login (Direct Passcode & Email Authentication)
app.post('/api/admin/login', (req, res) => {
  try {
    const { passcode, email, password } = req.body || {};

    const validPasscodes = [
      'dominik2026',
      'DominikAdmin2026!',
      'dp2026',
      'dominikphotofficial',
      process.env.ADMIN_PASSCODE
    ].filter(Boolean);

    let isAuthorized = false;

    // Check passcode
    if (passcode && validPasscodes.includes(String(passcode).trim())) {
      isAuthorized = true;
    }

    // Check email credentials
    if (email && String(email).trim().toLowerCase() === 'dominikphotofficial.lt@gmail.com') {
      if (password && (password === 'dominik2026' || validPasscodes.includes(password))) {
        isAuthorized = true;
      }
    }

    if (isAuthorized) {
      return res.status(200).json({
        success: true,
        email: 'dominikphotofficial.lt@gmail.com',
        token: `dp_adm_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        message: 'Admin authorization successful'
      });
    }

    return res.status(401).json({
      success: false,
      error: 'Neteisingas administratoriaus slaptažodis arba el. paštas.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Login error' });
  }
});

// 3. Admin Get Submissions
app.get('/api/admin/submissions', (req, res) => {
  try {
    const submissions = getSubmissions();
    return res.status(200).json({
      success: true,
      submissions
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Error loading submissions' });
  }
});

// 4. Admin Update Submission (Status / Read / Archive)
app.patch('/api/admin/submissions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body || {};
    const submissions = getSubmissions();
    const idx = submissions.findIndex(s => s.id === id);

    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Submission not found' });
    }

    submissions[idx] = { ...submissions[idx], ...updates, updatedAtIso: new Date().toISOString() };
    saveSubmissions(submissions);

    return res.status(200).json({ success: true, submission: submissions[idx] });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Error updating submission' });
  }
});

// 5. Admin Delete Submission
app.delete('/api/admin/submissions/:id', (req, res) => {
  try {
    const { id } = req.params;
    let submissions = getSubmissions();
    const beforeCount = submissions.length;
    submissions = submissions.filter(s => s.id !== id);

    if (submissions.length === beforeCount) {
      return res.status(404).json({ success: false, error: 'Submission not found' });
    }

    saveSubmissions(submissions);
    return res.status(200).json({ success: true, message: 'Submission deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Error deleting submission' });
  }
});

// 6. Admin Get Team Members
app.get('/api/admin/team', (req, res) => {
  try {
    const team = getTeam();
    return res.status(200).json({ success: true, team });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch team' });
  }
});

// 7. Admin Add/Update Team Member
app.post('/api/admin/team', (req, res) => {
  try {
    const { id, name, email, role, permission, status } = req.body || {};
    if (!email || !name) {
      return res.status(400).json({ success: false, error: 'Name and email are required' });
    }

    const team = getTeam();
    if (id) {
      const idx = team.findIndex(m => m.id === id);
      if (idx !== -1) {
        team[idx] = {
          ...team[idx],
          name: String(name).trim(),
          email: String(email).trim().toLowerCase(),
          role: role || 'Collaborator',
          permission: permission || 'Read & Review',
          status: status || 'Active',
          updatedAt: new Date().toISOString()
        };
        saveTeam(team);
        return res.status(200).json({ success: true, member: team[idx] });
      }
    }

    // New member
    const newMember = {
      id: `member_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      role: role || 'Collaborator',
      permission: permission || 'Read & Review',
      status: status || 'Active',
      addedAt: new Date().toISOString()
    };

    team.push(newMember);
    saveTeam(team);
    return res.status(201).json({ success: true, member: newMember });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Error adding team member' });
  }
});

// 8. Admin Delete Team Member
app.delete('/api/admin/team/:id', (req, res) => {
  try {
    const { id } = req.params;
    if (id === 'team_owner') {
      return res.status(400).json({ success: false, error: 'Cannot remove primary owner' });
    }
    let team = getTeam();
    team = team.filter(m => m.id !== id);
    saveTeam(team);
    return res.status(200).json({ success: true, message: 'Member removed' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Error removing team member' });
  }
});

// 9. Admin Get Profile
app.get('/api/admin/profile', (req, res) => {
  try {
    const profile = getProfile();
    return res.status(200).json({ success: true, profile });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch profile' });
  }
});

// 10. Admin Update Profile
app.post('/api/admin/profile', (req, res) => {
  try {
    const current = getProfile();
    const updates = req.body || {};
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    saveProfile(updated);
    return res.status(200).json({ success: true, profile: updated });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to update profile' });
  }
});

// ==========================================================================
// SSR Bilingual Routes (Swiss Kinetic Index) + Static Assets
// ==========================================================================

import { findFilmBySlug } from './src/catalog.js';
import {
  renderHomePage,
  renderFilmographyPage,
  renderFilmDetailPage,
  renderProjectsPage,
  renderAboutPage,
  renderContactPage,
  renderLegalPage,
  render404Page
} from './src/render.js';

// Root / redirects to /en (per Bilingual Architecture Spec)
app.get(['/', '/index.html'], (req, res) => {
  res.redirect(302, '/en');
});

// Homepages
app.get(['/en', '/en/', '/en/index.html'], (req, res) => {
  res.type('html').send(renderHomePage('en'));
});
app.get(['/lt', '/lt/', '/lt/index.html'], (req, res) => {
  res.type('html').send(renderHomePage('lt'));
});

// Filmography Index (?role= supported server-side & client-side)
app.get(['/en/filmography', '/en/filmography/'], (req, res) => {
  res.type('html').send(renderFilmographyPage('en', String(req.query.role || 'all')));
});
app.get(['/lt/filmografija', '/lt/filmografija/'], (req, res) => {
  res.type('html').send(renderFilmographyPage('lt', String(req.query.role || 'all')));
});

// Individual Film Detail Pages (/filmography/[slug] & /filmografija/[slug])
app.get('/en/filmography/:slug', (req, res) => {
  const film = findFilmBySlug(req.params.slug);
  if (!film) return res.status(404).type('html').send(render404Page('en'));
  if (req.params.slug !== film.slug) {
    return res.redirect(301, `/en/filmography/${film.slug}`);
  }
  return res.type('html').send(renderFilmDetailPage('en', film));
});
app.get('/lt/filmografija/:slug', (req, res) => {
  const film = findFilmBySlug(req.params.slug);
  if (!film) return res.status(404).type('html').send(render404Page('lt'));
  if (req.params.slug !== film.slug) {
    return res.redirect(301, `/lt/filmografija/${film.slug}`);
  }
  return res.type('html').send(renderFilmDetailPage('lt', film));
});

// Creative Projects
app.get(['/en/projects', '/en/projects/'], (req, res) => {
  res.type('html').send(renderProjectsPage('en'));
});
app.get(['/lt/projektai', '/lt/projektai/'], (req, res) => {
  res.type('html').send(renderProjectsPage('lt'));
});

// About, Awards, Collaboration
app.get(['/en/about', '/en/about/', '/en/awards', '/en/awards/', '/en/collaboration', '/en/collaboration/'], (req, res) => {
  res.type('html').send(renderAboutPage('en'));
});
app.get(['/lt/apie', '/lt/apie/', '/lt/apdovanojimai', '/lt/apdovanojimai/', '/lt/bendradarbiavimas', '/lt/bendradarbiavimas/'], (req, res) => {
  res.type('html').send(renderAboutPage('lt'));
});

// Contact & Team Application
app.get(['/en/contact', '/en/contact/', '/en/submit', '/en/submit/'], (req, res) => {
  res.type('html').send(renderContactPage('en'));
});
app.get(['/lt/kontaktai', '/lt/kontaktai/', '/lt/pateikti', '/lt/pateikti/'], (req, res) => {
  res.type('html').send(renderContactPage('lt'));
});

// Privacy & Terms
app.get(['/en/privacy', '/en/privacy/'], (req, res) => {
  res.type('html').send(renderLegalPage('en', 'privacy'));
});
app.get(['/lt/privatumas', '/lt/privatumas/'], (req, res) => {
  res.type('html').send(renderLegalPage('lt', 'privacy'));
});
app.get(['/en/terms', '/en/terms/'], (req, res) => {
  res.type('html').send(renderLegalPage('en', 'terms'));
});
app.get(['/lt/salygos', '/lt/salygos/'], (req, res) => {
  res.type('html').send(renderLegalPage('lt', 'terms'));
});

// Legacy .html & shorthand redirects (preserve existing bookmarks & external links)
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
    res.redirect(301, toPath);
  });
});

// Admin Portal
app.get('/admin/', (req, res) => {
  res.redirect(301, '/admin.html');
});
app.get(['/admin', '/admin.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Static assets (CSS, JS, local hero images, SVG logo, etc.)
app.use(express.static(__dirname, { index: false }));

// Branded 404 handler
app.use((req, res) => {
  const isLt = req.path.startsWith('/lt');
  res.status(404).type('html').send(render404Page(isLt ? 'lt' : 'en'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
