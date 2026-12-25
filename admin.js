import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  initializeFirestore,
  getFirestore,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  addDoc,
  getDocs,
  where,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getStorage,
  ref as storageRefFn,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-storage.js';
import {
  firebaseConfig,
  FIRESTORE_COLLECTION,
  STORAGE_FOLDER,
  CMS_STILLS_FOLDER,
  CMS_BRAND_FOLDER,
  NOTIFICATION_EMAIL,
  TRIGGER_EMAIL_FROM,
  isAuthorizedAdminEmail,
  isAuthorizedAdminUser,
  OperationType,
  handleFirestoreError
} from './firebase-config.js';
import { FILMS, CREATIVE_PROJECTS, SELECTED_SLUGS, AWARDS_LEDGER, CREATIVE_TIMELINE, CREATOR } from './catalog.js';
import {
  defaultMailTemplates,
  renderHandlebars,
  wrapBrandedEmailHtml,
  buildAdminNotificationMail,
  EMAIL_LOGO_URL
} from './mail-templates.js';

const dbId = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
  ? firebaseConfig.firestoreDatabaseId
  : '(default)';
const fbApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
let db;
try {
  db = initializeFirestore(fbApp, { experimentalForceLongPolling: true }, dbId);
} catch {
  db = dbId !== '(default)' ? getFirestore(fbApp, dbId) : getFirestore(fbApp);
}
const auth = getAuth(fbApp);
const storage = getStorage(fbApp);

const authGate = document.getElementById('admin-auth-gate');
const authMsg = document.getElementById('auth-gate-message');
const authActions = document.getElementById('auth-gate-actions');
const workspace = document.getElementById('admin-workspace');

let connectionCheckResult = { ok: null, code: 'pending', message: 'Not checked yet' };
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    connectionCheckResult = { ok: true, code: 'ok', message: 'test/connection readable via Firestore SDK' };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (navigator.onLine !== false && msg.includes('the client is offline')) {
      try {
        const restUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${encodeURIComponent(dbId)}/documents/test/connection?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
        const probe = await fetch(restUrl, { method: 'GET' });
        if (probe.ok || probe.status === 404) {
          connectionCheckResult = { ok: true, code: 'rest-ok', message: 'Firestore REST endpoint verified' };
          return connectionCheckResult;
        }
      } catch {
        // Fall through to configuration warning below
      }
      console.error('Please check your Firebase configuration.');
    }
    connectionCheckResult = {
      ok: false,
      code: error?.code || 'error',
      message: msg
    };
  }
  return connectionCheckResult;
}

let cmsFilms = [];
let filmSearch = '';
let filmsUsingFallback = false;
let cmsProjects = [];
let projectsUsingFallback = false;
let submissions = [];
let fallbackSubmissions = [];
let selectedId = null;
let currentCategory = 'all';
let currentAppType = 'all';
let currentBox = 'todo';
let submissionsLoaded = false;
let filmsLoaded = false;
let projectsLoaded = false;
let editorialLoaded = false;
let mailLoaded = false;
let recentMail = [];
let studioOpen = false;
const SUBMISSIONS_LIMIT = 200;
let currentSearch = '';
let templatesCache = [...defaultMailTemplates];
let teamMembers = [];
let editingFilmSlug = null;
let editingProjectId = null;
let unsubscribeSubmissions = null;
let unsubscribeMail = null;
let lastDiagnosticReport = null;
let lastDiagTestIds = { subId: null, mailId: null, storagePath: null };
let rulesBundleCache = null;
let isStaticHostMode = false;
let ownerUidLock = null;

async function fetchJsonSafe(url, options = {}) {
  const res = await fetch(url, options);
  const ct = res.headers.get('content-type') || '';
  const isJson = ct.includes('application/json');
  const data = isJson ? await res.json().catch(() => null) : null;
  return { ok: res.ok && isJson, status: res.status, isJson, data };
}

const escapeHtml = (str) => String(str ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

function showBanner(type, title, body, showDiagShortcut = false) {
  const banner = document.getElementById('admin-banner');
  const titleEl = document.getElementById('admin-banner-title');
  const bodyEl = document.getElementById('admin-banner-body');
  const diagBtn = document.getElementById('admin-banner-diag');
  if (!banner || !titleEl || !bodyEl) return;

  banner.className = `admin-banner is-visible is-${type || 'warn'}`;
  clearTimeout(showBanner.timer);
  if (type === 'ok') showBanner.timer = setTimeout(hideBanner, 7000);
  titleEl.textContent = title || 'Notice';
  bodyEl.textContent = body || '';
  if (diagBtn) {
    diagBtn.style.display = showDiagShortcut ? 'inline-flex' : 'none';
  }
}

function hideBanner() {
  const banner = document.getElementById('admin-banner');
  if (banner) banner.className = 'admin-banner';
}

document.getElementById('admin-banner-close')?.addEventListener('click', hideBanner);
document.getElementById('admin-banner-diag')?.addEventListener('click', () => goTo('#system'));

function reportAdminError(err, operationType, path, hint = '') {
  let parsedMsg = err?.message || String(err);
  try {
    handleFirestoreError(auth, err, operationType, path);
  } catch (structuredErr) {
    try {
      const parsed = JSON.parse(structuredErr.message);
      parsedMsg = parsed.error || parsedMsg;
    } catch {
      parsedMsg = structuredErr.message || parsedMsg;
    }
  }
  const isPerm = String(parsedMsg).toLowerCase().includes('permission') || err?.code === 'permission-denied';
  const detail = isPerm
    ? `The database refused this action (${path}, ${operationType}). Open System and run a check.`
    : `${path} (${operationType}): ${parsedMsg}${hint ? ` — ${hint}` : ''}`;
  showBanner('error', isPerm ? 'Not allowed' : 'Something went wrong', detail, true);
  return parsedMsg;
}

function openConfirmModal(title, body, okLabel = 'Confirm') {
  return new Promise((resolve) => {
    const modal = document.getElementById('modal-confirm');
    const titleEl = document.getElementById('confirm-modal-title');
    const bodyEl = document.getElementById('confirm-modal-body');
    const okBtn = document.getElementById('confirm-modal-ok');
    const cancelBtn = document.getElementById('confirm-modal-cancel');
    if (!modal || !okBtn || !cancelBtn) {
      resolve(false);
      return;
    }
    if (titleEl) titleEl.textContent = title || 'Confirm Action';
    if (bodyEl) bodyEl.textContent = body || 'Proceed?';
    okBtn.textContent = okLabel;
    const returnTo = document.activeElement;
    modal.classList.add('open');
    cancelBtn.focus();

    const cleanup = (answer) => {
      modal.classList.remove('open');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      returnTo?.focus?.({ preventScroll: true });
      resolve(answer);
    };
    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
  });
}

// ----------------------------------------------------------------------
// NAVIGATION: every section has its own address (#inbox, #films...), so the
// phone's Back button and saved links work
// ----------------------------------------------------------------------
const ROUTES = {
  home: { view: 'home', title: 'Home' },
  inbox: { view: 'submissions', title: 'Inbox' },
  films: { view: 'films', title: 'Films' },
  services: { view: 'projects', title: 'Services' },
  about: { view: 'editorial', title: 'About & contacts' },
  email: { view: 'templates', title: 'Email' },
  system: { view: 'diagnostics', title: 'System' }
};
let currentRoute = null;

function readRoute() {
  const [key, id] = window.location.hash.replace(/^#/, '').split('/');
  return ROUTES[key] ? { key, id: id ? decodeURIComponent(id) : null } : { key: 'home', id: null };
}

function applyRoute() {
  if (!studioOpen) return;
  const { key, id } = readRoute();
  const { view, title } = ROUTES[key];
  const changed = currentRoute !== key;
  currentRoute = key;

  toggleMoreSheet(false);
  document.getElementById('adm-title').textContent = title;
  document.title = `${title} · DP FILMS Studio`;
  document.querySelectorAll('.adm-nav-item[data-view]').forEach((el) => {
    const on = el.dataset.view === view;
    el.classList.toggle('active', on);
    if (on) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  document.getElementById('btn-more')?.classList.toggle('active', ['about', 'email', 'system'].includes(key));
  document.querySelectorAll('.adm-view').forEach((el) => { el.hidden = el.id !== `view-${view}`; });

  if (changed) {
    hideBanner();
    window.scrollTo(0, 0);
    if (key === 'films') loadCmsFilms();
    if (key === 'services') loadCmsProjects();
    if (key === 'about' && !editorialLoaded) loadEditorialAndTeam();
    if (key === 'inbox') loadFallbackSubmissions();
    if (key === 'email') loadTemplates();
  }
  if (key === 'inbox') openMessageFromRoute(id);
  else document.body.classList.remove('has-message');
}

function goTo(hash) {
  if (window.location.hash === hash) applyRoute();
  else window.location.hash = hash;
}

function toggleMoreSheet(open) {
  const sheet = document.getElementById('adm-more');
  const btn = document.getElementById('btn-more');
  if (!sheet || !btn) return;
  sheet.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
}

window.addEventListener('hashchange', applyRoute);
document.getElementById('btn-more')?.addEventListener('click', () => {
  toggleMoreSheet(document.getElementById('adm-more').hidden);
});
document.getElementById('adm-more')?.addEventListener('click', (e) => {
  if (e.target.id === 'adm-more' || e.target.closest('a')) toggleMoreSheet(false);
});

document.querySelectorAll('[data-panel-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-panel-btn]').forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
    document.querySelectorAll('.adm-panel').forEach((p) => { p.hidden = p.dataset.panel !== btn.dataset.panelBtn; });
  });
});

document.querySelector('[data-quick="film"]')?.addEventListener('click', () => { goTo('#films'); openFilmModal(null); });
document.querySelector('[data-quick="service"]')?.addEventListener('click', () => { goTo('#services'); openProjectModal(null); });

// ----------------------------------------------------------------------
// DIALOGS: Escape closes, focus stays inside, edits are not lost by accident
// ----------------------------------------------------------------------
const formSnapshot = (modal) => Array.from(modal.querySelectorAll('input:not([type=file]), textarea, select'))
  .map((el) => (el.type === 'checkbox' ? el.checked : el.value)).join('\u0001');
const modalState = new Map();

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modalState.set(id, { snapshot: formSnapshot(modal), returnTo: document.activeElement });
  modal.classList.add('open');
  document.body.classList.add('modal-open');
  modal.querySelector('.admin-modal-dialog')?.scrollTo(0, 0);
  modal.querySelector('[data-close-modal], button')?.focus({ preventScroll: true });
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('open');
  if (!document.querySelector('.admin-modal-backdrop.open')) document.body.classList.remove('modal-open');
  modalState.get(id)?.returnTo?.focus?.({ preventScroll: true });
  modalState.delete(id);
}

async function requestCloseModal(id) {
  const modal = document.getElementById(id);
  const state = modalState.get(id);
  if (modal?.querySelector('form') && state && state.snapshot !== formSnapshot(modal)) {
    const leave = await openConfirmModal('Close without saving?', 'Your changes in this window will be lost.', 'Close without saving');
    if (!leave) return;
  }
  closeModal(id);
}

document.addEventListener('keydown', (e) => {
  const open = document.getElementById('modal-confirm').classList.contains('open')
    ? document.getElementById('modal-confirm')
    : document.querySelector('.admin-modal-backdrop.open');
  if (!open) {
    if (e.key === 'Escape') toggleMoreSheet(false);
    return;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    if (open.id === 'modal-confirm') document.getElementById('confirm-modal-cancel').click();
    else requestCloseModal(open.id);
  }
  if (e.key === 'Tab') {
    const items = Array.from(open.querySelectorAll('button, a[href], input, select, textarea'))
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// On phones tables turn into cards; each cell then needs its column name
const labelTableCells = (table) => {
  const heads = Array.from(table.querySelectorAll('thead th')).map((th) => th.textContent.trim());
  table.querySelectorAll('tbody tr').forEach((tr) => {
    Array.from(tr.cells).forEach((td, i) => { if (td.colSpan === 1) td.dataset.label = heads[i] || ''; });
  });
};
document.querySelectorAll('.admin-table').forEach((table) => {
  new MutationObserver(() => labelTableCells(table)).observe(table.tBodies[0], { childList: true });
});

// ----------------------------------------------------------------------
// HOME: what needs attention now
// ----------------------------------------------------------------------
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function setCount(name, value, text = String(value)) {
  document.querySelectorAll(`[data-count="${name}"]`).forEach((el) => {
    el.hidden = !value;
    el.textContent = text;
  });
}

function updateKpiStrip() {
  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  const drafts = (list) => list.filter((x) => !x.published).length;

  if (filmsLoaded) {
    set('kpi-films-count', String(cmsFilms.length));
    set('kpi-films-source', filmsUsingFallback ? 'From the built-in catalog' : (drafts(cmsFilms) ? `${drafts(cmsFilms)} hidden` : 'All published'));
  }
  if (projectsLoaded) {
    set('kpi-projects-count', String(cmsProjects.length));
    set('kpi-projects-source', projectsUsingFallback ? 'From the built-in catalog' : (drafts(cmsProjects) ? `${drafts(cmsProjects)} hidden` : 'All published'));
  }
  if (submissionsLoaded) {
    const todo = submissions.filter((s) => boxOf(s) === 'todo');
    const unread = submissions.filter((s) => s.unread).length + fallbackSubmissions.length;
    set('kpi-subs-count', String(todo.length));
    set('kpi-subs-sub', unread ? `${unread} unread` : 'Nothing unread');
    setCount('unread', unread);
    renderHomeInbox(todo);
  }
  if (mailLoaded) {
    const failed = recentMail.filter((m) => mailState(m).kind === 'fail').length;
    set('kpi-mail', failed ? String(failed) : 'OK');
    set('kpi-mail-sub', failed ? 'Not delivered. Open to see why' : (recentMail.length ? 'No failed emails' : 'No emails sent yet'));
    setCount('mail', failed, '!');
  }
}

function renderHomeInbox(todo) {
  const lead = document.getElementById('home-lead');
  const box = document.getElementById('home-inbox');
  if (lead) {
    lead.textContent = todo.length
      ? `${plural(todo.length, 'person is', 'people are')} waiting for your answer.`
      : 'Every message has been answered.';
  }
  if (!box) return;
  box.innerHTML = todo.length
    ? todo.slice(0, 5).map(messageRowHtml).join('')
    : '<p class="adm-empty">New messages from the site will appear here.</p>';
}

async function revalidateServerCache() {
  if (isStaticHostMode) return;
  try {
    const user = auth.currentUser;
    const token = user ? await user.getIdToken() : '';
    const res = await fetch('/api/cms/revalidate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });
    if (res.status === 404 || res.status === 405) {
      isStaticHostMode = true;
    }
  } catch (err) {
    console.warn('[DP FILMS CMS] Server revalidate notice:', err);
  }
}

async function uploadStillFile(file, onProgress) {
  if (!file) throw new Error('No file selected');
  if (!file.type.startsWith('image/')) throw new Error('Only image files are allowed');
  if (file.size === 0) throw new Error('Image file is empty');
  if (file.size > 15 * 1024 * 1024) throw new Error('Image must be under 15 MB');
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 140);
  const path = `${CMS_STILLS_FOLDER}/${Date.now()}_${safeName}`;
  const sRef = storageRefFn(storage, path);
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(sRef, file, { contentType: file.type });
    task.on(
      'state_changed',
      (snap) => {
        if (snap.totalBytes > 0 && onProgress) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      async () => {
        try {
          const url = await getDownloadURL(sRef);
          resolve(url);
        } catch (dlErr) {
          reject(dlErr);
        }
      }
    );
  });
}

async function uploadBrandLogoFile(file, onProgress) {
  if (!file) throw new Error('No file selected');
  const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/x-icon', 'image/vnd.microsoft.icon'];
  if (!allowed.includes(file.type)) throw new Error('Only PNG, JPEG, WEBP, or ICO brand images are allowed');
  if (file.size === 0) throw new Error('Image file is empty');
  if (file.size > 5 * 1024 * 1024) throw new Error('Brand logo must be under 5 MB');
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 140);
  const path = `${CMS_BRAND_FOLDER}/${Date.now()}_${safeName}`;
  const sRef = storageRefFn(storage, path);
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(sRef, file, { contentType: file.type });
    task.on(
      'state_changed',
      (snap) => {
        if (snap.totalBytes > 0 && onProgress) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      async () => {
        try {
          resolve(await getDownloadURL(sRef));
        } catch (dlErr) {
          reject(dlErr);
        }
      }
    );
  });
}

async function refreshOwnerUidLock(user) {
  const lockBadge = document.getElementById('admin-lock-badge');
  const lockBtn = document.getElementById('btn-lock-owner-uid');
  const homeAccess = document.getElementById('home-access');
  const show = (badge, kind, sentence, canLock) => {
    if (lockBadge) {
      lockBadge.textContent = badge;
      lockBadge.className = `diag-badge ${kind}`;
    }
    if (homeAccess) homeAccess.textContent = sentence;
    if (lockBtn) lockBtn.hidden = !canLock;
  };
  try {
    const snap = await getDoc(doc(db, 'adminConfig', 'owner'));
    if (snap.exists()) {
      ownerUidLock = snap.data();
      const matches = ownerUidLock.uid === user.uid;
      show(matches ? 'Locked to this account' : 'Another account', matches ? 'is-ok' : 'is-fail', 'Only you can open this studio. Access is locked to your account.', false);
      return { ok: matches, locked: true };
    }
    ownerUidLock = null;
    show('Not locked yet', 'is-warn', 'Only your Google account can open this studio. You can lock it further in System.', true);
    return { ok: true, locked: false };
  } catch (err) {
    // The database itself refuses this read to anyone but the owner
    if (err?.code === 'permission-denied') return { ok: false, locked: true };
    show('Could not check', 'is-warn', 'Could not check the access lock. Try Refresh.', false);
    return { ok: true, locked: false };
  }
}

