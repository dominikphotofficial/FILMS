// ==========================================================================
// DP FILMS — Swiss Kinetic Index Client Controller + Firebase Live CMS & Mail
// ==========================================================================

import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  initializeFirestore,
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  query,
  where,
  setDoc,
  writeBatch,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';
import {
  getStorage,
  ref,
  uploadBytesResumable
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-storage.js';
import {
  firebaseConfig,
  FIRESTORE_COLLECTION,
  STORAGE_FOLDER,
  NOTIFICATION_EMAIL,
  TRIGGER_EMAIL_FROM
} from './firebase-config.js';
import {
  buildAdminNotificationMail,
  buildVisitorConfirmationMail
} from './mail-templates.js';

const currentLang = document.documentElement.lang === 'lt' ? 'lt' : 'en';
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = () => reducedMotionQuery.matches;

let app = null;
let db = null;
let storage = null;

try {
  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  try {
    db = initializeFirestore(app, { experimentalForceLongPolling: true }, dbId);
  } catch {
    db = dbId !== '(default)' ? getFirestore(app, dbId) : getFirestore(app);
  }
  storage = getStorage(app);

  (async function testConnection() {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      window.__DP_FIREBASE_STATUS__ = { ok: true, transport: 'firestore-sdk', projectId: firebaseConfig.projectId, databaseId: dbId };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (navigator.onLine !== false && msg.includes('the client is offline')) {
        try {
          const restUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${encodeURIComponent(dbId)}/documents/test/connection?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
          const probe = await fetch(restUrl, { method: 'GET' });
          if (probe.ok || probe.status === 404) {
            window.__DP_FIREBASE_STATUS__ = { ok: true, transport: 'rest-verified', projectId: firebaseConfig.projectId, databaseId: dbId };
            return;
          }
        } catch {
          // Fall through to status record
        }
        console.error('[DP FILMS] Please check your Firebase configuration.');
      }
      window.__DP_FIREBASE_STATUS__ = {
        ok: false,
        code: error?.code || 'unknown',
        message: msg,
        projectId: firebaseConfig.projectId,
        databaseId: dbId
      };
    }
  })();
} catch (err) {
  console.error('[DP FILMS] Firebase init error:', err);
  window.__DP_FIREBASE_STATUS__ = { ok: false, code: 'init-error', message: err?.message || String(err) };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SVG_ICONS = {
  play: '<svg class="icon-svg icon-svg--play" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M6 4.5L20 12L6 19.5Z"/></svg>',
  arrowRight: '<svg class="icon-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M4 12H20M14 6L20 12L14 18"/></svg>',
  arrowUpRight: '<svg class="icon-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M7 17L17 7M9 7H17V15"/></svg>',
  close: '<svg class="icon-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg>',
  plus: '<svg class="icon-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M12 5V19M5 12H19"/></svg>',
  minus: '<svg class="icon-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M5 12H19"/></svg>'
};

function initLangLinkSync() {
  const search = window.location.search || '';
  if (!search) return;
  document.querySelectorAll('.lang-switch a').forEach((anchor) => {
    try {
      const u = new URL(anchor.getAttribute('href'), window.location.origin);
      anchor.setAttribute('href', `${u.pathname}${search}`);
    } catch {
      // ignore relative edge case
    }
  });
}

// --------------------------------------------------------------------------
// 1. Mobile Overlay Menu with Focus Trap
// --------------------------------------------------------------------------
function initMobileOverlayMenu() {
  const openBtn = document.getElementById('mobile-menu-btn');
  const closeBtn = document.getElementById('mobile-menu-close');
  const overlay = document.getElementById('mobile-nav-overlay');
  if (!openBtn || !overlay) return;

  let lastFocus = null;

  const openMenu = () => {
    lastFocus = document.activeElement;
    overlay.scrollTop = 0;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    openBtn.classList.add('is-open');
    openBtn.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('menu-open');
    document.body.classList.add('menu-open');
    setTimeout(() => closeBtn?.focus({ preventScroll: true }), 40);
  };

  const closeMenu = (restoreFocus = true) => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    openBtn.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('menu-open');
    document.body.classList.remove('menu-open');
    if (restoreFocus) {
      const target = (lastFocus && typeof lastFocus.focus === 'function') ? lastFocus : openBtn;
      target.focus({ preventScroll: true });
    }
  };

  openBtn.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', () => closeMenu(true));

  overlay.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu(false));
  });

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      closeMenu(true);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = Array.from(
        overlay.querySelectorAll('a[href], button:not([disabled])')
      ).filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

// --------------------------------------------------------------------------
// 2. Homepage Selected Filmography — Pinned Preview & Mobile Tap Preview
// --------------------------------------------------------------------------
function initHomeFilmographyIndex() {
  const list = document.getElementById('home-filmo-index');
  if (!list) return;

  const rows = Array.from(list.querySelectorAll('.filmo-row'));
  const previewImg = document.getElementById('pinned-preview-img');
  const previewImgLink = document.getElementById('pinned-preview-img-link');
  const previewNum = document.getElementById('pinned-preview-num');
  const previewYt = document.getElementById('pinned-preview-yt');
  const previewTitleLink = document.getElementById('pinned-preview-title-link');
  const previewTitleFallback = document.getElementById('pinned-preview-title');
  const previewRole = document.getElementById('pinned-preview-role');
  const previewYear = document.getElementById('pinned-preview-year');
  const previewLocationYear = document.getElementById('pinned-preview-location-year');
  const previewLogline = document.getElementById('pinned-preview-logline');
  const previewLink = document.getElementById('pinned-preview-link');
  const previewPlayBtn = document.getElementById('pinned-preview-play');
  const viewingPrefix = previewNum?.textContent?.split('·')[0]?.trim() || (currentLang === 'lt' ? 'Pasirinkta' : 'Selected');

  const activateRow = (row) => {
    if (!row) return;
    rows.forEach((r) => {
      r.classList.toggle('is-active', r === row);
    });

    const poster = row.dataset.poster || '';
    const fallback = row.dataset.fallback || poster;
    const num = row.dataset.num || '01';
    const title = row.dataset.title || '';
    const role = row.dataset.role || '';
    const year = row.dataset.year || '';
    const place = row.dataset.place || '';
    const ytId = row.dataset.youtubeId || '';
    const vimeoId = row.dataset.vimeoId || '';
    const logline = row.dataset.logline || '';
    const href = row.dataset.href || '#';

    if (previewNum) previewNum.textContent = `${viewingPrefix} · ${num}`;
    if (previewYt) previewYt.textContent = year || '';
    if (previewTitleLink) {
      previewTitleLink.textContent = title;
      previewTitleLink.setAttribute('href', href);
    } else if (previewTitleFallback) {
      previewTitleFallback.textContent = title;
    }
    if (previewImgLink) previewImgLink.setAttribute('href', href);
    if (previewRole) previewRole.textContent = role;
    if (previewYear) previewYear.textContent = year;
    if (previewLocationYear) previewLocationYear.textContent = place ? `${place} · ${year}` : year;
    if (previewLogline) {
      previewLogline.textContent = logline;
      previewLogline.hidden = !logline;
    }
    if (previewLink) previewLink.setAttribute('href', href);

    if (previewPlayBtn) {
      previewPlayBtn.setAttribute('data-film-title', title);
      if (ytId) {
        previewPlayBtn.setAttribute('data-youtube-id', ytId);
        previewPlayBtn.removeAttribute('data-vimeo-id');
        previewPlayBtn.hidden = false;
      } else if (vimeoId) {
        previewPlayBtn.setAttribute('data-vimeo-id', vimeoId);
        previewPlayBtn.removeAttribute('data-youtube-id');
        previewPlayBtn.hidden = false;
      } else {
        previewPlayBtn.removeAttribute('data-youtube-id');
        previewPlayBtn.removeAttribute('data-vimeo-id');
        previewPlayBtn.hidden = true;
      }
    }

    if (previewImg && poster && previewImg.getAttribute('src') !== poster) {
      previewImg.dataset.fbApplied = '';
      previewImg.dataset.fallback = fallback;
      if (!prefersReducedMotion()) {
        previewImg.classList.add('is-transitioning');
        setTimeout(() => {
          previewImg.setAttribute('src', poster);
          previewImg.setAttribute('alt', title);
          previewImg.classList.remove('is-transitioning');
        }, 90);
      } else {
        previewImg.setAttribute('src', poster);
        previewImg.setAttribute('alt', title);
      }
    }
  };

  window.__DP_ACTIVATE_HOME_ROW__ = activateRow;

  rows.forEach((row) => {
    const titleLink = row.querySelector('.filmo-row-btn');
    const mobileToggle = row.querySelector('.filmo-row-mobile-ind');

    row.addEventListener('pointerenter', () => {
      if (window.innerWidth > 920) {
        activateRow(row);
      }
    });

    titleLink?.addEventListener('focus', () => {
      if (window.innerWidth > 920) {
        activateRow(row);
      }
    });

    mobileToggle?.addEventListener('click', (e) => {
      e.preventDefault();
      const willOpen = !row.classList.contains('is-mobile-open');
      rows.forEach((r) => {
        r.classList.remove('is-mobile-open');
        const tgl = r.querySelector('.filmo-row-mobile-ind');
        if (tgl) {
          tgl.setAttribute('aria-expanded', 'false');
          tgl.innerHTML = SVG_ICONS.plus;
        }
      });
      activateRow(row);
      row.classList.toggle('is-mobile-open', willOpen);
      mobileToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      mobileToggle.innerHTML = willOpen ? SVG_ICONS.minus : SVG_ICONS.plus;
    });
  });
}

// --------------------------------------------------------------------------
// 3. Creative Disciplines Accordion
// --------------------------------------------------------------------------
function initDisciplinesAccordion() {
  const accordion = document.getElementById('disciplines-accordion');
  if (!accordion) return;

  const items = Array.from(accordion.querySelectorAll('.discipline-item'));
  items.forEach((item) => {
    const trigger = item.querySelector('.discipline-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      items.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.discipline-trigger')?.setAttribute('aria-expanded', 'false');
        const otherPlus = other.querySelector('.discipline-plus');
        if (otherPlus) otherPlus.innerHTML = SVG_ICONS.plus;
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        const plus = item.querySelector('.discipline-plus');
        if (plus) plus.innerHTML = SVG_ICONS.minus;
      }
    });
  });
}

