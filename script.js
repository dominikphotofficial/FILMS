// ==========================================================================
// DP FILMS — Swiss Kinetic Index Client Controller + Firebase Live CMS & Mail
// ==========================================================================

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
import {
  COLLAB_COPY,
  COLLAB_ROLES,
  COLLAB_FORMATS,
  PROJECT_TYPES,
  PROJECT_STAGES
} from './i18n-collab.js';

const SUPPORTED_CLIENT_LANGS = ['en', 'lt', 'fr', 'pl', 'ar'];
const currentLang = SUPPORTED_CLIENT_LANGS.includes(document.documentElement.lang) ? document.documentElement.lang : 'en';
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = () => reducedMotionQuery.matches;

const LANG_PATHS = {
  filmBase: {
    en: '/en/filmography/',
    lt: '/lt/filmografija/',
    fr: '/fr/filmographie/',
    pl: '/pl/filmografia/',
    ar: '/ar/filmography/'
  },
  awards: {
    en: '/en/awards',
    lt: '/lt/apdovanojimai',
    fr: '/fr/recompenses',
    pl: '/pl/wyroznienia',
    ar: '/ar/awards'
  },
  openYoutube: {
    en: 'Open on YouTube',
    lt: 'Atidaryti YouTube',
    fr: 'Ouvrir sur YouTube',
    pl: 'Otwórz na YouTube',
    ar: 'شاهد على يوتيوب'
  },
  openVimeo: {
    en: 'Open on Vimeo',
    lt: 'Atidaryti Vimeo',
    fr: 'Ouvrir sur Vimeo',
    pl: 'Otwórz na Vimeo',
    ar: 'شاهد على فيميو'
  },
  closeLabel: {
    en: 'Close',
    lt: 'Uždaryti',
    fr: 'Fermer',
    pl: 'Zamknij',
    ar: 'إغلاق'
  },
  selectedPrefix: {
    en: 'Selected',
    lt: 'Pasirinkta',
    fr: 'Sélection',
    pl: 'Wybrane',
    ar: 'مختار'
  }
};

const FORM_I18N = {
  en: {
    notice: 'Notice',
    sendAnyway: 'Send anyway',
    retry: 'Retry',
    invalidFileType: 'Only .pdf, .doc, .docx, or .txt files are allowed.',
    emptyFile: 'The selected file is empty (0 B). Please attach a valid document.',
    fileTooLarge: 'File exceeds the 25 MB limit. Please share a link in your message.',
    cooldown: (s) => `Please wait ${s}s or click "Send anyway".`,
    required: 'This field is required.',
    invalidEmail: 'Enter a valid email address.',
    consentRequired: 'Please accept the Privacy Notice to submit.',
    sending: 'Sending...',
    successSent: (name) => `Thank you, ${name}. Your message has been sent. I will reply within 48 hours.`,
    errUpload: (email) => `Could not upload the attached file. Remove it and share a link in your message, or write to ${email}.`,
    errOffline: 'You appear to be offline. Check your connection and retry.',
    errGeneric: (email) => `Could not send. Please write to ${email}.`
  },
  lt: {
    notice: 'Pranešimas',
    sendAnyway: 'Siųsti vis tiek',
    retry: 'Bandyti dar kartą',
    invalidFileType: 'Leidžiami tik .pdf, .doc, .docx arba .txt failai.',
    emptyFile: 'Pasirinktas failas yra tuščias (0 B). Pasirinkite kitą failą.',
    fileTooLarge: 'Failas viršija 25 MB limitą. Prašome įdėti nuorodą žinutėje.',
    cooldown: (s) => `Palaukite ${s} s arba spauskite „Siųsti vis tiek“.`,
    required: 'Užpildykite šį lauką.',
    invalidEmail: 'Įveskite teisingą el. pašto adresą.',
    consentRequired: 'Patvirtinkite sutikimą su privatumo sąlygomis.',
    sending: 'Siunčiama...',
    successSent: (name) => `Ačiū, ${name}. Jūsų žinutė išsiųsta. Atsakysiu per 48 valandas.`,
    errUpload: (email) => `Nepavyko įkelti pridėto failo. Pašalinkite failą ir įdėkite nuorodą žinutėje arba rašykite ${email}.`,
    errOffline: 'Nėra interneto ryšio. Patikrinkite ryšį ir spauskite „Bandyti dar kartą“.',
    errGeneric: (email) => `Nepavyko išsiųsti. Rašykite į ${email}.`
  },
  fr: {
    notice: 'Avis',
    sendAnyway: 'Envoyer quand même',
    retry: 'Réessayer',
    invalidFileType: 'Seuls les fichiers .pdf, .doc, .docx ou .txt sont acceptés.',
    emptyFile: 'Le fichier sélectionné est vide (0 o). Veuillez choisir un autre fichier.',
    fileTooLarge: 'Le fichier dépasse la limite de 25 Mo. Partagez un lien dans votre message.',
    cooldown: (s) => `Veuillez patienter ${s} s ou cliquer sur « Envoyer quand même ».`,
    required: 'Ce champ est obligatoire.',
    invalidEmail: 'Saisissez une adresse e-mail valide.',
    consentRequired: 'Veuillez accepter la notice de confidentialité.',
    sending: 'Envoi...',
    successSent: (name) => `Merci, ${name}. Votre message a bien été envoyé. Je vous répondrai sous 48 heures.`,
    errUpload: (email) => `Impossible de téléverser le fichier joint. Retirez-le et partagez un lien dans votre message, ou écrivez à ${email}.`,
    errOffline: 'Vous semblez hors ligne. Vérifiez votre connexion et réessayez.',
    errGeneric: (email) => `Envoi impossible. Écrivez à ${email}.`
  },
  pl: {
    notice: 'Uwaga',
    sendAnyway: 'Wyślij mimo to',
    retry: 'Spróbuj ponownie',
    invalidFileType: 'Dozwolone są tylko pliki .pdf, .doc, .docx lub .txt.',
    emptyFile: 'Wybrany plik jest pusty (0 B). Wybierz inny dokument.',
    fileTooLarge: 'Plik przekracza limit 25 MB. Podaj link w treści wiadomości.',
    cooldown: (s) => `Poczekaj ${s} s lub kliknij „Wyślij mimo to”.`,
    required: 'To pole jest wymagane.',
    invalidEmail: 'Podaj poprawny adres e-mail.',
    consentRequired: 'Zaakceptuj informację o prywatności.',
    sending: 'Wysyłanie...',
    successSent: (name) => `Dziękuję, ${name}. Twoja wiadomość została wysłana. Odpowiem w ciągu 48 godzin.`,
    errUpload: (email) => `Nie udało się przesłać załącznika. Usuń plik i wklej link w wiadomości lub napisz na ${email}.`,
    errOffline: 'Brak połączenia z internetem. Sprawdź sieć i spróbuj ponownie.',
    errGeneric: (email) => `Nie udało się wysłać. Napisz na ${email}.`
  },
  ar: {
    notice: 'تنبيه',
    sendAnyway: 'إرسال على أي حال',
    retry: 'إعادة المحاولة',
    invalidFileType: 'يُسمح فقط بملفات .pdf أو .doc أو .docx أو .txt.',
    emptyFile: 'الملف المحدد فارغ (0 بايت). يرجى اختيار مستند صالح.',
    fileTooLarge: 'يتجاوز الملف حد 25 ميجابايت. يرجى مشاركة رابط داخل رسالتك.',
    cooldown: (s) => `يرجى الانتظار ${s} ثانية أو الضغط على «إرسال على أي حال».`,
    required: 'هذا الحقل مطلوب.',
    invalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
    consentRequired: 'يرجى الموافقة على إشعار الخصوصية للمتابعة.',
    sending: 'جارٍ الإرسال...',
    successSent: (name) => `شكرًا لك، ${name}. تم إرسال رسالتك بنجاح. سأرد عليك خلال 48 ساعة.`,
    errUpload: (email) => `تعذّر رفع الملف المرفق. قم بإزالته وشارك رابطًا في رسالتك، أو راسلنا على ${email}.`,
    errOffline: 'يبدو أنك غير متصل بالإنترنت. تحقق من الاتصال وأعد المحاولة.',
    errGeneric: (email) => `تعذّر الإرسال الآن. يرجى مراسلتنا على ${email}.`
  }
};
const fText = FORM_I18N[currentLang] || FORM_I18N.en;