document.getElementById('btn-lock-owner-uid')?.addEventListener('click', async () => {
  const user = auth.currentUser;
  if (!user || !isAuthorizedAdminUser(user)) return;
  const confirmed = await openConfirmModal(
    'Lock the studio to this account?',
    `Only ${user.email}, signed in as you are now, will be able to open the studio and read messages.`,
    'Lock'
  );
  if (!confirmed) return;
  try {
    await setDoc(doc(db, 'adminConfig', 'owner'), {
      uid: user.uid,
      email: user.email,
      lockedAt: serverTimestamp()
    });
    await refreshOwnerUidLock(user);
    showBanner('ok', 'Locked', 'The studio now opens only for this account.');
  } catch (err) {
    reportAdminError(err, OperationType.WRITE, 'adminConfig/owner');
  }
});

// ----------------------------------------------------------------------
// SIGN-IN: one owner, Google only. The page hides the studio, but what really
// protects the data is firestore.rules: the database answers nobody else.
// ----------------------------------------------------------------------
let signInNotice = '';

function showGate(message) {
  studioOpen = false;
  currentRoute = null;
  authMsg.textContent = message;
  authActions.hidden = false;
  workspace.hidden = true;
  authGate.hidden = false;
  document.body.classList.remove('has-message');
  document.title = 'DP FILMS Studio';
}

function closeStudioData() {
  [unsubscribeSubmissions, unsubscribeMail].forEach((stop) => stop?.());
  unsubscribeSubmissions = null;
  unsubscribeMail = null;
  stopThread();
}

async function refuseAccount() {
  signInNotice = 'This Google account does not have access. Choose the studio owner account.';
  await signOut(auth);
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    closeStudioData();
    showGate(signInNotice || 'Sign in with the studio owner account.');
    signInNotice = '';
    return;
  }
  if (!isAuthorizedAdminUser(user)) {
    await refuseAccount();
    return;
  }
  const lockState = await refreshOwnerUidLock(user);
  if (auth.currentUser !== user) return;
  if (!lockState.ok) {
    await refuseAccount();
    return;
  }
  authGate.hidden = true;
  workspace.hidden = false;
  document.getElementById('admin-user-email').textContent = user.email;
  studioOpen = true;
  bootDashboard();
  applyRoute();
});

document.getElementById('btn-google-signin')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  authMsg.textContent = 'Finish signing in in the Google window.';
  try {
    const remember = document.getElementById('auth-remember').checked;
    // Not awaited before the popup: phones only allow a popup inside the tap itself
    const persistence = setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await Promise.all([signInWithPopup(auth, provider), persistence]);
  } catch (err) {
    const messages = {
      'auth/popup-closed-by-user': 'The Google window was closed. Try again when you are ready.',
      'auth/cancelled-popup-request': 'The Google window was closed. Try again when you are ready.',
      'auth/popup-blocked': 'The browser blocked the Google window. Allow pop-ups for this site and try again.',
      'auth/network-request-failed': 'No connection. Check the internet and try again.',
      'auth/unauthorized-domain': `Sign-in is not enabled for ${window.location.hostname}. Add it in Firebase: Authentication, Settings, Authorized domains.`
    };
    authMsg.textContent = messages[err?.code] || `Could not sign in (${err?.code || 'unknown error'}). Try again.`;
  } finally {
    btn.disabled = false;
  }
});

document.querySelectorAll('[data-signout]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    closeStudioData();
    await signOut(auth);
    window.location.replace('/en');
  });
});

document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-close-modal');
    requestCloseModal(id);
  });
});

document.getElementById('btn-refresh-all')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  btn.textContent = 'Refreshing...';
  await Promise.all([
    loadCmsFilms(), loadCmsProjects(), loadFallbackSubmissions(), refreshOwnerUidLock(auth.currentUser),
    currentRoute === 'email' ? loadTemplates() : null
  ]);
  btn.disabled = false;
  btn.textContent = 'Refresh';
});

function bootDashboard() {
  loadCmsFilms();
  loadCmsProjects();
  loadFallbackSubmissions();
  loadTemplates();

  if (!unsubscribeSubmissions) {
    const q = query(collection(db, FIRESTORE_COLLECTION), orderBy('createdAt', 'desc'), limit(SUBMISSIONS_LIMIT));
    unsubscribeSubmissions = onSnapshot(q, (snap) => {
      const firstLoad = !submissionsLoaded;
      submissions = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      submissionsLoaded = true;
      updateCounters();
      updateKpiStrip();
      renderSubmissionsList();
      if (firstLoad && currentRoute === 'inbox') applyRoute();
    }, (err) => {
      unsubscribeSubmissions = null;
      const failed = '<p class="adm-empty">Messages could not be loaded. Try again in a minute.</p>';
      document.getElementById('submissions-list').innerHTML = failed;
      document.getElementById('home-inbox').innerHTML = failed;
      document.getElementById('home-lead').textContent = 'Messages could not be loaded.';
      reportAdminError(err, OperationType.LIST, FIRESTORE_COLLECTION);
    });
  }
  if (!unsubscribeMail) {
    unsubscribeMail = onSnapshot(query(collection(db, 'mail'), orderBy('createdAt', 'desc'), limit(50)), (snap) => {
      recentMail = snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }));
      mailLoaded = true;
      updateKpiStrip();
      renderMailQueue();
    }, (err) => {
      unsubscribeMail = null;
      document.getElementById('mail-queue-tbody').innerHTML = '<tr><td colspan="4">Emails could not be loaded.</td></tr>';
      reportAdminError(err, OperationType.LIST, 'mail');
    });
  }
}

// ----------------------------------------------------------------------
// 1. FILMOGRAPHY CMS
// ----------------------------------------------------------------------
async function loadCmsFilms() {
  const list = document.getElementById('cms-films-list');
  const hint = document.getElementById('films-sync-hint');
  try {
    const snap = await getDocs(query(collection(db, 'films'), limit(100)));
    const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (docs.length) {
      filmsUsingFallback = false;
      cmsFilms = docs.sort((a, b) => String(a.index || '').localeCompare(String(b.index || ''), undefined, { numeric: true }));
      if (hint) hint.textContent = plural(cmsFilms.length, 'film', 'films');
    } else {
      filmsUsingFallback = true;
      cmsFilms = FILMS.map((f) => ({
        slug: f.slug,
        index: f.index,
        title: f.title,
        titleLt: f.titleLocalized?.lt || f.title,
        year: f.year,
        date: f.date,
        locationEn: f.location?.en || '',
        locationLt: f.location?.lt || '',
        roleEn: f.primaryRole?.en || '',
        roleLt: f.primaryRole?.lt || '',
        runtimeEn: f.runtime?.en || '',
        runtimeLt: f.runtime?.lt || '',
        genreEn: f.genre?.en || '',
        genreLt: f.genre?.lt || '',
        youtubeId: f.youtubeId || '',
        vimeoId: f.vimeoId || '',
        imdbId: f.imdbId || '',
        festivalUrl: f.festivalUrl || '',
        music: f.music || '',
        disciplines: f.disciplines || [],
        awardEn: f.award?.en || '',
        awardLt: f.award?.lt || '',
        posterUrl: f.poster?.primary || '',
        loglineEn: f.logline?.en || '',
        loglineLt: f.logline?.lt || '',
        noteEn: f.editorialNote?.en || '',
        noteLt: f.editorialNote?.lt || '',
        shotOn: f.shotOn || '',
        storyEn: f.story?.en || '',
        storyLt: f.story?.lt || '',
        quoteEn: f.quote?.en || '',
        quoteLt: f.quote?.lt || '',
        stills: (f.stills || []).map((s) => ({
          url: s.primary,
          ratio: s.ratio === 'ratio-scope' ? '2.39:1' : (s.ratio === 'ratio-portrait' ? '4:5' : '16:9'),
          captionEn: s.caption?.en || '',
          captionLt: s.caption?.lt || ''
        })),
        published: true,
        featuredOnHome: SELECTED_SLUGS.includes(f.slug),
        _fromStaticFallback: true
      }));
      if (hint) hint.textContent = 'The database has no films yet. These come from the site code: use Restore below to make them editable.';
    }
    filmsLoaded = true;
    renderFilmsList();
    updateKpiStrip();
  } catch (err) {
    filmsUsingFallback = true;
    if (list) list.innerHTML = '<p class="adm-empty">Films could not be loaded. Try Refresh.</p>';
    if (hint) hint.textContent = '';
    reportAdminError(err, OperationType.LIST, 'films');
    updateKpiStrip();
  }
}

document.getElementById('films-search')?.addEventListener('input', (e) => {
  filmSearch = e.target.value.trim().toLowerCase();
  renderFilmsList();
});

// One row for a film or a service: picture, name, state, actions
function itemRowHtml({ id, thumb, title, meta, published, extra = '', saved }) {
  return `
    <div class="adm-item">
      ${thumb ? `<img src="${escapeHtml(thumb)}" alt="" loading="lazy" class="adm-item-thumb">` : '<span class="adm-item-thumb"></span>'}
      <div class="adm-item-body">
        <strong>${escapeHtml(title)}</strong>
        <span class="adm-small">${escapeHtml(meta)}</span>
        <span class="adm-msg-tags"><span class="adm-tag${published ? ' is-on' : ''}">${published ? 'On the site' : 'Hidden'}</span>${extra ? `<span class="adm-tag">${escapeHtml(extra)}</span>` : ''}</span>
      </div>
      <div class="adm-item-actions">
        <button type="button" class="btn-primary btn-sm" data-act="edit" data-id="${escapeHtml(id)}" aria-label="Edit ${escapeHtml(title)}">Edit</button>
        ${saved ? `<button type="button" class="btn-secondary btn-sm" data-act="toggle" data-id="${escapeHtml(id)}" aria-label="${published ? 'Hide' : 'Show'} ${escapeHtml(title)}">${published ? 'Hide' : 'Show'}</button>
        <button type="button" class="btn-secondary btn-sm is-danger" data-act="delete" data-id="${escapeHtml(id)}" aria-label="Delete ${escapeHtml(title)}">Delete</button>` : ''}
      </div>
    </div>`;
}

async function togglePublished(collectionName, item, id, reload) {
  const next = !item.published;
  try {
    await updateDoc(doc(db, collectionName, id), { published: next, updatedAt: serverTimestamp() });
    await revalidateServerCache();
    showBanner('ok', next ? 'Shown' : 'Hidden', `"${item.title || item.titleEn}" ${next ? 'is marked to show on the site' : 'is marked as hidden'}.${siteDelayNote(collectionName)}`);
    await reload();
  } catch (err) {
    reportAdminError(err, OperationType.UPDATE, `${collectionName}/${id}`);
  }
}

// On static hosting the film pages are ready-made files, so an edit waits for the next site build
const siteDelayNote = (collectionName) => (isStaticHostMode && collectionName === 'films'
  ? ' Film pages change after the site is rebuilt.'
  : '');

function renderFilmsList() {
  const list = document.getElementById('cms-films-list');
  if (!list) return;
  const rows = filmSearch
    ? cmsFilms.filter((f) => `${f.title} ${f.titleLt || ''} ${f.slug} ${f.year}`.toLowerCase().includes(filmSearch))
    : cmsFilms;
  list.innerHTML = rows.length ? rows.map((f) => itemRowHtml({
    id: f.slug,
    thumb: f.posterUrl || (/^[\w-]{6,20}$/.test(f.youtubeId || '') ? `https://i.ytimg.com/vi/${f.youtubeId}/mqdefault.jpg` : ''),
    title: f.title,
    meta: [f.index, f.year, f.roleEn].filter(Boolean).join(' · '),
    published: f.published,
    extra: f.featuredOnHome ? 'On Home' : '',
    saved: !f._fromStaticFallback
  })).join('') : `<p class="adm-empty">${filmSearch ? 'No films match this search.' : 'No films yet. Add the first one.'}</p>`;
}

document.getElementById('cms-films-list')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-act]');
  const film = btn && cmsFilms.find((f) => f.slug === btn.dataset.id);
  if (!film) return;
  if (btn.dataset.act === 'edit') openFilmModal(film);
  if (btn.dataset.act === 'toggle') togglePublished('films', film, film.slug, loadCmsFilms);
  if (btn.dataset.act === 'delete') {
    const confirmed = await openConfirmModal('Delete this film?', `"${film.title}" will be deleted for good. To take it off the site and keep its texts, use Hide.`, 'Delete');
    if (!confirmed) return;
    try {
      await deleteDoc(doc(db, 'films', film.slug));
      await revalidateServerCache();
      showBanner('ok', 'Film deleted', `"${film.title}".${siteDelayNote('films')}`);
      await loadCmsFilms();
    } catch (err) {
      reportAdminError(err, OperationType.DELETE, `films/${film.slug}`);
    }
  }
});

document.getElementById('btn-seed-films')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  if (!(await openConfirmModal('Restore the originals?', 'Your edits to the built-in films will be replaced with the texts from the site code.', 'Restore'))) return;
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Syncing 11 films...';
  try {
    const batch = writeBatch(db);
    for (const f of FILMS) {
      const payload = {
        slug: f.slug,
        index: f.index,
        title: f.title,
        titleLt: f.titleLocalized?.lt || f.title,
        year: f.year,
        date: f.date || f.year,
        locationEn: f.location?.en || '',
        locationLt: f.location?.lt || '',
        roleEn: f.primaryRole?.en || '',
        roleLt: f.primaryRole?.lt || '',
        runtimeEn: f.runtime?.en || '',
        runtimeLt: f.runtime?.lt || '',
        genreEn: f.genre?.en || '',
        genreLt: f.genre?.lt || '',
        youtubeId: f.youtubeId || '',
        vimeoId: f.vimeoId || '',
        imdbId: f.imdbId || '',
        festivalUrl: f.festivalUrl || '',
        music: f.music || '',
        disciplines: f.disciplines || [],
        awardEn: f.award?.en || '',
        awardLt: f.award?.lt || '',
        posterUrl: f.poster?.primary || '',
        loglineEn: f.logline?.en || '',
        loglineLt: f.logline?.lt || '',
        noteEn: f.editorialNote?.en || '',
        noteLt: f.editorialNote?.lt || '',
        shotOn: f.shotOn || '',
        storyEn: f.story?.en || '',
        storyLt: f.story?.lt || '',
        quoteEn: f.quote?.en || '',
        quoteLt: f.quote?.lt || '',
        stills: (f.stills || []).slice(0, 12).map((s) => ({
          url: s.primary,
          ratio: s.ratio === 'ratio-scope' ? '2.39:1' : (s.ratio === 'ratio-portrait' ? '4:5' : '16:9'),
          captionEn: s.caption?.en || '',
          captionLt: s.caption?.lt || ''
        })),
        published: true,
        featuredOnHome: SELECTED_SLUGS.includes(f.slug),
        updatedAt: serverTimestamp()
      };
      batch.set(doc(db, 'films', f.slug), payload);
    }
    await batch.commit();
    await revalidateServerCache();
    showBanner('ok', 'Filmography Synced', `Published ${FILMS.length} verified catalog records to Firestore.`);
    await loadCmsFilms();
  } catch (err) {
    reportAdminError(err, OperationType.WRITE, 'films');
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
});

function addStillRowToEditor(still = { url: '', ratio: '16:9', captionEn: '', captionLt: '' }) {
  const container = document.getElementById('film-stills-container');
  if (!container) return;
  if (container.children.length >= 12) return;
  const row = document.createElement('div');
  row.className = 'cms-still-row';
  row.innerHTML = `
    <div class="cms-upload-row">
      <img class="cms-inline-thumb still-preview" src="${escapeHtml(still.url || '')}" alt="Still preview" style="display:${still.url ? 'block' : 'none'};">
      <input type="text" class="form-input still-url" placeholder="Still Image URL" value="${escapeHtml(still.url || '')}" maxlength="2000">
      <select class="form-input still-ratio" style="max-width:140px;">
        <option value="16:9" ${still.ratio === '16:9' ? 'selected' : ''}>16:9 Wide</option>
        <option value="2.39:1" ${still.ratio === '2.39:1' ? 'selected' : ''}>2.39:1 Scope</option>
        <option value="4:5" ${still.ratio === '4:5' ? 'selected' : ''}>4:5 Portrait</option>
      </select>
      <input type="file" class="still-file-input" accept="image/*" style="display:none;">
      <button type="button" class="btn-secondary btn-sm btn-upload-still">Upload</button>
      <button type="button" class="btn-secondary btn-sm btn-remove-still">Remove</button>
    </div>
    <div class="form-grid-2">
      <input type="text" class="form-input still-cap-en" placeholder="Caption (EN)" value="${escapeHtml(still.captionEn || '')}" maxlength="200">
      <input type="text" class="form-input still-cap-lt" placeholder="Caption (LT)" value="${escapeHtml(still.captionLt || '')}" maxlength="200">
    </div>
  `;
  const fileInp = row.querySelector('.still-file-input');
  const uploadBtn = row.querySelector('.btn-upload-still');
  const urlInp = row.querySelector('.still-url');
  const previewImg = row.querySelector('.still-preview');

  urlInp?.addEventListener('input', () => {
    if (!previewImg) return;
    const val = urlInp.value.trim();
    previewImg.style.display = val ? 'block' : 'none';
    if (val) previewImg.src = val;
  });
  uploadBtn?.addEventListener('click', () => fileInp?.click());
  fileInp?.addEventListener('change', async () => {
    if (!fileInp.files?.length) return;
    uploadBtn.textContent = 'Uploading...';
    try {
      const url = await uploadStillFile(fileInp.files[0]);
      urlInp.value = url;
      if (previewImg) {
        previewImg.src = url;
        previewImg.style.display = 'block';
      }
      uploadBtn.textContent = 'Uploaded';
    } catch (err) {
      uploadBtn.textContent = 'Upload Error';
      reportAdminError(err, OperationType.WRITE, 'storage/cms_stills');
    }
  });
  row.querySelector('.btn-remove-still')?.addEventListener('click', () => row.remove());
  container.appendChild(row);
}