// --------------------------------------------------------------------------
// 4. Filmography Archive Multi-Filter (?role=&year=&genre=) + Hover Preview
// --------------------------------------------------------------------------
function initFilmographyControls() {
  const roleGroup = document.getElementById('filmo-role-filters');
  const yearGroup = document.getElementById('filmo-year-filters');
  const genreGroup = document.getElementById('filmo-genre-filters');
  const listView = document.getElementById('filmo-list-view');
  const emptyState = document.getElementById('filmo-empty-state');
  const resetAllBtn = document.getElementById('filmo-reset-filters-btn');
  const hoverBox = document.getElementById('filmo-hover-preview');
  const hoverImg = document.getElementById('filmo-hover-img');
  const hoverCaption = document.getElementById('filmo-hover-caption');

  if (!roleGroup || !listView) return;

  const items = Array.from(listView.querySelectorAll('.filmo-list-item'));
  const roleBtns = Array.from(roleGroup.querySelectorAll('.filter-btn'));
  const yearBtns = yearGroup ? Array.from(yearGroup.querySelectorAll('.filter-btn')) : [];
  const genreBtns = genreGroup ? Array.from(genreGroup.querySelectorAll('.filter-btn')) : [];

  const allowedRoles = roleBtns.map((b) => b.dataset.role).filter(Boolean);
  const allowedYears = yearBtns.map((b) => b.dataset.year).filter(Boolean);
  const allowedGenres = genreBtns.map((b) => b.dataset.genre).filter(Boolean);

  const state = {
    role: 'all',
    year: 'all',
    genre: 'all'
  };

  const syncLanguageLinks = () => {
    const p = new URLSearchParams();
    if (state.role !== 'all') p.set('role', state.role);
    if (state.year !== 'all') p.set('year', state.year);
    if (state.genre !== 'all') p.set('genre', state.genre);
    const q = p.toString() ? `?${p.toString()}` : '';
    document.querySelectorAll('.lang-switch a').forEach((anchor) => {
      try {
        const u = new URL(anchor.getAttribute('href'), window.location.origin);
        anchor.setAttribute('href', `${u.pathname}${q}`);
      } catch {
        // ignore relative edge case
      }
    });
  };

  const applyFilters = (updateHistory = true) => {
    let visibleCount = 0;

    roleBtns.forEach((btn) => {
      const active = btn.dataset.role === state.role;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    yearBtns.forEach((btn) => {
      const active = btn.dataset.year === state.year;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    genreBtns.forEach((btn) => {
      const active = btn.dataset.genre === state.genre;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    items.forEach((item) => {
      const disciplines = (item.dataset.disciplines || '').split(',').filter(Boolean);
      const okRole = state.role === 'all' || disciplines.includes(state.role);
      const okYear = state.year === 'all' || String(item.dataset.year || '') === state.year;
      const okGenre = state.genre === 'all' || String(item.dataset.genre || 'visual-study') === state.genre;
      const visible = okRole && okYear && okGenre;
      item.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (emptyState) emptyState.hidden = visibleCount > 0;
    if (visibleCount === 0 && hoverBox) {
      hoverBox.classList.remove('is-visible');
    }

    if (updateHistory) {
      const nextUrl = new URL(window.location.href);
      if (state.role === 'all') nextUrl.searchParams.delete('role');
      else nextUrl.searchParams.set('role', state.role);
      if (state.year === 'all') nextUrl.searchParams.delete('year');
      else nextUrl.searchParams.set('year', state.year);
      if (state.genre === 'all') nextUrl.searchParams.delete('genre');
      else nextUrl.searchParams.set('genre', state.genre);
      window.history.replaceState({}, '', `${nextUrl.pathname}${nextUrl.search}`);
    }
    syncLanguageLinks();
    if (typeof window.__DP_SWEEP_REVEALS__ === 'function') {
      window.requestAnimationFrame(window.__DP_SWEEP_REVEALS__);
    }
    if (typeof window.__DP_REFRESH_SCROLL_FOCUS__ === 'function') {
      window.requestAnimationFrame(window.__DP_REFRESH_SCROLL_FOCUS__);
    }
  };

  roleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.role = btn.dataset.role || 'all';
      applyFilters(true);
    });
  });

  yearBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.year = btn.dataset.year || 'all';
      applyFilters(true);
    });
  });

  genreBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.genre = btn.dataset.genre || 'all';
      applyFilters(true);
    });
  });

  resetAllBtn?.addEventListener('click', () => {
    state.role = 'all';
    state.year = 'all';
    state.genre = 'all';
    applyFilters(true);
  });

  if (hoverBox && hoverImg && hoverCaption) {
    const showPreviewForItem = (item) => {
      if (window.innerWidth <= 1024 || item.hidden) return;
      const poster = item.dataset.poster || '';
      const fallback = item.dataset.fallback || poster;
      const title = item.dataset.title || '';
      const year = item.dataset.year || '';
      if (!poster) return;
      hoverImg.onerror = () => {
        if (fallback && hoverImg.src !== fallback && !hoverImg.dataset.fbApplied) {
          hoverImg.dataset.fbApplied = '1';
          hoverImg.src = fallback;
        }
      };
      hoverImg.dataset.fbApplied = '';
      hoverImg.src = poster;
      hoverImg.alt = title;
      hoverCaption.textContent = year ? `${title} · ${year}` : title;
      hoverBox.classList.add('is-visible');
    };

    items.forEach((item) => {
      item.addEventListener('pointerenter', () => showPreviewForItem(item));
      item.addEventListener('focusin', () => showPreviewForItem(item));
    });

    listView.addEventListener('pointerleave', () => {
      hoverBox.classList.remove('is-visible');
    });
  }

  const sp = new URLSearchParams(window.location.search);
  const urlRole = sp.get('role') || 'all';
  const urlYear = sp.get('year') || 'all';
  const urlGenre = sp.get('genre') || 'all';
  state.role = allowedRoles.includes(urlRole) ? urlRole : 'all';
  state.year = allowedYears.includes(urlYear) ? urlYear : 'all';
  state.genre = allowedGenres.includes(urlGenre) ? urlGenre : 'all';
  applyFilters(false);
}

// --------------------------------------------------------------------------
// 4B. Theater Mode on Individual Film Pages
// --------------------------------------------------------------------------
function initTheaterMode() {
  const toggleBtn = document.getElementById('film-theater-toggle');
  const backdrop = document.getElementById('theater-backdrop');
  if (!toggleBtn) return;

  const enterLabel = toggleBtn.dataset.labelEnter || 'Theater Mode';
  const exitLabel = toggleBtn.dataset.labelExit || 'Exit Theater';
  const spanEl = toggleBtn.querySelector('span') || toggleBtn;

  const setTheater = (active) => {
    document.body.classList.toggle('is-theater-mode', active);
    toggleBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    spanEl.textContent = active ? exitLabel : enterLabel;
    if (active) {
      document.getElementById('film-player-frame')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center'
      });
    }
  };

  toggleBtn.addEventListener('click', () => {
    setTheater(!document.body.classList.contains('is-theater-mode'));
  });

  backdrop?.addEventListener('click', () => setTheater(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('is-theater-mode')) {
      const lightboxOpen = document.getElementById('video-overlay')?.classList.contains('open');
      if (!lightboxOpen) setTheater(false);
    }
  });
}