// Firebase loads on demand, after the interface is already interactive. If the SDK
// is slow or unreachable, menus, filters, animations and the player still work.
const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/11.4.0';
const FIREBASE_LOAD_TIMEOUT_MS = 20000;

let db = null;
let storage = null;
let collection;
let doc;
let getDoc;
let getDocs;
let query;
let where;
let setDoc;
let writeBatch;
let serverTimestamp;
let ref;
let uploadBytesResumable;
let firebaseLoad = null;

async function loadFirebase() {
  const [appSdk, firestoreSdk, storageSdk] = await Promise.all([
    import(`${FIREBASE_SDK}/firebase-app.js`),
    import(`${FIREBASE_SDK}/firebase-firestore.js`),
    import(`${FIREBASE_SDK}/firebase-storage.js`)
  ]);
  ({ collection, doc, getDoc, getDocs, query, where, setDoc, writeBatch, serverTimestamp } = firestoreSdk);
  ({ ref, uploadBytesResumable } = storageSdk);

  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  const app = appSdk.getApps().length ? appSdk.getApp() : appSdk.initializeApp(firebaseConfig);
  try {
    db = firestoreSdk.initializeFirestore(app, { experimentalForceLongPolling: true }, dbId);
  } catch {
    db = dbId !== '(default)' ? firestoreSdk.getFirestore(app, dbId) : firestoreSdk.getFirestore(app);
  }
  storage = storageSdk.getStorage(app);
}

// Never rejects: callers check `db` / `storage`, so forms keep their own error messages.
function ensureFirebase() {
  if (db) return Promise.resolve();
  if (!firebaseLoad) {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = window.setTimeout(() => reject(new Error('Firebase SDK timeout')), FIREBASE_LOAD_TIMEOUT_MS);
    });
    firebaseLoad = Promise.race([loadFirebase(), timeout])
      .catch((err) => {
        console.error('[Site] Firebase init error:', err);
        firebaseLoad = null;
      })
      .finally(() => window.clearTimeout(timer));
  }
  return firebaseLoad;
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