function openFilmModal(film = null) {
  editingFilmSlug = film && !film._fromStaticFallback ? film.slug : null;
  document.getElementById('film-modal-title').textContent = film ? `Edit Film — ${film.title}` : 'Add New Film';
  const slugEl = document.getElementById('film-slug');
  slugEl.value = film?.slug || '';
  slugEl.readOnly = Boolean(editingFilmSlug);
  document.getElementById('film-index').value = film?.index || String(cmsFilms.length + 1).padStart(2, '0');
  document.getElementById('film-title').value = film?.title || '';
  document.getElementById('film-title-lt').value = film?.titleLt || '';
  document.getElementById('film-year').value = film?.year || '2026';
  document.getElementById('film-date').value = film?.date || '2026';
  document.getElementById('film-role-en').value = film?.roleEn || '';
  document.getElementById('film-role-lt').value = film?.roleLt || '';
  document.getElementById('film-runtime-en').value = film?.runtimeEn || '';
  document.getElementById('film-runtime-lt').value = film?.runtimeLt || '';
  document.getElementById('film-genre-en').value = film?.genreEn || '';
  document.getElementById('film-genre-lt').value = film?.genreLt || '';
  document.getElementById('film-loc-en').value = film?.locationEn || 'Lithuania';
  document.getElementById('film-loc-lt').value = film?.locationLt || 'Lietuva';
  document.getElementById('film-youtube').value = film?.youtubeId || '';
  document.getElementById('film-vimeo').value = film?.vimeoId || '';
  document.getElementById('film-imdb').value = film?.imdbId || '';
  document.getElementById('film-festival-url').value = film?.festivalUrl || '';
  document.getElementById('film-music').value = film?.music || '';
  document.getElementById('film-award-en').value = film?.awardEn || '';
  document.getElementById('film-award-lt').value = film?.awardLt || '';
  const posterUrl = film?.posterUrl || '';
  document.getElementById('film-poster-url').value = posterUrl;
  const posterPreview = document.getElementById('film-poster-preview');
  if (posterPreview) {
    posterPreview.style.display = posterUrl ? 'block' : 'none';
    if (posterUrl) posterPreview.src = posterUrl;
  }
  document.getElementById('film-poster-upload-status').textContent = '';
  document.getElementById('film-logline-en').value = film?.loglineEn || '';
  document.getElementById('film-logline-lt').value = film?.loglineLt || '';
  document.getElementById('film-note-en').value = film?.noteEn || '';
  document.getElementById('film-note-lt').value = film?.noteLt || '';
  document.getElementById('film-shot-on').value = film?.shotOn || '';
  document.getElementById('film-story-en').value = film?.storyEn || '';
  document.getElementById('film-story-lt').value = film?.storyLt || '';
  document.getElementById('film-quote-en').value = film?.quoteEn || '';
  document.getElementById('film-quote-lt').value = film?.quoteLt || '';
  document.getElementById('film-published').checked = film ? film.published !== false : true;
  document.getElementById('film-featured').checked = Boolean(film?.featuredOnHome);
  document.getElementById('film-save-feedback').textContent = '';

  const discSet = new Set(film?.disciplines || ['cinematography']);
  document.querySelectorAll('#film-disciplines-box input[type="checkbox"]').forEach((cb) => {
    cb.checked = discSet.has(cb.value);
  });

  const container = document.getElementById('film-stills-container');
  container.innerHTML = '';
  (film?.stills || []).forEach((s) => addStillRowToEditor(s));

  openModal('modal-edit-film');
}

document.getElementById('film-poster-url')?.addEventListener('input', (e) => {
  const prev = document.getElementById('film-poster-preview');
  const val = e.target.value.trim();
  if (prev) {
    prev.style.display = val ? 'block' : 'none';
    if (val) prev.src = val;
  }
});

document.getElementById('btn-new-film')?.addEventListener('click', () => openFilmModal(null));
document.getElementById('btn-add-still-row')?.addEventListener('click', () => addStillRowToEditor());
document.getElementById('btn-upload-poster')?.addEventListener('click', () => document.getElementById('film-poster-file')?.click());

document.getElementById('film-poster-file')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const status = document.getElementById('film-poster-upload-status');
  try {
    const url = await uploadStillFile(file, (pct) => {
      if (status) status.textContent = `Uploading poster: ${pct}%`;
    });
    document.getElementById('film-poster-url').value = url;
    const prev = document.getElementById('film-poster-preview');
    if (prev) {
      prev.src = url;
      prev.style.display = 'block';
    }
    if (status) status.textContent = 'Poster uploaded to Firebase Storage.';
  } catch (err) {
    if (status) status.textContent = `Upload failed: ${err.message}`;
    reportAdminError(err, OperationType.WRITE, 'storage/cms_stills');
  }
});

document.getElementById('form-save-film')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const slug = document.getElementById('film-slug').value.trim().toLowerCase();
  const fb = document.getElementById('film-save-feedback');
  const disciplines = Array.from(document.querySelectorAll('#film-disciplines-box input:checked')).map((c) => c.value).slice(0, 6);
  const stills = Array.from(document.querySelectorAll('#film-stills-container .cms-still-row'))
    .map((row) => ({
      url: row.querySelector('.still-url')?.value.trim() || '',
      ratio: row.querySelector('.still-ratio')?.value || '16:9',
      captionEn: row.querySelector('.still-cap-en')?.value.trim() || '',
      captionLt: row.querySelector('.still-cap-lt')?.value.trim() || ''
    }))
    .filter((s) => s.url)
    .slice(0, 12);

  const payload = {
    slug,
    index: document.getElementById('film-index').value.trim().slice(0, 10),
    title: document.getElementById('film-title').value.trim().slice(0, 160),
    titleLt: document.getElementById('film-title-lt').value.trim().slice(0, 160),
    year: document.getElementById('film-year').value.trim().slice(0, 20),
    date: document.getElementById('film-date').value.trim().slice(0, 30),
    locationEn: document.getElementById('film-loc-en').value.trim().slice(0, 120),
    locationLt: document.getElementById('film-loc-lt').value.trim().slice(0, 120),
    roleEn: document.getElementById('film-role-en').value.trim().slice(0, 160),
    roleLt: document.getElementById('film-role-lt').value.trim().slice(0, 160),
    runtimeEn: document.getElementById('film-runtime-en').value.trim().slice(0, 60),
    runtimeLt: document.getElementById('film-runtime-lt').value.trim().slice(0, 60),
    genreEn: document.getElementById('film-genre-en').value.trim().slice(0, 80),
    genreLt: document.getElementById('film-genre-lt').value.trim().slice(0, 80),
    youtubeId: document.getElementById('film-youtube').value.trim().slice(0, 64),
    vimeoId: document.getElementById('film-vimeo').value.trim().slice(0, 64),
    imdbId: document.getElementById('film-imdb').value.trim().slice(0, 32),
    festivalUrl: document.getElementById('film-festival-url').value.trim().slice(0, 500),
    music: document.getElementById('film-music').value.trim().slice(0, 160),
    disciplines,
    awardEn: document.getElementById('film-award-en').value.trim().slice(0, 240),
    awardLt: document.getElementById('film-award-lt').value.trim().slice(0, 240),
    posterUrl: document.getElementById('film-poster-url').value.trim().slice(0, 2000),
    loglineEn: document.getElementById('film-logline-en').value.trim().slice(0, 600),
    loglineLt: document.getElementById('film-logline-lt').value.trim().slice(0, 600),
    noteEn: document.getElementById('film-note-en').value.trim().slice(0, 2500),
    noteLt: document.getElementById('film-note-lt').value.trim().slice(0, 2500),
    shotOn: document.getElementById('film-shot-on').value.trim().slice(0, 120),
    storyEn: document.getElementById('film-story-en').value.trim().slice(0, 6000),
    storyLt: document.getElementById('film-story-lt').value.trim().slice(0, 6000),
    quoteEn: document.getElementById('film-quote-en').value.trim().slice(0, 600),
    quoteLt: document.getElementById('film-quote-lt').value.trim().slice(0, 600),
    stills,
    published: document.getElementById('film-published').checked,
    featuredOnHome: document.getElementById('film-featured').checked,
    updatedAt: serverTimestamp()
  };

  try {
    await setDoc(doc(db, 'films', slug), payload);
    await revalidateServerCache();
    if (fb) fb.textContent = 'Saved.';
    closeModal('modal-edit-film');
    showBanner('ok', 'Film saved', `"${payload.title}".${siteDelayNote('films')}`);
    await loadCmsFilms();
  } catch (err) {
    if (fb) fb.textContent = err.message;
    reportAdminError(err, OperationType.WRITE, `films/${slug}`);
  }
});

// ----------------------------------------------------------------------
// 2. PHOTOGRAPHY SERVICES & PROJECTS CMS
// ----------------------------------------------------------------------
async function loadCmsProjects() {
  const list = document.getElementById('cms-projects-list');
  try {
    const snap = await getDocs(query(collection(db, 'projects'), limit(50)));
    const docs = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((d) => d.id !== 'proj-dp-portfolio');
    if (docs.length) {
      projectsUsingFallback = false;
      cmsProjects = docs.sort((a, b) => String(a.index || '').localeCompare(String(b.index || ''), undefined, { numeric: true }));
    } else {
      projectsUsingFallback = true;
      cmsProjects = CREATIVE_PROJECTS.map((p) => ({
        id: p.id,
        kind: p.kind || (p.externalUrl ? 'service' : 'project'),
        index: p.index,
        ratioLabel: p.ratioLabel,
        titleEn: p.title.en,
        titleLt: p.title.lt,
        metaEn: p.meta.en,
        metaLt: p.meta.lt,
        descriptionEn: p.description?.en || '',
        descriptionLt: p.description?.lt || '',
        imageUrl: p.image.primary,
        filmSlug: p.slug || '',
        externalUrl: p.externalUrl || '',
        displayTarget: p.externalUrl || (p.pageKey ? `/${p.pageKey}` : (p.slug || '')),
        published: true,
        _fromStaticFallback: true
      }));
    }
    projectsLoaded = true;
    renderProjectsList();
    updateKpiStrip();
  } catch (err) {
    projectsUsingFallback = true;
    if (list) list.innerHTML = '<p class="adm-empty">Services could not be loaded. Try Refresh.</p>';
    reportAdminError(err, OperationType.LIST, 'projects');
    updateKpiStrip();
  }
}

function renderProjectsList() {
  const list = document.getElementById('cms-projects-list');
  if (!list) return;
  list.innerHTML = cmsProjects.length ? cmsProjects.map((p) => {
    const kind = p.kind || (p.externalUrl ? 'service' : 'project');
    return itemRowHtml({
      id: p.id,
      thumb: p.imageUrl,
      title: p.titleEn,
      meta: [p.index, p.metaEn].filter(Boolean).join(' · '),
      published: p.published,
      extra: kind === 'service' ? 'Service' : 'Project',
      saved: !p._fromStaticFallback
    });
  }).join('') : '<p class="adm-empty">No services yet. Add the first one.</p>';
}

document.getElementById('cms-projects-list')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-act]');
  const item = btn && cmsProjects.find((p) => p.id === btn.dataset.id);
  if (!item) return;
  if (btn.dataset.act === 'edit') openProjectModal(item);
  if (btn.dataset.act === 'toggle') togglePublished('projects', item, item.id, loadCmsProjects);
  if (btn.dataset.act === 'delete') {
    const confirmed = await openConfirmModal('Delete this item?', `"${item.titleEn}" will be deleted for good. To take it off the site and keep its texts, use Hide.`, 'Delete');
    if (!confirmed) return;
    try {
      await deleteDoc(doc(db, 'projects', item.id));
      await revalidateServerCache();
      showBanner('ok', 'Item deleted', `"${item.titleEn}".`);
      await loadCmsProjects();
    } catch (err) {
      reportAdminError(err, OperationType.DELETE, `projects/${item.id}`);
    }
  }
});

document.getElementById('btn-seed-projects')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  if (!(await openConfirmModal('Restore the originals?', 'Your edits to the built-in services will be replaced with the texts from the site code.', 'Restore'))) return;
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Syncing...';
  try {
    const batch = writeBatch(db);
    for (const p of CREATIVE_PROJECTS) {
      batch.set(doc(db, 'projects', p.id), {
        id: p.id,
        kind: p.kind || 'project',
        index: p.index,
        ratioLabel: p.ratioLabel,
        titleEn: p.title.en,
        titleLt: p.title.lt,
        metaEn: p.meta.en,
        metaLt: p.meta.lt,
        descriptionEn: p.description?.en || '',
        descriptionLt: p.description?.lt || '',
        imageUrl: p.image.primary,
        filmSlug: p.slug || '',
        externalUrl: p.externalUrl || '',
        published: true,
        updatedAt: serverTimestamp()
      });
    }
    batch.delete(doc(db, 'projects', 'proj-dp-portfolio'));
    batch.delete(doc(db, 'projects', 'proj-frozen-manor'));
    await batch.commit();
    await revalidateServerCache();
    showBanner('ok', 'Services & Projects Synced', `Published ${CREATIVE_PROJECTS.length} verified items and cleaned legacy portfolio entries.`);
    await loadCmsProjects();
  } catch (err) {
    reportAdminError(err, OperationType.WRITE, 'projects');
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
});

function openProjectModal(proj = null) {
  editingProjectId = proj && !proj._fromStaticFallback ? proj.id : null;
  const modalTitleEl = document.getElementById('proj-modal-title');
  if (modalTitleEl) {
    modalTitleEl.textContent = proj ? `Edit Item — ${proj.titleEn || proj.id}` : 'Add Photography Service';
  }
  const idEl = document.getElementById('proj-id');
  idEl.value = proj?.id || `svc-${Date.now()}`;
  idEl.readOnly = Boolean(editingProjectId);
  const kindEl = document.getElementById('proj-kind');
  const kind = proj ? (proj.kind || (proj.externalUrl ? 'service' : 'project')) : 'service';
  if (kindEl) kindEl.value = kind;
  document.getElementById('proj-index').value = proj?.index || String(cmsProjects.length + 1).padStart(2, '0');
  document.getElementById('proj-ratio').value = proj?.ratioLabel || '16:9';
  document.getElementById('proj-title-en').value = proj?.titleEn || '';
  document.getElementById('proj-title-lt').value = proj?.titleLt || '';
  document.getElementById('proj-meta-en').value = proj?.metaEn || (proj ? '' : 'Kaunas & Lithuania');
  document.getElementById('proj-meta-lt').value = proj?.metaLt || (proj ? '' : 'Kaunas ir Lietuva');
  const descEnEl = document.getElementById('proj-description-en');
  const descLtEl = document.getElementById('proj-description-lt');
  if (descEnEl) descEnEl.value = proj?.descriptionEn || '';
  if (descLtEl) descLtEl.value = proj?.descriptionLt || '';
  const extUrlEl = document.getElementById('proj-external-url');
  if (extUrlEl) extUrlEl.value = proj ? (proj.externalUrl || '') : CREATOR.servicesUrl;

  const imgUrl = proj?.imageUrl || '';
  document.getElementById('proj-image-url').value = imgUrl;
  const prev = document.getElementById('proj-image-preview');
  if (prev) {
    prev.style.display = imgUrl ? 'block' : 'none';
    if (imgUrl) prev.src = imgUrl;
  }
  document.getElementById('proj-image-upload-status').textContent = '';
  document.getElementById('proj-save-feedback').textContent = '';
  document.getElementById('proj-film-slug').value = proj?.filmSlug || '';
  document.getElementById('proj-published').checked = proj ? proj.published !== false : true;
  openModal('modal-edit-project');
}

document.getElementById('proj-image-url')?.addEventListener('input', (e) => {
  const prev = document.getElementById('proj-image-preview');
  const val = e.target.value.trim();
  if (prev) {
    prev.style.display = val ? 'block' : 'none';
    if (val) prev.src = val;
  }
});

document.getElementById('btn-new-project')?.addEventListener('click', () => openProjectModal(null));
document.getElementById('btn-upload-proj-img')?.addEventListener('click', () => document.getElementById('proj-image-file')?.click());
document.getElementById('proj-image-file')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  const status = document.getElementById('proj-image-upload-status');
  if (!file) return;
  try {
    const url = await uploadStillFile(file, (pct) => {
      if (status) status.textContent = `Uploading photo: ${pct}%`;
    });
    document.getElementById('proj-image-url').value = url;
    const prev = document.getElementById('proj-image-preview');
    if (prev) {
      prev.src = url;
      prev.style.display = 'block';
    }
    if (status) status.textContent = 'Photo uploaded to Storage.';
  } catch (err) {
    if (status) status.textContent = `Upload failed: ${err.message}`;
    reportAdminError(err, OperationType.WRITE, 'storage/cms_stills');
  }
});

document.getElementById('form-save-project')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('proj-id').value.trim();
  const fb = document.getElementById('proj-save-feedback');
  const kind = document.getElementById('proj-kind')?.value === 'project' ? 'project' : 'service';
  try {
    await setDoc(doc(db, 'projects', id), {
      id,
      kind,
      index: document.getElementById('proj-index').value.trim().slice(0, 10),
      ratioLabel: document.getElementById('proj-ratio').value,
      titleEn: document.getElementById('proj-title-en').value.trim().slice(0, 180),
      titleLt: document.getElementById('proj-title-lt').value.trim().slice(0, 180),
      metaEn: document.getElementById('proj-meta-en').value.trim().slice(0, 180),
      metaLt: document.getElementById('proj-meta-lt').value.trim().slice(0, 180),
      descriptionEn: (document.getElementById('proj-description-en')?.value || '').trim().slice(0, 1200),
      descriptionLt: (document.getElementById('proj-description-lt')?.value || '').trim().slice(0, 1200),
      imageUrl: document.getElementById('proj-image-url').value.trim().slice(0, 2000),
      filmSlug: document.getElementById('proj-film-slug').value.trim().slice(0, 120),
      externalUrl: (document.getElementById('proj-external-url')?.value || '').trim().slice(0, 500),
      published: document.getElementById('proj-published').checked,
      updatedAt: serverTimestamp()
    });
    await revalidateServerCache();
    closeModal('modal-edit-project');
    showBanner('ok', 'Item Saved', `Updated ${kind === 'service' ? 'service' : 'project'} "${id}".`);
    await loadCmsProjects();
  } catch (err) {
    if (fb) fb.textContent = err.message;
    reportAdminError(err, OperationType.WRITE, `projects/${id}`);
  }
});

