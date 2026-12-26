// ==========================================================================
// Dominik Šuškevič — Film Collaboration Hub & Multi-Step Application Forms
// Form A: Join a Film Project | Form B: Present Your Own Idea
// Preserves the approved Swiss dark/light/accent design system (0px radius).
// ==========================================================================

import { SITE_URL, CREATOR, OPEN_CALL, YOUTUBE_PUBLISHED } from './catalog.js';
import {
  normalizeLang,
  routePath,
  COPY,
  COLLAB_COPY,
  COLLAB_ROLES,
  COLLAB_FORMATS,
  PROJECT_TYPES,
  PROJECT_STAGES
} from './i18n.js';

function getCollab(lang) {
  return COLLAB_COPY[normalizeLang(lang)] || COLLAB_COPY.en;
}

export function renderHomeCollabSection(lang, { svgIcon, escapeHtml }) {
  const safeLang = normalizeLang(lang);
  const c = getCollab(safeLang).homeSection;
  const hubHref = routePath(safeLang, 'collaboration');
  const joinHref = routePath(safeLang, 'collaborateJoin');
  const ideaHref = routePath(safeLang, 'collaborateIdea');

  return `
    <section class="band theme-accent" id="film-collaboration" aria-labelledby="home-collab-heading">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" id="home-collab-heading" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(c.headingTop)}</span></span>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(c.headingBottom)}</span></span>
          </h2>
          <a href="${escapeHtml(hubHref)}" class="sec-link"><span>${escapeHtml(c.hubLink)}</span>${svgIcon('arrow-right')}</a>
        </div>

        <p class="band-intro-copy collab-home-intro">${escapeHtml(c.intro)}</p>

        <div class="collab-choice-grid" data-reveal>
          <a href="${escapeHtml(joinHref)}" class="collab-choice-card collab-choice-card--join">
            <div class="collab-choice-top">
              <span class="collab-choice-num tabular">${escapeHtml(c.joinCard.num)}</span>
              <span class="collab-choice-arrow" aria-hidden="true">${svgIcon('arrow-right')}</span>
            </div>
            <h3 class="collab-choice-title">${escapeHtml(c.joinCard.title)}</h3>
            <p class="collab-choice-desc">${escapeHtml(c.joinCard.desc)}</p>
            <span class="btn-swiss collab-choice-cta"><span>${escapeHtml(c.joinCard.cta)}</span>${svgIcon('arrow-right')}</span>
          </a>

          <a href="${escapeHtml(ideaHref)}" class="collab-choice-card collab-choice-card--idea">
            <div class="collab-choice-top">
              <span class="collab-choice-num tabular">${escapeHtml(c.ideaCard.num)}</span>
              <span class="collab-choice-arrow" aria-hidden="true">${svgIcon('arrow-right')}</span>
            </div>
            <h3 class="collab-choice-title">${escapeHtml(c.ideaCard.title)}</h3>
            <p class="collab-choice-desc">${escapeHtml(c.ideaCard.desc)}</p>
            <span class="btn-swiss-outline collab-choice-cta"><span>${escapeHtml(c.ideaCard.cta)}</span>${svgIcon('arrow-right')}</span>
          </a>
        </div>

        <div class="collab-services-strip">
          <span>${escapeHtml(c.servicesNote)}</span>
          <a href="${escapeHtml(CREATOR.servicesUrl)}" target="_blank" rel="noopener noreferrer" class="sec-link"><span>${escapeHtml(c.servicesCta)}</span>${svgIcon('arrow-up-right')}</a>
        </div>
      </div>
    </section>
  `;
}

function renderOpenCall(lang, { svgIcon, escapeHtml, renderResilientImg }) {
  if (!OPEN_CALL) return '';
  const t = COPY[lang].filmDetail;
  const title = OPEN_CALL.title[lang];
  return `
    <section class="band theme-dark" id="open-call" aria-labelledby="open-call-heading">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" id="open-call-heading" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(title)}</span></span>
          </h2>
        </div>
        <div class="open-call-grid">
          <div class="player-frame ratio-wide" id="film-player-frame"
               data-inline-provider="youtube" data-inline-id="${escapeHtml(OPEN_CALL.youtubeId)}" data-inline-title="${escapeHtml(title)}">
            <button type="button" class="player-poster-btn" data-inline-play-trigger aria-label="${escapeHtml(t.playPrompt)} — ${escapeHtml(title)}">
              ${renderResilientImg(OPEN_CALL.poster.primary, OPEN_CALL.poster.fallback, title, 'width="1280" height="720"')}
            </button>
          </div>
          <div class="open-call-copy">
            <p class="band-intro-copy">${escapeHtml(OPEN_CALL.body[lang])}</p>
            <p class="film-stage-synopsis film-stage-synopsis--muted">${escapeHtml(OPEN_CALL.langNote[lang])}</p>
            <div class="player-below-actions film-action-group">
              <a href="${escapeHtml(routePath(lang, 'collaborateJoin'))}" class="btn-swiss"><span>${escapeHtml(getCollab(lang).homeSection.joinCard.cta)}</span>${svgIcon('arrow-right')}</a>
              <button type="button" class="btn-swiss-outline" data-inline-play-trigger>${svgIcon('play')}<span>${escapeHtml(COPY[lang].filmDetail.playVideo)}</span></button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildOpenCallVideoNode(lang) {
  if (!OPEN_CALL) return [];
  return [{
    '@type': 'VideoObject',
    name: OPEN_CALL.title[lang],
    description: OPEN_CALL.body[lang],
    thumbnailUrl: `${SITE_URL}${OPEN_CALL.poster.fallback}`,
    uploadDate: YOUTUBE_PUBLISHED[OPEN_CALL.youtubeId],
    embedUrl: `https://www.youtube-nocookie.com/embed/${OPEN_CALL.youtubeId}`,
    inLanguage: OPEN_CALL.videoLang
  }];
}