// --------------------------------------------------------------------------
// 5. YouTube / Vimeo Lightbox Player
// --------------------------------------------------------------------------
export function createYouTubeLightbox(options = {}) {
  const lang = options.lang === 'lt' ? 'lt' : 'en';
  let overlay = document.getElementById('video-overlay');

  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'video-overlay';
    overlay.className = 'video-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
      <div class="video-lightbox-top">
        <span class="t-mono" id="video-overlay-title">DP FILMS</span>
        <div style="display:flex; align-items:center; gap:16px;">
          <a href="#" target="_blank" rel="noopener noreferrer" class="sec-link" id="video-overlay-yt">
            <span>${lang === 'lt' ? 'Atidaryti YouTube' : 'Open on YouTube'}</span>
            ${SVG_ICONS.arrowUpRight}
          </a>
          <button type="button" class="nav-overlay-close" id="video-overlay-close">
            ${SVG_ICONS.close}
            <span>${lang === 'lt' ? 'Uždaryti' : 'Close'}</span>
          </button>
        </div>
      </div>
      <div class="video-lightbox-stage" id="video-overlay-stage"></div>
    `;
    document.body.appendChild(overlay);
  }

  const stage = overlay.querySelector('#video-overlay-stage');
  const titleEl = overlay.querySelector('#video-overlay-title');
  const ytLink = overlay.querySelector('#video-overlay-yt');
  const closeBtn = overlay.querySelector('#video-overlay-close');
  let lastFocus = null;

  const open = (videoId, title = 'DP FILMS', provider = 'youtube') => {
    if (!videoId) return;
    lastFocus = document.activeElement;
    if (titleEl) titleEl.textContent = title;
    if (ytLink) {
      ytLink.href = provider === 'vimeo'
        ? `https://vimeo.com/${encodeURIComponent(videoId)}`
        : `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
      const label = provider === 'vimeo'
        ? (lang === 'lt' ? 'Atidaryti Vimeo' : 'Open on Vimeo')
        : (lang === 'lt' ? 'Atidaryti YouTube' : 'Open on YouTube');
      ytLink.innerHTML = `<span>${escapeHtml(label)}</span>${SVG_ICONS.arrowUpRight}`;
    }
    if (stage) {
      stage.innerHTML = provider === 'vimeo'
        ? `<iframe src="https://player.vimeo.com/video/${encodeURIComponent(videoId)}?autoplay=1&dnt=1" title="${escapeHtml(title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`
        : `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&modestbranding=1" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    }
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');
    closeBtn?.focus({ preventScroll: true });
  };

  const close = () => {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    if (stage) stage.innerHTML = '';
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
  };

  if (!overlay.dataset.bound) {
    overlay.dataset.bound = '1';
    closeBtn?.addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target === stage) close();
    });
    document.addEventListener('keydown', (e) => {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'Escape') close();
    });
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-youtube-id], [data-vimeo-id]');
      if (!trigger) return;
      e.preventDefault();
      const ytId = trigger.getAttribute('data-youtube-id');
      const vimeoId = trigger.getAttribute('data-vimeo-id');
      const title = trigger.getAttribute('data-film-title') || 'DP FILMS';
      if (ytId) open(ytId, title, 'youtube');
      else if (vimeoId) open(vimeoId, title, 'vimeo');
    });
  }

  return { open, close, element: overlay };
}

// --------------------------------------------------------------------------
// 6. Collaboration / Contact Form (Firestore Batch + Storage + Trigger Email)
// --------------------------------------------------------------------------
function normalizeCategory(roleValue) {
  const val = String(roleValue || '').toLowerCase();
  if (val.includes('screenwriter') || val.includes('writer') || val.includes('scenar')) return 'Screenwriters';
  if (val.includes('actor') || val.includes('actress') || val.includes('aktori')) return 'Actors';
  if (val.includes('director') || val.includes('režisier')) return 'Directors';
  if (val.includes('sound') || val.includes('composer') || val.includes('gars') || val.includes('kompoz')) return 'Sound';
  return 'Crew';
}

function initSubmissionForm() {
  const form = document.getElementById('film-proposal-form');
  if (!form) return;

  const submitBtn = document.getElementById('form-submit-btn');
  const alertBox = document.getElementById('form-alert-box');
  const successCard = document.getElementById('form-success-card');
  const successDesc = document.getElementById('form-success-desc');
  const successDiag = document.getElementById('form-success-diag');
  const resetBtn = document.getElementById('btn-reset-form');
  const fileInput = document.getElementById('input-file');
  const fileDropZone = document.getElementById('file-drop-zone');
  const fileSelectedRow = document.getElementById('file-selected-badge');
  const fileNameDisplay = document.getElementById('file-name-display');
  const btnRemoveFile = document.getElementById('btn-remove-file');
  const progressBox = document.getElementById('upload-progress-box');
  const progressBar = document.getElementById('upload-progress-bar');

  let currentFile = null;
  let bypassCooldownOnce = false;

  const urlParams = new URLSearchParams(window.location.search);
  const diagMode = urlParams.get('diag') === '1' || urlParams.get('test') === '1';

  const fieldErrorPairs = [
    ['input-name', 'err-name'],
    ['input-country', 'err-country'],
    ['input-handle', 'err-handle'],
    ['input-message', 'err-message'],
    ['input-consent', 'err-consent']
  ];

  const setFieldError = (inputId, errId, msg) => {
    const inputEl = document.getElementById(inputId);
    const errEl = document.getElementById(errId);
    if (inputEl) {
      inputEl.classList.toggle('has-error', Boolean(msg));
      if (msg) inputEl.setAttribute('aria-invalid', 'true');
      else inputEl.removeAttribute('aria-invalid');
    }
    if (errEl) {
      errEl.textContent = msg || '';
      errEl.classList.toggle('is-visible', Boolean(msg));
    }
  };

  const clearFieldErrors = () => {
    fieldErrorPairs.forEach(([inputId, errId]) => setFieldError(inputId, errId, ''));
  };

  fieldErrorPairs.forEach(([inputId, errId]) => {
    const el = document.getElementById(inputId);
    if (!el) return;
    const evt = el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(evt, () => setFieldError(inputId, errId, ''));
  });

  const resetFormView = () => {
    form.reset();
    clearFieldErrors();
    currentFile = null;
    if (fileInput) fileInput.value = '';
    if (fileSelectedRow) fileSelectedRow.style.display = 'none';
    if (progressBox) progressBox.style.display = 'none';
    if (progressBar) progressBar.style.width = '0%';
    if (successCard) {
      successCard.classList.remove('visible');
      successCard.style.display = 'none';
    }
    if (successDiag) {
      successDiag.style.display = 'none';
      successDiag.textContent = '';
    }
    form.style.display = 'flex';
  };

  resetBtn?.addEventListener('click', () => {
    bypassCooldownOnce = true;
    resetFormView();
  });

  if (diagMode) {
    const nameEl = form.elements['name'];
    const countryEl = form.elements['country'];
    const handleEl = form.elements['handle'];
    const msgEl = form.elements['message'];
    if (nameEl && !nameEl.value) nameEl.value = '[TEST] Diagnostic Applicant';
    if (countryEl && !countryEl.value) countryEl.value = 'Lithuania';
    if (handleEl && !handleEl.value) handleEl.value = 'test-diag@dominikphotofficial.lt';
    if (msgEl && !msgEl.value) msgEl.value = '[TEST] End-to-end diagnostic proposal check.';
  }

  const clearAlert = () => {
    if (alertBox) {
      alertBox.style.display = 'none';
      alertBox.innerHTML = '';
    }
  };

  const showAlert = (msg, { canRetry = false, allowBypassCooldown = false, diagDetail = null } = {}) => {
    if (!alertBox) return;
    const diagHtml = diagDetail
      ? `<details style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(241,240,235,0.25);">
           <summary class="t-mono" style="cursor:pointer;font-size:0.75rem;">${currentLang === 'lt' ? 'Techninė diagnostika' : 'Technical diagnostics'}</summary>
           <pre style="margin:8px 0 0;font-family:var(--font-mono);font-size:0.72rem;white-space:pre-wrap;word-break:break-word;">${escapeHtml(JSON.stringify(diagDetail, null, 2))}</pre>
         </details>`
      : '';

    alertBox.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="flex:1;min-width:220px;">
          <strong>${currentLang === 'lt' ? 'Pranešimas' : 'Notice'}</strong>
          <div style="margin-top:4px;">${escapeHtml(msg)}</div>
          ${diagHtml}
        </div>
        ${(canRetry || allowBypassCooldown) ? `
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${allowBypassCooldown ? `<button type="button" id="btn-alert-bypass" class="btn-swiss">${currentLang === 'lt' ? 'Siųsti vis tiek' : 'Send anyway'}</button>` : ''}
            ${canRetry ? `<button type="button" id="btn-alert-retry" class="btn-swiss">${currentLang === 'lt' ? 'Bandyti dar kartą' : 'Retry'}</button>` : ''}
          </div>
        ` : ''}
      </div>
    `;

    document.getElementById('btn-alert-retry')?.addEventListener('click', () => {
      bypassCooldownOnce = true;
      clearAlert();
      form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    });
    document.getElementById('btn-alert-bypass')?.addEventListener('click', () => {
      bypassCooldownOnce = true;
      clearAlert();
      form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    });

    alertBox.style.display = 'block';
    alertBox.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
  };

  const handleFileSelect = (file) => {
    const allowedExt = ['.pdf', '.doc', '.docx', '.txt'];
    const lowerName = file.name.toLowerCase();
    if (!allowedExt.some((ext) => lowerName.endsWith(ext))) {
      showAlert(currentLang === 'lt'
        ? 'Leidžiami tik .pdf, .doc, .docx arba .txt failai.'
        : 'Only .pdf, .doc, .docx, or .txt files are allowed.');
      return;
    }
    if (file.size === 0) {
      showAlert(currentLang === 'lt'
        ? 'Pasirinktas failas yra tuščias (0 B). Pasirinkite kitą failą.'
        : 'The selected file is empty (0 B). Please attach a valid document.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      showAlert(currentLang === 'lt'
        ? 'Failas viršija 25 MB limitą. Prašome įdėti nuorodą žinutėje.'
        : 'File exceeds the 25 MB limit. Please share a link in your message.');
      return;
    }
    currentFile = file;
    if (fileNameDisplay) fileNameDisplay.textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    if (fileSelectedRow) fileSelectedRow.style.display = 'flex';
    clearAlert();
  };

  if (fileDropZone && fileInput) {
    fileDropZone.addEventListener('click', () => fileInput.click());
    fileDropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    fileDropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      fileDropZone.classList.add('drag-active');
    });
    fileDropZone.addEventListener('dragleave', () => {
      fileDropZone.classList.remove('drag-active');
    });
    fileDropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      fileDropZone.classList.remove('drag-active');
      if (e.dataTransfer?.files?.length) {
        handleFileSelect(e.dataTransfer.files[0]);
      }
    });
    fileInput.addEventListener('change', () => {
      if (fileInput.files?.length) {
        handleFileSelect(fileInput.files[0]);
      }
    });
  }

  btnRemoveFile?.addEventListener('click', (e) => {
    e.stopPropagation();
    currentFile = null;
    if (fileInput) fileInput.value = '';
    if (fileSelectedRow) fileSelectedRow.style.display = 'none';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();
    clearFieldErrors();

    const honeypot = form.elements['website_hp']?.value;
    if (honeypot) {
      form.style.display = 'none';
      if (successCard) successCard.classList.add('visible');
      return;
    }

    const name = (form.elements['name']?.value?.trim() || '').slice(0, 120);
    const country = (form.elements['country']?.value?.trim() || '').slice(0, 120);
    const role = (form.elements['role']?.value || 'Other').slice(0, 80);
    const type = (form.elements['type']?.value || 'Join the Film Team').slice(0, 80);
    const contactType = (form.elements['contactType']?.value || 'Email').slice(0, 40);
    const handle = (form.elements['handle']?.value?.trim() || '').slice(0, 200);
    const message = (form.elements['message']?.value?.trim() || '').slice(0, 8000);
    const contactLine = `${contactType}: ${handle}`.slice(0, 250);
    const consent = Boolean(form.elements['consent']?.checked);

    const isTestSubmission = diagMode || /^\[test\]/i.test(name) || /^\[test\]/i.test(message);
    const lastSubmit = localStorage.getItem('dp_last_submit_ts');
    const now = Date.now();
    if (!bypassCooldownOnce && !isTestSubmission && lastSubmit && now - parseInt(lastSubmit, 10) < 15000) {
      const waitSec = Math.ceil((15000 - (now - parseInt(lastSubmit, 10))) / 1000);
      showAlert(
        currentLang === 'lt'
          ? `Prašome palaukti ${waitSec} s arba spauskite „Siųsti vis tiek“, jei testuojate.`
          : `Please wait ${waitSec}s or click "Send anyway" if sending a test brief.`,
        { allowBypassCooldown: true }
      );
      return;
    }
    bypassCooldownOnce = false;

    const reqMsg = currentLang === 'lt' ? 'Užpildykite šį lauką.' : 'This field is required.';
    let firstInvalidId = null;

    if (!name) {
      setFieldError('input-name', 'err-name', reqMsg);
      firstInvalidId = firstInvalidId || 'input-name';
    }
    if (!country) {
      setFieldError('input-country', 'err-country', reqMsg);
      firstInvalidId = firstInvalidId || 'input-country';
    }
    if (!handle) {
      setFieldError('input-handle', 'err-handle', reqMsg);
      firstInvalidId = firstInvalidId || 'input-handle';
    } else if (contactType === 'Email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(handle)) {
      setFieldError(
        'input-handle',
        'err-handle',
        currentLang === 'lt' ? 'Įveskite teisingą el. pašto adresą.' : 'Enter a valid email address.'
      );
      firstInvalidId = firstInvalidId || 'input-handle';
    }
    if (!message) {
      setFieldError('input-message', 'err-message', reqMsg);
      firstInvalidId = firstInvalidId || 'input-message';
    }
    if (!consent) {
      setFieldError(
        'input-consent',
        'err-consent',
        currentLang === 'lt' ? 'Patvirtinkite sutikimą su privatumo sąlygomis.' : 'Please accept the Privacy Notice to submit.'
      );
      firstInvalidId = firstInvalidId || 'input-consent';
    }

    if (firstInvalidId) {
      const firstEl = document.getElementById(firstInvalidId);
      firstEl?.focus();
      return;
    }

    const origText = submitBtn?.innerHTML || '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = currentLang === 'lt' ? 'Siunčiama...' : 'Sending...';
    }

    const diagTrace = {
      projectId: firebaseConfig.projectId,
      databaseId: firebaseConfig.firestoreDatabaseId || '(default)',
      stage: 'init',
      storageError: null,
      batchError: null,
      submissionOnlyError: null,
      apiFallbackStatus: null
    };

    try {
      let fileName = null;
      let fileSizeBytes = null;
      let storagePath = null;
      let storageUploaded = false;
      const file = currentFile || fileInput?.files?.[0];

      if (file) {
        diagTrace.stage = 'storage-upload';
        fileName = (file.name || 'attachment').slice(0, 255);
        fileSizeBytes = file.size;
        if (progressBox) progressBox.style.display = 'block';
        if (progressBar) progressBar.style.width = '20%';

        if (!storage) {
          diagTrace.storageError = 'storage_not_initialized';
          throw Object.assign(new Error('STORAGE_UNAVAILABLE'), { diagTrace });
        }

        const extMatch = (file.name || '').match(/(\.[^.]+)$/);
        const lowerExt = extMatch ? extMatch[1].toLowerCase() : '.pdf';
        const basePart = (file.name || 'attachment').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 150) || 'file';
        const safeName = `${basePart}${lowerExt}`;
        const targetPath = `${STORAGE_FOLDER}/${Date.now()}_${safeName}`;
        const storageRef = ref(storage, targetPath);

        try {
          await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(Object.assign(new Error('Storage upload timeout (25s)'), { code: 'storage/timeout' })), 25000);
            const task = uploadBytesResumable(storageRef, file, {
              contentType: file.type || 'application/octet-stream',
              customMetadata: {
                applicantName: name,
                applicantCountry: country,
                applicantRole: role,
                applicantContact: contactLine,
                proposalType: type
              }
            });
            task.on(
              'state_changed',
              (snapshot) => {
                if (snapshot.totalBytes > 0 && progressBar) {
                  const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
                  progressBar.style.width = `${Math.min(95, pct)}%`;
                }
              },
              (storageErr) => {
                clearTimeout(timeout);
                reject(storageErr);
              },
              () => {
                clearTimeout(timeout);
                if (progressBar) progressBar.style.width = '100%';
                storageUploaded = true;
                storagePath = targetPath;
                resolve();
              }
            );
          });
        } catch (storageErr) {
          storageUploaded = false;
          storagePath = null;
          diagTrace.storageError = `${storageErr?.code || 'storage/error'}: ${storageErr?.message || 'Upload failed'}`;
          console.error('[DP FILMS] Storage upload error:', diagTrace.storageError);
          throw Object.assign(new Error('ATTACHMENT_UPLOAD_FAILED'), { diagTrace });
        }
      }

      const category = normalizeCategory(role);
      const submissionDoc = {
        name,
        country,
        role,
        category,
        type,
        contactType,
        handle,
        contact: contactLine,
        message,
        status: 'new',
        unread: true,
        notes: '',
        lang: currentLang,
        fileName: fileName || null,
        fileSizeBytes: fileSizeBytes || null,
        fileMimeType: file?.type ? file.type.slice(0, 120) : null,
        storagePath: storageUploaded ? storagePath : null,
        fileUrl: null
      };

      let saved = false;
      let savedVia = '';
      let emailQueued = false;
      let savedSubId = '';

      if (db) {
        const subRef = doc(collection(db, FIRESTORE_COLLECTION));
        savedSubId = subRef.id;

        const replyToAddress = (contactType === 'Email' && handle) ? handle : NOTIFICATION_EMAIL;
        const adminMsg = buildAdminNotificationMail({
          name,
          country,
          role,
          category,
          type,
          contactType,
          handle,
          message,
          submissionId: subRef.id,
          fileName,
          fileSizeBytes,
          storageUploaded,
          storagePath,
          lang: currentLang
        });

        const adminMailRef = doc(collection(db, 'mail'));
        const adminMailPayload = {
          from: TRIGGER_EMAIL_FROM,
          to: [NOTIFICATION_EMAIL],
          replyTo: replyToAddress,
          notificationKind: 'admin_alert',
          submissionId: subRef.id,
          applicantName: name,
          applicantCountry: country,
          applicantRole: role,
          proposalType: type,
          applicantContactType: contactType,
          applicantHandle: handle,
          applicantContact: contactLine,
          applicantMessage: message,
          fileName: fileName || null,
          storagePath: storageUploaded ? storagePath : null,
          lang: currentLang,
          message: adminMsg,
          createdAt: serverTimestamp()
        };

        const wantsVisitorMail = contactType === 'Email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(handle);

        // Stage 1: Atomic Firestore batch (submission + admin alert + visitor confirmation when Email)
        diagTrace.stage = wantsVisitorMail ? 'firestore-batch-dual-mail' : 'firestore-batch';
        try {
          const batch = writeBatch(db);
          batch.set(subRef, {
            ...submissionDoc,
            createdAt: serverTimestamp()
          });
          batch.set(adminMailRef, adminMailPayload);
          if (wantsVisitorMail) {
            const visitorMsg = buildVisitorConfirmationMail({
              name,
              role,
              country,
              proposalType: type,
              submissionId: subRef.id,
              lang: currentLang
            });
            const visitorMailRef = doc(collection(db, 'mail'));
            batch.set(visitorMailRef, {
              from: TRIGGER_EMAIL_FROM,
              to: [handle],
              replyTo: NOTIFICATION_EMAIL,
              notificationKind: 'visitor_confirmation',
              submissionId: subRef.id,
              applicantName: name,
              proposalType: type,
              lang: currentLang,
              message: visitorMsg,
              createdAt: serverTimestamp()
            });
          }

          await batch.commit();
          saved = true;
          savedVia = wantsVisitorMail ? 'firestore-batch-dual-mail' : 'firestore-batch';
          emailQueued = true;
        } catch (fsErr) {
          diagTrace.batchError = `${fsErr?.code || 'error'}: ${fsErr?.message || String(fsErr)}`;

          // Stage 1B: If dual-mail failed on older deployed rules, try submission + admin notification only
          if (wantsVisitorMail) {
            try {
              diagTrace.stage = 'firestore-batch-admin-only';
              const fallbackBatch = writeBatch(db);
              fallbackBatch.set(subRef, { ...submissionDoc, createdAt: serverTimestamp() });
              const legacyAdminPayload = { ...adminMailPayload };
              delete legacyAdminPayload.notificationKind;
              fallbackBatch.set(doc(collection(db, 'mail')), legacyAdminPayload);
              await fallbackBatch.commit();
              saved = true;
              savedVia = 'firestore-batch-admin-only';
              emailQueued = true;
            } catch {
              // Proceed to Stage 2 standalone submission
            }
          }

          if (!saved) {
            console.warn('[DP FILMS] Firestore atomic batch failed, retrying standalone submission write:', diagTrace.batchError);
            diagTrace.stage = 'firestore-submission-only';
            try {
              await setDoc(subRef, {
                ...submissionDoc,
                createdAt: serverTimestamp()
              });
              saved = true;
              savedVia = 'firestore-submission-only';
              emailQueued = false;
            } catch (subOnlyErr) {
              diagTrace.submissionOnlyError = `${subOnlyErr?.code || 'error'}: ${subOnlyErr?.message || String(subOnlyErr)}`;
              console.error('[DP FILMS] Standalone Firestore submission write failed:', diagTrace.submissionOnlyError);
            }
          }
        }
      }

      // Stage 3: Emergency Local Server Fallback (/api/submit-proposal)
      if (!saved) {
        diagTrace.stage = 'api-fallback';
        try {
          const apiRes = await fetch('/api/submit-proposal', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...submissionDoc,
              emailNotificationQueued: false,
              firestoreError: diagTrace.submissionOnlyError || diagTrace.batchError,
              mailError: diagTrace.batchError,
              storageError: diagTrace.storageError,
              diagnosticStage: diagTrace.stage
            })
          });
          diagTrace.apiFallbackStatus = apiRes.status;
          const ct = apiRes.headers.get('content-type') || '';
          if (apiRes.ok && ct.includes('application/json')) {
            const resJson = await apiRes.json().catch(() => null);
            if (resJson && (resJson.ok || resJson.id)) {
              saved = true;
              savedVia = 'server-fallback';
              savedSubId = resJson.id || '';
            }
          } else {
            diagTrace.apiFallbackNote = `Static host / non-JSON response (HTTP ${apiRes.status}) — public submission requires active Firestore rules on "${firebaseConfig.projectId}".`;
          }
        } catch (apiErr) {
          diagTrace.apiFallbackNote = apiErr?.message || 'Fallback endpoint unreachable';
        }
      }

      if (!saved) {
        throw Object.assign(new Error('Could not complete submission across Firestore or fallback server.'), { diagTrace });
      }

      localStorage.setItem('dp_last_submit_ts', String(Date.now()));
      form.style.display = 'none';
      if (successDesc) {
        if (emailQueued) {
          successDesc.textContent = currentLang === 'lt'
            ? `Ačiū, ${name}. Jūsų paraiška (${role}) sėkmingai išsaugota Firestore ir įtraukta į el. pašto eilę. Dominik atsakys per 48 valandas.`
            : `Thank you, ${name}. Your application (${role}) was saved to Firestore and queued for email delivery. Dominik will reply within 48 hours.`;
        } else if (savedVia === 'firestore-submission-only') {
          successDesc.textContent = currentLang === 'lt'
            ? `Ačiū, ${name}. Paraiška išsaugota Firestore duomenų bazėje (ID: ${savedSubId}), tačiau „mail“ kolekcijos taisyklės neleido sukurti el. laiško eilės.`
            : `Thank you, ${name}. Your brief was saved to Firestore (ID: ${savedSubId}), though email queue ("mail") write was blocked by project rules.`;
        } else {
          successDesc.textContent = currentLang === 'lt'
            ? `Ačiū, ${name}. Paraiška įrašyta į serverio atsarginę eilę — ją matysite Admin portale.`
            : `Thank you, ${name}. Saved to the server backup queue — visible inside the Admin portal.`;
        }
      }

      if (successDiag && (!emailQueued || diagMode)) {
        successDiag.style.display = 'block';
        successDiag.textContent = currentLang === 'lt'
          ? `Maršrutas: ${savedVia} · ID: ${savedSubId || 'nėra'}${diagTrace.batchError ? ` · Pastaba: ${diagTrace.batchError}` : ''}`
          : `Route: ${savedVia} · ID: ${savedSubId || 'n/a'}${diagTrace.batchError ? ` · Mail notice: ${diagTrace.batchError}` : ''}`;
      }

      if (successCard) {
        successCard.classList.add('visible');
        successCard.style.display = 'flex';
      }
    } catch (err) {
      const msg = err?.message || '';
      const detail = err?.diagTrace || diagTrace;
      const permDenied = [detail.batchError, detail.submissionOnlyError, detail.storageError]
        .some((v) => String(v || '').toLowerCase().includes('permission') || String(v || '').toLowerCase().includes('unauthorized'));
      let readable;
      if (msg === 'ATTACHMENT_UPLOAD_FAILED' || msg === 'STORAGE_UNAVAILABLE') {
        readable = currentLang === 'lt'
          ? 'Nepavyko įkelti pridėto failo į Firebase Storage. Pašalinkite failą ir pasidalinkite nuoroda žinutėje arba paskelbkite storage.rules Firebase konsolėje.'
          : 'Could not upload your attached file to Firebase Storage. Remove the file and share a link in your message, or verify storage.rules in Firebase Console.';
      } else if (!navigator.onLine || msg.includes('offline')) {
        readable = currentLang === 'lt'
          ? 'Nėra interneto ryšio. Patikrinkite ryšį ir spauskite „Bandyti dar kartą“.'
          : 'You appear to be offline. Check your connection and retry.';
      } else if (permDenied) {
        readable = currentLang === 'lt'
          ? `Firebase taisyklės projekte „${firebaseConfig.projectId}“ dar neleidžia viešo įrašymo. Atidarykite /admin.html Diagnostics ir nukopijuokite firestore.rules, arba rašykite ${NOTIFICATION_EMAIL}.`
          : `Firebase rules on "${firebaseConfig.projectId}" rejected this write. Open /admin.html Diagnostics to publish firestore.rules, or email ${NOTIFICATION_EMAIL}.`;
      } else {
        readable = currentLang === 'lt'
          ? `Nepavyko išsaugoti paraiškos (${detail.stage}). Bandykite dar kartą arba rašykite ${NOTIFICATION_EMAIL}.`
          : `Could not save your application (${detail.stage}). Please retry or email ${NOTIFICATION_EMAIL}.`;
      }
      showAlert(readable, { canRetry: true, diagDetail: detail });
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origText;
      }
      if (progressBox) progressBox.style.display = 'none';
    }
  });
}