// ----------------------------------------------------------------------
// 3. EDITORIAL PROFILE, BRAND, CONTACTS, AWARDS & TEAM
// ----------------------------------------------------------------------
function addTimelineRowToEditor(entry = { year: '', title: { en: '', lt: '' }, detail: { en: '', lt: '' } }) {
  const container = document.getElementById('prof-timeline-rows');
  if (!container || container.children.length >= 20) return;
  const yearVal = entry.year || '';
  const tEn = entry.title?.en ?? entry.titleEn ?? '';
  const tLt = entry.title?.lt ?? entry.titleLt ?? '';
  const dEn = entry.detail?.en ?? entry.detailEn ?? '';
  const dLt = entry.detail?.lt ?? entry.detailLt ?? '';
  const row = document.createElement('div');
  row.className = 'cms-still-row timeline-edit-row';
  row.innerHTML = `
    <div style="display:flex; gap:10px; align-items:center;">
      <input type="text" class="form-input tl-year" placeholder="2026" value="${escapeHtml(yearVal)}" maxlength="20" style="max-width:110px;">
      <input type="text" class="form-input tl-title-en" placeholder="Milestone Title (EN)" value="${escapeHtml(tEn)}" maxlength="160">
      <input type="text" class="form-input tl-title-lt" placeholder="Milestone Title (LT)" value="${escapeHtml(tLt)}" maxlength="160">
      <button type="button" class="btn-secondary btn-sm btn-remove-tl">Remove</button>
    </div>
    <div class="form-grid-2">
      <textarea class="form-input tl-detail-en" rows="2" placeholder="Detail (EN)" maxlength="600">${escapeHtml(dEn)}</textarea>
      <textarea class="form-input tl-detail-lt" rows="2" placeholder="Detail (LT)" maxlength="600">${escapeHtml(dLt)}</textarea>
    </div>
  `;
  row.querySelector('.btn-remove-tl')?.addEventListener('click', () => row.remove());
  container.appendChild(row);
}

function addAwardRowToEditor(item = { year: '', work: '', slug: 'frozen-time-what-if', award: { en: '', lt: '' }, festival: { en: '', lt: '' }, festivalUrl: '' }) {
  const container = document.getElementById('awards-ledger-rows');
  if (!container || container.children.length >= 30) return;
  const aEn = item.award?.en ?? item.awardEn ?? '';
  const aLt = item.award?.lt ?? item.awardLt ?? '';
  const fEn = item.festival?.en ?? item.festivalEn ?? '';
  const fLt = item.festival?.lt ?? item.festivalLt ?? '';
  const row = document.createElement('div');
  row.className = 'cms-still-row award-edit-row';
  row.innerHTML = `
    <div class="form-grid-2">
      <input type="text" class="form-input aw-year" placeholder="2026.04.30" value="${escapeHtml(item.year || '')}" maxlength="30">
      <input type="text" class="form-input aw-work" placeholder="Film Title" value="${escapeHtml(item.work || '')}" maxlength="160">
    </div>
    <div class="form-grid-2">
      <input type="text" class="form-input aw-slug" placeholder="frozen-time-what-if" value="${escapeHtml(item.slug || '')}" maxlength="120">
      <input type="url" class="form-input aw-url" placeholder="Festival URL" value="${escapeHtml(item.festivalUrl || '')}" maxlength="300">
    </div>
    <div class="form-grid-2">
      <input type="text" class="form-input aw-award-en" placeholder="Award (EN)" value="${escapeHtml(aEn)}" maxlength="240">
      <input type="text" class="form-input aw-award-lt" placeholder="Award (LT)" value="${escapeHtml(aLt)}" maxlength="240">
    </div>
    <div class="form-grid-2">
      <input type="text" class="form-input aw-fest-en" placeholder="Festival (EN)" value="${escapeHtml(fEn)}" maxlength="240">
      <div style="display:flex; gap:8px;">
        <input type="text" class="form-input aw-fest-lt" placeholder="Festival (LT)" value="${escapeHtml(fLt)}" maxlength="240">
        <button type="button" class="btn-secondary btn-sm btn-remove-aw">Remove</button>
      </div>
    </div>
  `;
  row.querySelector('.btn-remove-aw')?.addEventListener('click', () => row.remove());
  container.appendChild(row);
}

async function loadEditorialAndTeam() {
  editorialLoaded = true;
  const tlContainer = document.getElementById('prof-timeline-rows');
  const awContainer = document.getElementById('awards-ledger-rows');

  try {
    const [aboutSnap, brandSnap, contactsSnap, awardsSnap] = await Promise.all([
      getDoc(doc(db, 'siteContent', 'about')),
      getDoc(doc(db, 'siteContent', 'brand')).catch(() => null),
      getDoc(doc(db, 'siteContent', 'contacts')).catch(() => null),
      getDoc(doc(db, 'siteContent', 'awards')).catch(() => null)
    ]);

    if (aboutSnap.exists()) {
      const d = aboutSnap.data();
      if (d.name) document.getElementById('prof-name').value = d.name;
      if (d.publicContactEmail) document.getElementById('prof-contact').value = d.publicContactEmail;
      if (d.titleEn) document.getElementById('prof-title-en').value = d.titleEn;
      if (d.titleLt) document.getElementById('prof-title-lt').value = d.titleLt;
      if (d.portraitUrl) {
        document.getElementById('prof-portrait').value = d.portraitUrl;
        const prev = document.getElementById('prof-portrait-preview');
        if (prev) prev.src = d.portraitUrl;
      }
      if (d.heroHeadlineEn) document.getElementById('prof-hero-en').value = d.heroHeadlineEn;
      if (d.heroHeadlineLt) document.getElementById('prof-hero-lt').value = d.heroHeadlineLt;
      if (d.heroSubEn !== undefined) document.getElementById('prof-hero-sub-en').value = d.heroSubEn || '';
      if (d.heroSubLt !== undefined) document.getElementById('prof-hero-sub-lt').value = d.heroSubLt || '';
      document.getElementById('prof-quote-en').value = d.quoteEn || '';
      document.getElementById('prof-quote-lt').value = d.quoteLt || '';
      if (d.bioEn !== undefined) document.getElementById('prof-bio-en').value = d.bioEn || '';
      if (d.bioLt !== undefined) document.getElementById('prof-bio-lt').value = d.bioLt || '';

      if (tlContainer) {
        tlContainer.innerHTML = '';
        const tl = Array.isArray(d.timeline) && d.timeline.length ? d.timeline : CREATIVE_TIMELINE;
        tl.forEach((entry) => addTimelineRowToEditor(entry));
      }
    } else if (tlContainer) {
      tlContainer.innerHTML = '';
      CREATIVE_TIMELINE.forEach((entry) => addTimelineRowToEditor(entry));
    }

    if (brandSnap?.exists?.()) {
      const b = brandSnap.data();
      if (b.logoUrl) {
        document.getElementById('brand-logo-url').value = b.logoUrl;
        const prev = document.getElementById('brand-logo-preview');
        if (prev) prev.src = b.logoUrl;
      }
    }

    if (contactsSnap?.exists?.()) {
      const c = contactsSnap.data();
      if (c.publicContactEmail) document.getElementById('cont-email').value = c.publicContactEmail;
      if (c.instagramHandle) document.getElementById('cont-ig-handle').value = c.instagramHandle;
      if (c.instagramUrl) document.getElementById('cont-ig-url').value = c.instagramUrl;
      if (c.telegramHandle) document.getElementById('cont-tg-handle').value = c.telegramHandle;
      if (c.telegramUrl) document.getElementById('cont-tg-url').value = c.telegramUrl;
      if (c.photographyUrl) document.getElementById('cont-photo-url').value = String(c.photographyUrl).replace(/^(https?:\/\/)portfolio\.dominikphotofficial\.lt(\/services\.html\b)/i, '$1dominikphotofficial.lt$2');
      if (c.imdbUrl) document.getElementById('cont-imdb-url').value = c.imdbUrl;
      if (c.festivalUrl) document.getElementById('cont-festival-url').value = c.festivalUrl;
    }

    if (awContainer) {
      awContainer.innerHTML = '';
      const awList = (awardsSnap?.exists?.() && Array.isArray(awardsSnap.data().awardsLedger) && awardsSnap.data().awardsLedger.length)
        ? awardsSnap.data().awardsLedger
        : AWARDS_LEDGER;
      awList.forEach((item) => addAwardRowToEditor(item));
    }
  } catch (err) {
    editorialLoaded = false;
    reportAdminError(err, OperationType.GET, 'siteContent');
  }

  try {
    const snap = await getDocs(query(collection(db, 'team'), limit(50)));
    teamMembers = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    reportAdminError(err, OperationType.LIST, 'team');
  }
  renderTeamTable();
}

document.getElementById('btn-add-timeline-row')?.addEventListener('click', () => addTimelineRowToEditor());
document.getElementById('btn-add-award-row')?.addEventListener('click', () => addAwardRowToEditor());

document.getElementById('prof-portrait')?.addEventListener('input', (e) => {
  const prev = document.getElementById('prof-portrait-preview');
  if (prev && e.target.value.trim()) prev.src = e.target.value.trim();
});

document.getElementById('btn-upload-portrait')?.addEventListener('click', () => document.getElementById('prof-portrait-file')?.click());
document.getElementById('prof-portrait-file')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  const status = document.getElementById('prof-portrait-status');
  if (!file) return;
  try {
    const url = await uploadStillFile(file, (pct) => {
      if (status) status.textContent = `Uploading portrait: ${pct}%`;
    });
    document.getElementById('prof-portrait').value = url;
    const prev = document.getElementById('prof-portrait-preview');
    if (prev) prev.src = url;
    if (status) status.textContent = 'Portrait uploaded to Firebase Storage.';
  } catch (err) {
    if (status) status.textContent = `Upload failed: ${err.message}`;
    reportAdminError(err, OperationType.WRITE, 'storage/cms_stills');
  }
});

document.getElementById('brand-logo-url')?.addEventListener('input', (e) => {
  const prev = document.getElementById('brand-logo-preview');
  if (prev && e.target.value.trim()) prev.src = e.target.value.trim();
});

document.getElementById('btn-upload-brand-logo')?.addEventListener('click', () => document.getElementById('brand-logo-file')?.click());
document.getElementById('brand-logo-file')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  const status = document.getElementById('brand-logo-upload-status');
  if (!file) return;
  try {
    const url = await uploadBrandLogoFile(file, (pct) => {
      if (status) status.textContent = `Uploading logo: ${pct}%`;
    });
    document.getElementById('brand-logo-url').value = url;
    const prev = document.getElementById('brand-logo-preview');
    if (prev) prev.src = url;
    if (status) status.textContent = 'Logo uploaded to Firebase Storage (cms_brand).';
  } catch (err) {
    if (status) status.textContent = `Upload failed: ${err.message}`;
    reportAdminError(err, OperationType.WRITE, `storage/${CMS_BRAND_FOLDER}`);
  }
});

document.getElementById('admin-brand-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById('brand-save-status');
  const logoUrl = document.getElementById('brand-logo-url').value.trim().slice(0, 2000);
  try {
    await setDoc(doc(db, 'siteContent', 'brand'), {
      logoUrl,
      updatedAt: serverTimestamp()
    });
    await revalidateServerCache();
    if (statusEl) {
      statusEl.textContent = 'Saved';
      setTimeout(() => { statusEl.textContent = ''; }, 2500);
    }
    showBanner('ok', 'Brand Logo Saved', 'Updated siteContent/brand across the live site.');
  } catch (err) {
    reportAdminError(err, OperationType.WRITE, 'siteContent/brand');
  }
});

document.getElementById('admin-contacts-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById('contacts-save-status');
  try {
    await setDoc(doc(db, 'siteContent', 'contacts'), {
      publicContactEmail: document.getElementById('cont-email').value.trim().slice(0, 160),
      instagramHandle: document.getElementById('cont-ig-handle').value.trim().slice(0, 80),
      instagramUrl: document.getElementById('cont-ig-url').value.trim().slice(0, 300),
      telegramHandle: document.getElementById('cont-tg-handle').value.trim().slice(0, 80),
      telegramUrl: document.getElementById('cont-tg-url').value.trim().slice(0, 300),
      photographyUrl: document.getElementById('cont-photo-url').value.trim().slice(0, 300),
      imdbUrl: document.getElementById('cont-imdb-url').value.trim().slice(0, 300),
      festivalUrl: document.getElementById('cont-festival-url').value.trim().slice(0, 300),
      updatedAt: serverTimestamp()
    });
    await revalidateServerCache();
    if (statusEl) {
      statusEl.textContent = 'Saved';
      setTimeout(() => { statusEl.textContent = ''; }, 2500);
    }
    showBanner('ok', 'Contacts Saved', 'Updated siteContent/contacts across all pages.');
  } catch (err) {
    reportAdminError(err, OperationType.WRITE, 'siteContent/contacts');
  }
});

document.getElementById('admin-awards-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById('awards-save-status');
  const awardsLedger = Array.from(document.querySelectorAll('#awards-ledger-rows .award-edit-row'))
    .map((row) => ({
      year: row.querySelector('.aw-year')?.value.trim() || '',
      work: row.querySelector('.aw-work')?.value.trim() || '',
      slug: row.querySelector('.aw-slug')?.value.trim() || 'frozen-time-what-if',
      festivalUrl: row.querySelector('.aw-url')?.value.trim() || '',
      award: {
        en: row.querySelector('.aw-award-en')?.value.trim() || '',
        lt: row.querySelector('.aw-award-lt')?.value.trim() || ''
      },
      festival: {
        en: row.querySelector('.aw-fest-en')?.value.trim() || '',
        lt: row.querySelector('.aw-fest-lt')?.value.trim() || ''
      }
    }))
    .filter((x) => x.work || x.award.en || x.award.lt)
    .slice(0, 30);

  try {
    await setDoc(doc(db, 'siteContent', 'awards'), {
      awardsLedger,
      updatedAt: serverTimestamp()
    });
    await revalidateServerCache();
    if (statusEl) {
      statusEl.textContent = 'Saved';
      setTimeout(() => { statusEl.textContent = ''; }, 2500);
    }
    showBanner('ok', 'Awards Saved', `Saved ${awardsLedger.length} entry/entries to siteContent/awards.`);
  } catch (err) {
    reportAdminError(err, OperationType.WRITE, 'siteContent/awards');
  }
});

document.getElementById('admin-profile-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById('prof-status');
  const btn = document.getElementById('btn-save-profile');
  if (btn) btn.disabled = true;

  const timeline = Array.from(document.querySelectorAll('#prof-timeline-rows .timeline-edit-row'))
    .map((row) => ({
      year: row.querySelector('.tl-year')?.value.trim() || '',
      title: {
        en: row.querySelector('.tl-title-en')?.value.trim() || '',
        lt: row.querySelector('.tl-title-lt')?.value.trim() || ''
      },
      detail: {
        en: row.querySelector('.tl-detail-en')?.value.trim() || '',
        lt: row.querySelector('.tl-detail-lt')?.value.trim() || ''
      }
    }))
    .filter((t) => t.year || t.title.en || t.title.lt)
    .slice(0, 20);

  try {
    await setDoc(doc(db, 'siteContent', 'about'), {
      name: document.getElementById('prof-name').value.trim().slice(0, 120),
      publicContactEmail: document.getElementById('prof-contact').value.trim().slice(0, 160),
      titleEn: document.getElementById('prof-title-en').value.trim().slice(0, 160),
      titleLt: document.getElementById('prof-title-lt').value.trim().slice(0, 160),
      portraitUrl: document.getElementById('prof-portrait').value.trim().slice(0, 2000),
      heroHeadlineEn: document.getElementById('prof-hero-en').value.trim().slice(0, 160),
      heroHeadlineLt: document.getElementById('prof-hero-lt').value.trim().slice(0, 160),
      heroSubEn: document.getElementById('prof-hero-sub-en').value.trim().slice(0, 500),
      heroSubLt: document.getElementById('prof-hero-sub-lt').value.trim().slice(0, 500),
      quoteEn: document.getElementById('prof-quote-en').value.trim().slice(0, 600),
      quoteLt: document.getElementById('prof-quote-lt').value.trim().slice(0, 600),
      bioEn: document.getElementById('prof-bio-en').value.trim().slice(0, 2000),
      bioLt: document.getElementById('prof-bio-lt').value.trim().slice(0, 2000),
      timeline,
      updatedAt: serverTimestamp()
    });
    await revalidateServerCache();
    if (statusEl) {
      statusEl.textContent = 'Saved & Synced';
      setTimeout(() => { statusEl.textContent = ''; }, 2500);
    }
    showBanner('ok', 'Editorial Profile Saved', 'The site shows the new version.');
  } catch (err) {
    reportAdminError(err, OperationType.WRITE, 'siteContent/about');
  } finally {
    if (btn) btn.disabled = false;
  }
});