export function renderCollaborationHubPage(lang, profile, helpers) {
  const { renderShell, svgIcon, escapeHtml, buildWebsiteAndPersonNodes, buildBreadcrumbNode } = helpers;
  const safeLang = normalizeLang(lang);
  const c = getCollab(safeLang);
  const h = c.hubPage;
  const hs = c.homeSection;
  const displayName = profile?.name || CREATOR.name;
  const pageUrl = `${SITE_URL}${routePath(safeLang, 'collaboration')}`;
  const joinHref = routePath(safeLang, 'collaborateJoin');
  const ideaHref = routePath(safeLang, 'collaborateIdea');

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="glow g2" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <span class="sec-kicker">${escapeHtml(h.kicker)}</span>
        <h1 class="page-hero-h1" style="margin-top: 12px;"><span class="line l1"><span class="hero-title-rise">${escapeHtml(h.heading)}</span></span></h1>
        <p class="band-intro-copy" style="margin-top: 20px;">${escapeHtml(h.lead)}</p>
      </div>
    </section>

    ${renderOpenCall(safeLang, helpers)}

    <section class="band theme-accent" id="choose-collaboration-path">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(h.chooseTitle)}</span></span>
          </h2>
          <span class="collab-voluntary-tag">${escapeHtml(h.voluntaryBadge)}</span>
        </div>
        <p class="band-intro-copy">${escapeHtml(h.chooseLead)}</p>

        <div class="collab-choice-grid" data-reveal>
          <a href="${escapeHtml(joinHref)}" class="collab-choice-card collab-choice-card--join">
            <div class="collab-choice-top">
              <span class="collab-choice-num tabular">${escapeHtml(hs.joinCard.num)}</span>
              <span class="collab-choice-arrow" aria-hidden="true">${svgIcon('arrow-right')}</span>
            </div>
            <h3 class="collab-choice-title">${escapeHtml(hs.joinCard.title)}</h3>
            <p class="collab-choice-desc">${escapeHtml(hs.joinCard.desc)}</p>
            <span class="btn-swiss collab-choice-cta"><span>${escapeHtml(hs.joinCard.cta)}</span>${svgIcon('arrow-right')}</span>
          </a>

          <a href="${escapeHtml(ideaHref)}" class="collab-choice-card collab-choice-card--idea">
            <div class="collab-choice-top">
              <span class="collab-choice-num tabular">${escapeHtml(hs.ideaCard.num)}</span>
              <span class="collab-choice-arrow" aria-hidden="true">${svgIcon('arrow-right')}</span>
            </div>
            <h3 class="collab-choice-title">${escapeHtml(hs.ideaCard.title)}</h3>
            <p class="collab-choice-desc">${escapeHtml(hs.ideaCard.desc)}</p>
            <span class="btn-swiss-outline collab-choice-cta"><span>${escapeHtml(hs.ideaCard.cta)}</span>${svgIcon('arrow-right')}</span>
          </a>
        </div>

        <div class="collab-notice-box" role="note">
          <p>${escapeHtml(h.voluntaryNotice)}</p>
        </div>
      </div>
    </section>

    <section class="band theme-dark" id="collaboration-pillars">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(h.pillarsTitle)}</span></span>
          </h2>
        </div>
        <div class="collab-pillars-grid" data-reveal>
          ${h.pillars.map((p) => `
            <article class="term-card">
              <div class="term-num">${escapeHtml(p.num)}</div>
              <h3 class="term-title">${escapeHtml(p.title)}</h3>
              <p class="term-desc">${escapeHtml(p.desc)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="band theme-dark" id="collaboration-guarantees" style="padding-top: 0;">
      <div class="wrap">
        <div class="sec-head sec-head--ruled">
          <h2 class="t-monumental-h2" data-reveal-heading>
            <span class="reveal-mask"><span class="reveal-rise">${escapeHtml(h.agreementsTitle)}</span></span>
          </h2>
        </div>
        <div class="terms-grid" data-reveal>
          ${h.agreements.map((g) => `
            <article class="term-card">
              <div class="term-num tabular">${escapeHtml(g.num)}</div>
              <h3 class="term-title">${escapeHtml(g.title)}</h3>
              <p class="term-desc">${escapeHtml(g.desc)}</p>
            </article>
          `).join('')}
        </div>

        <div class="collab-policy-grid" data-reveal>
          <article class="collab-policy-card">
            <span class="sec-kicker">${escapeHtml(h.safeguardingTitle)}</span>
            <p>${escapeHtml(h.safeguardingBody)}</p>
          </article>
          <article class="collab-policy-card">
            <span class="sec-kicker">${escapeHtml(h.authenticityTitle)}</span>
            <p>${escapeHtml(h.authenticityBody)}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="band theme-accent">
      <div class="wrap grid-12" style="align-items: center;" data-reveal>
        <div class="col-1-7">
          <span class="sec-kicker">${escapeHtml(h.commercialTitle)}</span>
          <p class="band-intro-copy" style="margin-top: 12px; color: var(--light);">${escapeHtml(h.commercialBody)}</p>
          <p style="margin: 14px 0 0; color: var(--muted); font-size: 15px;">
            ${escapeHtml(h.contactHint)}
            <a href="${escapeHtml(routePath(safeLang, 'contact'))}" style="color: var(--light); text-decoration: underline; text-underline-offset: 4px; margin-inline-start: 6px;">${escapeHtml(h.contactCta)}</a>
          </p>
        </div>
        <div class="col-8-12">
          <a href="${escapeHtml(CREATOR.servicesUrl)}" target="_blank" rel="noopener noreferrer" class="btn-swiss"><span>${escapeHtml(h.commercialCta)}</span>${svgIcon('arrow-up-right')}</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey: 'collaboration',
    title: `${h.heading} — ${displayName}`,
    description: h.lead,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ...buildWebsiteAndPersonNodes(safeLang, profile),
        ...buildOpenCallVideoNode(safeLang),
        buildBreadcrumbNode([
          { name: displayName, url: `${SITE_URL}${routePath(safeLang, 'home')}` },
          { name: h.heading, url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}

function renderProgressHeader(steps, w, escapeHtml) {
  return `
    <div class="wizard-progress-wrap">
      <div class="wizard-progress-meta">
        <span class="t-mono" id="wizard-step-counter">${escapeHtml(w.stepLabel(1, steps.length))}</span>
        <span class="wizard-progress-pct tabular" id="wizard-progress-pct">20%</span>
      </div>
      <div class="wizard-progress-track" aria-hidden="true">
        <div class="wizard-progress-fill" id="wizard-progress-fill" style="width: 20%;"></div>
      </div>
      <ol class="wizard-steps-list" role="list">
        ${steps.map((label, idx) => `
          <li class="wizard-step-chip ${idx === 0 ? 'is-current' : ''}" data-step-indicator="${idx + 1}"${idx === 0 ? ' aria-current="step"' : ''}>
            <span class="wizard-step-num tabular">0${idx + 1}</span>
            <span class="wizard-step-label">${escapeHtml(label)}</span>
          </li>
        `).join('')}
      </ol>
    </div>
  `;
}

function renderDraftBanner(w, escapeHtml) {
  return `
    <div class="wizard-draft-banner" id="wizard-draft-banner" hidden>
      <span>${escapeHtml(w.draftRestored)}</span>
      <button type="button" class="wizard-clear-draft-btn" id="btn-clear-wizard-draft">${escapeHtml(w.clearDraft)}</button>
    </div>
  `;
}

function renderConfirmationPanel(safeLang, formCopy, w, { svgIcon, escapeHtml }) {
  return `
    <div class="wizard-confirm-panel" id="wizard-confirm-panel" hidden>
      <span class="sec-kicker" style="color: var(--shine);">${escapeHtml(w.confirmRefLabel)}: <bdi class="ltr-isolate" id="wizard-confirm-ref">—</bdi></span>
      <h2 class="t-h2" style="color: var(--light); margin: 12px 0 0;">${escapeHtml(formCopy.successTitle)}</h2>
      <p id="wizard-confirm-desc" style="margin: 14px 0 0; color: var(--light); max-width: 68ch; line-height: 1.6;"></p>
      <div class="film-action-group" style="margin-top: 28px;">
        <a href="${escapeHtml(routePath(safeLang, 'home'))}" class="btn-swiss"><span>${escapeHtml(w.confirmHome)}</span>${svgIcon('arrow-right')}</a>
        <a href="${escapeHtml(routePath(safeLang, 'filmography'))}" class="btn-swiss-outline"><span>${escapeHtml(w.confirmFilms)}</span></a>
        <a href="${escapeHtml(routePath(safeLang, 'collaboration'))}" class="btn-mono-outline"><span>${escapeHtml(w.confirmHub)}</span></a>
      </div>
    </div>
  `;
}

export function renderJoinProjectPage(lang, profile, helpers) {
  const { renderShell, svgIcon, escapeHtml, buildBreadcrumbNode } = helpers;
  const safeLang = normalizeLang(lang);
  const c = getCollab(safeLang);
  const w = c.wizard;
  const jf = c.joinForm;
  const fld = jf.fields;
  const displayName = profile?.name || CREATOR.name;
  const hubHref = routePath(safeLang, 'collaboration');
  const pageUrl = `${SITE_URL}${routePath(safeLang, 'collaborateJoin')}`;

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <a href="${escapeHtml(hubHref)}" class="film-back-link">${svgIcon('arrow-left')}<span>${escapeHtml(w.backToHub)}</span></a>
        <span class="sec-kicker" style="margin-top: 18px; display: inline-block;">${escapeHtml(jf.kicker)}</span>
        <h1 class="page-hero-h1" style="margin-top: 10px;"><span class="line l1"><span class="hero-title-rise">${escapeHtml(jf.heading)}</span></span></h1>
        <p class="band-intro-copy" style="margin-top: 16px;">${escapeHtml(jf.lead)}</p>
      </div>
    </section>

    <section class="band theme-dark" style="padding-top: clamp(28px, 3.5vw, 48px);">
      <div class="wrap wizard-wrap">
        <div class="wizard-shell" data-wizard-type="join_project" data-total-steps="5">
          ${renderProgressHeader(jf.steps, w, escapeHtml)}
          ${renderDraftBanner(w, escapeHtml)}
          <div id="wizard-alert-box" class="form-alert" role="alert" aria-live="polite"></div>

          <form id="collab-wizard-form" class="wizard-form" novalidate>
            <input type="text" name="website_hp" style="display: none;" tabindex="-1" autocomplete="off" aria-hidden="true">

            <!-- STEP 1: About You -->
            <fieldset class="wizard-step is-active" data-step="1">
              <legend class="wizard-step-legend">${escapeHtml(jf.steps[0])}</legend>
              <div class="form-stack">
                <div class="field-group">
                  <label for="jp-name" class="field-label">${escapeHtml(fld.name)} ${escapeHtml(w.requiredMark)}</label>
                  <input type="text" id="jp-name" name="name" class="field-input" maxlength="120" placeholder="${escapeHtml(fld.namePh)}" required>
                  <span class="field-error" data-err-for="name"></span>
                </div>

                <div class="form-row-2">
                  <div class="field-group">
                    <label for="jp-email" class="field-label">${escapeHtml(fld.email)} ${escapeHtml(w.requiredMark)}</label>
                    <input type="email" id="jp-email" name="email" class="field-input ltr-input" maxlength="200" placeholder="${escapeHtml(fld.emailPh)}" required>
                    <span class="field-error" data-err-for="email"></span>
                  </div>
                  <div class="field-group">
                    <label for="jp-location" class="field-label">${escapeHtml(fld.location)} ${escapeHtml(w.requiredMark)}</label>
                    <input type="text" id="jp-location" name="location" class="field-input" maxlength="120" placeholder="${escapeHtml(fld.locationPh)}" required>
                    <span class="field-error" data-err-for="location"></span>
                  </div>
                </div>

                <div class="field-group">
                  <label for="jp-portfolio" class="field-label">${escapeHtml(fld.portfolio)}</label>
                  <input type="text" id="jp-portfolio" name="portfolioUrl" class="field-input ltr-input" maxlength="500" placeholder="${escapeHtml(fld.portfolioPh)}">
                  <span class="field-error" data-err-for="portfolioUrl"></span>
                </div>

                <div class="wizard-minor-box">
                  <label class="consent-row-line">
                    <input type="checkbox" id="jp-is-minor" name="isMinor" class="consent-checkbox">
                    <span class="consent-text">${escapeHtml(fld.isMinor)}</span>
                  </label>
                  <div id="jp-guardian-block" class="wizard-guardian-block" hidden>
                    <label class="consent-row-line" style="margin-top: 12px;">
                      <input type="checkbox" id="jp-guardian-consent" name="guardianConsent" class="consent-checkbox">
                      <span class="consent-text">${escapeHtml(fld.guardianConsent)}</span>
                    </label>
                    <span class="field-error" data-err-for="guardianConsent"></span>
                    <div class="field-group" style="margin-top: 12px;">
                      <label for="jp-guardian-contact" class="field-label">${escapeHtml(fld.guardianContact)} ${escapeHtml(w.requiredMark)}</label>
                      <input type="text" id="jp-guardian-contact" name="guardianContact" class="field-input ltr-input" maxlength="200" placeholder="${escapeHtml(fld.guardianContactPh)}">
                      <span class="field-error" data-err-for="guardianContact"></span>
                    </div>
                  </div>
                </div>
              </div>
            </fieldset>

            <!-- STEP 2: Creative Skills -->
            <fieldset class="wizard-step" data-step="2" hidden>
              <legend class="wizard-step-legend">${escapeHtml(jf.steps[1])}</legend>
              <div class="form-stack">
                <div class="field-group">
                  <span class="field-label">${escapeHtml(fld.roles)} ${escapeHtml(w.requiredMark)}</span>
                  <div class="role-chip-grid" role="group" aria-label="${escapeHtml(fld.roles)}">
                    ${COLLAB_ROLES.map((role) => `
                      <label class="role-chip">
                        <input type="checkbox" name="roles" value="${escapeHtml(role.key)}" data-role-label="${escapeHtml(role.label[safeLang] || role.label.en)}">
                        <span>${escapeHtml(role.label[safeLang] || role.label.en)}</span>
                      </label>
                    `).join('')}
                  </div>
                  <span class="field-error" data-err-for="roles"></span>
                </div>

                <div class="field-group">
                  <label for="jp-skills" class="field-label">${escapeHtml(fld.skills)} ${escapeHtml(w.requiredMark)}</label>
                  <textarea id="jp-skills" name="skills" class="field-input" rows="4" maxlength="3000" placeholder="${escapeHtml(fld.skillsPh)}" required></textarea>
                  <span class="field-error" data-err-for="skills"></span>
                </div>

                <div class="field-group">
                  <label for="jp-prev-projects" class="field-label">${escapeHtml(fld.previousProjects)}</label>
                  <textarea id="jp-prev-projects" name="previousProjects" class="field-input" rows="3" maxlength="3000" placeholder="${escapeHtml(fld.previousProjectsPh)}"></textarea>
                </div>
              </div>
            </fieldset>

            <!-- STEP 3: Motivation -->
            <fieldset class="wizard-step" data-step="3" hidden>
              <legend class="wizard-step-legend">${escapeHtml(jf.steps[2])}</legend>
              <div class="form-stack">
                <div class="field-group">
                  <label for="jp-contribution" class="field-label">${escapeHtml(fld.contribution)} ${escapeHtml(w.requiredMark)}</label>
                  <textarea id="jp-contribution" name="contribution" class="field-input" rows="4" maxlength="3000" placeholder="${escapeHtml(fld.contributionPh)}" required></textarea>
                  <span class="field-error" data-err-for="contribution"></span>
                </div>

                <div class="field-group">
                  <label for="jp-motivation" class="field-label">${escapeHtml(fld.motivation)} ${escapeHtml(w.requiredMark)}</label>
                  <textarea id="jp-motivation" name="motivation" class="field-input" rows="4" maxlength="3000" placeholder="${escapeHtml(fld.motivationPh)}" required></textarea>
                  <span class="field-error" data-err-for="motivation"></span>
                </div>
              </div>
            </fieldset>

            <!-- STEP 4: Collaboration Preferences -->
            <fieldset class="wizard-step" data-step="4" hidden>
              <legend class="wizard-step-legend">${escapeHtml(jf.steps[3])}</legend>
              <div class="form-stack">
                <div class="form-row-2">
                  <div class="field-group">
                    <label for="jp-format" class="field-label">${escapeHtml(fld.format)} ${escapeHtml(w.requiredMark)}</label>
                    <select id="jp-format" name="collaborationFormat" class="field-input">
                      ${COLLAB_FORMATS.map((f) => `<option value="${escapeHtml(f.value)}">${escapeHtml(f.label[safeLang] || f.label.en)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field-group">
                    <label for="jp-availability" class="field-label">${escapeHtml(fld.availability)} ${escapeHtml(w.requiredMark)}</label>
                    <input type="text" id="jp-availability" name="availability" class="field-input" maxlength="500" placeholder="${escapeHtml(fld.availabilityPh)}" required>
                    <span class="field-error" data-err-for="availability"></span>
                  </div>
                </div>

                <div class="field-group">
                  <label for="jp-additional" class="field-label">${escapeHtml(fld.additionalInfo)}</label>
                  <textarea id="jp-additional" name="additionalInfo" class="field-input" rows="3" maxlength="2000" placeholder="${escapeHtml(fld.additionalInfoPh)}"></textarea>
                </div>

                <div class="consent-row wizard-consent-box">
                  <label class="consent-row-line">
                    <input type="checkbox" id="jp-voluntary-ack" name="voluntaryAck" class="consent-checkbox" required>
                    <span class="consent-text">${escapeHtml(fld.voluntaryAck)}</span>
                  </label>
                  <span class="field-error" data-err-for="voluntaryAck"></span>
                </div>

                <div class="consent-row">
                  <label class="consent-row-line">
                    <input type="checkbox" id="jp-privacy-ack" name="privacyAck" class="consent-checkbox" required>
                    <span class="consent-text">
                      ${escapeHtml(jf.privacyPrefix)}
                      <a href="${escapeHtml(routePath(safeLang, 'privacy'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(COPY[safeLang].footer.links.privacy)}</a>
                      ${escapeHtml(jf.privacyAnd)}
                      <a href="${escapeHtml(routePath(safeLang, 'terms'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(COPY[safeLang].footer.links.terms)}</a>.
                    </span>
                  </label>
                  <span class="field-error" data-err-for="privacyAck"></span>
                </div>
              </div>
            </fieldset>

            <!-- STEP 5: Review -->
            <fieldset class="wizard-step" data-step="5" hidden>
              <legend class="wizard-step-legend">${escapeHtml(jf.steps[4])}</legend>
              <p class="band-intro-copy" style="margin-bottom: 18px; font-size: 15px;">${escapeHtml(w.reviewHint)}</p>
              <div id="wizard-review-container" class="wizard-review-list"></div>
            </fieldset>

            <div class="wizard-nav">
              <div class="wizard-nav-left">
                <button type="button" id="btn-wizard-back" class="btn-mono-outline" hidden>${svgIcon('arrow-left')}<span>${escapeHtml(w.back)}</span></button>
                <a href="${escapeHtml(hubHref)}" class="wizard-cancel-link">${escapeHtml(w.cancelExit)}</a>
              </div>
              <div class="wizard-nav-right">
                <button type="button" id="btn-wizard-next" class="btn-swiss"><span>${escapeHtml(w.next)}</span>${svgIcon('arrow-right')}</button>
                <button type="submit" id="btn-wizard-submit" class="btn-swiss" hidden><span>${escapeHtml(w.submit)}</span>${svgIcon('arrow-right')}</button>
              </div>
            </div>
          </form>

          ${renderConfirmationPanel(safeLang, jf, w, { svgIcon, escapeHtml })}
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey: 'collaborateJoin',
    title: `${jf.pageTitle} — ${displayName}`,
    description: jf.lead,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildBreadcrumbNode([
          { name: displayName, url: `${SITE_URL}${routePath(safeLang, 'home')}` },
          { name: c.hubPage.heading, url: `${SITE_URL}${hubHref}` },
          { name: jf.heading, url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}

export function renderPresentIdeaPage(lang, profile, helpers) {
  const { renderShell, svgIcon, escapeHtml, buildBreadcrumbNode } = helpers;
  const safeLang = normalizeLang(lang);
  const c = getCollab(safeLang);
  const w = c.wizard;
  const inf = c.ideaForm;
  const fld = inf.fields;
  const displayName = profile?.name || CREATOR.name;
  const hubHref = routePath(safeLang, 'collaboration');
  const pageUrl = `${SITE_URL}${routePath(safeLang, 'collaborateIdea')}`;

  const mainHtml = `
    <section class="page-hero theme-dark">
      <div class="glow g1" aria-hidden="true"></div>
      <div class="wrap page-hero-inner">
        <a href="${escapeHtml(hubHref)}" class="film-back-link">${svgIcon('arrow-left')}<span>${escapeHtml(w.backToHub)}</span></a>
        <span class="sec-kicker" style="margin-top: 18px; display: inline-block;">${escapeHtml(inf.kicker)}</span>
        <h1 class="page-hero-h1" style="margin-top: 10px;"><span class="line l1"><span class="hero-title-rise">${escapeHtml(inf.heading)}</span></span></h1>
        <p class="band-intro-copy" style="margin-top: 16px;">${escapeHtml(inf.lead)}</p>
      </div>
    </section>

    <section class="band theme-dark" style="padding-top: clamp(28px, 3.5vw, 48px);">
      <div class="wrap wizard-wrap">
        <div class="wizard-shell" data-wizard-type="present_idea" data-total-steps="5">
          ${renderProgressHeader(inf.steps, w, escapeHtml)}
          ${renderDraftBanner(w, escapeHtml)}
          <div id="wizard-alert-box" class="form-alert" role="alert" aria-live="polite"></div>

          <form id="collab-wizard-form" class="wizard-form" novalidate>
            <input type="text" name="website_hp" style="display: none;" tabindex="-1" autocomplete="off" aria-hidden="true">

            <!-- STEP 1: About You -->
            <fieldset class="wizard-step is-active" data-step="1">
              <legend class="wizard-step-legend">${escapeHtml(inf.steps[0])}</legend>
              <div class="form-stack">
                <div class="field-group">
                  <label for="pi-name" class="field-label">${escapeHtml(fld.name)} ${escapeHtml(w.requiredMark)}</label>
                  <input type="text" id="pi-name" name="name" class="field-input" maxlength="120" placeholder="${escapeHtml(fld.namePh)}" required>
                  <span class="field-error" data-err-for="name"></span>
                </div>

                <div class="form-row-2">
                  <div class="field-group">
                    <label for="pi-email" class="field-label">${escapeHtml(fld.email)} ${escapeHtml(w.requiredMark)}</label>
                    <input type="email" id="pi-email" name="email" class="field-input ltr-input" maxlength="200" placeholder="${escapeHtml(fld.emailPh)}" required>
                    <span class="field-error" data-err-for="email"></span>
                  </div>
                  <div class="field-group">
                    <label for="pi-location" class="field-label">${escapeHtml(fld.location)} ${escapeHtml(w.requiredMark)}</label>
                    <input type="text" id="pi-location" name="location" class="field-input" maxlength="120" placeholder="${escapeHtml(fld.locationPh)}" required>
                    <span class="field-error" data-err-for="location"></span>
                  </div>
                </div>
              </div>
            </fieldset>

            <!-- STEP 2: Project Information -->
            <fieldset class="wizard-step" data-step="2" hidden>
              <legend class="wizard-step-legend">${escapeHtml(inf.steps[1])}</legend>
              <div class="form-stack">
                <div class="field-group">
                  <label for="pi-title" class="field-label">${escapeHtml(fld.projectTitle)}</label>
                  <input type="text" id="pi-title" name="projectTitle" class="field-input" maxlength="200" placeholder="${escapeHtml(fld.projectTitlePh)}">
                </div>

                <div class="form-row-2">
                  <div class="field-group">
                    <label for="pi-type" class="field-label">${escapeHtml(fld.projectType)} ${escapeHtml(w.requiredMark)}</label>
                    <select id="pi-type" name="projectType" class="field-input">
                      ${PROJECT_TYPES.map((pt) => `<option value="${escapeHtml(pt.value)}">${escapeHtml(pt.label[safeLang] || pt.label.en)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field-group">
                    <label for="pi-stage" class="field-label">${escapeHtml(fld.projectStage)} ${escapeHtml(w.requiredMark)}</label>
                    <select id="pi-stage" name="projectStage" class="field-input">
                      ${PROJECT_STAGES.map((ps) => `<option value="${escapeHtml(ps.value)}">${escapeHtml(ps.label[safeLang] || ps.label.en)}</option>`).join('')}
                    </select>
                  </div>
                </div>

                <div class="field-group">
                  <label for="pi-genre" class="field-label">${escapeHtml(fld.genre)} ${escapeHtml(w.requiredMark)}</label>
                  <input type="text" id="pi-genre" name="genre" class="field-input" maxlength="120" placeholder="${escapeHtml(fld.genrePh)}" required>
                  <span class="field-error" data-err-for="genre"></span>
                </div>
              </div>
            </fieldset>

            <!-- STEP 3: Creative Vision -->
            <fieldset class="wizard-step" data-step="3" hidden>
              <legend class="wizard-step-legend">${escapeHtml(inf.steps[2])}</legend>
              <div class="form-stack">
                <div class="field-group">
                  <label for="pi-synopsis" class="field-label">${escapeHtml(fld.synopsis)} ${escapeHtml(w.requiredMark)}</label>
                  <textarea id="pi-synopsis" name="synopsis" class="field-input" rows="4" maxlength="4000" placeholder="${escapeHtml(fld.synopsisPh)}" required></textarea>
                  <span class="field-error" data-err-for="synopsis"></span>
                </div>

                <div class="field-group">
                  <label for="pi-meaning" class="field-label">${escapeHtml(fld.storyMeaning)} ${escapeHtml(w.requiredMark)}</label>
                  <textarea id="pi-meaning" name="storyMeaning" class="field-input" rows="3" maxlength="3000" placeholder="${escapeHtml(fld.storyMeaningPh)}" required></textarea>
                  <span class="field-error" data-err-for="storyMeaning"></span>
                </div>

                <div class="field-group">
                  <label for="pi-why" class="field-label">${escapeHtml(fld.whyBringToLife)} ${escapeHtml(w.requiredMark)}</label>
                  <textarea id="pi-why" name="whyBringToLife" class="field-input" rows="3" maxlength="3000" placeholder="${escapeHtml(fld.whyBringToLifePh)}" required></textarea>
                  <span class="field-error" data-err-for="whyBringToLife"></span>
                </div>
              </div>
            </fieldset>

            <!-- STEP 4: Collaboration Expectations & IP Notice -->
            <fieldset class="wizard-step" data-step="4" hidden>
              <legend class="wizard-step-legend">${escapeHtml(inf.steps[3])}</legend>
              <div class="form-stack">
                <div class="field-group">
                  <label for="pi-seeking" class="field-label">${escapeHtml(fld.collaborationSeeking)} ${escapeHtml(w.requiredMark)}</label>
                  <textarea id="pi-seeking" name="collaborationSeeking" class="field-input" rows="3" maxlength="2000" placeholder="${escapeHtml(fld.collaborationSeekingPh)}" required></textarea>
                  <span class="field-error" data-err-for="collaborationSeeking"></span>
                </div>

                <div class="field-group">
                  <label for="pi-resources" class="field-label">${escapeHtml(fld.resourcesContribution)}</label>
                  <textarea id="pi-resources" name="resourcesContribution" class="field-input" rows="3" maxlength="2000" placeholder="${escapeHtml(fld.resourcesContributionPh)}"></textarea>
                </div>

                <div class="field-group">
                  <label for="pi-portfolio" class="field-label">${escapeHtml(fld.portfolio)}</label>
                  <input type="text" id="pi-portfolio" name="portfolioUrl" class="field-input ltr-input" maxlength="500" placeholder="${escapeHtml(fld.portfolioPh)}">
                  <span class="field-error" data-err-for="portfolioUrl"></span>
                </div>

                <div class="field-group">
                  <label for="wizard-file-input" class="field-label">${escapeHtml(fld.attachment)}</label>
                  <p class="field-hint">${escapeHtml(fld.attachmentNote)}</p>
                  <input type="file" id="wizard-file-input" name="file" accept=".pdf,.doc,.docx,.txt" style="display: none;">
                  <div id="wizard-dropzone" class="dropzone-swiss" tabindex="0" role="button" aria-label="${escapeHtml(w.dropzone)}">${escapeHtml(w.dropzone)}</div>
                  <div id="wizard-file-selected" class="file-selected-row">
                    <span id="wizard-file-name"></span>
                    <button type="button" id="btn-wizard-remove-file" aria-label="${escapeHtml(w.removeFileAria)}" style="display:inline-flex;align-items:center;justify-content:center;min-width:32px;min-height:32px;color:var(--light);">${svgIcon('close')}</button>
                  </div>
                  <div id="wizard-upload-progress" class="progress-track">
                    <div id="wizard-upload-bar" class="progress-fill"></div>
                  </div>
                </div>

                <div class="collab-ip-box" role="note">
                  <strong class="collab-ip-title">${escapeHtml(fld.ipNoticeTitle)}</strong>
                  <p class="collab-ip-body">${escapeHtml(fld.ipNoticeBody)}</p>
                  <label class="consent-row-line" style="margin-top: 12px;">
                    <input type="checkbox" id="pi-ip-ack" name="ipAck" class="consent-checkbox" required>
                    <span class="consent-text">${escapeHtml(fld.ipAck)}</span>
                  </label>
                  <span class="field-error" data-err-for="ipAck"></span>
                </div>

                <div class="consent-row">
                  <label class="consent-row-line">
                    <input type="checkbox" id="pi-privacy-ack" name="privacyAck" class="consent-checkbox" required>
                    <span class="consent-text">
                      ${escapeHtml(inf.privacyPrefix)}
                      <a href="${escapeHtml(routePath(safeLang, 'privacy'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(COPY[safeLang].footer.links.privacy)}</a>
                      ${escapeHtml(inf.privacyAnd)}
                      <a href="${escapeHtml(routePath(safeLang, 'terms'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(COPY[safeLang].footer.links.terms)}</a>.
                    </span>
                  </label>
                  <span class="field-error" data-err-for="privacyAck"></span>
                </div>
              </div>
            </fieldset>

            <!-- STEP 5: Review -->
            <fieldset class="wizard-step" data-step="5" hidden>
              <legend class="wizard-step-legend">${escapeHtml(inf.steps[4])}</legend>
              <p class="band-intro-copy" style="margin-bottom: 18px; font-size: 15px;">${escapeHtml(w.reviewHint)}</p>
              <div id="wizard-review-container" class="wizard-review-list"></div>
            </fieldset>

            <div class="wizard-nav">
              <div class="wizard-nav-left">
                <button type="button" id="btn-wizard-back" class="btn-mono-outline" hidden>${svgIcon('arrow-left')}<span>${escapeHtml(w.back)}</span></button>
                <a href="${escapeHtml(hubHref)}" class="wizard-cancel-link">${escapeHtml(w.cancelExit)}</a>
              </div>
              <div class="wizard-nav-right">
                <button type="button" id="btn-wizard-next" class="btn-swiss"><span>${escapeHtml(w.next)}</span>${svgIcon('arrow-right')}</button>
                <button type="submit" id="btn-wizard-submit" class="btn-swiss" hidden><span>${escapeHtml(w.submit)}</span>${svgIcon('arrow-right')}</button>
              </div>
            </div>
          </form>

          ${renderConfirmationPanel(safeLang, inf, w, { svgIcon, escapeHtml })}
        </div>
      </div>
    </section>
  `;

  return renderShell({
    lang: safeLang,
    pageKey: 'collaborateIdea',
    title: `${inf.pageTitle} — ${displayName}`,
    description: inf.lead,
    ogImage: '/assets/og/dp-films-og-default.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildBreadcrumbNode([
          { name: displayName, url: `${SITE_URL}${routePath(safeLang, 'home')}` },
          { name: c.hubPage.heading, url: `${SITE_URL}${hubHref}` },
          { name: inf.heading, url: pageUrl }
        ])
      ]
    },
    profile,
    mainHtml
  });
}