function initLangPreference() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-set-lang]');
    if (!link) return;
    const code = link.getAttribute('data-set-lang') || '';
    if (SUPPORTED_CLIENT_LANGS.includes(code)) {
      try {
        window.localStorage.setItem('dp_lang', code);
      } catch {
        // ignore storage quota / private mode restriction
      }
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
  const previewExt = document.getElementById('pinned-preview-ext');
  const viewingPrefix = previewNum?.textContent?.split('·')[0]?.trim() || LANG_PATHS.selectedPrefix[currentLang] || 'Selected';

  // Cross-dissolve between posters: the outgoing frame stays on screen until the next
  // one is decoded, so quick hovering never shows an empty or stale image.
  let wantedPoster = previewImg?.getAttribute('src') || '';
  const showPreviewPoster = (poster, fallback, title) => {
    if (!previewImg || !poster || poster === wantedPoster) return;
    wantedPoster = poster;

    const next = new Image();
    next.referrerPolicy = 'no-referrer';
    next.src = poster;
    next.decode().catch(() => {}).then(() => {
      if (wantedPoster !== poster) return;
      const box = previewImg.parentElement;
      box?.querySelectorAll('.preview-img-ghost').forEach((el) => el.remove());
      if (box && !prefersReducedMotion() && previewImg.naturalWidth > 0) {
        const ghost = previewImg.cloneNode(false);
        ghost.removeAttribute('id');
        ghost.removeAttribute('onerror');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.alt = '';
        ghost.className = 'preview-img-layer preview-img-ghost';
        ghost.addEventListener('animationend', () => ghost.remove(), { once: true });
        previewImg.after(ghost);
      }
      box?.classList.remove('is-broken');
      previewImg.dataset.fbApplied = '';
      previewImg.dataset.fallback = fallback;
      previewImg.setAttribute('src', poster);
      previewImg.setAttribute('alt', title);
    });
  };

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
    const extUrl = row.dataset.extUrl || '';
    const extLabel = row.dataset.extLabel || (ytId ? LANG_PATHS.openYoutube[currentLang] : LANG_PATHS.openVimeo[currentLang]);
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

    if (previewExt) {
      if (extUrl) {
        previewExt.setAttribute('href', extUrl);
        const span = previewExt.querySelector('span');
        if (span) span.textContent = extLabel;
        previewExt.hidden = false;
      } else {
        previewExt.removeAttribute('href');
        previewExt.hidden = true;
      }
    }

    showPreviewPoster(poster, fallback, title);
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

  // Rows that stay glide to their new place, rows that arrive fade in
  const animateFilterChange = (previousTops) => {
    items.forEach((item) => {
      if (item.hidden || !item.classList.contains('is-in')) return;
      const rect = item.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const before = previousTops.get(item);
      const timing = { duration: 460, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' };
      if (before === undefined) {
        item.animate([{ opacity: 0, transform: 'translateY(14px)' }, {}], timing);
      } else if (Math.abs(before - rect.top) > 1) {
        const shift = Math.max(-window.innerHeight, Math.min(window.innerHeight, before - rect.top));
        item.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], timing);
      }
    });
  };

  const applyFilters = (updateHistory = true) => {
    let visibleCount = 0;
    const previousTops = new Map();
    const animate = updateHistory && !prefersReducedMotion() && typeof listView.animate === 'function';
    if (animate) {
      items.forEach((item) => {
        item.getAnimations().forEach((a) => { if (!(a instanceof CSSTransition)) a.cancel(); });
        if (!item.hidden) previousTops.set(item, item.getBoundingClientRect().top);
      });
    }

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
    if (animate) animateFilterChange(previousTops);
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
// 5. Inline Click-to-Play Video Embed (youtube-nocookie.com / Vimeo)
// No modal takeover and no iframe/autoplay until the visitor clicks play.
// --------------------------------------------------------------------------
function initInlineFilmPlayer() {
  const frame = document.getElementById('film-player-frame');
  if (!frame) return;

  const provider = frame.getAttribute('data-inline-provider') || 'youtube';
  const videoId = frame.getAttribute('data-inline-id') || '';
  const title = frame.getAttribute('data-inline-title') || 'Dominik Šuškevič';
  if (!videoId) return;

  const loadInline = () => {
    if (frame.dataset.loaded === '1') return;
    frame.dataset.loaded = '1';
    const src = provider === 'vimeo'
      ? `https://player.vimeo.com/video/${encodeURIComponent(videoId)}?autoplay=1&dnt=1`
      : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&modestbranding=1`;
    const iframe = document.createElement('iframe');
    iframe.className = 'player-inline-iframe';
    iframe.src = src;
    iframe.title = title;
    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    iframe.setAttribute('allowfullscreen', '');
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.innerHTML = '';
    frame.appendChild(iframe);
    frame.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
  };

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-inline-play-trigger]');
    if (!trigger) return;
    e.preventDefault();
    loadInline();
  });
}

// Keep export name for backwards compatibility with any external script reference
export function createYouTubeLightbox(options = {}) {
  const lang = SUPPORTED_CLIENT_LANGS.includes(options.lang) ? options.lang : 'en';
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
        <span class="t-mono" id="video-overlay-title">Dominik Šuškevič</span>
        <div style="display:flex; align-items:center; gap:16px;">
          <a href="#" target="_blank" rel="noopener noreferrer" class="sec-link" id="video-overlay-yt">
            <span>${escapeHtml(LANG_PATHS.openYoutube[lang])}</span>
            ${SVG_ICONS.arrowUpRight}
          </a>
          <button type="button" class="nav-overlay-close" id="video-overlay-close">
            ${SVG_ICONS.close}
            <span>${escapeHtml(LANG_PATHS.closeLabel[lang])}</span>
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

  const open = (videoId, title = 'Dominik Šuškevič', provider = 'youtube') => {
    if (!videoId) return;
    lastFocus = document.activeElement;
    if (titleEl) titleEl.textContent = title;
    if (ytLink) {
      ytLink.href = provider === 'vimeo'
        ? `https://vimeo.com/${encodeURIComponent(videoId)}`
        : `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
      const label = provider === 'vimeo' ? LANG_PATHS.openVimeo[lang] : LANG_PATHS.openYoutube[lang];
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
  const resetBtn = document.getElementById('btn-reset-form');
  const fileInput = document.getElementById('input-file');
  const fileDropZone = document.getElementById('file-drop-zone');
  const fileSelectedRow = document.getElementById('file-selected-badge');
  const fileNameDisplay = document.getElementById('file-name-display');
  const btnRemoveFile = document.getElementById('btn-remove-file');
  const progressBox = document.getElementById('upload-progress-box');
  const progressBar = document.getElementById('upload-progress-bar');

  const MIN_SUBMIT_MS = 3000;
  let formLoadedAt = Date.now();
  let currentFile = null;
  let bypassCooldownOnce = false;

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
    formLoadedAt = Date.now();
    form.style.display = 'flex';
  };

  resetBtn?.addEventListener('click', () => {
    bypassCooldownOnce = true;
    resetFormView();
  });

  const clearAlert = () => {
    if (alertBox) {
      alertBox.style.display = 'none';
      alertBox.innerHTML = '';
    }
  };

  const showAlert = (msg, { canRetry = false, allowBypassCooldown = false } = {}) => {
    if (!alertBox) return;

    alertBox.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="flex:1;min-width:220px;">
          <strong>${escapeHtml(fText.notice)}</strong>
          <div style="margin-top:4px;">${escapeHtml(msg)}</div>
        </div>
        ${(canRetry || allowBypassCooldown) ? `
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${allowBypassCooldown ? `<button type="button" id="btn-alert-bypass" class="btn-swiss">${escapeHtml(fText.sendAnyway)}</button>` : ''}
            ${canRetry ? `<button type="button" id="btn-alert-retry" class="btn-swiss">${escapeHtml(fText.retry)}</button>` : ''}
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
      showAlert(fText.invalidFileType);
      return;
    }
    if (file.size === 0) {
      showAlert(fText.emptyFile);
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      showAlert(fText.fileTooLarge);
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
    const submittedTooFast = (Date.now() - formLoadedAt) < MIN_SUBMIT_MS;
    if (honeypot || submittedTooFast) {
      form.style.display = 'none';
      if (successCard) {
        successCard.classList.add('visible');
        successCard.style.display = 'flex';
      }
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

    const lastSubmit = localStorage.getItem('dp_last_submit_ts');
    const now = Date.now();
    if (!bypassCooldownOnce && lastSubmit && now - parseInt(lastSubmit, 10) < 15000) {
      const waitSec = Math.ceil((15000 - (now - parseInt(lastSubmit, 10))) / 1000);
      showAlert(fText.cooldown(waitSec), { allowBypassCooldown: true });
      return;
    }
    bypassCooldownOnce = false;

    const reqMsg = fText.required;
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
      setFieldError('input-handle', 'err-handle', fText.invalidEmail);
      firstInvalidId = firstInvalidId || 'input-handle';
    }
    if (!message) {
      setFieldError('input-message', 'err-message', reqMsg);
      firstInvalidId = firstInvalidId || 'input-message';
    }
    if (!consent) {
      setFieldError('input-consent', 'err-consent', fText.consentRequired);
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
      submitBtn.textContent = fText.sending;
    }

    const diagTrace = {
      projectId: firebaseConfig.projectId,
      databaseId: firebaseConfig.firestoreDatabaseId || '(default)',
      stage: 'init',
      storageError: null,
      batchError: null,
      submissionOnlyError: null
    };

    try {
      await ensureFirebase();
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
        applicationType: 'general',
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

      if (db) {
        const subRef = doc(collection(db, FIRESTORE_COLLECTION));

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
        } catch (fsErr) {
          diagTrace.batchError = `${fsErr?.code || 'error'}: ${fsErr?.message || String(fsErr)}`;

          // Stage 1B: Retry submission + admin notification only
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
            } catch {
              // Proceed to standalone submission write
            }
          }

          if (!saved) {
            console.warn('[Contact] Atomic batch failed, retrying standalone submission write:', diagTrace.batchError);
            diagTrace.stage = 'firestore-submission-only';
            try {
              await setDoc(subRef, {
                ...submissionDoc,
                createdAt: serverTimestamp()
              });
              saved = true;
            } catch (subOnlyErr) {
              diagTrace.submissionOnlyError = `${subOnlyErr?.code || 'error'}: ${subOnlyErr?.message || String(subOnlyErr)}`;
              console.error('[Contact] Standalone submission write failed:', diagTrace.submissionOnlyError);
            }
          }
        }
      }

      if (!saved) {
        throw Object.assign(new Error('SUBMISSION_FAILED'), { diagTrace });
      }

      localStorage.setItem('dp_last_submit_ts', String(Date.now()));
      form.style.display = 'none';
      if (successDesc) {
        successDesc.textContent = fText.successSent(name);
      }

      if (successCard) {
        successCard.classList.add('visible');
        successCard.style.display = 'flex';
      }
    } catch (err) {
      const msg = err?.message || '';
      const detail = err?.diagTrace || diagTrace;
      console.error('[Contact] Submission error:', { error: msg, ...detail });

      let readable;
      if (msg === 'ATTACHMENT_UPLOAD_FAILED' || msg === 'STORAGE_UNAVAILABLE') {
        readable = fText.errUpload(NOTIFICATION_EMAIL);
      } else if (!navigator.onLine || msg.includes('offline')) {
        readable = fText.errOffline;
      } else {
        readable = fText.errGeneric(NOTIFICATION_EMAIL);
      }
      showAlert(readable, { canRetry: true });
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
// 6B. Multi-Step Collaboration Application Wizard (Form A & Form B)
// Reuses the existing Firestore `submissions` + `mail` batch + Storage flow.
// --------------------------------------------------------------------------
function computeSimpleHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(36)}`;
}

function isValidPortfolioOrHandle(raw) {
  const val = String(raw || '').trim();
  if (!val) return true;
  if (val.startsWith('@') && val.length >= 2 && !/\s/.test(val)) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function initMultiStepApplicationForm() {
  const shell = document.querySelector('.wizard-shell[data-wizard-type]');
  const form = document.getElementById('collab-wizard-form');
  if (!shell || !form) return;

  const wizardType = shell.dataset.wizardType === 'present_idea' ? 'present_idea' : 'join_project';
  const totalSteps = Number(shell.dataset.totalSteps || 5);
  const c = COLLAB_COPY[currentLang] || COLLAB_COPY.en;
  const w = c.wizard;
  const fc = wizardType === 'present_idea' ? c.ideaForm : c.joinForm;
  const fld = fc.fields;

  const DRAFT_KEY = `dp_wizard_draft_${wizardType}_${currentLang}`;
  const LAST_KEY = `dp_wizard_last_${wizardType}`;
  const MIN_SUBMIT_MS = 3000;
  const DUPLICATE_COOLDOWN_MS = 90000;
  const loadedAt = Date.now();

  let currentStep = 1;
  let currentFile = null;
  let isSubmitting = false;

  const stepEls = Array.from(form.querySelectorAll('.wizard-step[data-step]'));
  const indicatorEls = Array.from(shell.querySelectorAll('[data-step-indicator]'));
  const stepCounterEl = document.getElementById('wizard-step-counter');
  const progressPctEl = document.getElementById('wizard-progress-pct');
  const progressFillEl = document.getElementById('wizard-progress-fill');
  const draftBanner = document.getElementById('wizard-draft-banner');
  const clearDraftBtn = document.getElementById('btn-clear-wizard-draft');
  const alertBox = document.getElementById('wizard-alert-box');
  const backBtn = document.getElementById('btn-wizard-back');
  const nextBtn = document.getElementById('btn-wizard-next');
  const submitBtn = document.getElementById('btn-wizard-submit');
  const reviewContainer = document.getElementById('wizard-review-container');
  const confirmPanel = document.getElementById('wizard-confirm-panel');
  const confirmRefEl = document.getElementById('wizard-confirm-ref');
  const confirmDescEl = document.getElementById('wizard-confirm-desc');

  // Minor toggle (Form A)
  const isMinorCb = document.getElementById('jp-is-minor');
  const guardianBlock = document.getElementById('jp-guardian-block');

  // Optional file upload (Form B)
  const fileInput = document.getElementById('wizard-file-input');
  const dropzone = document.getElementById('wizard-dropzone');
  const fileSelectedRow = document.getElementById('wizard-file-selected');
  const fileNameEl = document.getElementById('wizard-file-name');
  const removeFileBtn = document.getElementById('btn-wizard-remove-file');
  const uploadProgressBox = document.getElementById('wizard-upload-progress');
  const uploadProgressBar = document.getElementById('wizard-upload-bar');

  const clearAlert = () => {
    if (!alertBox) return;
    alertBox.style.display = 'none';
    alertBox.innerHTML = '';
  };

  const showAlert = (msg) => {
    if (!alertBox) return;
    alertBox.innerHTML = `<div><strong>${escapeHtml(fText.notice)}</strong><div style="margin-top:4px;">${escapeHtml(msg)}</div></div>`;
    alertBox.style.display = 'block';
    alertBox.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
  };

  const setFieldErr = (fieldName, msg) => {
    const errEl = form.querySelector(`[data-err-for="${fieldName}"]`);
    if (errEl) {
      errEl.textContent = msg || '';
      errEl.classList.toggle('is-visible', Boolean(msg));
    }
    const fieldEl = form.elements[fieldName];
    if (fieldEl && !(fieldEl instanceof RadioNodeList)) {
      fieldEl.classList.toggle('has-error', Boolean(msg));
      if (msg) fieldEl.setAttribute('aria-invalid', 'true');
      else fieldEl.removeAttribute('aria-invalid');
    }
  };

  const clearStepErrors = (stepEl) => {
    stepEl.querySelectorAll('[data-err-for]').forEach((el) => {
      el.textContent = '';
      el.classList.remove('is-visible');
    });
    stepEl.querySelectorAll('.has-error').forEach((el) => {
      el.classList.remove('has-error');
      el.removeAttribute('aria-invalid');
    });
  };

  const getFieldValue = (name) => String(form.elements[name]?.value || '').trim();
  const isFieldChecked = (name) => Boolean(form.elements[name]?.checked);
  const getSelectedRoleKeys = () => Array.from(form.querySelectorAll('input[name="roles"]:checked')).map((el) => el.value);

  const labelForRole = (key) => {
    const found = COLLAB_ROLES.find((r) => r.key === key);
    return found ? (found.label[currentLang] || found.label.en) : key;
  };
  const labelForFormat = (val) => {
    const found = COLLAB_FORMATS.find((f) => f.value === val);
    return found ? (found.label[currentLang] || found.label.en) : val;
  };
  const labelForProjectType = (val) => {
    const found = PROJECT_TYPES.find((p) => p.value === val);
    return found ? (found.label[currentLang] || found.label.en) : val;
  };
  const labelForProjectStage = (val) => {
    const found = PROJECT_STAGES.find((p) => p.value === val);
    return found ? (found.label[currentLang] || found.label.en) : val;
  };

  const syncMinorVisibility = () => {
    if (!guardianBlock || !isMinorCb) return;
    guardianBlock.hidden = !isMinorCb.checked;
  };

  const saveDraft = () => {
    try {
      const data = {};
      Array.from(form.elements).forEach((el) => {
        if (!el.name || el.type === 'file' || el.name === 'website_hp') return;
        if (el.name === 'roles') {
          data.roles = getSelectedRoleKeys();
        } else if (el.type === 'checkbox') {
          data[el.name] = Boolean(el.checked);
        } else {
          data[el.name] = el.value;
        }
      });
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ step: currentStep, data }));
    } catch {
      // ignore storage errors
    }
  };

  const clearDraftStorage = () => {
    try {
      window.sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const restoreDraft = () => {
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.data) return false;
      let hasAnyValue = false;
      Object.entries(parsed.data).forEach(([k, v]) => {
        if (k === 'roles' && Array.isArray(v)) {
          if (v.length) hasAnyValue = true;
          form.querySelectorAll('input[name="roles"]').forEach((cb) => {
            cb.checked = v.includes(cb.value);
          });
          return;
        }
        const el = form.elements[k];
        if (!el || el instanceof RadioNodeList) return;
        if (el.type === 'checkbox') {
          el.checked = Boolean(v);
          if (v) hasAnyValue = true;
        } else if (typeof v === 'string') {
          el.value = v;
          if (v.trim()) hasAnyValue = true;
        }
      });
      syncMinorVisibility();
      if (hasAnyValue && draftBanner) draftBanner.hidden = false;
      return hasAnyValue;
    } catch {
      return false;
    }
  };

  const buildReview = () => {
    if (!reviewContainer) return;
    const renderRows = (rows) => rows
      .filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== '')
      .map(([lbl, val, isLtr]) => `<dt>${escapeHtml(lbl)}</dt><dd${isLtr ? ' class="ltr-isolate"' : ''}>${escapeHtml(String(val))}</dd>`)
      .join('');

    let sections = [];
    if (wizardType === 'join_project') {
      const roleLabels = getSelectedRoleKeys().map(labelForRole).join(', ');
      sections = [
        {
          step: 1,
          title: fc.steps[0],
          rows: [
            [fld.name, getFieldValue('name')],
            [fld.email, getFieldValue('email'), true],
            [fld.location, getFieldValue('location')],
            [fld.portfolio, getFieldValue('portfolioUrl'), true],
            [fld.isMinor, isFieldChecked('isMinor') ? w.yes : w.no],
            ...(isFieldChecked('isMinor') ? [
              [fld.guardianContact, getFieldValue('guardianContact'), true],
              [fld.guardianConsent, isFieldChecked('guardianConsent') ? w.yes : w.no]
            ] : [])
          ]
        },
        {
          step: 2,
          title: fc.steps[1],
          rows: [
            [fld.roles, roleLabels],
            [fld.skills, getFieldValue('skills')],
            [fld.previousProjects, getFieldValue('previousProjects')]
          ]
        },
        {
          step: 3,
          title: fc.steps[2],
          rows: [
            [fld.contribution, getFieldValue('contribution')],
            [fld.motivation, getFieldValue('motivation')]
          ]
        },
        {
          step: 4,
          title: fc.steps[3],
          rows: [
            [fld.format, labelForFormat(getFieldValue('collaborationFormat'))],
            [fld.availability, getFieldValue('availability')],
            [fld.additionalInfo, getFieldValue('additionalInfo')],
            [fld.voluntaryAck, isFieldChecked('voluntaryAck') ? w.yes : w.no]
          ]
        }
      ];
    } else {
      sections = [
        {
          step: 1,
          title: fc.steps[0],
          rows: [
            [fld.name, getFieldValue('name')],
            [fld.email, getFieldValue('email'), true],
            [fld.location, getFieldValue('location')]
          ]
        },
        {
          step: 2,
          title: fc.steps[1],
          rows: [
            [fld.projectTitle, getFieldValue('projectTitle')],
            [fld.projectType, labelForProjectType(getFieldValue('projectType'))],
            [fld.projectStage, labelForProjectStage(getFieldValue('projectStage'))],
            [fld.genre, getFieldValue('genre')]
          ]
        },
        {
          step: 3,
          title: fc.steps[2],
          rows: [
            [fld.synopsis, getFieldValue('synopsis')],
            [fld.storyMeaning, getFieldValue('storyMeaning')],
            [fld.whyBringToLife, getFieldValue('whyBringToLife')]
          ]
        },
        {
          step: 4,
          title: fc.steps[3],
          rows: [
            [fld.collaborationSeeking, getFieldValue('collaborationSeeking')],
            [fld.resourcesContribution, getFieldValue('resourcesContribution')],
            [fld.portfolio, getFieldValue('portfolioUrl'), true],
            ...(currentFile ? [[fld.attachment, `${currentFile.name} (${Math.max(1, Math.round(currentFile.size / 1024))} KB)`, true]] : []),
            [fld.ipAck, isFieldChecked('ipAck') ? w.yes : w.no]
          ]
        }
      ];
    }

    reviewContainer.innerHTML = sections.map((sec) => `
      <section class="wizard-review-card">
        <div class="wizard-review-head">
          <h3>${escapeHtml(sec.title)}</h3>
          <button type="button" class="wizard-edit-btn" data-jump-step="${sec.step}">${escapeHtml(w.edit)}</button>
        </div>
        <dl class="wizard-review-dl">${renderRows(sec.rows)}</dl>
      </section>
    `).join('');

    reviewContainer.querySelectorAll('[data-jump-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.getAttribute('data-jump-step') || 1);
        goToStep(target, true);
      });
    });
  };

  const goToStep = (nextStep, shouldScroll = false) => {
    currentStep = Math.max(1, Math.min(totalSteps, nextStep));
    const pct = Math.round((currentStep / totalSteps) * 100);

    stepEls.forEach((el) => {
      const n = Number(el.dataset.step);
      const isActive = n === currentStep;
      el.hidden = !isActive;
      el.classList.toggle('is-active', isActive);
    });

    indicatorEls.forEach((chip) => {
      const n = Number(chip.dataset.stepIndicator);
      chip.classList.toggle('is-current', n === currentStep);
      chip.classList.toggle('is-done', n < currentStep);
      if (n === currentStep) chip.setAttribute('aria-current', 'step');
      else chip.removeAttribute('aria-current');
    });

    if (stepCounterEl) stepCounterEl.textContent = w.stepLabel(currentStep, totalSteps);
    if (progressPctEl) progressPctEl.textContent = `${pct}%`;
    if (progressFillEl) progressFillEl.style.width = `${pct}%`;

    if (backBtn) backBtn.hidden = currentStep === 1;
    if (nextBtn) nextBtn.hidden = currentStep === totalSteps;
    if (submitBtn) submitBtn.hidden = currentStep !== totalSteps;

    if (currentStep === totalSteps) {
      buildReview();
    }

    saveDraft();
    clearAlert();
    if (shouldScroll) {
      shell.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const validateStep = (stepNum) => {
    const stepEl = stepEls.find((el) => Number(el.dataset.step) === stepNum);
    if (!stepEl) return true;
    clearStepErrors(stepEl);

    let firstBad = null;
    const markBad = (fieldName, msg) => {
      setFieldErr(fieldName, msg);
      if (!firstBad) {
        const el = form.elements[fieldName];
        firstBad = el && !(el instanceof RadioNodeList) ? el : stepEl.querySelector(`[data-err-for="${fieldName}"]`);
      }
    };

    if (stepNum === 1) {
      if (!getFieldValue('name')) markBad('name', w.errStepRequired);
      const email = getFieldValue('email');
      if (!email) markBad('email', w.errStepRequired);
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) markBad('email', w.errEmail);
      if (!getFieldValue('location')) markBad('location', w.errStepRequired);
      if (wizardType === 'join_project') {
        const port = getFieldValue('portfolioUrl');
        if (port && !isValidPortfolioOrHandle(port)) markBad('portfolioUrl', w.errUrl);
        if (isFieldChecked('isMinor')) {
          if (!isFieldChecked('guardianConsent')) markBad('guardianConsent', w.errGuardianConsent);
          if (!getFieldValue('guardianContact')) markBad('guardianContact', w.errStepRequired);
        }
      }
    } else if (stepNum === 2) {
      if (wizardType === 'join_project') {
        if (!getSelectedRoleKeys().length) markBad('roles', w.errSelectRole);
        if (!getFieldValue('skills')) markBad('skills', w.errStepRequired);
      } else {
        if (!getFieldValue('genre')) markBad('genre', w.errStepRequired);
      }
    } else if (stepNum === 3) {
      if (wizardType === 'join_project') {
        if (!getFieldValue('contribution')) markBad('contribution', w.errStepRequired);
        if (!getFieldValue('motivation')) markBad('motivation', w.errStepRequired);
      } else {
        if (!getFieldValue('synopsis')) markBad('synopsis', w.errStepRequired);
        if (!getFieldValue('storyMeaning')) markBad('storyMeaning', w.errStepRequired);
        if (!getFieldValue('whyBringToLife')) markBad('whyBringToLife', w.errStepRequired);
      }
    } else if (stepNum === 4) {
      if (wizardType === 'join_project') {
        if (!getFieldValue('availability')) markBad('availability', w.errStepRequired);
        if (!isFieldChecked('voluntaryAck')) markBad('voluntaryAck', w.errVoluntaryAck);
        if (!isFieldChecked('privacyAck')) markBad('privacyAck', w.errPrivacyAck);
      } else {
        if (!getFieldValue('collaborationSeeking')) markBad('collaborationSeeking', w.errStepRequired);
        const port = getFieldValue('portfolioUrl');
        if (port && !isValidPortfolioOrHandle(port)) markBad('portfolioUrl', w.errUrl);
        if (!isFieldChecked('ipAck')) markBad('ipAck', w.errIpAck);
        if (!isFieldChecked('privacyAck')) markBad('privacyAck', w.errPrivacyAck);
      }
    }

    if (firstBad) {
      showAlert(w.errStepRequired);
      if (typeof firstBad.focus === 'function') firstBad.focus({ preventScroll: false });
      return false;
    }
    return true;
  };

  // File handling for Form B
  const handleFile = (file) => {
    const allowedExt = ['.pdf', '.doc', '.docx', '.txt'];
    const lower = (file.name || '').toLowerCase();
    if (!allowedExt.some((ext) => lower.endsWith(ext))) {
      showAlert(w.fileInvalid);
      return;
    }
    if (file.size === 0) {
      showAlert(w.fileEmpty);
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      showAlert(w.fileTooBig);
      return;
    }
    currentFile = file;
    if (fileNameEl) fileNameEl.textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    if (fileSelectedRow) fileSelectedRow.style.display = 'flex';
    clearAlert();
  };

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-active');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-active'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-active');
      if (e.dataTransfer?.files?.length) handleFile(e.dataTransfer.files[0]);
    });
    fileInput.addEventListener('change', () => {
      if (fileInput.files?.length) handleFile(fileInput.files[0]);
    });
  }

  removeFileBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    currentFile = null;
    if (fileInput) fileInput.value = '';
    if (fileSelectedRow) fileSelectedRow.style.display = 'none';
  });

  // Live error clear & draft autosave
  form.addEventListener('input', (e) => {
    if (e.target?.name) setFieldErr(e.target.name, '');
    saveDraft();
  });
  form.addEventListener('change', (e) => {
    if (e.target === isMinorCb) syncMinorVisibility();
    if (e.target?.name) setFieldErr(e.target.name, '');
    saveDraft();
  });

  clearDraftBtn?.addEventListener('click', () => {
    clearDraftStorage();
    form.reset();
    currentFile = null;
    if (fileInput) fileInput.value = '';
    if (fileSelectedRow) fileSelectedRow.style.display = 'none';
    syncMinorVisibility();
    if (draftBanner) draftBanner.hidden = true;
    goToStep(1, true);
  });

  backBtn?.addEventListener('click', () => goToStep(currentStep - 1, true));
  nextBtn?.addEventListener('click', () => {
    if (validateStep(currentStep)) goToStep(currentStep + 1, true);
  });

  const buildSummaryMessage = (data) => {
    if (wizardType === 'join_project') {
      return [
        '[JOIN A FILM PROJECT — VOLUNTARY COLLABORATION]',
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Location: ${data.location}`,
        data.portfolioUrl ? `Portfolio/Instagram: ${data.portfolioUrl}` : '',
        `Under 18: ${data.isMinor ? `Yes (Guardian contact: ${data.guardianContact}, Consent confirmed: Yes)` : 'No'}`,
        `Roles: ${data.roles.map(labelForRole).join(', ')}`,
        `Format: ${labelForFormat(data.collaborationFormat)}`,
        `Availability: ${data.availability}`,
        '',
        `Skills & Experience:\n${data.skills}`,
        data.previousProjects ? `\nPrevious Projects:\n${data.previousProjects}` : '',
        `\nContribution:\n${data.contribution}`,
        `\nMotivation:\n${data.motivation}`,
        data.additionalInfo ? `\nAdditional Info:\n${data.additionalInfo}` : '',
        '\nVoluntary collaboration acknowledged: Yes'
      ].filter(Boolean).join('\n').slice(0, 8000);
    }
    return [
      '[PRESENT AN IDEA — ORIGINAL CONCEPT]',
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Location: ${data.location}`,
      data.projectTitle ? `Working Title: ${data.projectTitle}` : '',
      `Type: ${labelForProjectType(data.projectType)}`,
      `Stage: ${labelForProjectStage(data.projectStage)}`,
      `Genre / Tone: ${data.genre}`,
      data.portfolioUrl ? `Reference Link: ${data.portfolioUrl}` : '',
      '',
      `Synopsis:\n${data.synopsis}`,
      `\nWhy This Story Matters:\n${data.storyMeaning}`,
      `\nWhy Bring It To Life:\n${data.whyBringToLife}`,
      `\nCollaboration Seeking:\n${data.collaborationSeeking}`,
      data.resourcesContribution ? `\nResources / Skills Offered:\n${data.resourcesContribution}` : '',
      '\nIP retention notice acknowledged: Yes'
    ].filter(Boolean).join('\n').slice(0, 8000);
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    clearAlert();

    // Ensure all steps pass validation
    for (let s = 1; s <= 4; s += 1) {
      if (!validateStep(s)) {
        goToStep(s, true);
        return;
      }
    }

    const honeypot = form.elements['website_hp']?.value;
    if (honeypot || (Date.now() - loadedAt) < MIN_SUBMIT_MS) {
      clearDraftStorage();
      form.hidden = true;
      if (confirmRefEl) confirmRefEl.textContent = 'DP-OK';
      if (confirmDescEl) confirmDescEl.textContent = fc.successBody(getFieldValue('name'));
      if (confirmPanel) confirmPanel.hidden = false;
      return;
    }

    const name = getFieldValue('name').slice(0, 120);
    const email = getFieldValue('email').slice(0, 200);
    const location = getFieldValue('location').slice(0, 120);
    const portfolioUrl = getFieldValue('portfolioUrl').slice(0, 500);
    const contactLine = `Email: ${email}`.slice(0, 250);

    const commonData = { name, email, location, portfolioUrl };
    const specificData = wizardType === 'join_project'
      ? {
          roles: getSelectedRoleKeys().slice(0, 12),
          skills: getFieldValue('skills').slice(0, 3000),
          previousProjects: getFieldValue('previousProjects').slice(0, 3000),
          contribution: getFieldValue('contribution').slice(0, 3000),
          motivation: getFieldValue('motivation').slice(0, 3000),
          collaborationFormat: getFieldValue('collaborationFormat').slice(0, 80),
          availability: getFieldValue('availability').slice(0, 500),
          additionalInfo: getFieldValue('additionalInfo').slice(0, 2000),
          isMinor: isFieldChecked('isMinor'),
          guardianConsent: isFieldChecked('isMinor') ? isFieldChecked('guardianConsent') : false,
          guardianContact: isFieldChecked('isMinor') ? getFieldValue('guardianContact').slice(0, 200) : '',
          voluntaryAcknowledged: isFieldChecked('voluntaryAck')
        }
      : {
          projectTitle: getFieldValue('projectTitle').slice(0, 200),
          projectType: getFieldValue('projectType').slice(0, 80),
          genre: getFieldValue('genre').slice(0, 120),
          projectStage: getFieldValue('projectStage').slice(0, 80),
          synopsis: getFieldValue('synopsis').slice(0, 4000),
          storyMeaning: getFieldValue('storyMeaning').slice(0, 3000),
          whyBringToLife: getFieldValue('whyBringToLife').slice(0, 3000),
          collaborationSeeking: getFieldValue('collaborationSeeking').slice(0, 2000),
          resourcesContribution: getFieldValue('resourcesContribution').slice(0, 2000),
          ipAcknowledged: isFieldChecked('ipAck')
        };

    const summaryMessage = buildSummaryMessage({ ...commonData, ...specificData });
    const idempotencyKey = computeSimpleHash(`${wizardType}|${email.toLowerCase()}|${summaryMessage.slice(0, 400)}`);

    // Duplicate-submission protection
    try {
      const prevRaw = window.localStorage.getItem(LAST_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw);
        if (prev?.hash === idempotencyKey && (Date.now() - Number(prev.ts || 0)) < DUPLICATE_COOLDOWN_MS) {
          showAlert(w.errDuplicate);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }

    isSubmitting = true;
    const origBtnHtml = submitBtn?.innerHTML || '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = w.submitting;
    }

    try {
      await ensureFirebase();
      let fileName = null;
      let fileSizeBytes = null;
      let storagePath = null;
      let storageUploaded = false;

      if (wizardType === 'present_idea' && currentFile) {
        fileName = (currentFile.name || 'attachment').slice(0, 255);
        fileSizeBytes = currentFile.size;
        if (uploadProgressBox) uploadProgressBox.style.display = 'block';
        if (uploadProgressBar) uploadProgressBar.style.width = '20%';
        if (!storage) {
          throw new Error('STORAGE_UNAVAILABLE');
        }
        const extMatch = (currentFile.name || '').match(/(\.[^.]+)$/);
        const lowerExt = extMatch ? extMatch[1].toLowerCase() : '.pdf';
        const basePart = (currentFile.name || 'attachment').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 150) || 'file';
        const targetPath = `${STORAGE_FOLDER}/${Date.now()}_${basePart}${lowerExt}`;
        const storageRef = ref(storage, targetPath);

        try {
          await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error('storage/timeout')), 25000);
            const task = uploadBytesResumable(storageRef, currentFile, {
              contentType: currentFile.type || 'application/octet-stream',
              customMetadata: {
                applicantName: name,
                applicantCountry: location,
                proposalType: 'Present My Idea'
              }
            });
            task.on(
              'state_changed',
              (snapshot) => {
                if (snapshot.totalBytes > 0 && uploadProgressBar) {
                  const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
                  uploadProgressBar.style.width = `${Math.min(95, pct)}%`;
                }
              },
              (err) => { clearTimeout(timer); reject(err); },
              () => {
                clearTimeout(timer);
                if (uploadProgressBar) uploadProgressBar.style.width = '100%';
                storageUploaded = true;
                storagePath = targetPath;
                resolve();
              }
            );
          });
        } catch (uploadErr) {
          console.error('[DP FILMS] Wizard upload error:', uploadErr);
          throw new Error('ATTACHMENT_UPLOAD_FAILED');
        }
      }

      const roleSummary = wizardType === 'join_project'
        ? (specificData.roles.join(', ') || 'Collaborator').slice(0, 80)
        : 'Original Film Idea';
      const category = wizardType === 'join_project' ? normalizeCategory(roleSummary) : 'Screenwriters';
      const typeLabel = wizardType === 'join_project' ? 'Join a Film Project' : 'Present My Idea';

      const submissionDoc = {
        name,
        country: location,
        city: location,
        role: roleSummary,
        category,
        type: typeLabel,
        applicationType: wizardType,
        portfolioUrl,
        idempotencyKey,
        contactType: 'Email',
        handle: email,
        contact: contactLine,
        message: summaryMessage,
        status: 'new',
        unread: true,
        notes: '',
        lang: currentLang,
        fileName: fileName || null,
        fileSizeBytes: fileSizeBytes || null,
        fileMimeType: currentFile?.type ? currentFile.type.slice(0, 120) : null,
        storagePath: storageUploaded ? storagePath : null,
        fileUrl: null,
        ...specificData
      };

      if (!db) throw new Error('DB_UNAVAILABLE');

      const subRef = doc(collection(db, FIRESTORE_COLLECTION));
      const adminMsg = buildAdminNotificationMail({
        name,
        country: location,
        role: roleSummary,
        category,
        type: typeLabel,
        contactType: 'Email',
        handle: email,
        message: summaryMessage,
        submissionId: subRef.id,
        fileName,
        fileSizeBytes,
        storageUploaded,
        storagePath,
        lang: currentLang
      });

      const adminMailPayload = {
        from: TRIGGER_EMAIL_FROM,
        to: [NOTIFICATION_EMAIL],
        replyTo: email,
        notificationKind: 'admin_alert',
        submissionId: subRef.id,
        applicantName: name,
        applicantCountry: location,
        applicantRole: roleSummary,
        proposalType: typeLabel,
        applicantContactType: 'Email',
        applicantHandle: email,
        applicantContact: contactLine,
        applicantMessage: summaryMessage,
        fileName: fileName || null,
        storagePath: storageUploaded ? storagePath : null,
        lang: currentLang,
        message: adminMsg,
        createdAt: serverTimestamp()
      };

      const visitorMsg = buildVisitorConfirmationMail({
        name,
        role: roleSummary,
        country: location,
        proposalType: typeLabel,
        submissionId: subRef.id,
        lang: currentLang
      });

      let saved = false;
      try {
        const batch = writeBatch(db);
        batch.set(subRef, { ...submissionDoc, createdAt: serverTimestamp() });
        batch.set(doc(collection(db, 'mail')), adminMailPayload);
        batch.set(doc(collection(db, 'mail')), {
          from: TRIGGER_EMAIL_FROM,
          to: [email],
          replyTo: NOTIFICATION_EMAIL,
          notificationKind: 'visitor_confirmation',
          submissionId: subRef.id,
          applicantName: name,
          proposalType: typeLabel,
          lang: currentLang,
          message: visitorMsg,
          createdAt: serverTimestamp()
        });
        await batch.commit();
        saved = true;
      } catch (batchErr) {
        console.warn('[DP FILMS] Wizard dual batch failed, retrying admin-only:', batchErr);
        try {
          const fallbackBatch = writeBatch(db);
          fallbackBatch.set(subRef, { ...submissionDoc, createdAt: serverTimestamp() });
          const adminOnly = { ...adminMailPayload };
          delete adminOnly.notificationKind;
          fallbackBatch.set(doc(collection(db, 'mail')), adminOnly);
          await fallbackBatch.commit();
          saved = true;
        } catch (adminErr) {
          console.warn('[DP FILMS] Wizard admin-only batch failed, retrying standalone submission:', adminErr);
          await setDoc(subRef, { ...submissionDoc, createdAt: serverTimestamp() });
          saved = true;
        }
      }

      if (!saved) throw new Error('SUBMISSION_FAILED');

      try {
        window.localStorage.setItem(LAST_KEY, JSON.stringify({ hash: idempotencyKey, ts: Date.now() }));
      } catch {
        // ignore
      }
      clearDraftStorage();
      if (draftBanner) draftBanner.hidden = true;
      form.hidden = true;
      if (confirmRefEl) confirmRefEl.textContent = subRef.id;
      if (confirmDescEl) confirmDescEl.textContent = fc.successBody(name);
      if (confirmPanel) {
        confirmPanel.hidden = false;
        confirmPanel.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
    } catch (err) {
      const msg = err?.message || '';
      console.error('[DP FILMS] Wizard submission error:', err);
      if (msg === 'ATTACHMENT_UPLOAD_FAILED' || msg === 'STORAGE_UNAVAILABLE') {
        showAlert(w.errUpload(NOTIFICATION_EMAIL));
      } else if (!navigator.onLine || msg.includes('offline')) {
        showAlert(w.errOffline);
      } else {
        showAlert(w.errGeneric(NOTIFICATION_EMAIL));
      }
    } finally {
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origBtnHtml;
      }
      if (uploadProgressBox) uploadProgressBox.style.display = 'none';
    }
  });

  // Boot wizard state
  syncMinorVisibility();
  restoreDraft();
  goToStep(1, false);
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
      const filmBase = LANG_PATHS.filmBase[currentLang] || '/en/filmography/';
      const awardsHref = LANG_PATHS.awards[currentLang] || '/en/awards';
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
  await ensureFirebase();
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
      const isDefaultLogo = safeLogo.split('?')[0] === '/assets/dp-films-logo.png';
      if (safeLogo && !isDefaultLogo) {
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

    // Guard: keep static factual copy on FR/PL and do not resurrect removed brand/quote elements from legacy Firestore docs
    if (about && (currentLang === 'en' || currentLang === 'lt')) {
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
    }

    if (projectsSnap?.docs?.length && (currentLang === 'en' || currentLang === 'lt')) {
      hydrateLiveProjects(projectsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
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
  let sweepQueued = false;
  const queueSweep = () => {
    if (sweepQueued || !pending.size) return;
    sweepQueued = true;
    window.requestAnimationFrame(() => {
      sweepQueued = false;
      sweepVisible();
    });
  };
  window.addEventListener('scroll', queueSweep, { passive: true });
  window.addEventListener('resize', queueSweep, { passive: true });
  window.requestAnimationFrame(sweepVisible);
}

// --------------------------------------------------------------------------
// 9B. Pause endless ambient motion (glow, sheen, slow zoom) while off screen
// --------------------------------------------------------------------------
function initAmbientMotion() {
  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('is-ambient-paused', !entry.isIntersecting);
    });
  }, { rootMargin: '120px 0px' });
  new Set(Array.from(document.querySelectorAll('main .glow, main .sheen, .hero-backdrop-motion'))
    .map((el) => el.closest('section') || el.parentElement))
    .forEach((el) => io.observe(el));
}

// --------------------------------------------------------------------------
// 10. Dark Route Transitions (Opacity over --dark, Reduced-Motion Safe)
// --------------------------------------------------------------------------
const FILM_MORPH_NAME = 'film-poster';

function navigateWithFade(href) {
  if (!href) return;
  // Browsers with cross-document view transitions dissolve natively (see @view-transition in CSS)
  if (prefersReducedMotion() || document.documentElement.classList.contains('has-vt')) {
    window.location.assign(href);
    return;
  }
  document.body.classList.add('is-leaving');
  window.setTimeout(() => {
    window.location.assign(href);
  }, 160);
}

// Name the clicked film's still, so it grows into the player on the film page
function markFilmMorph(link, url) {
  if (!document.documentElement.classList.contains('has-vt')) return;
  const base = LANG_PATHS.filmBase[currentLang];
  const slug = url.pathname.startsWith(base) ? url.pathname.slice(base.length).replace(/\/+$/, '') : '';
  const player = document.getElementById('film-player-frame');
  if (player) player.style.viewTransitionName = 'none';
  if (!slug) return;
  const scope = link.closest('.filmo-sticky-stage, .filmo-list-item, .filmo-row, .related-work-card');
  let still = scope?.querySelector('.frame-box, .filmo-list-thumb');
  if (!still?.offsetParent && scope?.classList.contains('filmo-row')) {
    still = document.getElementById('pinned-preview-img-link');
  }
  if (!still?.offsetParent) return;
  const rect = still.getBoundingClientRect();
  if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
  still.style.viewTransitionName = FILM_MORPH_NAME;
}

function clearFilmMorph() {
  document.querySelectorAll('[style*="view-transition-name"]').forEach((el) => {
    el.style.viewTransitionName = '';
  });
}

function initPageTransitions() {
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('is-leaving');
    clearFilmMorph();
  });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (e.target.closest('[data-inline-play-trigger], [data-youtube-id], [data-vimeo-id]')) return;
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
    clearFilmMorph();
    markFilmMorph(link, url);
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

    let activeItem = null;
    let pointerLocked = false;
    const intersecting = new Set();

    const getVisibleItems = () => Array.from(list.querySelectorAll(itemSelector)).filter((el) => !el.hidden);

    const setActive = (el, { syncHomePreview = false } = {}) => {
      if (!el || el.hidden) return;
      if (activeItem === el) return;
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
        }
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
  window.__DP_BOOTED__ = true;
  initLangLinkSync();
  initLangPreference();
  initSmartHeader();
  initScrollReveals();
  initAmbientMotion();
  initPageTransitions();
  initMobileOverlayMenu();
  initHomeFilmographyIndex();
  initScrollFocusList();
  initDisciplinesAccordion();
  initFilmographyControls();
  initInlineFilmPlayer();
  initLanyardBadge();
  initCookieConsent();
  initLinksAnalytics();
  initSubmissionForm();
  initMultiStepApplicationForm();

  // Live CMS sync is an enhancement: wait until the page itself has finished loading
  if (document.readyState === 'complete') hydrateFromFirestore();
  else window.addEventListener('load', () => hydrateFromFirestore(), { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootSiteControllers, { once: true });
} else {
  bootSiteControllers();
}