function renderTeamTable() {
  const tbody = document.getElementById('team-tbody');
  if (!tbody) return;
  if (!teamMembers.length) {
    tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;">No collaborators recorded in Firestore yet.</td></tr>';
    return;
  }
  tbody.innerHTML = teamMembers.map((m) => `
    <tr>
      <td><strong>${escapeHtml(m.name)}</strong><br><span class="t-mono" style="opacity:0.7;">${escapeHtml(m.email)}</span></td>
      <td>${escapeHtml(m.role)}</td>
      <td><button type="button" class="btn-secondary btn-sm btn-del-collab" data-id="${escapeHtml(m.id)}">Remove</button></td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.btn-del-collab').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const confirmed = await openConfirmModal('Remove Collaborator', 'Remove this team member from the private directory?');
      if (!confirmed) return;
      try {
        await deleteDoc(doc(db, 'team', id));
        teamMembers = teamMembers.filter((m) => m.id !== id);
        renderTeamTable();
        showBanner('ok', 'Collaborator Removed', 'Directory updated.');
      } catch (err) {
        reportAdminError(err, OperationType.DELETE, `team/${id}`);
      }
    });
  });
}

document.getElementById('form-add-collaborator')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('collab-name').value.trim().slice(0, 120);
  const email = document.getElementById('collab-email').value.trim().toLowerCase().slice(0, 180);
  const role = document.getElementById('collab-role').value.slice(0, 80);
  const id = `member_${Date.now()}`;
  const member = { name, email, role, permission: 'Collaborator', status: 'Active', updatedAt: serverTimestamp() };
  try {
    await setDoc(doc(db, 'team', id), member);
    teamMembers.push({ id, ...member });
    e.target.reset();
    renderTeamTable();
    showBanner('ok', 'Collaborator Added', `Added ${name} (${role}) to Firestore.`);
  } catch (err) {
    reportAdminError(err, OperationType.WRITE, `team/${id}`);
  }
});

// ----------------------------------------------------------------------
// 4. SUBMISSIONS INBOX + FALLBACK QUEUE BRIDGE
// ----------------------------------------------------------------------
const normalizeCategory = (item) => {
  if (item.category) return item.category;
  const role = String(item.role || '').toLowerCase();
  if (role.includes('writer') || role.includes('scenar')) return 'Screenwriters';
  if (role.includes('actor') || role.includes('actress') || role.includes('aktori')) return 'Actors';
  if (role.includes('director') || role.includes('režisier')) return 'Directors';
  if (role.includes('sound') || role.includes('composer') || role.includes('gars')) return 'Sound';
  return 'Crew';
};

const formatDate = (item) => {
  const date = item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000) : (item.createdAtIso ? new Date(item.createdAtIso) : null);
  if (!date) return 'Just now';
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) });
};

// Three working stages instead of ten statuses in the list
const BOX_BY_STATUS = {
  new: 'todo', under_review: 'todo', reviewing: 'todo',
  contacted: 'progress', discussion: 'progress', shortlisted: 'progress',
  accepted: 'closed', declined: 'closed', rejected: 'closed', archived: 'closed'
};
const STATUS_LABELS = {
  new: 'New', under_review: 'Under review', contacted: 'Answered', discussion: 'In discussion',
  accepted: 'Accepted', declined: 'Declined', archived: 'Archived',
  reviewing: 'Under review (old)', shortlisted: 'Shortlisted (old)', rejected: 'Declined (old)'
};
const CURRENT_STATUSES = ['new', 'under_review', 'contacted', 'discussion', 'accepted', 'declined', 'archived'];
const boxOf = (s) => BOX_BY_STATUS[s.status || 'new'] || 'todo';
const statusLabel = (s) => STATUS_LABELS[s.status || 'new'] || String(s.status);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());

function updateCounters() {
  const counts = { all: submissions.length, todo: 0, progress: 0, closed: 0 };
  submissions.forEach((s) => { counts[boxOf(s)] += 1; });
  Object.entries(counts).forEach(([key, val]) => {
    const el = document.getElementById(`box-${key}`);
    if (el) el.textContent = String(val);
  });
  const hint = document.getElementById('inbox-hint');
  if (hint) hint.textContent = submissions.length >= SUBMISSIONS_LIMIT ? `Showing the latest ${SUBMISSIONS_LIMIT} messages` : '';
}

const getAppTypeInfo = (item) => {
  const t = item.applicationType || '';
  const type = String(item.type || '').toLowerCase();
  if (t === 'join_project' || type.includes('join a film')) return { key: 'join_project', label: 'Wants to join' };
  if (t === 'present_idea' || type.includes('present my idea')) return { key: 'present_idea', label: 'Film idea' };
  return { key: 'general', label: 'General' };
};

function getFilteredSubmissions() {
  const needle = currentSearch.trim().toLowerCase();
  return submissions.filter((s) => {
    // A search looks everywhere, whichever stage is open
    if (!needle && currentBox !== 'all' && boxOf(s) !== currentBox) return false;
    if (currentCategory !== 'all' && normalizeCategory(s) !== currentCategory) return false;
    if (currentAppType !== 'all' && getAppTypeInfo(s).key !== currentAppType) return false;
    if (!needle) return true;
    return [s.name, s.country, s.city, s.role, s.projectTitle, s.skills, s.synopsis, s.message, s.handle]
      .join(' ').toLowerCase().includes(needle);
  });
}

function messageRowHtml(s) {
  const selected = s.id === selectedId && currentRoute === 'inbox';
  const topic = [getAppTypeInfo(s).label, s.projectTitle || s.role].filter(Boolean).join(' · ');
  return `
    <a href="#inbox/${encodeURIComponent(s.id)}" class="adm-msg${s.unread ? ' is-unread' : ''}${selected ? ' is-selected' : ''}"${selected ? ' aria-current="true"' : ''}>
      <span class="adm-msg-top"><strong>${escapeHtml(s.name)}</strong><time>${escapeHtml(formatDate(s))}</time></span>
      <span class="adm-msg-topic">${escapeHtml(topic)}</span>
      <span class="adm-msg-text">${escapeHtml(String(s.message || '').slice(0, 160))}</span>
      <span class="adm-msg-tags">${s.unread ? '<span class="adm-tag is-new">Unread</span>' : ''}<span class="adm-tag">${escapeHtml(statusLabel(s))}</span></span>
    </a>`;
}

function renderSubmissionsList() {
  const list = document.getElementById('submissions-list');
  if (!list) return;
  const rows = getFilteredSubmissions();
  const empty = {
    todo: 'Nothing to answer. New messages from the site will appear here.',
    progress: 'No conversations in progress.',
    closed: 'Nothing here yet.',
    all: 'No messages yet.'
  };
  const filtered = currentSearch.trim() || currentCategory !== 'all' || currentAppType !== 'all';
  list.innerHTML = rows.length
    ? rows.map(messageRowHtml).join('')
    : `<p class="adm-empty">${filtered ? 'No messages match this search.' : empty[currentBox]}</p>`;
}

function openMessageFromRoute(id) {
  const item = id ? submissions.find((s) => s.id === id) : null;
  document.body.classList.toggle('has-message', Boolean(item));
  if (item) {
    if (selectedId !== id) selectSubmission(item);
    window.scrollTo(0, 0);
    return;
  }
  keepDraft();
  selectedId = null;
  stopThread();
  renderSubmissionsList();
  const waitingForData = id && !submissionsLoaded;
  const text = waitingForData ? 'Loading message...' : (id ? 'This message no longer exists.' : 'Choose a message to read it and answer.');
  document.getElementById('submission-detail-panel').innerHTML = `<p class="adm-empty">${text}</p>`;
}

// ---- One message: contact, text, conversation, answer ----
const REPLY_LANGS = { en: 'English', lt: 'Lietuvių', fr: 'Français', pl: 'Polski', ar: 'العربية' };
const REPLY_TEMPLATE_SKIP = ['received', 'admin_alert', 'password_reset'];
const replyDrafts = new Map();
let stopThreadListener = null;

function stopThread() {
  if (stopThreadListener) stopThreadListener();
  stopThreadListener = null;
}

function keepDraft() {
  const form = document.getElementById('reply-form');
  if (!form || !selectedId) return;
  replyDrafts.set(selectedId, {
    subject: document.getElementById('reply-subject')?.value || '',
    text: document.getElementById('reply-text').value,
    lang: document.getElementById('reply-lang')?.value || 'en'
  });
}

const externalLink = (url) => {
  try {
    const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    return u.hostname.includes('.') ? u.href : null;
  } catch {
    return null;
  }
};

// Where to answer people who did not leave an email address
function messengerLink(item) {
  const type = String(item.contactType || '').toLowerCase();
  const raw = String(item.handle || '').trim();
  const nick = raw.replace(/^https?:\/\/[^/]+\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
  const digits = raw.replace(/\D/g, '');
  const okNick = /^[\w.]{2,64}$/.test(nick);
  if (type.includes('telegram') && okNick) return { name: 'Telegram', url: `https://t.me/${nick}` };
  if (type.includes('instagram') && okNick) return { name: 'Instagram', url: `https://ig.me/m/${nick}` };
  if (type.includes('whatsapp') && digits.length > 6) return { name: 'WhatsApp', url: `https://wa.me/${digits}` };
  if (type.includes('phone') && digits.length > 6) return { name: 'phone', url: `tel:+${digits}` };
  return null;
}

function detailFields(item, type) {
  const rows = [
    ['Role', type === 'join_project' && Array.isArray(item.roles) && item.roles.length ? item.roles.join(', ') : item.role],
    ['From', [item.city, item.country].filter(Boolean).join(', ')],
    ['Language', REPLY_LANGS[item.lang]],
    ['Format', item.collaborationFormat],
    ['Available', item.availability],
    ['Project', item.projectTitle],
    ['Project type', item.projectType],
    ['Genre', item.genre],
    ['Stage', item.projectStage]
  ];
  if (type === 'join_project') rows.push(['Volunteer terms', item.voluntaryAcknowledged ? 'Accepted' : 'Not accepted']);
  if (type === 'present_idea') rows.push(['Rights notice', item.ipAcknowledged ? 'Accepted' : 'Not accepted']);
  if (item.isMinor) {
    rows.push(['Under 18', `Yes. Parent consent: ${item.guardianConsent ? 'confirmed' : 'not confirmed'}`], ['Parent contact', item.guardianContact]);
  }
  const html = rows.filter(([, v]) => v && String(v).trim())
    .map(([k, v]) => `<div class="meta-row"><span class="meta-label">${k}</span><span class="meta-value">${escapeHtml(v)}</span></div>`);
  const link = item.portfolioUrl ? externalLink(item.portfolioUrl) : null;
  if (item.portfolioUrl) {
    html.push(`<div class="meta-row"><span class="meta-label">Portfolio</span><span class="meta-value">${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer nofollow" class="adm-textlink">${escapeHtml(item.portfolioUrl)}</a>` : escapeHtml(item.portfolioUrl)}</span></div>`);
  }
  if (item.fileName) {
    html.push(`<div class="meta-row"><span class="meta-label">File</span><span class="meta-value" id="admin-attachment-slot">${escapeHtml(item.fileName)}</span></div>`);
  }
  return html.join('');
}

function detailBlocks(item, type) {
  const blocks = type === 'join_project'
    ? [['Skills and experience', item.skills], ['Previous projects', item.previousProjects], ['What they offer', item.contribution], ['Motivation', item.motivation], ['More', item.additionalInfo]]
    : type === 'present_idea'
      ? [['Synopsis', item.synopsis], ['Meaning of the story', item.storyMeaning], ['Why make it', item.whyBringToLife], ['Looking for', item.collaborationSeeking], ['What they bring', item.resourcesContribution]]
      : [];
  const filled = blocks.filter(([, v]) => v && String(v).trim());
  if (!filled.length) return `<div class="adm-letter">${escapeHtml(item.message)}</div>`;
  return `${filled.map(([k, v]) => `<div class="adm-block"><h3>${k}</h3><div class="adm-letter">${escapeHtml(v)}</div></div>`).join('')}
    <details class="adm-details"><summary>Full original text</summary><div class="adm-letter">${escapeHtml(item.message)}</div></details>`;
}

function replyFormHtml(item) {
  const direct = messengerLink(item);
  const canEmail = isEmail(item.handle);
  const templates = templatesCache.filter((t) => !REPLY_TEMPLATE_SKIP.includes(t.id));
  const templateSelect = `
    <select id="reply-template" class="form-input" aria-label="Reply template">
      <option value="">Start from a template</option>
      ${templates.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(String(t.name || t.id).replace(/^\d+[A-Z]?\.\s*|^Admin Reply — |^Variant — /g, '').replace(/^Admin Reply — /, ''))}</option>`).join('')}
    </select>`;
  if (!canEmail) {
    return `
      <form id="reply-form" class="adm-reply" data-mode="copy">
        <h3>Answer</h3>
        <p class="adm-small">${escapeHtml(item.name)} left ${escapeHtml(item.contactType || 'a contact')}, not an email address: <strong>${escapeHtml(item.handle || item.contact || '')}</strong>. Write here, then paste the text in the chat.</p>
        ${templateSelect}
        <textarea id="reply-text" class="form-input" rows="6" aria-label="Your answer" required></textarea>
        <div class="adm-reply-actions">
          <button type="submit" class="btn-primary">${direct ? `Copy and open ${direct.name}` : 'Copy text'}</button>
          <button type="button" id="btn-mark-answered" class="btn-secondary">Mark as answered</button>
        </div>
        <p id="reply-feedback" class="adm-feedback" role="status"></p>
      </form>`;
  }
  return `
    <form id="reply-form" class="adm-reply" data-mode="email">
      <h3>Answer by email</h3>
      <p class="adm-small">To <strong>${escapeHtml(item.handle)}</strong>. Their next letter will arrive at ${escapeHtml(NOTIFICATION_EMAIL)}.</p>
      ${templateSelect}
      <input type="text" id="reply-subject" class="form-input" maxlength="250" aria-label="Subject" placeholder="Subject" required>
      <textarea id="reply-text" class="form-input" rows="8" maxlength="15000" aria-label="Your answer" placeholder="Write your answer" required></textarea>
      <div class="adm-translate">
        <label for="reply-lang">Email language</label>
        <select id="reply-lang" class="form-input">${Object.entries(REPLY_LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
        <button type="button" id="btn-translate-reply" class="btn-secondary">Translate</button>
      </div>
      <div class="adm-reply-actions">
        <button type="submit" id="btn-send-reply" class="btn-primary">Send answer</button>
        <button type="button" id="btn-test-reply" class="btn-secondary">Send a copy to me first</button>
      </div>
      <p id="reply-feedback" class="adm-feedback" role="status"></p>
    </form>`;
}

async function setSubmissionFields(item, patch) {
  const before = Object.fromEntries(Object.keys(patch).map((k) => [k, item[k]]));
  Object.assign(item, patch);
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTION, item.id), patch);
    updateCounters();
    updateKpiStrip();
    renderSubmissionsList();
    return true;
  } catch (err) {
    Object.assign(item, before);
    reportAdminError(err, OperationType.UPDATE, `${FIRESTORE_COLLECTION}/${item.id}`);
    return false;
  }
}

function syncStatusSelect(item) {
  const sel = document.getElementById('detail-status-select');
  if (sel && selectedId === item.id) sel.value = item.status || 'new';
}

function selectSubmission(item) {
  keepDraft();
  selectedId = item.id;
  if (item.unread) setSubmissionFields(item, { unread: false });
  renderSubmissionsList();

  const panel = document.getElementById('submission-detail-panel');
  const type = getAppTypeInfo(item);
  const status = item.status || 'new';
  const options = CURRENT_STATUSES.includes(status) ? CURRENT_STATUSES : [status, ...CURRENT_STATUSES];

  panel.innerHTML = `
    <a href="#inbox" class="adm-back" id="btn-back-inbox"><svg class="icon-svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M15 5L8 12L15 19"/></svg> Inbox</a>
    <header class="adm-detail-head">
      <div class="adm-grow">
        <span class="feature-kicker">${escapeHtml(type.label)} · ${escapeHtml(formatDate(item))}</span>
        <h2>${escapeHtml(item.name)}</h2>
        <p class="adm-small">${escapeHtml(item.contactType || 'Contact')}: ${escapeHtml(item.handle || item.contact || 'not given')}</p>
      </div>
      <div><label class="form-label" for="detail-status-select">Status</label>
        <select id="detail-status-select" class="form-input">${options.map((s) => `<option value="${escapeHtml(s)}"${s === status ? ' selected' : ''}>${escapeHtml(STATUS_LABELS[s] || s)}</option>`).join('')}</select></div>
    </header>
    <button type="button" id="btn-jump-reply" class="btn-primary adm-jump">Write an answer</button>
    ${detailBlocks(item, type.key)}
    <div class="meta-rows">${detailFields(item, type.key)}</div>
    <div id="reply-thread" class="adm-thread" aria-live="polite"></div>
    ${replyFormHtml(item)}
    <details class="adm-details"${item.notes ? ' open' : ''}><summary>Private notes</summary>
      <textarea id="detail-notes" class="form-input" rows="3" maxlength="5000" aria-label="Private notes">${escapeHtml(item.notes || '')}</textarea>
      <div class="adm-row"><button type="button" id="btn-save-notes" class="btn-secondary btn-sm">Save notes</button><span id="notes-feedback" class="adm-small" role="status"></span></div>
    </details>
    <div class="adm-row adm-detail-foot">
      <button type="button" id="btn-mark-unread" class="btn-secondary btn-sm">Mark unread</button>
      <button type="button" id="btn-deal-memo" class="btn-secondary btn-sm">Agreement PDF</button>
      <button type="button" id="btn-delete-sub" class="btn-secondary btn-sm is-danger">Delete</button>
    </div>`;

  document.getElementById('btn-jump-reply').addEventListener('click', () => {
    document.getElementById('reply-text').focus({ preventScroll: true });
    document.getElementById('reply-form').scrollIntoView({ block: 'start' });
  });
  document.getElementById('detail-status-select').addEventListener('change', async (e) => {
    if (!(await setSubmissionFields(item, { status: e.target.value }))) syncStatusSelect(item);
  });
  document.getElementById('btn-save-notes').addEventListener('click', async () => {
    const ok = await setSubmissionFields(item, { notes: document.getElementById('detail-notes').value.slice(0, 5000) });
    const fb = document.getElementById('notes-feedback');
    if (fb) fb.textContent = ok ? 'Saved' : 'Not saved';
  });
  document.getElementById('btn-mark-unread').addEventListener('click', async () => {
    if (await setSubmissionFields(item, { unread: true })) goTo('#inbox');
  });
  document.getElementById('btn-deal-memo').addEventListener('click', () => openAgreementModal(item));
  document.getElementById('btn-delete-sub').addEventListener('click', async () => {
    const confirmed = await openConfirmModal('Delete this message?', `The message from ${item.name} will be deleted for good. To keep it out of the way instead, set its status to Archived.`, 'Delete');
    if (!confirmed) return;
    try {
      await deleteDoc(doc(db, FIRESTORE_COLLECTION, item.id));
      submissions = submissions.filter((s) => s.id !== item.id);
      replyDrafts.delete(item.id);
      selectedId = null;
      updateCounters();
      updateKpiStrip();
      goTo('#inbox');
      showBanner('ok', 'Message deleted', `From ${item.name}.`);
    } catch (err) {
      reportAdminError(err, OperationType.DELETE, `${FIRESTORE_COLLECTION}/${item.id}`);
    }
  });

  if (item.fileName && item.storagePath) {
    getDownloadURL(storageRefFn(storage, item.storagePath))
      .then((url) => {
        const slot = document.getElementById('admin-attachment-slot');
        if (selectedId === item.id && slot) slot.innerHTML = `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="adm-textlink">${escapeHtml(item.fileName)}</a>`;
      })
      .catch(() => {
        const slot = document.getElementById('admin-attachment-slot');
        if (selectedId === item.id && slot) slot.textContent = `${item.fileName} (the file could not be opened)`;
      });
  }
  bindReplyForm(item);
  watchThread(item);
}