// --------------------------------------------------------------------------
// 7. Live CMS Hydration (Brand Logo, Contacts, About, Timeline, Awards, Films)
// Keeps Static Builds in sync with Admin Firestore changes without rebuilding
// --------------------------------------------------------------------------
function safeExternalHref(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
  } catch {
    return '';
  }
  return '';
}

function isLegacyPlainPortfolioUrl(url) {
  const clean = String(url || '').trim().toLowerCase().replace(/\/+$/, '');
  return clean === 'https://portfolio.dominikphotofficial.lt';
}

function hydrateLiveProjects(rawDocs) {
  if (!Array.isArray(rawDocs) || !rawDocs.length) return;
  const homeGrid = document.getElementById('home-projects-grid');
  const pageGrid = document.getElementById('projects-page-grid');
  if (!homeGrid && !pageGrid) return;

  const fallbackMeta = {
    'proj-dp-services': {
      kind: 'service',
      index: '01',
      ratioClass: 'ratio-wide',
      externalUrl: 'https://dominikphotofficial.lt/services.html',
      fallbackImg: '/assets/media/frozen-time-04-1200.jpg'
    },
    'proj-frozen-poster': {
      kind: 'project',
      index: '02',
      ratioClass: 'ratio-portrait',
      pageKey: 'awards',
      fallbackImg: '/assets/media/frozen-time-poster-1200.jpg'
    }
  };

  const items = rawDocs
    .filter((d) => d && d.id && d.titleEn && d.published !== false && d.id !== 'proj-dp-portfolio' && !isLegacyPlainPortfolioUrl(d.externalUrl))
    .map((d) => {
      const fb = fallbackMeta[d.id] || {};
      const ratioLabel = d.ratioLabel || (fb.ratioClass === 'ratio-portrait' ? '4:5' : '16:9');
      const ratioClass = ratioLabel === '4:5' ? 'ratio-portrait' : 'ratio-wide';
      const rawExt = String(d.externalUrl || '').trim().replace(/^(https?:\/\/)portfolio\.dominikphotofficial\.lt(\/services\.html\b)/i, '$1dominikphotofficial.lt$2');
      const safeExt = safeExternalHref(rawExt && !isLegacyPlainPortfolioUrl(rawExt) ? rawExt : fb.externalUrl || '');
      const kind = d.kind === 'service' || d.kind === 'project' ? d.kind : (fb.kind || (safeExt ? 'service' : 'project'));
      const filmBase = currentLang === 'lt' ? '/lt/filmografija/' : '/en/filmography/';
      const awardsHref = currentLang === 'lt' ? '/lt/apdovanojimai' : '/en/awards';
      const slug = String(d.filmSlug || '').trim();
      let href = '#';
      let external = false;
      if (safeExt) {
        href = safeExt;
        external = true;
      } else if (slug) {
        href = `${filmBase}${encodeURIComponent(slug)}`;
      } else if (fb.pageKey === 'awards') {
        href = awardsHref;
      } else if (kind === 'service') {
        href = 'https://dominikphotofficial.lt/services.html';
        external = true;
      } else {
        href = `${filmBase}frozen-time-what-if`;
      }
      const title = (currentLang === 'lt' ? (d.titleLt || d.titleEn) : d.titleEn) || d.titleEn;
      const meta = ((currentLang === 'lt' ? (d.metaLt || d.metaEn) : (d.metaEn || d.metaLt)) || '').replace(/portfolio\.dominikphotofficial\.lt\/services\.html/gi, 'dominikphotofficial.lt/services.html');
      const desc = ((currentLang === 'lt' ? (d.descriptionLt || d.descriptionEn) : (d.descriptionEn || d.descriptionLt)) || '').replace(/portfolio\.dominikphotofficial\.lt\/services\.html/gi, 'dominikphotofficial.lt/services.html');
      const imgPrimary = safeExternalHref(d.imageUrl) || fb.fallbackImg || '/assets/media/frozen-time-04-1200.jpg';
      const imgFallback = fb.fallbackImg || imgPrimary;
      return {
        id: d.id,
        index: String(d.index || fb.index || '99'),
        ratioClass,
        title,
        meta,
        desc,
        imgPrimary,
        imgFallback,
        href,
        external
      };
    })
    .sort((a, b) => a.index.localeCompare(b.index, undefined, { numeric: true }));

  if (!items.length) return;

  const buildCard = (item, layoutClass) => {
    const imgW = 1200;
    const imgH = item.ratioClass === 'ratio-portrait' ? 1500 : 675;
    const targetAttrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
    const icon = item.external ? SVG_ICONS.arrowUpRight : '';
    return `
      <a href="${escapeHtml(item.href)}"${targetAttrs} class="project-piece ${layoutClass} is-in" data-reveal>
        <figure style="margin: 0;">
          <div class="frame-box ${item.ratioClass}">
            <img src="${escapeHtml(item.imgPrimary)}"
                 data-fallback="${escapeHtml(item.imgFallback)}"
                 alt="${escapeHtml(item.title)}"
                 loading="lazy"
                 width="${imgW}"
                 height="${imgH}"
                 decoding="async"
                 referrerpolicy="no-referrer"
                 onerror="if(!this.dataset.fbApplied){this.dataset.fbApplied='1';this.src=this.dataset.fallback;}else{this.parentElement&&this.parentElement.classList.add('is-broken');}">
            <div class="frame-fallback" aria-hidden="true"><span>${escapeHtml(item.title)}</span></div>
          </div>
          <figcaption class="project-figcaption">
            <span class="project-figcaption-title" style="display:inline-flex;align-items:center;gap:6px;"><span>${escapeHtml(item.title)}</span>${icon}</span>
            ${item.meta ? `<span class="project-figcaption-meta">${escapeHtml(item.meta)}</span>` : ''}
            ${item.desc ? `<span class="project-figcaption-desc">${escapeHtml(item.desc)}</span>` : ''}
          </figcaption>
        </figure>
      </a>
    `;
  };

  if (homeGrid) {
    const top = items.slice(0, 2);
    const tail = items.slice(2);
    const topHtml = `<div class="projects-top-row">${top.map((item, idx) => buildCard(
      item,
      item.ratioClass === 'ratio-portrait' || (idx === 1 && item.ratioClass !== 'ratio-wide')
        ? 'project-piece--portrait'
        : (idx === 0 ? 'project-piece--wide' : 'project-piece--portrait')
    )).join('')}</div>`;
    const tailHtml = tail.length > 1
      ? `<div class="projects-tail-row">${tail.map((item) => buildCard(item, 'project-piece--tail')).join('')}</div>`
      : tail.map((item) => buildCard(item, 'project-piece--offset')).join('');
    homeGrid.innerHTML = `${topHtml}${tailHtml}`;
  }

  if (pageGrid) {
    pageGrid.innerHTML = items.map((item, idx) => buildCard(
      item,
      item.ratioClass === 'ratio-portrait'
        ? 'project-piece-portrait'
        : (idx === 0 ? 'project-piece-wide' : (idx % 2 === 1 ? 'project-piece-half-left' : 'project-piece-half-right'))
    )).join('');
  }
}

