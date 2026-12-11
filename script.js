// ==========================================================================
// DP FILMS — Swiss Kinetic Index Client Controller + Firebase Submissions
// ==========================================================================

import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  initializeFirestore,
  getFirestore,
  collection,
  doc,
  getDocFromServer,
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
          // Fall through to configuration error reporting below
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
    document.body.classList.add('menu-open');
    setTimeout(() => closeBtn?.focus({ preventScroll: true }), 40);
  };

  const closeMenu = (restoreFocus = true) => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    openBtn.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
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
  const previewNum = document.getElementById('pinned-preview-num');
  const previewYt = document.getElementById('pinned-preview-yt');
  const previewTitle = document.getElementById('pinned-preview-title');
  const previewRole = document.getElementById('pinned-preview-role');
  const previewYear = document.getElementById('pinned-preview-year');
  const previewLocationYear = document.getElementById('pinned-preview-location-year');
  const previewLogline = document.getElementById('pinned-preview-logline');
  const previewLink = document.getElementById('pinned-preview-link');
  const previewPlayBtn = document.getElementById('pinned-preview-play');
  const viewingPrefix = previewNum?.textContent?.split('·')[0]?.trim() || (currentLang === 'lt' ? 'Dabar rodomas' : 'Now viewing');

  const activateRow = (row) => {
    if (!row) return;
    rows.forEach((r) => {
      const isCurrent = r === row;
      r.classList.toggle('is-active', isCurrent);
      r.querySelector('.filmo-row-btn')?.setAttribute('aria-expanded', isCurrent ? 'true' : 'false');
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
    if (previewTitle) previewTitle.textContent = title;
    if (previewRole) previewRole.textContent = role;
    if (previewYear) previewYear.textContent = year;
    if (previewLocationYear) previewLocationYear.textContent = place ? `${place} · ${year}` : year;
    if (previewLogline) previewLogline.textContent = logline;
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

  rows.forEach((row) => {
    const btn = row.querySelector('.filmo-row-btn');
    if (!btn) return;

    row.addEventListener('pointerenter', () => {
      if (window.innerWidth > 920) {
        activateRow(row);
      }
    });

    btn.addEventListener('focus', () => {
      if (window.innerWidth > 920) {
        activateRow(row);
      }
    });

    btn.addEventListener('click', () => {
      if (window.innerWidth <= 920) {
        const willOpen = !row.classList.contains('is-mobile-open');
        rows.forEach((r) => {
          r.classList.remove('is-mobile-open');
          r.querySelector('.filmo-row-btn')?.setAttribute('aria-expanded', 'false');
          const ind = r.querySelector('.filmo-row-mobile-ind');
          if (ind) ind.textContent = '+';
        });
        activateRow(row);
        row.classList.toggle('is-mobile-open', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        const activeInd = row.querySelector('.filmo-row-mobile-ind');
        if (activeInd) activeInd.textContent = willOpen ? '−' : '+';
      } else if (row.dataset.href) {
        navigateWithFade(row.dataset.href);
      }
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
        if (otherPlus) otherPlus.textContent = '+';
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        const plus = item.querySelector('.discipline-plus');
        if (plus) plus.textContent = '−';
      }
    });
  });
}

// --------------------------------------------------------------------------
// 4. Filmography Archive Filtering (?role=&year=), Timeline Scrubber & View Toggle
// --------------------------------------------------------------------------
function formatClientWorksCount(count, lang) {
  const n = Number(count) || 0;
  if (lang === 'lt') {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} darbas`;
    if (mod10 >= 2 && mod10 <= 9 && (mod100 < 10 || mod100 >= 20)) return `${n} darbai`;
    return `${n} darbų`;
  }
  return n === 1 ? '1 work' : `${n} works`;
}

function initFilmographyControls() {
  const filterGroup = document.getElementById('filmo-role-filters');
  const gridView = document.getElementById('filmo-grid-view');
  const listView = document.getElementById('filmo-list-view');
  const emptyState = document.getElementById('filmo-empty-state');
  const countEl = document.getElementById('filmo-visible-count');
  const rangeReadoutEl = document.getElementById('filmo-range-readout');
  const viewBtns = Array.from(document.querySelectorAll('.view-btn[data-view]'));

  const timelinePanel = document.getElementById('filmo-timeline-panel');
  const yearRangeInput = document.getElementById('filmo-year-range');
  const progressFill = document.getElementById('timeline-progress-fill');
  const playhead = document.getElementById('timeline-playhead');
  const activeYearEl = document.getElementById('timeline-active-year');
  const activeCountEl = document.getElementById('timeline-active-count');
  const prevYearBtn = document.getElementById('timeline-prev-btn');
  const nextYearBtn = document.getElementById('timeline-next-btn');
  const resetYearBtn = document.getElementById('timeline-reset-year');
  const resetAllBtn = document.getElementById('filmo-reset-filters-btn');
  const stopBtns = Array.from(document.querySelectorAll('.timeline-stop-btn[data-year]'));

  if (!filterGroup || !gridView || !listView) return;

  const cards = Array.from(gridView.querySelectorAll('.filmo-card'));
  const rows = Array.from(listView.querySelectorAll('.filmo-list-row'));
  const filterBtns = Array.from(filterGroup.querySelectorAll('.filter-btn'));
  const validRoles = filterBtns.map((b) => b.dataset.role);
  const validYears = stopBtns.map((b) => b.dataset.year);
  const totalCatalog = cards.length || 1;
  const allYearLabel = timelinePanel?.dataset.labelAll || (currentLang === 'lt' ? 'Visi metai (2024–2026)' : 'All Years (2024–2026)');
  const defaultSpanLabel = (() => {
    const yrs = validYears.filter((y) => y !== 'all');
    return yrs.length >= 2 ? `${yrs[0]} — ${yrs[yrs.length - 1]}` : '2024 — 2026';
  })();

  let currentRole = 'all';
  let currentYear = 'all';

  const syncLanguageLinks = (role, year) => {
    const p = new URLSearchParams();
    if (role && role !== 'all') p.set('role', role);
    if (year && year !== 'all') p.set('year', year);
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

  const cardMatchesRole = (el, role) => {
    if (role === 'all') return true;
    const list = (el.dataset.disciplines || '').split(',').filter(Boolean);
    return list.includes(role);
  };

  const cardMatchesYear = (el, year) => {
    if (year === 'all') return true;
    return String(el.dataset.year || '') === year;
  };

  const syncTimelineStopStats = (role) => {
    const matchingRoleCards = cards.filter((c) => cardMatchesRole(c, role));
    stopBtns.forEach((btn) => {
      const y = btn.dataset.year;
      const c = y === 'all'
        ? matchingRoleCards.length
        : matchingRoleCards.filter((card) => String(card.dataset.year || '') === y).length;
      const countLabel = formatClientWorksCount(c, currentLang);
      const countSpan = btn.querySelector(`[data-stop-count-for="${y}"]`);
      if (countSpan) countSpan.textContent = countLabel;
      const barSpan = btn.querySelector('.timeline-stop-bar span');
      if (barSpan) barSpan.style.width = `${Math.round((c / totalCatalog) * 100)}%`;
      btn.classList.toggle('is-empty-stop', c === 0);
    });
  };

  const applyFilters = (role, year, updateHistory = true, animateReveal = false) => {
    const safeRole = validRoles.includes(role) ? role : 'all';
    const safeYear = validYears.includes(year) ? year : 'all';
    currentRole = safeRole;
    currentYear = safeYear;

    let visibleCount = 0;

    filterBtns.forEach((btn) => {
      const active = btn.dataset.role === safeRole;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    cards.forEach((card) => {
      const matches = cardMatchesRole(card, safeRole) && cardMatchesYear(card, safeYear);
      const wasHidden = card.hidden;
      card.hidden = !matches;
      if (matches) {
        visibleCount += 1;
        if (animateReveal && wasHidden && !prefersReducedMotion()) {
          card.classList.remove('is-revealing');
          void card.offsetWidth;
          card.classList.add('is-revealing');
        }
      } else {
        card.classList.remove('is-revealing');
      }
    });

    rows.forEach((row) => {
      const matches = cardMatchesRole(row, safeRole) && cardMatchesYear(row, safeYear);
      row.hidden = !matches;
    });

    if (countEl) countEl.textContent = String(visibleCount);
    if (emptyState) emptyState.hidden = visibleCount > 0;
    if (rangeReadoutEl) {
      rangeReadoutEl.textContent = safeYear === 'all' ? defaultSpanLabel : safeYear;
    }

    // Update chronological scrubber position & controls
    const stopIdx = Math.max(0, validYears.indexOf(safeYear));
    const maxIdx = Math.max(1, validYears.length - 1);
    const pct = validYears.length > 1 ? (stopIdx / maxIdx) * 100 : 0;

    if (yearRangeInput) {
      yearRangeInput.value = String(stopIdx);
      yearRangeInput.setAttribute('aria-valuetext', safeYear === 'all' ? allYearLabel : safeYear);
    }
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (playhead) playhead.style.left = `${pct}%`;
    if (activeYearEl) activeYearEl.textContent = safeYear === 'all' ? allYearLabel : safeYear;
    if (activeCountEl) activeCountEl.textContent = formatClientWorksCount(visibleCount, currentLang);
    if (prevYearBtn) prevYearBtn.disabled = stopIdx <= 0;
    if (nextYearBtn) nextYearBtn.disabled = stopIdx >= validYears.length - 1;
    if (resetYearBtn) resetYearBtn.hidden = safeYear === 'all';

    stopBtns.forEach((btn) => {
      const active = btn.dataset.year === safeYear;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    syncTimelineStopStats(safeRole);

    if (updateHistory) {
      const nextUrl = new URL(window.location.href);
      if (safeRole === 'all') nextUrl.searchParams.delete('role');
      else nextUrl.searchParams.set('role', safeRole);

      if (safeYear === 'all') nextUrl.searchParams.delete('year');
      else nextUrl.searchParams.set('year', safeYear);

      window.history.replaceState({}, '', `${nextUrl.pathname}${nextUrl.search}`);
    }
    syncLanguageLinks(safeRole, safeYear);
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFilters(btn.dataset.role, currentYear, true, true));
  });

  stopBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFilters(currentRole, btn.dataset.year, true, true));
  });

  if (yearRangeInput) {
    yearRangeInput.addEventListener('input', () => {
      const idx = Number(yearRangeInput.value);
      const nextYear = validYears[idx] || 'all';
      applyFilters(currentRole, nextYear, true, true);
    });
  }

  prevYearBtn?.addEventListener('click', () => {
    const idx = Math.max(0, validYears.indexOf(currentYear) - 1);
    applyFilters(currentRole, validYears[idx] || 'all', true, true);
  });

  nextYearBtn?.addEventListener('click', () => {
    const idx = Math.min(validYears.length - 1, validYears.indexOf(currentYear) + 1);
    applyFilters(currentRole, validYears[idx] || 'all', true, true);
  });

  resetYearBtn?.addEventListener('click', () => {
    applyFilters(currentRole, 'all', true, true);
  });

  resetAllBtn?.addEventListener('click', () => {
    applyFilters('all', 'all', true, true);
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.view;
      viewBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (mode === 'list') {
        gridView.hidden = true;
        listView.hidden = false;
      } else {
        gridView.hidden = false;
        listView.hidden = true;
      }
    });
  });

  const searchParams = new URLSearchParams(window.location.search);
  const urlRole = searchParams.get('role') || 'all';
  const urlYear = searchParams.get('year') || 'all';
  applyFilters(
    validRoles.includes(urlRole) ? urlRole : 'all',
    validYears.includes(urlYear) ? urlYear : 'all',
    false,
    false
  );
}

// --------------------------------------------------------------------------
// 5. Individual Film Detail Player & Ratio Switcher + Lightbox
// --------------------------------------------------------------------------
function initFilmDetailPlayer() {
  const frame = document.getElementById('film-player-frame');
  const posterBtn = document.getElementById('film-poster-trigger');

  if (posterBtn && frame) {
    posterBtn.addEventListener('click', () => {
      const ytId = posterBtn.getAttribute('data-inline-youtube');
      const vimeoId = posterBtn.getAttribute('data-inline-vimeo');
      const title = posterBtn.getAttribute('data-film-title') || 'DP FILMS';
      if (ytId) {
        frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0&modestbranding=1" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      } else if (vimeoId) {
        frame.innerHTML = `<iframe src="https://player.vimeo.com/video/${encodeURIComponent(vimeoId)}?autoplay=1&dnt=1" title="${escapeHtml(title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      }
    });
  }
}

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
            ${lang === 'lt' ? 'Atidaryti YouTube ->' : 'Open on YouTube ->'}
          </a>
          <button type="button" class="nav-overlay-close" id="video-overlay-close">
            ${lang === 'lt' ? 'Uždaryti' : 'Close'}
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
      ytLink.textContent = provider === 'vimeo'
        ? (lang === 'lt' ? 'Atidaryti Vimeo ->' : 'Open on Vimeo ->')
        : (lang === 'lt' ? 'Atidaryti YouTube ->' : 'Open on YouTube ->');
    }
    if (stage) {
      stage.innerHTML = provider === 'vimeo'
        ? `<iframe src="https://player.vimeo.com/video/${encodeURIComponent(videoId)}?autoplay=1&dnt=1" title="${escapeHtml(title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`
        : `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&modestbranding=1" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    }
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    closeBtn?.focus();
  };

  const close = () => {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    if (stage) stage.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
    }
  };

  if (!overlay.dataset.bound) {
    overlay.dataset.bound = '1';
    closeBtn?.addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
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
      ? `<details style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(17,19,19,0.25);">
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

        const attachmentLine = fileName
          ? `Attachment: ${fileName} (${Math.max(1, Math.round(fileSizeBytes / 1024))} KB)\n${storageUploaded && storagePath ? `Storage Path: ${storagePath}\nOpen in Admin: https://films.dominikphotofficial.lt/admin.html` : 'Upload Status: Pending / Not saved to Storage'}`
          : 'Attachment: None';

        const plainText = [
          `NEW COLLABORATION BRIEF — DP FILMS`,
          `====================================`,
          `Submission ID: ${subRef.id}`,
          `Full Name:     ${name}`,
          `Country:       ${country}`,
          `Role:          ${role} [${category}]`,
          `Proposal Type: ${type}`,
          `Contact Type:  ${contactType}`,
          `Handle/Email:  ${handle}`,
          `Language:      ${currentLang.toUpperCase()}`,
          `Submitted:     ${new Date().toUTCString()}`,
          attachmentLine,
          `------------------------------------`,
          message
        ].join('\n').slice(0, 15000);

        const htmlBody = `
          <div style="font-family:Archivo,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#111313;background:#F1F0EB;border:1px solid #111313;">
            <div style="border-bottom:2px solid #113939;padding-bottom:12px;margin-bottom:20px;">
              <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#113939;font-weight:700;">DP FILMS — New Collaboration Brief</div>
              <h2 style="margin:6px 0 0;font-size:20px;color:#111313;">${escapeHtml(name)} — ${escapeHtml(role)} (${escapeHtml(country)})</h2>
            </div>
            <p style="font-size:14px;line-height:1.6;margin:0 0 12px;">
              <strong>Full Name:</strong> ${escapeHtml(name)}<br>
              <strong>Country:</strong> ${escapeHtml(country)}<br>
              <strong>Role:</strong> ${escapeHtml(role)} (${escapeHtml(category)})<br>
              <strong>Proposal:</strong> ${escapeHtml(type)}<br>
              <strong>Contact (${escapeHtml(contactType)}):</strong> ${escapeHtml(handle)}<br>
              <strong>Language:</strong> ${escapeHtml(currentLang.toUpperCase())}<br>
              <strong>Submission ID:</strong> ${escapeHtml(subRef.id)}
              ${fileName ? `<br><strong>Attachment:</strong> ${escapeHtml(fileName)}${storageUploaded && storagePath ? ` (${escapeHtml(storagePath)}) — <a href="https://films.dominikphotofficial.lt/admin.html" style="color:#113939;">Open in Admin</a>` : ' (upload incomplete)'}` : ''}
            </p>
            <div style="background:#FFFFFF;border:1px solid #111313;padding:16px;font-size:14px;line-height:1.65;white-space:pre-wrap;">${escapeHtml(message)}</div>
          </div>
        `.slice(0, 30000);

        const replyToAddress = (contactType === 'Email' && handle) ? handle : NOTIFICATION_EMAIL;
        const mailRef = doc(collection(db, 'mail'));

        // Stage 1: Atomic Firestore batch (submissions + mail queue)
        diagTrace.stage = 'firestore-batch';
        try {
          const batch = writeBatch(db);
          batch.set(subRef, {
            ...submissionDoc,
            createdAt: serverTimestamp()
          });
          batch.set(mailRef, {
            from: TRIGGER_EMAIL_FROM,
            to: [NOTIFICATION_EMAIL],
            replyTo: replyToAddress,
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
            message: {
              subject: `New film team application: ${name} (${role}, ${country})`.slice(0, 250),
              text: plainText,
              html: htmlBody
            },
            createdAt: serverTimestamp()
          });

          await batch.commit();
          saved = true;
          savedVia = 'firestore-batch';
          emailQueued = true;
        } catch (fsErr) {
          diagTrace.batchError = `${fsErr?.code || 'error'}: ${fsErr?.message || String(fsErr)}`;
          console.warn('[DP FILMS] Firestore atomic batch failed, retrying standalone submission write:', diagTrace.batchError);

          // Stage 2: Isolated submissions write (succeeds even when mail rules are not yet published on target project)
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

      // Stage 3: Emergency Local Server Fallback (/api/submit-proposal — active on Node/Express hosts)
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
            ? `Ačiū, ${name}. Jūsų paraiška (${role}) sėkmingai gauta į Firestore ir el. pašto eilę. Dominik atsakys per 48 valandas.`
            : `Thank you, ${name}. Your application (${role}) was saved to Firestore and queued for email delivery. Dominik will reply within 48 hours.`;
        } else if (savedVia === 'firestore-submission-only') {
          successDesc.textContent = currentLang === 'lt'
            ? `Ačiū, ${name}. Paraiška išsaugota Firestore duomenų bazėje (ID: ${savedSubId}), tačiau „mail“ kolekcijos taisyklės neleido sukurti automatinio el. laiško pranešimo.`
            : `Thank you, ${name}. Your brief was saved to Firestore (ID: ${savedSubId}), though email queue ("mail") write was blocked by project rules.`;
        } else {
          successDesc.textContent = currentLang === 'lt'
            ? `Ačiū, ${name}. Paraiška įrašyta į serverio atsarginę eilę (Firestore nepasiekiamas) — ją taip pat matysite Admin portale.`
            : `Thank you, ${name}. Saved to the server backup queue (Firestore rules blocked cloud write) — visible inside the Admin portal.`;
        }
      }

      if (successDiag && (!emailQueued || diagMode)) {
        successDiag.style.display = 'block';
        successDiag.textContent = `Route: ${savedVia} · ID: ${savedSubId || 'n/a'}${diagTrace.batchError ? ` · Mail notice: ${diagTrace.batchError}` : ''}`;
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
          ? 'Nepavyko įkelti pridėto failo į Firebase Storage. Pašalinkite failą (×) ir pasidalinkite nuoroda žinutėje arba paskelbkite storage.rules Firebase konsolėje.'
          : 'Could not upload your attached file to Firebase Storage. Remove the file (×) and share a link in your message, or verify storage.rules in Firebase Console.';
      } else if (!navigator.onLine || msg.includes('offline')) {
        readable = currentLang === 'lt'
          ? 'Nėra interneto ryšio. Patikrinkite ryšį ir spauskite „Bandyti dar kartą“.'
          : 'You appear to be offline. Check your connection and retry.';
      } else if (permDenied) {
        readable = currentLang === 'lt'
          ? `Firebase taisyklės projekte „${firebaseConfig.projectId}“ dar neleidžia viešo įrašymo. Atidarykite /admin.html → Diagnostics ir nukopijuokite firestore.rules, arba rašykite ${NOTIFICATION_EMAIL}.`
          : `Firebase rules on "${firebaseConfig.projectId}" rejected this write. Open /admin.html → Diagnostics to publish firestore.rules, or email ${NOTIFICATION_EMAIL}.`;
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
// 7. Smart Header (Hide on Scroll Down, Show on Scroll Up + Scrolled State)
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
// 8. Single-Fire IntersectionObserver Scroll Reveals
// --------------------------------------------------------------------------
function initScrollReveals() {
  const targets = Array.from(document.querySelectorAll('[data-reveal], [data-reveal-heading]'));
  if (!targets.length) return;

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('is-in'));
    return;
  }

  document.documentElement.classList.add('js-anim');
  const pending = new Set(targets);

  const revealEl = (el, observer) => {
    if (!pending.has(el)) return;
    el.classList.add('is-in');
    pending.delete(el);
    observer?.unobserve(el);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        revealEl(entry.target, io);
      }
    });
  }, {
    threshold: 0.01,
    rootMargin: '80px 0px 80px 0px'
  });

  targets.forEach((el) => io.observe(el));

  const sweepVisible = () => {
    if (!pending.size) return;
    const vh = window.innerHeight || document.documentElement.clientHeight || 844;
    pending.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh + 80) {
        revealEl(el, io);
      }
    });
  };

  window.addEventListener('scroll', sweepVisible, { passive: true });
  window.addEventListener('resize', sweepVisible, { passive: true });
  window.requestAnimationFrame(sweepVisible);
}

// --------------------------------------------------------------------------
// 9. Dark Route Transitions (Opacity over --dark, Reduced-Motion Safe)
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
// Boot
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initSmartHeader();
  initScrollReveals();
  initPageTransitions();
  initMobileOverlayMenu();
  initHomeFilmographyIndex();
  initDisciplinesAccordion();
  initFilmographyControls();
  initFilmDetailPlayer();
  window.DPYouTubeLightbox = createYouTubeLightbox({ lang: currentLang });
  initSubmissionForm();
});