function bindReplyForm(item) {
  const form = document.getElementById('reply-form');
  const textEl = document.getElementById('reply-text');
  const subjectEl = document.getElementById('reply-subject');
  const langEl = document.getElementById('reply-lang');
  const templateEl = document.getElementById('reply-template');
  const say = (msg, bad = false) => {
    const fb = document.getElementById('reply-feedback');
    if (!fb || selectedId !== item.id) return;
    fb.textContent = msg;
    fb.classList.toggle('is-bad', bad);
  };

  const draft = replyDrafts.get(item.id);
  textEl.value = draft?.text || '';
  if (subjectEl) subjectEl.value = draft?.subject || `Re: ${item.projectTitle || 'your message to DP FILMS'}`.slice(0, 250);
  if (langEl) langEl.value = draft?.lang || (REPLY_LANGS[item.lang] ? item.lang : 'en');

  let fromTemplate = '';
  templateEl.addEventListener('change', async () => {
    const tmpl = templatesCache.find((t) => t.id === templateEl.value);
    if (!tmpl) return;
    if (textEl.value.trim() && textEl.value !== fromTemplate
      && !(await openConfirmModal('Replace your text?', 'The template will replace what you have written.', 'Replace'))) {
      templateEl.value = '';
      return;
    }
    const data = {
      name: item.name || 'friend', role: item.role || 'Artist', country: item.country || 'Global',
      proposalType: item.type || 'your idea', message: item.message || ''
    };
    fromTemplate = renderHandlebars(tmpl.text, data);
    textEl.value = fromTemplate;
    if (subjectEl) subjectEl.value = renderHandlebars(tmpl.subject, data).slice(0, 250);
  });

  document.getElementById('btn-mark-answered')?.addEventListener('click', async () => {
    if (await setSubmissionFields(item, { status: 'contacted' })) {
      syncStatusSelect(item);
      say('Moved to In progress.');
    }
  });

  document.getElementById('btn-translate-reply')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (!textEl.value.trim()) { say('Write the answer first, then translate it.', true); return; }
    if (isStaticHostMode) {
      openGoogleTranslate(textEl.value, langEl.value);
      say('Google Translate opened in a new tab. Paste the result back here.');
      return;
    }
    btn.disabled = true;
    say('Translating...');
    try {
      const result = await callTranslateEmailApi(subjectEl.value, textEl.value, langEl.value);
      subjectEl.value = result.subject;
      textEl.value = result.text;
      say('Translated. Read it once more before sending.');
    } catch (err) {
      say(`Could not translate: ${err.message}`, true);
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('btn-test-reply')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (!form.reportValidity()) return;
    btn.disabled = true;
    try {
      const myEmail = auth.currentUser.email;
      await queueReplyMail({ to: myEmail, subject: `[TEST] ${subjectEl.value.trim()}`, text: textEl.value, lang: langEl.value });
      say(`A copy is on its way to ${myEmail}.`);
    } catch (err) {
      say(`Could not send: ${err.message}`, true);
    } finally {
      btn.disabled = false;
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = textEl.value.trim();
    if (!text) { say('Write the answer first.', true); return; }

    if (form.dataset.mode === 'copy') {
      const direct = messengerLink(item);
      // The tab opens inside the click itself, otherwise phones block it
      if (direct) window.open(direct.url, '_blank', 'noopener');
      try {
        await navigator.clipboard.writeText(text);
        say('Text copied. Paste it in the chat, then mark the message as answered.');
      } catch {
        textEl.select();
        say('Copy the selected text by hand: the browser blocked copying.', true);
      }
      return;
    }

    const btn = document.getElementById('btn-send-reply');
    btn.disabled = true;
    say('Sending...');
    try {
      await queueReplyMail({ to: item.handle.trim(), subject: subjectEl.value.trim(), text, lang: langEl.value, item });
    } catch (err) {
      btn.disabled = false;
      say(`Not sent: ${err.message}`, true);
      reportAdminError(err, OperationType.CREATE, 'mail');
      return;
    }
    replyDrafts.delete(item.id);
    if (selectedId === item.id) {
      textEl.value = '';
      templateEl.value = '';
      btn.disabled = false;
    }
    const moved = boxOf(item) === 'todo' && await setSubmissionFields(item, { status: 'contacted' });
    syncStatusSelect(item);
    say(moved ? 'Answer handed to the mail service. The message moved to In progress.' : 'Answer handed to the mail service.');
  });
}

async function queueReplyMail({ to, subject, text, lang, item = null }) {
  const eyebrows = { en: 'DP FILMS · Studio Reply', lt: 'DP FILMS · Atsakymas', fr: 'DP FILMS · Réponse', pl: 'DP FILMS · Odpowiedź', ar: 'DP FILMS · رد' };
  const html = wrapBrandedEmailHtml({
    eyebrow: eyebrows[lang] || eyebrows.en,
    heading: escapeHtml(subject),
    bodyHtml: `<div style="white-space:pre-wrap;font-size:15px;line-height:1.65;">${escapeHtml(text)}</div>`,
    lang,
    logoUrl: EMAIL_LOGO_URL
  });
  if (html.length > 40000) throw new Error('The text is too long for one email.');
  return addDoc(collection(db, 'mail'), {
    from: TRIGGER_EMAIL_FROM,
    to: [to],
    replyTo: NOTIFICATION_EMAIL,
    notificationKind: 'admin_reply',
    ...(item ? { submissionId: item.id, applicantName: String(item.name || '').slice(0, 120) } : {}),
    lang,
    message: { subject: subject.slice(0, 250), text, html },
    createdAt: serverTimestamp()
  });
}

// What happened to an email, in plain words
function mailState(m) {
  const state = m.delivery?.state;
  const ageMin = m.createdAt?.seconds ? (Date.now() / 1000 - m.createdAt.seconds) / 60 : 0;
  if (state === 'SUCCESS') return { kind: 'ok', label: 'Sent' };
  if (state === 'ERROR') return { kind: 'fail', label: 'Not delivered', detail: String(m.delivery.error || 'The mail service gave no reason.') };
  if (!state && ageMin > 10) return { kind: 'fail', label: 'Stuck', detail: 'The mail service has not picked this email up. Check the Trigger Email extension in Firebase.' };
  return { kind: 'warn', label: 'Sending' };
}

function watchThread(item) {
  stopThread();
  const box = document.getElementById('reply-thread');
  stopThreadListener = onSnapshot(query(collection(db, 'mail'), where('submissionId', '==', item.id), limit(50)), (snap) => {
    if (selectedId !== item.id || !box.isConnected) return;
    const mails = sortMailDocsDesc(snap.docs).reverse().map((d) => d.data({ serverTimestamps: 'estimate' }));
    const replies = mails.filter((m) => m.notificationKind === 'admin_reply');
    const auto = mails.find((m) => m.notificationKind === 'visitor_confirmation');
    box.innerHTML = [
      auto ? `<p class="adm-small">Automatic confirmation to the sender: ${escapeHtml(mailState(auto).label.toLowerCase())}.</p>` : '',
      ...replies.map((m) => {
        const st = mailState(m);
        return `<div class="adm-sent">
          <div class="adm-sent-head"><strong>You answered</strong><time>${escapeHtml(formatDate(m))}</time><span class="diag-badge is-${st.kind}">${st.label}</span></div>
          <p class="adm-sent-subject">${escapeHtml(m.message?.subject || '')}</p>
          <div class="adm-letter">${escapeHtml(m.message?.text || '')}</div>
          ${st.detail ? `<p class="adm-feedback is-bad">${escapeHtml(st.detail)}</p>` : ''}
        </div>`;
      })
    ].join('');
  }, (err) => {
    if (selectedId === item.id) box.innerHTML = `<p class="adm-feedback is-bad">Could not load earlier answers: ${escapeHtml(err.message)}</p>`;
  });
}

async function loadFallbackSubmissions() {
  const panel = document.getElementById('fallback-submissions-panel');
  const countEl = document.getElementById('fallback-subs-count');
  const tbody = document.getElementById('fallback-submissions-tbody');
  try {
    const user = auth.currentUser;
    if (!user) return;
    const token = await user.getIdToken();
    const res = await fetchJsonSafe('/api/cms/fallback-submissions', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.isJson && (res.status === 404 || res.status === 405)) {
      isStaticHostMode = true;
      fallbackSubmissions = [];
      if (panel) panel.style.display = 'none';
      updateKpiStrip();
      return;
    }
    if (!res.ok || !res.data) return;
    fallbackSubmissions = Array.isArray(res.data.items) ? res.data.items : [];
    if (countEl) countEl.textContent = String(fallbackSubmissions.length);
    if (panel) panel.style.display = fallbackSubmissions.length ? 'block' : 'none';
    if (tbody) {
      tbody.innerHTML = fallbackSubmissions.map((item) => `
        <tr>
          <td><strong>${escapeHtml(item.name)}</strong><br><span class="t-mono" style="opacity:0.75;">${escapeHtml(item.role || '')}</span></td>
          <td class="t-mono">${escapeHtml(item.handle || item.contact || '')}</td>
          <td class="t-mono" style="font-size:0.72rem;">${escapeHtml(item.diagnosticStage || 'fallback')}<br>${escapeHtml(item.firestoreError || item.mailError || 'No error recorded')}</td>
          <td class="t-mono tabular">${escapeHtml(formatDate(item))}</td>
          <td style="white-space:nowrap;">
            <button type="button" class="btn-secondary btn-sm btn-promote-fb" data-id="${escapeHtml(item.id)}">Promote to Firestore</button>
            <button type="button" class="btn-secondary btn-sm btn-del-fb" data-id="${escapeHtml(item.id)}">Dismiss</button>
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.btn-promote-fb').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const target = fallbackSubmissions.find((x) => x.id === btn.dataset.id);
          if (!target) return;
          try {
            const docId = target.id.replace(/[^a-zA-Z0-9_-]/g, '_');
            await setDoc(doc(db, FIRESTORE_COLLECTION, docId), {
              name: String(target.name || 'Applicant').slice(0, 120),
              country: String(target.country || 'Global').slice(0, 120),
              role: String(target.role || 'Other').slice(0, 80),
              category: String(target.category || normalizeCategory(target)).slice(0, 40),
              type: String(target.type || 'Join the Film Team').slice(0, 80),
              contactType: String(target.contactType || 'Email').slice(0, 40),
              handle: String(target.handle || target.contact || 'unknown').slice(0, 200),
              contact: String(target.contact || target.handle || 'unknown').slice(0, 250),
              message: String(target.message || '').slice(0, 8000),
              status: 'new',
              unread: true,
              notes: '',
              lang: REPLY_LANGS[target.lang] ? target.lang : 'en',
              fileName: target.fileName || null,
              fileSizeBytes: target.fileSizeBytes || null,
              fileMimeType: target.fileMimeType || null,
              storagePath: target.storagePath || null,
              fileUrl: null,
              createdAt: serverTimestamp()
            });
            const tkn = await auth.currentUser.getIdToken();
            await fetch(`/api/cms/fallback-submissions/${encodeURIComponent(target.id)}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${tkn}` }
            });
            showBanner('ok', 'Promoted to Firestore', `Moved "${target.name}" into Firestore "${FIRESTORE_COLLECTION}".`);
            await loadFallbackSubmissions();
          } catch (err) {
            reportAdminError(err, OperationType.CREATE, `${FIRESTORE_COLLECTION}/${target.id}`);
          }
        });
      });

      tbody.querySelectorAll('.btn-del-fb').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.id;
          const confirmed = await openConfirmModal('Dismiss Fallback Entry', 'Remove this record from the server fallback file?');
          if (!confirmed) return;
          try {
            const tkn = await auth.currentUser.getIdToken();
            await fetch(`/api/cms/fallback-submissions/${encodeURIComponent(id)}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${tkn}` }
            });
            await loadFallbackSubmissions();
          } catch (err) {
            showBanner('error', 'Server Error', err.message);
          }
        });
      });
    }
    updateKpiStrip();
  } catch (err) {
    console.warn('[CMS] Fallback submissions read notice:', err);
  }
}

document.getElementById('btn-refresh-fallback-subs')?.addEventListener('click', loadFallbackSubmissions);
document.querySelectorAll('[data-box]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentBox = btn.dataset.box;
    document.querySelectorAll('[data-box]').forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
    renderSubmissionsList();
  });
});
document.getElementById('admin-search')?.addEventListener('input', (e) => { currentSearch = e.target.value; renderSubmissionsList(); });
document.getElementById('admin-type-filter')?.addEventListener('change', (e) => { currentAppType = e.target.value; renderSubmissionsList(); });
document.getElementById('admin-cat-filter')?.addEventListener('change', (e) => { currentCategory = e.target.value; renderSubmissionsList(); });

document.getElementById('btn-export-csv')?.addEventListener('click', () => {
  const rows = getFilteredSubmissions();
  const csvLines = [['Name', 'Country', 'Role', 'Category', 'Type', 'Contact', 'Status', 'Message'].join(',')];
  rows.forEach((s) => {
    csvLines.push([
      s.name || '', s.country || '', s.role || '', normalizeCategory(s),
      s.type || '', s.handle || s.contact || '', s.status || 'new',
      (s.message || '').replace(/\r?\n/g, ' ')
    ].map((v) => `"${String(v).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`).join(','));
  });
  const blob = new Blob(['\uFEFF', csvLines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `DP_FILMS_Submissions_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

// ----------------------------------------------------------------------
// 5. EMAIL TEMPLATES, MAIL QUEUE & SEND MODAL
// ----------------------------------------------------------------------
async function loadTemplates() {
  try {
    const snap = await getDocs(query(collection(db, 'mailTemplates'), limit(50)));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    templatesCache = list.length ? list : [...defaultMailTemplates];
  } catch (err) {
    templatesCache = [...defaultMailTemplates];
    reportAdminError(err, OperationType.LIST, 'mailTemplates');
  }
  const tbody = document.getElementById('templates-tbody');
  if (!tbody) return;
  tbody.innerHTML = templatesCache.map((t) => `
    <tr>
      <td><code>${escapeHtml(t.id)}</code></td>
      <td><strong>${escapeHtml(t.name || t.id)}</strong></td>
      <td>${escapeHtml(t.category || 'General')}</td>
      <td>${escapeHtml(t.subject || '')}</td>
      <td style="white-space:nowrap;">
        <button type="button" class="btn-secondary btn-sm btn-edit-tmpl" data-id="${escapeHtml(t.id)}">Edit</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.btn-edit-tmpl').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tmpl = templatesCache.find((x) => x.id === btn.dataset.id);
      if (tmpl) openEditTemplateModal(tmpl);
    });
  });
}

function sortMailDocsDesc(docs) {
  const docTs = (docSnap) => {
    const d = docSnap.data() || {};
    return d.createdAt?.seconds || d.delivery?.endTime?.seconds || d.delivery?.startTime?.seconds || 0;
  };
  return [...docs].sort((a, b) => docTs(b) - docTs(a));
}

function renderMailQueue() {
  const tbody = document.getElementById('mail-queue-tbody');
  if (!tbody) return;
  if (!recentMail.length) {
    tbody.innerHTML = '<tr><td colspan="4">No emails yet.</td></tr>';
    return;
  }
  tbody.innerHTML = recentMail.slice(0, 20).map((m) => {
    const st = mailState(m);
    return `
      <tr>
        <td><strong>${escapeHtml(m.message?.subject || 'Untitled')}</strong></td>
        <td>${escapeHtml((m.to || []).join(', '))}</td>
        <td><span class="diag-badge is-${st.kind}">${st.label}</span></td>
        <td>${escapeHtml(st.detail || formatDate(m))}</td>
      </tr>`;
  }).join('');
}

document.getElementById('btn-refresh-mail-queue')?.addEventListener('click', () => {
  if (!unsubscribeMail) bootDashboard();
  renderMailQueue();
});

document.getElementById('btn-seed-templates')?.addEventListener('click', async () => {
  try {
    for (const tmpl of defaultMailTemplates) {
      await setDoc(doc(db, 'mailTemplates', tmpl.id), { ...tmpl, updatedAt: new Date().toISOString() });
    }
    showBanner('ok', 'Templates Installed', `Saved ${defaultMailTemplates.length} email templates to Firestore.`);
    await loadTemplates();
  } catch (err) {
    reportAdminError(err, OperationType.WRITE, 'mailTemplates');
  }
});

function openEditTemplateModal(tmpl = null) {
  document.getElementById('tmpl-id').value = tmpl?.id || '';
  document.getElementById('tmpl-id').readOnly = Boolean(tmpl?.id);
  document.getElementById('tmpl-category').value = tmpl?.category || 'General';
  document.getElementById('tmpl-name').value = tmpl?.name || '';
  document.getElementById('tmpl-subject').value = tmpl?.subject || '';
  document.getElementById('tmpl-text').value = tmpl?.text || '';
  document.getElementById('tmpl-html').value = tmpl?.html || '';
  document.getElementById('tmpl-save-feedback').textContent = '';
  openModal('modal-edit-template');
}

document.getElementById('btn-new-template')?.addEventListener('click', () => openEditTemplateModal(null));

document.getElementById('form-save-template')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('tmpl-id').value.trim();
  const fb = document.getElementById('tmpl-save-feedback');
  try {
    await setDoc(doc(db, 'mailTemplates', id), {
      id,
      category: document.getElementById('tmpl-category').value,
      name: document.getElementById('tmpl-name').value.trim().slice(0, 100),
      subject: document.getElementById('tmpl-subject').value.trim().slice(0, 250),
      text: document.getElementById('tmpl-text').value.slice(0, 15000),
      html: document.getElementById('tmpl-html').value.slice(0, 30000),
      updatedAt: new Date().toISOString()
    });
    closeModal('modal-edit-template');
    showBanner('ok', 'Template Saved', `Saved email template "${id}".`);
    await loadTemplates();
  } catch (err) {
    if (fb) fb.textContent = err.message;
    reportAdminError(err, OperationType.WRITE, `mailTemplates/${id}`);
  }
});