async function hydrateFromFirestore() {
  if (!db) return;
  const pageKey = document.body?.dataset?.page || '';

  try {
    const [aboutSnap, brandSnap, contactsSnap, awardsSnap, projectsSnap] = await Promise.all([
      getDoc(doc(db, 'siteContent', 'about')).catch(() => null),
      getDoc(doc(db, 'siteContent', 'brand')).catch(() => null),
      getDoc(doc(db, 'siteContent', 'contacts')).catch(() => null),
      getDoc(doc(db, 'siteContent', 'awards')).catch(() => null),
      (pageKey === 'home' || pageKey === 'projects')
        ? getDocs(query(collection(db, 'projects'), where('published', '==', true))).catch(() => null)
        : Promise.resolve(null)
    ]);

    const brand = brandSnap?.exists?.() ? brandSnap.data() : null;
    const contacts = contactsSnap?.exists?.() ? contactsSnap.data() : null;
    const about = aboutSnap?.exists?.() ? aboutSnap.data() : null;
    const awardsDoc = awardsSnap?.exists?.() ? awardsSnap.data() : null;

    if (brand?.logoUrl) {
      const safeLogo = safeExternalHref(brand.logoUrl);
      if (safeLogo) {
        document.querySelectorAll('[data-brand-logo]').forEach((img) => {
          img.setAttribute('src', safeLogo);
        });
      }
    }

    if (contacts) {
      if (contacts.publicContactEmail) {
        const cleanEmail = String(contacts.publicContactEmail).trim();
        document.querySelectorAll('[data-contact-email]').forEach((a) => {
          a.setAttribute('href', `mailto:${cleanEmail}`);
          a.textContent = cleanEmail;
        });
      }
      const socialBindings = [
        ['[data-social-instagram]', contacts.instagramUrl, contacts.instagramHandle],
        ['[data-social-telegram]', contacts.telegramUrl, contacts.telegramHandle],
        ['[data-social-imdb]', contacts.imdbUrl, null]
      ];
      socialBindings.forEach(([sel, href, label]) => {
        const safeHref = safeExternalHref(href);
        if (!safeHref) return;
        document.querySelectorAll(sel).forEach((a) => {
          a.setAttribute('href', safeHref);
          if (label && a.querySelector('span')) {
            a.querySelector('span').textContent = label;
          }
        });
      });
    }

    if (about) {
      const heroSub = currentLang === 'lt' ? about.heroSubLt : about.heroSubEn;
      const heroSubEl = document.getElementById('hero-substatement-el');
      if (heroSub && heroSubEl) heroSubEl.textContent = heroSub;

      const bio = currentLang === 'lt' ? about.bioLt : about.bioEn;
      ['home-about-bio', 'about-page-bio'].forEach((id) => {
        const el = document.getElementById(id);
        if (bio && el) el.textContent = bio;
      });

      const quote = currentLang === 'lt' ? about.quoteLt : about.quoteEn;
      ['home-about-quote', 'about-page-quote'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (quote) {
          el.textContent = quote;
          el.hidden = false;
        }
      });

      const safePortrait = safeExternalHref(about.portraitUrl);
      if (safePortrait) {
        document.querySelectorAll('[data-lanyard-portrait]').forEach((img) => {
          if (img.getAttribute('src') === safePortrait) return;
          const pic = img.closest('picture');
          if (pic) {
            pic.querySelectorAll('source').forEach((srcEl) => srcEl.remove());
          }
          img.dataset.fbApplied = '';
          img.setAttribute('src', safePortrait);
        });
      }

      const roleText = currentLang === 'lt' ? about.titleLt : about.titleEn;
      if (roleText) {
        document.querySelectorAll('.lanyard-card-role').forEach((el) => {
          el.textContent = roleText;
        });
      }

      if (Array.isArray(about.timeline) && about.timeline.length) {
        const tlList = document.getElementById('about-timeline-list');
        if (tlList) {
          tlList.innerHTML = about.timeline.map((entry) => `
            <li class="timeline-row">
              <span class="timeline-year t-mono tabular">${escapeHtml(entry.year || '')}</span>
              <div class="timeline-body">
                <h3 class="timeline-title">${escapeHtml((currentLang === 'lt' ? entry.titleLt : entry.titleEn) || entry.title?.[currentLang] || '')}</h3>
                <p class="timeline-detail">${escapeHtml((currentLang === 'lt' ? entry.detailLt : entry.detailEn) || entry.detail?.[currentLang] || '')}</p>
              </div>
            </li>
          `).join('');
        }
      }
    }

    const ledger = awardsDoc?.awardsLedger || about?.awardsLedger;
    if (Array.isArray(ledger) && ledger.length) {
      const awardsList = document.getElementById('about-awards-list');
      if (awardsList) {
        const filmBase = currentLang === 'lt' ? '/lt/filmografija/' : '/en/filmography/';
        awardsList.innerHTML = ledger.map((item) => `
          <div class="filmo-list-item filmo-list-item--static">
            <a href="${escapeHtml(`${filmBase}${encodeURIComponent(item.slug || 'frozen-time-what-if')}`)}" class="filmo-list-row about-awards-row">
              <span class="t-mono tabular" style="color: var(--muted);">${escapeHtml(item.year || '')}</span>
              <span class="filmo-list-title">${escapeHtml(item.work || '')}</span>
              <span style="color: var(--light);">${escapeHtml((currentLang === 'lt' ? item.awardLt : item.awardEn) || item.award?.[currentLang] || '')}</span>
              <span class="t-mono" style="color: var(--muted); display:inline-flex; align-items:center; gap:8px;"><span>${escapeHtml((currentLang === 'lt' ? item.festivalLt : item.festivalEn) || item.festival?.[currentLang] || '')}</span>${SVG_ICONS.arrowRight}</span>
            </a>
          </div>
        `).join('');
      }
    }

    if (projectsSnap?.docs?.length) {
      hydrateLiveProjects(projectsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }

    // Also keep current Film Detail page aligned if its CMS film doc has live updates
    if (pageKey === 'film' && document.body?.dataset?.slug) {
      const filmSlug = document.body.dataset.slug;
      const filmSnap = await getDocs(
        query(collection(db, 'films'), where('slug', '==', filmSlug), where('published', '==', true))
      ).catch(() => null);
      const liveFilm = filmSnap?.docs?.[0]?.data?.();
      if (liveFilm) {
        const awardEl = document.querySelector('.film-hero-award');
        const awardText = currentLang === 'lt' ? liveFilm.awardLt : liveFilm.awardEn;
        if (awardEl && awardText) awardEl.textContent = awardText;
      }
    }
  } catch {
    // Live CMS hydration is non-blocking; static SSR HTML remains complete
  }
}