function openGoogleTranslate(text, lang) {
  const url = `https://translate.google.com/?sl=auto&tl=${encodeURIComponent(lang)}&op=translate&text=${encodeURIComponent(text.slice(0, 4500))}`;
  window.open(url, '_blank', 'noopener');
}

async function callTranslateEmailApi(subject, text, targetLang) {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in first.');
  const token = await user.getIdToken();
  const res = await fetch('/api/translate-email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ subject, text, targetLang })
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.error || `Translation request failed (HTTP ${res.status})`);
  }
  return json;
}

document.getElementById('btn-translate-template')?.addEventListener('click', async () => {
  const btn = document.getElementById('btn-translate-template');
  const fb = document.getElementById('tmpl-save-feedback');
  const subjectEl = document.getElementById('tmpl-subject');
  const textEl = document.getElementById('tmpl-text');
  const targetLang = document.getElementById('tmpl-translate-lang')?.value || 'en';
  if (isStaticHostMode) {
    openGoogleTranslate(textEl.value, targetLang);
    if (fb) fb.textContent = 'Google Translate opened in a new tab. Paste the result back here.';
    return;
  }
  const origLabel = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Translating...';
  if (fb) fb.textContent = '';
  try {
    const result = await callTranslateEmailApi(subjectEl.value, textEl.value, targetLang);
    subjectEl.value = result.subject;
    textEl.value = result.text;
    if (fb) fb.textContent = `Translated to ${targetLang.toUpperCase()}.`;
  } catch (err) {
    if (fb) fb.textContent = `Translation error: ${err.message}`;
  } finally {
    btn.disabled = false;
    btn.textContent = origLabel;
  }
});

function openAgreementModal(item) {
  const box = document.getElementById('agreement-printable');
  const fb = document.getElementById('agreement-feedback');
  if (fb) fb.textContent = '';
  const dateStr = new Date().toISOString().slice(0, 10);
  box.innerHTML = `
    <div style="border-bottom:2px solid #113939;padding-bottom:12px;margin-bottom:16px;">
      <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#113939;font-weight:700;">DP FILMS · Collaboration Deal Memo</div>
      <h3 style="margin-top:6px;">Short Film Production &amp; Screen Credit Agreement</h3>
      <div style="font-size:12px;color:#113939;">Date: ${dateStr} · Reference: DP-${escapeHtml(item.id.slice(0, 8).toUpperCase())}</div>
    </div>
    <p style="margin-bottom:12px;font-size:14px;"><strong>Producer / Director:</strong> Dominik Šuškevič (DP FILMS) · Lithuania · info@dominikphotofficial.lt</p>
    <p style="margin-bottom:16px;font-size:14px;"><strong>Collaborator:</strong> ${escapeHtml(item.name)} · Role: ${escapeHtml(item.role)} · Country: ${escapeHtml(item.country)}</p>
    <p style="margin-bottom:12px;font-size:14px;"><strong>1. Guaranteed Screen Credit:</strong> Collaborator shall receive official opening and/or closing title credit as "${escapeHtml(item.name)} — ${escapeHtml(item.role)}" across all festival screenings and digital releases.</p>
    <p style="margin-bottom:12px;font-size:14px;"><strong>2. Intellectual Property:</strong> Author retains 100% moral copyright over original writing/compositions and grants DP FILMS a non-exclusive production license for this film.</p>
    <p style="margin-bottom:24px;font-size:14px;"><strong>3. Deliverables:</strong> Both parties commit to respectful communication and delivery of agreed creative elements. Master video files and stills will be shared for showreel use.</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;font-size:13px;padding-top:16px;border-top:1px solid #111313;">
      <div><strong>Dominik Šuškevič</strong><br><br>__________________________</div>
      <div><strong>${escapeHtml(item.name)}</strong><br><br>__________________________</div>
    </div>
  `;
  openModal('modal-agreement');
}

document.getElementById('btn-copy-agreement')?.addEventListener('click', () => {
  const text = document.getElementById('agreement-printable')?.innerText || '';
  const fb = document.getElementById('agreement-feedback');
  navigator.clipboard.writeText(text)
    .then(() => { if (fb) fb.textContent = 'Deal Memo copied to clipboard.'; })
    .catch(() => { if (fb) fb.textContent = 'Clipboard permission blocked.'; });
});

// The PDF library loads only when needed, and from this site rather than a third party
function loadPdfLibrary() {
  if (window.html2pdf) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/assets/vendor/html2pdf.bundle.min.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('The PDF tool could not be loaded.'));
    document.head.append(script);
  });
}

document.getElementById('btn-download-pdf')?.addEventListener('click', async () => {
  const fb = document.getElementById('agreement-feedback');
  try {
    if (fb) fb.textContent = 'Preparing PDF...';
    await loadPdfLibrary();
    await window.html2pdf().from(document.getElementById('agreement-printable')).save('DP_FILMS_Collaboration_Deal_Memo.pdf');
    if (fb) fb.textContent = 'PDF saved.';
  } catch (err) {
    if (fb) fb.textContent = err.message;
  }
});

// ----------------------------------------------------------------------
// 6. SYSTEM DIAGNOSTICS SUITE
// ----------------------------------------------------------------------
function renderDiagRows(containerId, items) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = items.map((row) => `
    <div class="diag-row">
      <span>${escapeHtml(row.label)}</span>
      <span class="diag-badge is-${row.status === 'ok' ? 'ok' : (row.status === 'warn' ? 'warn' : 'fail')}">${escapeHtml(row.badge || row.status.toUpperCase())}</span>
      ${row.detail ? `<div class="diag-row-detail">${escapeHtml(row.detail)}</div>` : ''}
    </div>
  `).join('');
}

async function loadRulesBundle() {
  const preFs = document.getElementById('code-firestore-rules');
  const preSt = document.getElementById('code-storage-rules');
  const projLabel = document.getElementById('rules-proj-label');
  if (projLabel) projLabel.textContent = firebaseConfig.projectId;
  if (rulesBundleCache) return rulesBundleCache;
  try {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      const res = await fetchJsonSafe('/api/cms/rules-bundle', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok && res.data?.firestoreRules) {
        rulesBundleCache = res.data;
        if (preFs) preFs.textContent = rulesBundleCache.firestoreRules;
        if (preSt) preSt.textContent = rulesBundleCache.storageRules || '';
        return rulesBundleCache;
      }
    }
  } catch {
    // Static hosting fallback below
  }
  const readRules = async (path) => {
    const text = await fetch(path).then((r) => (r.ok ? r.text() : '')).catch(() => '');
    return text.startsWith('rules_version') ? text : '';
  };
  const [firestoreRules, storageRules] = await Promise.all([readRules('/firestore.rules'), readRules('/storage.rules')]);
  if (!firestoreRules) {
    if (preFs) preFs.textContent = 'Could not load firestore.rules.';
    if (preSt) preSt.textContent = 'Could not load storage.rules.';
    return null;
  }
  rulesBundleCache = { firestoreRules, storageRules, source: 'static-files' };
  if (preFs) preFs.textContent = rulesBundleCache.firestoreRules;
  if (preSt) preSt.textContent = rulesBundleCache.storageRules;
  return rulesBundleCache;
}

document.getElementById('btn-copy-firestore-rules')?.addEventListener('click', async () => {
  const bundle = await loadRulesBundle();
  if (!bundle?.firestoreRules) return;
  navigator.clipboard.writeText(bundle.firestoreRules)
    .then(() => showBanner('ok', 'Copied firestore.rules', `Paste into Firebase Console / Firestore Database / Rules for "${firebaseConfig.projectId}", then click Publish.`))
    .catch(() => {});
});

document.getElementById('btn-copy-storage-rules')?.addEventListener('click', async () => {
  const bundle = await loadRulesBundle();
  if (!bundle?.storageRules) return;
  navigator.clipboard.writeText(bundle.storageRules)
    .then(() => showBanner('ok', 'Copied storage.rules', `Paste into Firebase Console / Storage / Rules for "${firebaseConfig.projectId}", then click Publish.`))
    .catch(() => {});
});

async function probePublicRestEndpoint(url, options = {}) {
  const t0 = performance.now();
  try {
    const r = await fetch(url, options);
    const txt = await r.text();
    let reason = r.ok ? 'OK' : `HTTP_${r.status}`;
    try {
      const j = JSON.parse(txt);
      if (Array.isArray(j) && j[0]?.error) reason = j[0].error.status || j[0].error.message || reason;
      else if (j?.error) reason = j.error.status || j.error.message || reason;
    } catch {
      // ignore
    }
    return { ok: r.ok, httpStatus: r.status, ms: Math.round(performance.now() - t0), reason };
  } catch (err) {
    return { ok: false, httpStatus: 0, ms: Math.round(performance.now() - t0), reason: err?.message || 'FETCH_ERROR' };
  }
}

async function runFullDiagnostics(quiet = false) {
  const user = auth.currentUser;
  const runBtn = document.getElementById('btn-run-diagnostics');
  if (runBtn && !quiet) {
    runBtn.disabled = true;
    runBtn.textContent = 'Running checks...';
  }

  loadRulesBundle();

  // 1. Runtime & Auth Telemetry
  const envRows = [
    {
      label: 'Firebase Project / DB',
      status: 'ok',
      badge: firebaseConfig.projectId,
      detail: `Database: ${firebaseConfig.firestoreDatabaseId || '(default)'} · Bucket: ${firebaseConfig.storageBucket}`
    },
    {
      label: 'Browser Origin & Auth Domain',
      status: 'ok',
      badge: window.location.hostname,
      detail: `authDomain: ${firebaseConfig.authDomain} (Ensure ${window.location.hostname} is listed in Auth Authorized Domains)`
    },
    {
      label: 'Admin Session',
      status: user && user.emailVerified && isAuthorizedAdminEmail(user.email) ? 'ok' : 'fail',
      badge: user?.emailVerified ? 'VERIFIED' : 'UNVERIFIED',
      detail: user ? `${user.email} · UID: ${user.uid}` : 'Not signed in'
    }
  ];

  // 2. Server Diagnostics & Public REST Probes (auto-falls back to direct browser Firestore REST probes on GitHub Pages)
  let serverDiag = null;
  const publicRows = [];
  const classifyPublicProbe = (label, p, isOptionalDoc = false) => {
    if (p?.ok) {
      return {
        label,
        status: 'ok',
        badge: `HTTP ${p.httpStatus} (${p.ms}ms)`,
        detail: 'Direct unauthenticated Firestore read succeeded.'
      };
    }
    if (p?.httpStatus === 404 || p?.reason === 'NOT_FOUND') {
      return {
        label,
        status: 'warn',
        badge: `HTTP 404 · DOC MISSING`,
        detail: isOptionalDoc
          ? `Firestore rules ALLOW public read (${p.ms}ms), but this optional document does not exist yet in "${firebaseConfig.projectId}". Click "Initialize Optional Docs" below to create it.`
          : `Firestore rules allow access (${p.ms}ms), document not found yet.`
      };
    }
    return {
      label,
      status: 'fail',
      badge: `HTTP ${p?.httpStatus || 0}`,
      detail: `Blocked (${p?.reason || 'PERMISSION_DENIED'}) — publish updated firestore.rules on "${firebaseConfig.projectId}".`
    };
  };

  try {
    const res = await fetchJsonSafe('/api/diagnostics');
    if (res.ok && res.data?.firebase) {
      isStaticHostMode = false;
      serverDiag = res.data;
      const probes = serverDiag.firebase?.publicRestProbes || {};
      [
        ['Public Read · test/connection', probes.testConnection, true],
        ['Public Query · films (published==true)', probes.filmsPublishedQuery, false],
        ['Public Query · projects (published==true)', probes.projectsPublishedQuery, false],
        ['Public Read · siteContent/about', probes.siteContentAbout, true]
      ].forEach(([label, p, opt]) => {
        publicRows.push(classifyPublicProbe(label, p, opt));
      });
      publicRows.push({
        label: 'Server Fallback Queue (data/submissions.json)',
        status: serverDiag.server?.fallbackStore?.writable ? 'ok' : 'fail',
        badge: serverDiag.server?.fallbackStore?.writable ? `${serverDiag.server.fallbackStore.queuedCount} QUEUED` : 'UNWRITABLE',
        detail: `SSR CMS Source: ${serverDiag.server?.cmsSync?.source || 'unknown'} · Node ${serverDiag.server?.nodeVersion || ''}`
      });
    } else {
      isStaticHostMode = true;
      const dbId = encodeURIComponent(firebaseConfig.firestoreDatabaseId || '(default)');
      const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${dbId}/documents`;
      const [connP, filmsP, projP, aboutP, brandP, contactsP, awardsP] = await Promise.all([
        probePublicRestEndpoint(`${base}/test/connection`),
        probePublicRestEndpoint(`${base}:runQuery`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'films' }], where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } }, limit: 1 } })
        }),
        probePublicRestEndpoint(`${base}:runQuery`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'projects' }], where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } }, limit: 1 } })
        }),
        probePublicRestEndpoint(`${base}/siteContent/about`),
        probePublicRestEndpoint(`${base}/siteContent/brand`),
        probePublicRestEndpoint(`${base}/siteContent/contacts`),
        probePublicRestEndpoint(`${base}/siteContent/awards`)
      ]);
      [
        ['Public Read · test/connection', connP, true],
        ['Public Query · films (published==true)', filmsP, false],
        ['Public Query · projects (published==true)', projP, false],
        ['Public Read · siteContent/about', aboutP, true],
        ['Public Read · siteContent/brand', brandP, true],
        ['Public Read · siteContent/contacts', contactsP, true],
        ['Public Read · siteContent/awards', awardsP, true]
      ].forEach(([label, p, opt]) => {
        publicRows.push(classifyPublicProbe(label, p, opt));
      });
      publicRows.push({
        label: 'Hosting Runtime',
        status: 'ok',
        badge: 'STATIC HOST (CDN)',
        detail: 'GitHub Pages / static CDN detected (/api/* routes disabled; all writes run directly via Firebase).'
      });
    }
  } catch (err) {
    publicRows.push({
      label: 'Public REST Diagnostics',
      status: 'fail',
      badge: 'ERROR',
      detail: err.message
    });
  }

  // 3. Admin SDK Read Matrix & Storage Probe
  const adminRows = [];
  const sdkConn = await testConnection();
  adminRows.push({
    label: 'SDK getDocFromServer (test/connection)',
    status: sdkConn.ok ? 'ok' : (sdkConn.code === 'not-found' ? 'warn' : 'fail'),
    badge: sdkConn.ok ? 'CONNECTED' : sdkConn.code,
    detail: sdkConn.message
  });

  const collectionsToCheck = [
    ['films', () => getDocs(query(collection(db, 'films'), limit(25)))],
    ['projects', () => getDocs(query(collection(db, 'projects'), limit(25)))],
    ['siteContent/about', () => getDoc(doc(db, 'siteContent', 'about'))],
    ['siteContent/brand', () => getDoc(doc(db, 'siteContent', 'brand'))],
    ['siteContent/contacts', () => getDoc(doc(db, 'siteContent', 'contacts'))],
    ['siteContent/awards', () => getDoc(doc(db, 'siteContent', 'awards'))],
    ['adminConfig/owner', () => getDoc(doc(db, 'adminConfig', 'owner'))],
    ['team', () => getDocs(query(collection(db, 'team'), limit(25)))],
    ['submissions', () => getDocs(query(collection(db, FIRESTORE_COLLECTION), limit(25)))],
    ['mailTemplates', () => getDocs(query(collection(db, 'mailTemplates'), limit(25)))],
    ['mail (Trigger Email)', () => getDocs(query(collection(db, 'mail'), limit(10)))]
  ];

  for (const [colName, fn] of collectionsToCheck) {
    try {
      const snap = await fn();
      const countDesc = typeof snap.size === 'number' ? `${snap.size} docs` : (snap.exists() ? 'exists' : 'not seeded yet');
      adminRows.push({
        label: `Admin SDK Read · ${colName}`,
        status: 'ok',
        badge: countDesc,
        detail: `Read permitted for ${user?.email || 'admin'}`
      });
    } catch (err) {
      adminRows.push({
        label: `Admin SDK Read · ${colName}`,
        status: 'fail',
        badge: err?.code || 'ERROR',
        detail: err?.message || String(err)
      });
    }
  }

  // 3B. Trigger Email Delivery Extension Live Inspector
  const mailRows = [];
  try {
    const mailSnap = await getDocs(query(collection(db, 'mail'), limit(25)));
    const recentMailDocs = sortMailDocsDesc(mailSnap.docs).slice(0, 8);
    mailRows.push({
      label: 'Expected Sender / Recipient',
      status: 'ok',
      badge: TRIGGER_EMAIL_FROM,
      detail: `Notification recipient: ${NOTIFICATION_EMAIL} · Target Firestore collection: "mail" · Database: ${firebaseConfig.firestoreDatabaseId || '(default)'}`
    });
    if (!recentMailDocs.length) {
      mailRows.push({
        label: 'Trigger Email Queue Status',
        status: 'warn',
        badge: 'EMPTY',
        detail: 'No mail documents found yet. Run "Send Live Test Proposal" above to test queue + SMTP delivery.'
      });
    } else {
      let noDeliveryCount = 0;
      let errorCount = 0;
      let successCount = 0;
      let latestErrorMsg = '';
      recentMailDocs.forEach((docSnap) => {
        const d = docSnap.data();
        const st = d.delivery?.state;
        if (!st) noDeliveryCount += 1;
        else if (st === 'ERROR' || st === 'RETRY') {
          errorCount += 1;
          if (!latestErrorMsg && d.delivery?.error) latestErrorMsg = String(d.delivery.error);
        } else if (st === 'SUCCESS') successCount += 1;
      });
      if (errorCount > 0) {
        const errLower = latestErrorMsg.toLowerCase();
        let remediation = 'Verify SMTP connection URI username/password and click Save/Reconfigure in Firebase Extensions.';
        if (errLower.includes('535') || errLower.includes('auth') || errLower.includes('invalid login') || errLower.includes('credentials')) {
          remediation = 'SMTP Auth Error (535): If using SendGrid, SMTP URI must be smtps://apikey:<API_KEY>@smtp.sendgrid.net:465; for Resend use smtps://resend:<API_KEY>@smtp.resend.com:465; for Google Workspace use smtps://films%40dominikphotofficial.lt:<16_CHAR_APP_PASSWORD>@smtp.gmail.com:465. Wait for extension reconfigure to complete.';
        } else if (errLower.includes('550') || errLower.includes('sender') || errLower.includes('verified') || errLower.includes('domain')) {
          remediation = 'Sender Rejected (550): Verify dominikphotofficial.lt SPF & DKIM DNS records in your SMTP provider, or set Extension Default FROM address to DP FILMS <films@dominikphotofficial.lt>.';
        }
        mailRows.push({
          label: `SMTP Extension Failures (${errorCount} recent)`,
          status: 'fail',
          badge: 'DELIVERY ERROR',
          detail: `Latest error: ${latestErrorMsg || 'Unknown SMTP failure'} — ${remediation}`
        });
      }
      if (noDeliveryCount > 0) {
        mailRows.push({
          label: `Extension Did Not Trigger (${noDeliveryCount}/${recentMailDocs.length} docs)`,
          status: 'fail',
          badge: 'NO DELIVERY OBJECT',
          detail: 'Documents have no "delivery" field. Confirm Trigger Email Extension is installed on project "dominikphotofficial-films", database "(default)", collection "mail", and finished updating after API key change (Blaze plan + active Secret Manager secret).'
        });
      }
      if (successCount > 0 && errorCount === 0 && noDeliveryCount === 0) {
        mailRows.push({
          label: `Recent Trigger Email Deliveries (${successCount} sent)`,
          status: 'ok',
          badge: 'DELIVERY OK',
          detail: 'All inspected mail documents show delivery.state === "SUCCESS". Check spam/quarantine or SPF/DKIM if recipient inbox missed it.'
        });
      }
      recentMailDocs.slice(0, 3).forEach((docSnap) => {
        const d = docSnap.data();
        const st = d.delivery?.state || 'NO_EXTENSION_RESPONSE';
        mailRows.push({
          label: `Mail · ${(d.message?.subject || docSnap.id).slice(0, 44)}`,
          status: st === 'SUCCESS' ? 'ok' : (st === 'ERROR' || st === 'NO_EXTENSION_RESPONSE' ? 'fail' : 'warn'),
          badge: st,
          detail: `To: ${(d.to || []).join(', ')} · From: ${d.from || 'extension default'}${d.delivery?.error ? ` · Err: ${d.delivery.error}` : ''}`
        });
      });
    }
  } catch (mailErr) {
    mailRows.push({
      label: 'Trigger Email Queue Read',
      status: 'fail',
      badge: mailErr?.code || 'ERROR',
      detail: mailErr?.message || String(mailErr)
    });
  }

  // Tiny Storage probe only when explicitly clicked (not quiet boot) or always read metadata safely
  if (!quiet) {
    try {
      const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
      const bytes = Uint8Array.from(atob(pngBase64), (c) => c.charCodeAt(0));
      const probePath = `${CMS_STILLS_FOLDER}/_diag_probe_${Date.now()}.png`;
      const pRef = storageRefFn(storage, probePath);
      await uploadBytesResumable(pRef, new Blob([bytes], { type: 'image/png' }), { contentType: 'image/png' });
      await deleteObject(pRef);
      adminRows.push({
        label: 'Firebase Storage (cms_stills write + delete)',
        status: 'ok',
        badge: 'VERIFIED',
        detail: `Upload & cleanup succeeded on ${firebaseConfig.storageBucket}`
      });
    } catch (stErr) {
      adminRows.push({
        label: 'Firebase Storage (cms_stills write + delete)',
        status: 'fail',
        badge: stErr?.code || 'STORAGE_ERR',
        detail: `${stErr?.message || String(stErr)} — verify storage.rules are published on "${firebaseConfig.storageBucket}".`
      });
    }
  }

  renderDiagRows('diag-env-rows', envRows);
  renderDiagRows('diag-public-rows', publicRows);
  renderDiagRows('diag-admin-rows', adminRows);
  renderDiagRows('diag-mail-rows', mailRows);

  const allChecks = [...envRows, ...publicRows, ...adminRows, ...mailRows];
  const passCount = allChecks.filter((c) => c.status === 'ok').length;
  const failCount = allChecks.filter((c) => c.status === 'fail').length;
  const warnCount = allChecks.filter((c) => c.status === 'warn').length;

  const plain = document.getElementById('diag-plain');
  if (plain) {
    plain.textContent = failCount
      ? `${plural(failCount, 'problem', 'problems')} found: ${allChecks.filter((c) => c.status === 'fail').map((c) => c.label).join('; ')}. See Technical details.`
      : `Everything works. ${passCount} checks passed.`;
    if (failCount) document.getElementById('diag-tech').open = true;
  }

  const rulesSummaryEl = document.getElementById('diag-rules-summary');
  const anyPermDenied = allChecks.some((c) => c.status === 'fail' && (String(c.detail).includes('PERMISSION_DENIED') || String(c.badge).includes('403') || String(c.badge).includes('permission-denied') || String(c.badge).includes('unauthorized')));
  if (rulesSummaryEl) {
    rulesSummaryEl.textContent = anyPermDenied
      ? `Action needed: One or more Firestore/Storage endpoints on "${firebaseConfig.projectId}" returned 403 / permission-denied. Copy and publish the rules below in Firebase Console.`
      : `All Firestore rules probes on "${firebaseConfig.projectId}" allow required access cleanly.`;
  }

  lastDiagnosticReport = {
    generatedAtIso: new Date().toISOString(),
    origin: window.location.origin,
    firebaseConfig: {
      projectId: firebaseConfig.projectId,
      authDomain: firebaseConfig.authDomain,
      storageBucket: firebaseConfig.storageBucket,
      databaseId: firebaseConfig.firestoreDatabaseId || '(default)'
    },
    checks: allChecks,
    serverDiag
  };

  if (runBtn && !quiet) {
    runBtn.disabled = false;
    runBtn.textContent = 'Run check';
  }
  return lastDiagnosticReport;
}

document.getElementById('btn-seed-optional-docs')?.addEventListener('click', async () => {
  const btn = document.getElementById('btn-seed-optional-docs');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Initializing...';
  }
  const seeded = [];
  try {
    try {
      await setDoc(doc(db, 'test', 'connection'), { status: 'ok', updatedAt: serverTimestamp() });
      seeded.push('test/connection');
    } catch (connErr) {
      if (connErr?.code === 'permission-denied') {
        throw new Error('Permission denied on test/connection — first publish the updated firestore.rules below to allow admin initialization of test/connection.');
      }
      throw connErr;
    }
    const aboutRef = doc(db, 'siteContent', 'about');
    const aboutSnap = await getDoc(aboutRef);
    if (!aboutSnap.exists()) {
      await setDoc(aboutRef, {
        name: 'Dominik Šuškevič',
        titleEn: 'Filmmaker & Photographer',
        titleLt: 'Kino kūrėjas ir fotografas',
        publicContactEmail: 'info@dominikphotofficial.lt',
        portraitUrl: '/assets/media/portrait-1200.webp',
        quoteEn: '',
        quoteLt: '',
        bioEn: 'Dominik Šuškevič is a young Lithuanian filmmaker and photographer based in Lithuania. Filming on a phone in natural light, he works across Cirkliškis, Šventa, Kauno Marios, and Kaunas.',
        bioLt: 'Dominik Šuškevič — jaunas Lietuvos kino kūrėjas ir fotografas. Filmuodamas telefonu natūralioje šviesoje, jis kuria Cirkliškyje, Šventoje, prie Kauno marių ir Kaune.',
        heroHeadlineEn: 'Space. Light. Emotion.',
        heroHeadlineLt: 'Erdvė. Šviesa. Emocija.',
        heroSubEn: 'Short films by Dominik Šuškevič about the light and silence of places he lived — shot on a phone.',
        heroSubLt: 'Trumpi Dominik Šuškevič filmai apie vietų, kuriose jis gyveno, šviesą ir tylą — nufilmuoti telefonu.',
        timeline: CREATIVE_TIMELINE,
        updatedAt: serverTimestamp()
      });
      seeded.push('siteContent/about');
    } else {
      seeded.push('siteContent/about (already existed)');
    }

    const brandRef = doc(db, 'siteContent', 'brand');
    if (!(await getDoc(brandRef)).exists()) {
      await setDoc(brandRef, {
        logoUrl: CREATOR.logoUrl,
        updatedAt: serverTimestamp()
      });
      seeded.push('siteContent/brand');
    }

    const contactsRef = doc(db, 'siteContent', 'contacts');
    if (!(await getDoc(contactsRef)).exists()) {
      await setDoc(contactsRef, {
        publicContactEmail: CREATOR.email,
        instagramHandle: CREATOR.instagramHandle,
        instagramUrl: CREATOR.instagramUrl,
        telegramHandle: CREATOR.telegramHandle,
        telegramUrl: CREATOR.telegramUrl,
        photographyUrl: CREATOR.servicesUrl,
        imdbUrl: CREATOR.imdbUrl,
        festivalUrl: CREATOR.festivalUrl,
        updatedAt: serverTimestamp()
      });
      seeded.push('siteContent/contacts');
    }

    const awardsRef = doc(db, 'siteContent', 'awards');
    if (!(await getDoc(awardsRef)).exists()) {
      await setDoc(awardsRef, {
        awardsLedger: AWARDS_LEDGER,
        updatedAt: serverTimestamp()
      });
      seeded.push('siteContent/awards');
    }

    showBanner('ok', 'Optional Docs Initialized', `Initialized: ${seeded.join(', ')}. Diagnostics refreshed.`);
    await runFullDiagnostics(false);
  } catch (err) {
    showBanner('error', 'Initialization Failed', err.message || String(err), true);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Initialize Optional Docs (test/connection & siteContent/about)';
    }
  }
});

document.getElementById('btn-run-diagnostics')?.addEventListener('click', () => runFullDiagnostics(false));

document.getElementById('btn-copy-diag-report')?.addEventListener('click', async () => {
  const report = lastDiagnosticReport || await runFullDiagnostics(false);
  navigator.clipboard.writeText(JSON.stringify(report, null, 2))
    .then(() => showBanner('ok', 'Diagnostic Report Copied', 'JSON diagnostic snapshot copied to clipboard.'))
    .catch(() => {});
});

// ----------------------------------------------------------------------
// 6B. INTERACTIVE LIVE TEST SUBMISSION RUNNER INSIDE DIAGNOSTICS
// ----------------------------------------------------------------------
document.getElementById('form-diag-test-sub')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('btn-send-diag-test');
  const checkMailBtn = document.getElementById('btn-check-diag-mail');
  const cleanBtn = document.getElementById('btn-cleanup-diag-test');
  const name = document.getElementById('diag-test-name').value.trim().slice(0, 120) || '[TEST] Diagnostic Submission';
  const email = document.getElementById('diag-test-email').value.trim().slice(0, 200) || NOTIFICATION_EMAIL;
  const testStorage = document.getElementById('diag-test-storage').checked;

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Testing pipeline...';
  }

  const steps = [];
  let uploadedPath = null;
  lastDiagTestIds = { subId: null, mailId: null, storagePath: null };

  // Step 1: Optional Storage test
  if (testStorage) {
    try {
      const path = `${STORAGE_FOLDER}/${Date.now()}_diag_probe.txt`;
      const sRef = storageRefFn(storage, path);
      await uploadBytesResumable(sRef, new Blob(['DP FILMS diagnostic attachment probe'], { type: 'text/plain' }), { contentType: 'text/plain' });
      uploadedPath = path;
      lastDiagTestIds.storagePath = path;
      steps.push({ label: '1. Storage Upload (submissions/*.txt)', status: 'ok', badge: 'OK', detail: path });
    } catch (stErr) {
      steps.push({ label: '1. Storage Upload (submissions/*.txt)', status: 'fail', badge: stErr?.code || 'ERR', detail: stErr?.message || String(stErr) });
    }
  }

  // Step 2: Try atomic writeBatch (submissions + mail)
  const subRef = doc(collection(db, FIRESTORE_COLLECTION));
  const mailRef = doc(collection(db, 'mail'));
  const subPayload = {
    name,
    country: 'Lithuania',
    role: 'Crew / Producer',
    category: 'Crew',
    type: 'Other',
    contactType: 'Email',
    handle: email,
    contact: `Email: ${email}`,
    message: '[TEST] Automated admin diagnostic submission.',
    status: 'new',
    unread: true,
    notes: '',
    lang: 'en',
    fileName: uploadedPath ? 'diag_probe.txt' : null,
    fileSizeBytes: uploadedPath ? 35 : null,
    fileMimeType: uploadedPath ? 'text/plain' : null,
    storagePath: uploadedPath,
    fileUrl: null,
    createdAt: serverTimestamp()
  };
  const diagMailContent = buildAdminNotificationMail({
    name,
    country: 'Lithuania',
    role: 'Crew / Producer',
    category: 'Crew',
    type: 'Other',
    contactType: 'Email',
    handle: email,
    message: '[TEST] Automated admin diagnostic submission.',
    submissionId: subRef.id,
    fileName: uploadedPath ? 'diag_probe.txt' : null,
    storageUploaded: Boolean(uploadedPath),
    storagePath: uploadedPath,
    lang: 'en',
    logoUrl: EMAIL_LOGO_URL
  });
  const mailPayload = {
    from: TRIGGER_EMAIL_FROM,
    to: [NOTIFICATION_EMAIL],
    replyTo: email,
    notificationKind: 'admin_alert',
    submissionId: subRef.id,
    applicantName: name,
    applicantCountry: 'Lithuania',
    applicantRole: 'Crew / Producer',
    proposalType: 'Other',
    applicantContactType: 'Email',
    applicantHandle: email,
    applicantContact: `Email: ${email}`,
    applicantMessage: '[TEST] Automated admin diagnostic submission.',
    fileName: uploadedPath ? 'diag_probe.txt' : null,
    storagePath: uploadedPath,
    lang: 'en',
    message: diagMailContent,
    createdAt: serverTimestamp()
  };

  let batchSucceeded = false;
  try {
    const batch = writeBatch(db);
    batch.set(subRef, subPayload);
    batch.set(mailRef, mailPayload);
    await batch.commit();
    batchSucceeded = true;
    lastDiagTestIds.subId = subRef.id;
    lastDiagTestIds.mailId = mailRef.id;
    steps.push({ label: '2. Atomic Batch (submissions + mail)', status: 'ok', badge: 'COMMITTED', detail: `Submission: ${subRef.id} · Mail: ${mailRef.id}` });
  } catch (batchErr) {
    steps.push({ label: '2. Atomic Batch (submissions + mail)', status: 'fail', badge: batchErr?.code || 'ERR', detail: `${batchErr?.message || String(batchErr)} (Trying standalone submissions write next...)` });

    // Step 3: Isolated submissions write
    try {
      await setDoc(subRef, subPayload);
      lastDiagTestIds.subId = subRef.id;
      steps.push({ label: '3. Standalone submissions Write', status: 'ok', badge: 'SAVED', detail: `Submission saved to Firestore (ID: ${subRef.id}), mail queue rule blocked atomic batch.` });
    } catch (subErr) {
      steps.push({ label: '3. Standalone submissions Write', status: 'fail', badge: subErr?.code || 'ERR', detail: subErr?.message || String(subErr) });
    }
  }

  renderDiagRows('diag-test-sub-rows', steps);
  if (checkMailBtn && lastDiagTestIds.mailId) checkMailBtn.style.display = 'inline-flex';
  if (cleanBtn && (lastDiagTestIds.subId || lastDiagTestIds.mailId || lastDiagTestIds.storagePath)) {
    cleanBtn.style.display = 'inline-flex';
  }
  if (btn) {
    btn.disabled = false;
    btn.textContent = 'Run Test Submission';
  }
  if (batchSucceeded) {
    showBanner('ok', 'Test Submission Passed', `Created submission ${lastDiagTestIds.subId} and queued Trigger Email ${lastDiagTestIds.mailId}.`);
  }
});

document.getElementById('btn-check-diag-mail')?.addEventListener('click', async () => {
  if (!lastDiagTestIds.mailId) return;
  try {
    const snap = await getDoc(doc(db, 'mail', lastDiagTestIds.mailId));
    if (!snap.exists()) {
      showBanner('warn', 'Mail Doc Not Found', `mail/${lastDiagTestIds.mailId} no longer exists.`);
      return;
    }
    const d = snap.data();
    const state = d.delivery?.state || 'QUEUED (Trigger Email extension pending or not installed)';
    const err = d.delivery?.error ? ` Error: ${d.delivery.error}` : '';
    showBanner(d.delivery?.state === 'ERROR' ? 'error' : 'ok', `Mail State: ${state}`, `mail/${lastDiagTestIds.mailId}${err}`);
  } catch (err) {
    reportAdminError(err, OperationType.GET, `mail/${lastDiagTestIds.mailId}`);
  }
});

document.getElementById('btn-cleanup-diag-test')?.addEventListener('click', async () => {
  const deleted = [];
  try {
    if (lastDiagTestIds.subId) {
      await deleteDoc(doc(db, FIRESTORE_COLLECTION, lastDiagTestIds.subId));
      deleted.push(`submissions/${lastDiagTestIds.subId}`);
    }
    if (lastDiagTestIds.mailId) {
      await deleteDoc(doc(db, 'mail', lastDiagTestIds.mailId));
      deleted.push(`mail/${lastDiagTestIds.mailId}`);
    }
    if (lastDiagTestIds.storagePath) {
      await deleteObject(storageRefFn(storage, lastDiagTestIds.storagePath));
      deleted.push(lastDiagTestIds.storagePath);
    }
    lastDiagTestIds = { subId: null, mailId: null, storagePath: null };
    document.getElementById('btn-check-diag-mail').style.display = 'none';
    document.getElementById('btn-cleanup-diag-test').style.display = 'none';
    document.getElementById('diag-test-sub-rows').innerHTML = '';
    showBanner('ok', 'Test Data Cleaned Up', `Deleted: ${deleted.join(', ')}`);
  } catch (err) {
    reportAdminError(err, OperationType.DELETE, 'diagnostic-cleanup');
  }
});