// --------------------------------------------------------------------------
// 7B. Interactive Swinging Lanyard Badge in About (#about-creator & /about)
// Uses touch-action: pan-y + axis intent detection so vertical touch scrolling
// across the page always flows freely even when touching the badge.
// --------------------------------------------------------------------------
function initLanyardBadge() {
  const rigs = Array.from(document.querySelectorAll('[data-lanyard-rig]'));
  if (!rigs.length) return;

  rigs.forEach((rig) => {
    if (rig.dataset.lanyardBound) return;
    rig.dataset.lanyardBound = '1';

    const card = rig.querySelector('.lanyard-card');
    if (!card) return;

    let angle = 0;
    let omega = 0;
    let pullY = 0;
    let dragging = false;
    let dragAxis = null;
    let flipped = false;
    let activePointerId = null;
    let activePointerType = 'mouse';
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let maxMove = 0;
    let handledPointerTap = false;
    let rafId = null;
    let lastTime = 0;
    let entrySwung = false;

    const applyTransform = () => {
      if (prefersReducedMotion()) {
        rig.style.transform = '';
        rig.style.setProperty('--lanyard-stretch', '1');
        return;
      }
      const stretch = 1 + Math.max(0, pullY) * 0.008;
      rig.style.setProperty('--lanyard-stretch', stretch.toFixed(3));
      rig.style.transform = `rotate(${angle.toFixed(2)}deg) translate3d(0, ${pullY.toFixed(2)}px, 0)`;
    };

    const stopSim = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now) => {
      if (dragging || prefersReducedMotion() || document.hidden) {
        rafId = null;
        return;
      }
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const alpha = -18 * angle - 2.6 * omega;
      omega += alpha * dt;
      angle += omega * dt;
      pullY *= Math.pow(0.0005, dt);

      if (Math.abs(angle) < 0.04 && Math.abs(omega) < 0.04 && Math.abs(pullY) < 0.1) {
        angle = 0;
        omega = 0;
        pullY = 0;
        applyTransform();
        rafId = null;
        return;
      }

      applyTransform();
      rafId = window.requestAnimationFrame(tick);
    };

    const startSim = () => {
      if (prefersReducedMotion()) return;
      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const toggleFlip = () => {
      flipped = !flipped;
      card.classList.toggle('is-flipped', flipped);
      card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      const nextAria = flipped ? card.dataset.labelBack : card.dataset.labelFront;
      if (nextAria) card.setAttribute('aria-label', nextAria);
    };

    card.addEventListener('dragstart', (e) => e.preventDefault());

    card.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      dragAxis = null;
      stopSim();
      activePointerId = e.pointerId;
      activePointerType = e.pointerType || 'mouse';
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      maxMove = 0;
      card.classList.add('is-dragging');
      if (activePointerType === 'mouse') {
        try {
          card.setPointerCapture(e.pointerId);
        } catch {
          // ignore if pointer capture unavailable
        }
      }
    });

    card.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxMove) maxMove = dist;

      if (activePointerType !== 'mouse') {
        if (!dragAxis && dist > 6) {
          if (Math.abs(dy) >= Math.abs(dx) * 1.05) {
            dragAxis = 'y';
            dragging = false;
            activePointerId = null;
            card.classList.remove('is-dragging');
            startSim();
            return;
          }
          dragAxis = 'x';
        }
        if (!dragAxis) return;
      }

      const vx = e.clientX - lastX;
      lastX = e.clientX;

      if (!prefersReducedMotion()) {
        angle = Math.max(-28, Math.min(28, dx * 0.24));
        pullY = activePointerType === 'mouse' ? Math.max(-6, Math.min(22, dy * 0.18)) : 0;
        omega = Math.max(-90, Math.min(90, vx * 2.2));
        applyTransform();
      }
    });

    const releasePointer = (e) => {
      if (activePointerId !== null && e.pointerId !== activePointerId) return;
      const wasVerticalScroll = dragAxis === 'y';
      const wasDragging = dragging;
      dragging = false;
      dragAxis = null;
      card.classList.remove('is-dragging');
      try {
        if (card.hasPointerCapture && card.hasPointerCapture(e.pointerId)) {
          card.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      activePointerId = null;

      if (wasDragging && e.type === 'pointerup' && !wasVerticalScroll && maxMove <= 14) {
        handledPointerTap = true;
        window.setTimeout(() => { handledPointerTap = false; }, 400);
        toggleFlip();
        if (!prefersReducedMotion()) {
          omega += flipped ? 26 : -26;
        }
      }
      startSim();
    };

    card.addEventListener('pointerup', releasePointer);
    card.addEventListener('pointercancel', releasePointer);

    card.addEventListener('click', (e) => {
      if (handledPointerTap) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      toggleFlip();
      if (!prefersReducedMotion()) {
        omega += flipped ? 26 : -26;
        startSim();
      }
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
        if (!prefersReducedMotion()) {
          omega += flipped ? 28 : -28;
          startSim();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        omega = Math.max(-65, omega - 34);
        startSim();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        omega = Math.min(65, omega + 34);
        startSim();
      }
    });

    if (!prefersReducedMotion() && typeof IntersectionObserver !== 'undefined') {
      const swingObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !entrySwung) {
            entrySwung = true;
            angle = 5.5;
            omega = -16;
            applyTransform();
            startSim();
            swingObserver.disconnect();
          }
        });
      }, { threshold: 0.25 });
      swingObserver.observe(rig);
    }
  });
}

// --------------------------------------------------------------------------
// 8. Smart Header (Hide on Scroll Down, Show on Scroll Up + Scrolled State)
// --------------------------------------------------------------------------
function initSmartHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  let lastY = window.scrollY || 0;
  let ticking = false;

  const updateHeader = () => {
    const y = Math.max(0, window.scrollY || 0);
    header.classList.toggle('is-scrolled', y > 40);

    const overlayLocked = document.body.classList.contains('menu-open') || document.body.classList.contains('modal-open');
    if (overlayLocked || y <= 80) {
      header.classList.remove('is-hidden');
    } else if (y > lastY + 8) {
      header.classList.add('is-hidden');
    } else if (y < lastY - 6) {
      header.classList.remove('is-hidden');
    }
    lastY = y;
    ticking = false;
  };

  updateHeader();
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }, { passive: true });
}

// --------------------------------------------------------------------------
// 9. Single-Fire IntersectionObserver Scroll Reveals
// --------------------------------------------------------------------------
function initScrollReveals() {
  const targets = Array.from(document.querySelectorAll('[data-reveal], [data-reveal-heading], [data-reveal-seq]'));
  if (!targets.length) return;

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('is-in'));
    return;
  }

  document.documentElement.classList.add('js-anim');
  const pending = new Set(targets);

  const revealBatch = (batch, observer) => {
    if (!batch.length) return;
    let seqIndex = 0;
    batch.forEach((el) => {
      if (!pending.has(el) || el.hidden) return;
      if (el.hasAttribute('data-reveal-seq')) {
        const delayMs = Math.min(seqIndex * 80, 400);
        el.style.setProperty('--seq-delay', `${delayMs}ms`);
        seqIndex += 1;
        el.classList.add('is-in', 'is-seq-flash');
        window.setTimeout(() => el.classList.remove('is-seq-flash'), delayMs + 700);
      } else {
        el.classList.add('is-in');
      }
      pending.delete(el);
      observer?.unobserve(el);
    });
  };

  const io = new IntersectionObserver((entries) => {
    const entering = entries
      .filter((entry) => entry.isIntersecting)
      .map((entry) => entry.target);
    if (entering.length) {
      revealBatch(entering, io);
    }
  }, {
    threshold: 0.04,
    rootMargin: '40px 0px -16px 0px'
  });

  targets.forEach((el) => io.observe(el));

  const sweepVisible = () => {
    if (!pending.size) return;
    const vh = window.innerHeight || document.documentElement.clientHeight || 844;
    const ready = [];
    pending.forEach((el) => {
      if (el.hidden) return;
      const rect = el.getBoundingClientRect();
      if (rect.height === 0 && rect.width === 0) return;
      if (rect.top <= vh + 48) {
        ready.push(el);
      }
    });
    if (ready.length) {
      revealBatch(ready, io);
    }
  };

  window.__DP_SWEEP_REVEALS__ = sweepVisible;
  window.addEventListener('scroll', sweepVisible, { passive: true });
  window.addEventListener('resize', sweepVisible, { passive: true });
  window.requestAnimationFrame(sweepVisible);
}

// --------------------------------------------------------------------------
// 10. Dark Route Transitions (Opacity over --dark, Reduced-Motion Safe)
// --------------------------------------------------------------------------
function navigateWithFade(href) {
  if (!href) return;
  if (prefersReducedMotion()) {
    window.location.assign(href);
    return;
  }
  document.body.classList.add('is-leaving');
  window.setTimeout(() => {
    window.location.assign(href);
  }, 220);
}

function initPageTransitions() {
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('is-leaving');
  });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (e.target.closest('[data-youtube-id], [data-vimeo-id]')) return;
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.hasAttribute('download') || link.target === '_blank') return;

    const rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

    let url;
    try {
      url = new URL(link.href, window.location.origin);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return;
    if (url.pathname === '/admin.html' || window.location.pathname === '/admin.html') return;

    e.preventDefault();
    navigateWithFade(url.href);
  });
}

// --------------------------------------------------------------------------
// 11. Cookie Consent & Google Consent Mode v2 (GTM-P87Z7HVG)
// --------------------------------------------------------------------------
function initCookieConsent() {
  const bar = document.getElementById('cookie-consent-bar');
  if (!bar) return;

  const CONSENT_KEY = 'dp_films_cookie_consent_v1';
  const prefsPanel = document.getElementById('cookie-prefs-panel');
  const acceptBtn = document.getElementById('cookie-accept-btn');
  const rejectBtn = document.getElementById('cookie-reject-btn');
  const saveBtn = document.getElementById('cookie-save-btn');
  const customizeBtn = document.getElementById('cookie-customize-btn');
  const closeBtn = document.getElementById('cookie-close-btn');
  const analyticsToggle = document.getElementById('cookie-analytics-toggle');
  const reopenBtns = Array.from(document.querySelectorAll('[data-open-cookie-settings]'));

  let openedFromFooter = false;
  let lastTrigger = null;

  const readConsent = () => {
    try {
      const raw = window.localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && typeof parsed.analytics === 'boolean') {
        return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return null;
  };

  const clearAnalyticsCookies = () => {
    const names = document.cookie
      .split(';')
      .map((part) => part.split('=')[0].trim())
      .filter((name) => /^(_ga|_gid|_gat)/.test(name));
    if (!names.length) return;
    const host = window.location.hostname;
    const hostParts = host.split('.');
    const domains = ['', host];
    if (hostParts.length >= 2) {
      domains.push(`.${hostParts.slice(-2).join('.')}`);
    }
    names.forEach((name) => {
      domains.forEach((domain) => {
        const dAttr = domain ? `; domain=${domain}` : '';
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${dAttr}; SameSite=Lax`;
      });
    });
  };

  const updateConsentMode = (analyticsGranted) => {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
    }
    window.gtag('consent', 'update', {
      analytics_storage: analyticsGranted ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted'
    });
    window.dataLayer.push({
      event: 'dp_consent_updated',
      dp_consent_analytics: Boolean(analyticsGranted)
    });
    if (!analyticsGranted) {
      clearAnalyticsCookies();
    }
  };

  const setExpanded = (expanded) => {
    if (!prefsPanel || !customizeBtn || !saveBtn) return;
    prefsPanel.hidden = !expanded;
    saveBtn.hidden = !expanded;
    customizeBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    customizeBtn.hidden = expanded;
  };

  const showBar = ({ expandPrefs = false, fromFooter = false, trigger = null } = {}) => {
    openedFromFooter = fromFooter;
    lastTrigger = trigger;
    const existing = readConsent();
    if (analyticsToggle) {
      analyticsToggle.checked = Boolean(existing?.analytics);
    }
    if (closeBtn) {
      closeBtn.hidden = !fromFooter;
    }
    setExpanded(expandPrefs);
    bar.hidden = false;
    window.requestAnimationFrame(() => {
      bar.classList.add('is-visible');
    });
    if (fromFooter) {
      window.setTimeout(() => {
        (analyticsToggle || closeBtn || acceptBtn)?.focus({ preventScroll: true });
      }, 40);
    }
  };

  const hideBar = (restoreFocus = false) => {
    bar.classList.remove('is-visible');
    const finishHide = () => {
      bar.hidden = true;
      setExpanded(false);
    };
    if (prefersReducedMotion()) {
      finishHide();
    } else {
      window.setTimeout(finishHide, 200);
    }
    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus({ preventScroll: true });
    }
    openedFromFooter = false;
  };

  const commitConsent = (analyticsGranted) => {
    const payload = {
      version: 1,
      essential: true,
      analytics: Boolean(analyticsGranted),
      updatedAt: new Date().toISOString()
    };
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota / private mode restriction
    }
    if (analyticsToggle) {
      analyticsToggle.checked = Boolean(analyticsGranted);
    }
    updateConsentMode(Boolean(analyticsGranted));
    hideBar(openedFromFooter);
  };

  acceptBtn?.addEventListener('click', () => commitConsent(true));
  rejectBtn?.addEventListener('click', () => commitConsent(false));
  saveBtn?.addEventListener('click', () => commitConsent(Boolean(analyticsToggle?.checked)));

  customizeBtn?.addEventListener('click', () => {
    setExpanded(true);
    window.setTimeout(() => analyticsToggle?.focus({ preventScroll: true }), 20);
  });

  closeBtn?.addEventListener('click', () => hideBar(true));

  reopenBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showBar({ expandPrefs: true, fromFooter: true, trigger: btn });
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !bar.hidden && openedFromFooter) {
      hideBar(true);
    }
  });

  const saved = readConsent();
  if (!saved) {
    showBar({ expandPrefs: false, fromFooter: false });
  } else if (analyticsToggle) {
    analyticsToggle.checked = Boolean(saved.analytics);
  }
}

// --------------------------------------------------------------------------
// 11. Consent-gated analytics for /links and /winter collection picks
// --------------------------------------------------------------------------
function initLinksAnalytics() {
  const hasAnalyticsConsent = () => {
    try {
      const raw = window.localStorage.getItem('dp_films_cookie_consent_v1');
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.analytics === true);
    } catch {
      return false;
    }
  };

  document.addEventListener('click', (e) => {
    const postEl = e.target.closest('[data-ig-post-id]');
    if (postEl) {
      if (!hasAnalyticsConsent()) return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'ig_post_click',
        post_id: postEl.getAttribute('data-ig-post-id') || ''
      });
      return;
    }
    const pickEl = e.target.closest('[data-winter-pick]');
    if (pickEl) {
      if (!hasAnalyticsConsent()) return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'winter_pick',
        film_title: pickEl.getAttribute('data-winter-pick') || '',
        film_slug: pickEl.getAttribute('data-film-slug') || ''
      });
      return;
    }
    const albumEl = e.target.closest('[data-photo-album-slug]');
    if (albumEl) {
      if (!hasAnalyticsConsent()) return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'photo_album_click',
        film_slug: albumEl.getAttribute('data-photo-album-slug') || '',
        language: albumEl.getAttribute('data-photo-album-lang') || currentLang
      });
    }
  });
}

// --------------------------------------------------------------------------
// 12. Festival-Index Scroll Focus (Pure IntersectionObserver, Mobile-First)
// --------------------------------------------------------------------------
function initScrollFocusList() {
  const lists = Array.from(document.querySelectorAll('[data-scroll-focus-list]'));
  if (!lists.length || typeof IntersectionObserver === 'undefined') return;

  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const refreshers = [];

  lists.forEach((list) => {
    const isHomeList = list.id === 'home-filmo-index';
    const itemSelector = isHomeList ? '.filmo-row' : '.filmo-list-item';
    const activeClass = isHomeList ? 'is-active' : 'is-scroll-active';
    const counterId = list.getAttribute('data-counter-id') || '';
    const counterEl = counterId ? document.getElementById(counterId) : null;
    const counterNumEl = counterEl?.querySelector('.filmo-scroll-counter-num');
    const counterTitleEl = counterEl?.querySelector('.filmo-scroll-counter-title');

    let activeItem = null;
    let pointerLocked = false;
    const intersecting = new Set();

    const getVisibleItems = () => Array.from(list.querySelectorAll(itemSelector)).filter((el) => !el.hidden);

    const updateCounter = (el) => {
      if (!counterEl) return;
      const visible = getVisibleItems();
      if (!visible.length) {
        counterEl.hidden = true;
        return;
      }
      counterEl.hidden = false;
      const idx = Math.max(0, visible.indexOf(el));
      const pad = (n) => String(n).padStart(2, '0');
      if (counterNumEl) counterNumEl.textContent = `${pad(idx + 1)} / ${pad(visible.length)}`;
      if (counterTitleEl) {
        const title = el?.dataset?.title || el?.querySelector('.filmo-list-title, .filmo-row-title')?.textContent?.trim() || '';
        counterTitleEl.textContent = title;
      }
    };

    const setActive = (el, { syncHomePreview = false } = {}) => {
      if (!el || el.hidden) return;
      if (activeItem === el) {
        updateCounter(el);
        return;
      }
      activeItem = el;
      const all = Array.from(list.querySelectorAll(itemSelector));
      all.forEach((item) => {
        item.classList.toggle(activeClass, item === el);
        if (item === el) item.setAttribute('data-scroll-active', 'true');
        else item.removeAttribute('data-scroll-active');
      });
      if (isHomeList && syncHomePreview && typeof window.__DP_ACTIVATE_HOME_ROW__ === 'function') {
        window.__DP_ACTIVATE_HOME_ROW__(el);
      }
      updateCounter(el);
    };

    const pickClosestToCenter = () => {
      const candidates = Array.from(intersecting).filter((el) => !el.hidden);
      if (!candidates.length) return;
      const vhCenter = (window.innerHeight || document.documentElement.clientHeight || 800) * 0.5;
      let best = candidates[0];
      let bestDist = Infinity;
      candidates.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - vhCenter);
        if (dist < bestDist) {
          bestDist = dist;
          best = el;
        }
      });
      setActive(best, { syncHomePreview: true });
    };

    list.classList.add('has-scroll-focus');

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !entry.target.hidden) {
          intersecting.add(entry.target);
        } else {
          intersecting.delete(entry.target);
        }
      });
      if (!pointerLocked && !(isHomeList && window.innerWidth <= 920)) {
        pickClosestToCenter();
      }
    }, {
      rootMargin: '-38% 0px -38% 0px',
      threshold: [0, 0.25, 0.5, 0.75, 1]
    });

    const observeAll = () => {
      intersecting.clear();
      io.disconnect();
      const visible = getVisibleItems();
      visible.forEach((item) => io.observe(item));
      if (!activeItem || activeItem.hidden || !visible.includes(activeItem)) {
        if (visible.length) {
          activeItem = null;
          setActive(visible[0], { syncHomePreview: false });
        } else {
          updateCounter(null);
        }
      } else {
        updateCounter(activeItem);
      }
    };

    observeAll();
    refreshers.push(observeAll);

    // Desktop hover / keyboard focus immediately emphasizes item
    list.querySelectorAll(itemSelector).forEach((item) => {
      if (isFinePointer) {
        item.addEventListener('pointerenter', () => {
          pointerLocked = true;
          setActive(item, { syncHomePreview: true });
        });
      }
      item.addEventListener('focusin', () => {
        pointerLocked = true;
        setActive(item, { syncHomePreview: true });
      });
    });

    if (isFinePointer) {
      list.addEventListener('pointerleave', () => {
        pointerLocked = false;
        pickClosestToCenter();
      });
    }

    const isMobileHomeCarousel = () => isHomeList && window.innerWidth <= 920;

    const pickClosestCarouselCard = () => {
      const visible = getVisibleItems();
      if (!visible.length) return;
      const listRect = list.getBoundingClientRect();
      const targetLeft = listRect.left + 16;
      let best = visible[0];
      let bestDist = Infinity;
      visible.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.left - targetLeft);
        if (dist < bestDist) {
          bestDist = dist;
          best = el;
        }
      });
      setActive(best, { syncHomePreview: false });
    };

    // Resume scroll-based focus seamlessly when user actively scrolls
    let scrollTick = false;
    window.addEventListener('scroll', () => {
      if (isMobileHomeCarousel()) return;
      pointerLocked = false;
      if (!scrollTick) {
        scrollTick = true;
        window.requestAnimationFrame(() => {
          scrollTick = false;
          pickClosestToCenter();
        });
      }
    }, { passive: true });

    if (isHomeList) {
      let carouselTick = false;
      list.addEventListener('scroll', () => {
        if (!isMobileHomeCarousel()) return;
        if (!carouselTick) {
          carouselTick = true;
          window.requestAnimationFrame(() => {
            carouselTick = false;
            pickClosestCarouselCard();
          });
        }
      }, { passive: true });
    }
  });

  window.__DP_REFRESH_SCROLL_FOCUS__ = () => {
    refreshers.forEach((fn) => fn());
  };
}

// --------------------------------------------------------------------------
// Boot
// --------------------------------------------------------------------------
function bootSiteControllers() {
  initLangLinkSync();
  initSmartHeader();
  initScrollReveals();
  initPageTransitions();
  initMobileOverlayMenu();
  initHomeFilmographyIndex();
  initScrollFocusList();
  initDisciplinesAccordion();
  initFilmographyControls();
  initTheaterMode();
  initLanyardBadge();
  initCookieConsent();
  initLinksAnalytics();
  window.DPYouTubeLightbox = createYouTubeLightbox({ lang: currentLang });
  initSubmissionForm();
  hydrateFromFirestore();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootSiteControllers, { once: true });
} else {
  bootSiteControllers();
}
