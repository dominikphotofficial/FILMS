// ==========================================================================
// DP FILMS — Branded Email Templates for Blaze Trigger Email Extension
// Collection in Firestore: "mailTemplates" & queue collection: "mail"
// Official PNG logo embedded on white frame inside dark Swiss Cinema header
// ==========================================================================

export const EMAIL_LOGO_URL = 'https://films.dominikphotofficial.lt/assets/dp-films-logo.png';
export const SITE_PUBLIC_URL = 'https://films.dominikphotofficial.lt';
export const CONTACT_PUBLIC_EMAIL = 'info@dominikphotofficial.lt';

export function escapeEmailHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function wrapBrandedEmailHtml({
  eyebrow = 'DP FILMS',
  heading = '',
  bodyHtml = '',
  ctaLabel = '',
  ctaUrl = '',
  footerNote = '',
  lang = 'en',
  logoUrl = EMAIL_LOGO_URL
} = {}) {
  const safeEyebrow = eyebrow;
  const safeHeading = heading;
  const safeLogo = escapeEmailHtml(logoUrl || EMAIL_LOGO_URL);
  const defaultFooter = lang === 'lt'
    ? 'DP FILMS · Dominik Šuškevič · Kaunas, Lietuva · films.dominikphotofficial.lt'
    : 'DP FILMS · Dominik Šuškevič · Kaunas, Lithuania · films.dominikphotofficial.lt';

  const ctaBlock = ctaLabel && ctaUrl
    ? `
      <tr>
        <td style="padding: 8px 28px 24px 28px;">
          <a href="${escapeEmailHtml(ctaUrl)}"
             style="display:inline-block;padding:14px 24px;background-color:#113939;color:#F1F0EB;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;border:1px solid #113939;border-radius:0;">
            ${ctaLabel}
          </a>
        </td>
      </tr>
    `
    : '';

  return `
<div style="margin:0;padding:24px 12px;background-color:#F1F0EB;font-family:Arial,Helvetica,sans-serif;color:#111313;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border:1px solid #111313;border-collapse:collapse;">
    <tr>
      <td style="background-color:#111313;padding:20px 28px;border-bottom:3px solid #113939;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
          <tr>
            <td style="vertical-align:middle;width:48px;">
              <div style="width:40px;height:40px;background-color:#FFFFFF;border:1px solid #D9DAD5;padding:3px;box-sizing:border-box;">
                <img src="${safeLogo}" alt="DP FILMS" width="32" height="32" style="display:block;width:32px;height:32px;object-fit:contain;border:0;">
              </div>
            </td>
            <td style="vertical-align:middle;padding-left:14px;">
              <div style="font-size:16px;font-weight:800;letter-spacing:0.12em;color:#F1F0EB;line-height:1;">DP FILMS</div>
              <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#8CC7BF;margin-top:4px;">${safeEyebrow}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 28px 14px 28px;border-bottom:1px solid #D9DAD5;">
        <h2 style="margin:0;font-size:22px;line-height:1.2;color:#111313;font-weight:800;letter-spacing:-0.02em;">${safeHeading}</h2>
      </td>
    </tr>
    <tr>
      <td style="padding:22px 28px;font-size:15px;line-height:1.62;color:#111313;">
        ${bodyHtml}
      </td>
    </tr>
    ${ctaBlock}
    <tr>
      <td style="background-color:#113939;padding:18px 28px;color:#F1F0EB;font-size:12px;line-height:1.55;">
        <div style="font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#8CC7BF;margin-bottom:4px;">Dominik Šuškevič — DP FILMS</div>
        <div style="color:#D9DAD5;">${footerNote || defaultFooter}</div>
        <div style="margin-top:6px;">
          <a href="${SITE_PUBLIC_URL}" style="color:#F1F0EB;text-decoration:underline;">films.dominikphotofficial.lt</a>
          &nbsp;&middot;&nbsp;
          <a href="mailto:${CONTACT_PUBLIC_EMAIL}" style="color:#F1F0EB;text-decoration:underline;">${CONTACT_PUBLIC_EMAIL}</a>
        </div>
      </td>
    </tr>
  </table>
</div>`.trim();
}

// ==========================================================================
// 1. Visitor Confirmation Email (Blaze Trigger Email: contactType == 'Email')
// ==========================================================================
export function buildVisitorConfirmationMail({
  name = '',
  role = '',
  country = '',
  proposalType = '',
  submissionId = '',
  lang = 'en',
  logoUrl = EMAIL_LOGO_URL
} = {}) {
  const isLt = lang === 'lt';
  const sName = escapeEmailHtml(name);
  const sRole = escapeEmailHtml(role);
  const sCountry = escapeEmailHtml(country);
  const sType = escapeEmailHtml(proposalType);
  const sId = escapeEmailHtml(submissionId);

  const subject = (isLt
    ? `Paraiška gauta: ${name} — DP FILMS`
    : `Application received: ${name} — DP FILMS`
  ).slice(0, 250);

  const text = (isLt
    ? [
        `Sveiki, ${name},`,
        '',
        `Ačiū, kad kreipėtės į DP FILMS (${proposalType} · ${role}${country ? `, ${country}` : ''}).`,
        'Jūsų paraiška sėkmingai išsaugota. Dominik Šuškevič peržiūrės medžiagą ir atsakys per 48 valandas.',
        submissionId ? `Paraiškos ID: ${submissionId}` : '',
        '',
        'Pagarbiai,',
        'Dominik Šuškevič — DP FILMS',
        SITE_PUBLIC_URL,
        CONTACT_PUBLIC_EMAIL
      ]
    : [
        `Hi ${name},`,
        '',
        `Thank you for contacting DP FILMS (${proposalType} · ${role}${country ? `, ${country}` : ''}).`,
        'Your submission has been safely recorded. Dominik Šuškevič reviews every brief personally and responds within 48 hours.',
        submissionId ? `Reference ID: ${submissionId}` : '',
        '',
        'Warm regards,',
        'Dominik Šuškevič — DP FILMS',
        SITE_PUBLIC_URL,
        CONTACT_PUBLIC_EMAIL
      ]
  ).filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '')).join('\n').slice(0, 15000);

  const bodyHtml = isLt
    ? `
      <p style="margin:0 0 14px;">Sveiki, <strong>${sName}</strong>,</p>
      <p style="margin:0 0 14px;">Ačiū, kad susisiekėte su <strong>DP FILMS</strong>. Gavome jūsų užklausą (<strong>${sType}</strong> &middot; <strong>${sRole}</strong>${sCountry ? `, ${sCountry}` : ''}).</p>
      <p style="margin:0 0 18px;">Dominik Šuškevič peržiūrės jūsų žinutę ir susisieks tiesiogiai per 48 valandas.</p>
      ${sId ? `<div style="padding:12px 16px;background-color:#F1F0EB;border-left:3px solid #113939;font-size:12px;color:#111313;"><strong>Paraiškos kodas:</strong> ${sId}</div>` : ''}
    `
    : `
      <p style="margin:0 0 14px;">Hi <strong>${sName}</strong>,</p>
      <p style="margin:0 0 14px;">Thank you for reaching out to <strong>DP FILMS</strong>. We have safely received your brief (<strong>${sType}</strong> &middot; <strong>${sRole}</strong>${sCountry ? `, ${sCountry}` : ''}).</p>
      <p style="margin:0 0 18px;">Dominik Šuškevič reviews every submission personally and replies within 48 hours.</p>
      ${sId ? `<div style="padding:12px 16px;background-color:#F1F0EB;border-left:3px solid #113939;font-size:12px;color:#111313;"><strong>Reference ID:</strong> ${sId}</div>` : ''}
    `;

  const html = wrapBrandedEmailHtml({
    eyebrow: isLt ? 'Paraiškos patvirtinimas' : 'Submission Confirmation',
    heading: isLt ? `Ačiū už paraišką, ${sName}` : `Application received, ${sName}`,
    bodyHtml,
    ctaLabel: isLt ? 'Žiūrėti filmografiją' : 'Explore Filmography',
    ctaUrl: isLt ? `${SITE_PUBLIC_URL}/lt/filmografija` : `${SITE_PUBLIC_URL}/en/filmography`,
    lang,
    logoUrl
  }).slice(0, 38000);

  return { subject, text, html };
}

// ==========================================================================
// 2. Admin Notification Email (Blaze Trigger Email -> info@dominikphotofficial.lt)
// ==========================================================================
export function buildAdminNotificationMail({
  name = '',
  country = '',
  role = '',
  category = '',
  type = '',
  contactType = '',
  handle = '',
  message = '',
  submissionId = '',
  fileName = null,
  fileSizeBytes = null,
  storageUploaded = false,
  storagePath = null,
  lang = 'en',
  logoUrl = EMAIL_LOGO_URL
} = {}) {
  const sName = escapeEmailHtml(name);
  const sCountry = escapeEmailHtml(country);
  const sRole = escapeEmailHtml(role);
  const sCategory = escapeEmailHtml(category);
  const sType = escapeEmailHtml(type);
  const sContactType = escapeEmailHtml(contactType);
  const sHandle = escapeEmailHtml(handle);
  const sId = escapeEmailHtml(submissionId);
  const sMsg = escapeEmailHtml(message);

  const attachmentText = fileName
    ? `Attachment: ${fileName} (${Math.max(1, Math.round((Number(fileSizeBytes) || 0) / 1024))} KB)\n${storageUploaded && storagePath ? `Storage Path: ${storagePath}\nOpen in Admin: ${SITE_PUBLIC_URL}/admin.html` : 'Upload Status: Pending'}`
    : 'Attachment: None';

  const subject = `New film team application: ${name} (${role}, ${country})`.slice(0, 250);

  const text = [
    'NEW COLLABORATION BRIEF — DP FILMS',
    '====================================',
    `Submission ID: ${submissionId}`,
    `Full Name:     ${name}`,
    `Country:       ${country}`,
    `Role:          ${role} [${category}]`,
    `Proposal Type: ${type}`,
    `Contact Type:  ${contactType}`,
    `Handle/Email:  ${handle}`,
    `Language:      ${String(lang || 'en').toUpperCase()}`,
    `Submitted:     ${new Date().toUTCString()}`,
    attachmentText,
    '------------------------------------',
    message
  ].join('\n').slice(0, 15000);

  const attachmentHtml = fileName
    ? `<tr><td style="padding:6px 0;color:#526160;font-size:13px;">Attachment</td><td style="padding:6px 0;font-size:13px;font-weight:600;">${escapeEmailHtml(fileName)}${storageUploaded && storagePath ? ` (${escapeEmailHtml(storagePath)})` : ' (pending)'}</td></tr>`
    : '';

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;margin-bottom:18px;border-top:1px solid #D9DAD5;">
      <tr><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;color:#526160;font-size:13px;width:130px;">Full Name</td><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;font-size:14px;font-weight:700;">${sName}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;color:#526160;font-size:13px;">Country</td><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;font-size:14px;">${sCountry}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;color:#526160;font-size:13px;">Role</td><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;font-size:14px;">${sRole} (${sCategory})</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;color:#526160;font-size:13px;">Proposal Type</td><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;font-size:14px;">${sType}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;color:#526160;font-size:13px;">Contact</td><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;font-size:14px;"><strong>${sContactType}:</strong> ${sHandle}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;color:#526160;font-size:13px;">Language / ID</td><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;font-size:13px;">${escapeEmailHtml(String(lang || 'en').toUpperCase())} &middot; ${sId}</td></tr>
      ${attachmentHtml}
    </table>
    <div style="background-color:#F1F0EB;border-left:3px solid #113939;padding:16px;font-size:14px;line-height:1.6;white-space:pre-wrap;">${sMsg}</div>
  `;

  const html = wrapBrandedEmailHtml({
    eyebrow: 'New Collaboration Brief',
    heading: `${sName} — ${sRole} (${sCountry})`,
    bodyHtml,
    ctaLabel: 'Open Admin Portal',
    ctaUrl: `${SITE_PUBLIC_URL}/admin.html`,
    lang: 'en',
    logoUrl
  }).slice(0, 38000);

  return { subject, text, html };
}

// ==========================================================================
// 3. Branded Password Reset / Account Security Template (Template #4)
// ==========================================================================
export function buildPasswordResetMail({
  email = '',
  resetUrl = `${SITE_PUBLIC_URL}/admin.html`,
  code = '{{code}}',
  lang = 'en',
  logoUrl = EMAIL_LOGO_URL
} = {}) {
  const isLt = lang === 'lt';
  const sEmail = escapeEmailHtml(email || '{{email}}');
  const sCode = escapeEmailHtml(code || '{{code}}');

  const subject = isLt
    ? 'Slaptažodžio atkūrimas — DP FILMS Admin'
    : 'Password Reset Request — DP FILMS Admin';

  const text = isLt
    ? `Sveiki,\n\nGavome prašymą atkurti DP FILMS paskyros (${email || '{{email}}'}) slaptažodį.\nNuoroda: ${resetUrl}\nKodas: ${code}\n\nJei šio prašymo nesiuntėte, tiesiog ignoruokite šį laišką.\n\nDP FILMS`
    : `Hello,\n\nWe received a request to reset the password for your DP FILMS account (${email || '{{email}}'}).\nReset link: ${resetUrl}\nVerification code: ${code}\n\nIf you did not request this change, you can safely ignore this email.\n\nDP FILMS`;

  const bodyHtml = isLt
    ? `
      <p style="margin:0 0 14px;">Gavome prašymą atkurti paskyros <strong>${sEmail}</strong> slaptažodį.</p>
      <div style="margin:18px 0;padding:14px 16px;background-color:#F1F0EB;border-left:3px solid #113939;font-size:13px;">
        <strong>Patvirtinimo kodas:</strong> <span style="font-family:monospace;font-size:15px;">${sCode}</span>
      </div>
      <p style="margin:0;color:#526160;font-size:13px;">Jei šio veiksmo neatlikote, nieko daryti nereikia — jūsų prieiga lieka apsaugota.</p>
    `
    : `
      <p style="margin:0 0 14px;">We received a request to reset the password for <strong>${sEmail}</strong>.</p>
      <div style="margin:18px 0;padding:14px 16px;background-color:#F1F0EB;border-left:3px solid #113939;font-size:13px;">
        <strong>Verification code:</strong> <span style="font-family:monospace;font-size:15px;">${sCode}</span>
      </div>
      <p style="margin:0;color:#526160;font-size:13px;">If you did not initiate this request, you can safely ignore this message.</p>
    `;

  const html = wrapBrandedEmailHtml({
    eyebrow: isLt ? 'Paskyros saugumas' : 'Account Security',
    heading: isLt ? 'Slaptažodžio atkūrimas' : 'Reset your password',
    bodyHtml,
    ctaLabel: isLt ? 'Atkurti slaptažodį' : 'Reset Password',
    ctaUrl: resetUrl,
    lang,
    logoUrl
  });

  return { subject, text, html };
}

// ==========================================================================
// Reusable Seed Library for Firestore "mailTemplates" Collection
// Covers all 4 core Blaze Trigger Email templates + Admin Reply Variants
// ==========================================================================
export const defaultMailTemplates = [
  // Template 1: Visitor Application Confirmation
  {
    id: 'received',
    name: '1. Visitor Confirmation (Received)',
    category: 'General',
    subject: 'Application received: {{name}} — DP FILMS',
    text: `Hi {{name}},

Thank you for reaching out to DP FILMS and submitting your application as {{role}} ({{country}}).

I have received your brief for {{proposalType}} and will personally review it within 48 hours.

Warm regards,
Dominik Šuškevič
DP FILMS — Space. Light. Emotion.
${SITE_PUBLIC_URL}
${CONTACT_PUBLIC_EMAIL}`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Submission Confirmation',
      heading: 'Thank you for your application, {{name}}',
      bodyHtml: `
        <p style="margin:0 0 14px;">I have safely received your application as <strong>{{role}}</strong> from <strong>{{country}}</strong> for <strong>{{proposalType}}</strong>.</p>
        <p style="margin:0 0 18px;">I review every brief, script, and portfolio personally within 48 hours and will follow up directly via your preferred contact channel.</p>
        <div style="padding:14px 16px;background-color:#F1F0EB;border-left:3px solid #113939;font-size:13px;">
          <strong>Next Step:</strong> You will hear back within 48 hours.
        </div>
      `,
      ctaLabel: 'Explore Filmography',
      ctaUrl: `${SITE_PUBLIC_URL}/en/filmography`
    })
  },

  // Template 2: Admin Alert
  {
    id: 'admin_alert',
    name: '2. Admin Notification (New Brief Alert)',
    category: 'General',
    subject: 'New film team application: {{name}} ({{role}}, {{country}})',
    text: `NEW COLLABORATION BRIEF — DP FILMS
Full Name: {{name}}
Country: {{country}}
Role: {{role}}
Proposal Type: {{proposalType}}
Message: {{message}}`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'New Collaboration Brief',
      heading: '{{name}} — {{role}} ({{country}})',
      bodyHtml: `
        <p style="margin:0 0 14px;"><strong>Proposal Type:</strong> {{proposalType}}</p>
        <div style="padding:16px;background-color:#F1F0EB;border-left:3px solid #113939;white-space:pre-wrap;">{{message}}</div>
      `,
      ctaLabel: 'Open Admin Portal',
      ctaUrl: `${SITE_PUBLIC_URL}/admin.html`
    })
  },

  // Template 3A: Admin Reply — In Talks
  {
    id: 'in_talks',
    name: '3. Admin Reply — Introductory Call',
    category: 'General',
    subject: "Let's discuss our short film collaboration: {{name}} — DP FILMS",
    text: `Hi {{name}},

I reviewed your submission for {{role}} and would love to arrange a short informal call to discuss creative direction and schedules.

Are you available in the coming days for a 20-minute chat? Let me know your current timezone and preferred times.

Best regards,
Dominik Šuškevič
DP FILMS
${CONTACT_PUBLIC_EMAIL}`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Admin Reply · Introductory Call',
      heading: "Let's connect, {{name}}",
      bodyHtml: `
        <p style="margin:0 0 14px;">I reviewed your background as <strong>{{role}}</strong> and would love to move forward with a brief introductory discussion.</p>
        <p style="margin:0 0 18px;">Let's arrange a 20-minute video call or chat to walk through the visual direction, schedule, and collaboration terms.</p>
        <div style="padding:14px 16px;background-color:#F1F0EB;border-left:3px solid #113939;font-size:13px;">
          <strong>Please reply with:</strong> your preferred days, times, and current timezone.
        </div>
      `
    })
  },

  // Template 3B: Admin Reply — Need More Info
  {
    id: 'need_more_info',
    name: '3B. Admin Reply — Request Portfolio / Details',
    category: 'General',
    subject: 'A quick question regarding your submission: {{name}} — DP FILMS',
    text: `Hi {{name}},

Thank you for your application as {{role}}.

Could you please share a few links to previous works (showreel, script excerpt, or recent projects) so I can review how we could work together?

Best regards,
Dominik Šuškevič
DP FILMS`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Admin Reply · Portfolio Follow-Up',
      heading: 'Follow-up on your submission, {{name}}',
      bodyHtml: `
        <p style="margin:0 0 14px;">Thank you again for applying as <strong>{{role}}</strong>.</p>
        <p style="margin:0 0 14px;">Could you please reply with a few additional examples of recent work (showreel, previous scripts, or voice/camera tests)?</p>
      `
    })
  },

  // Template 3C: Admin Reply — Accepted
  {
    id: 'accepted',
    name: '3C. Admin Reply — Welcome to the Film Team',
    category: 'General',
    subject: 'Welcome to the Team: {{name}} — DP FILMS',
    text: `Hi {{name}},

I am pleased to welcome you to the DP FILMS collaboration slate as {{role}}.

You will receive full screen credit in opening and closing titles, festival attribution, a signed deal memo, and deliverables for your portfolio.

Warm regards,
Dominik Šuškevič
DP FILMS`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Official Invitation',
      heading: 'Welcome to the Team, {{name}}',
      bodyHtml: `
        <p style="margin:0 0 14px;">I am pleased to invite you to collaborate on our upcoming production as <strong>{{role}}</strong>.</p>
        <div style="padding:14px 16px;background-color:#F1F0EB;border-left:3px solid #113939;font-size:14px;">
          <strong>Included Collaboration Terms:</strong>
          <ul style="margin:8px 0 0 18px;padding:0;line-height:1.6;">
            <li>Guaranteed opening &amp; closing screen credits</li>
            <li>Festival accreditation &amp; IMDb attribution</li>
            <li>Signed collaboration deal memo</li>
            <li>Shared high-resolution cuts for your showreel</li>
          </ul>
        </div>
      `
    })
  },

  // Template 3D: Admin Reply — Polite Decline
  {
    id: 'rejected',
    name: '3D. Admin Reply — Polite Decline / Keep in Touch',
    category: 'General',
    subject: 'Update on your DP FILMS submission: {{name}}',
    text: `Hi {{name}},

Thank you for taking the time to share your work for {{role}} with DP FILMS.

For this particular production we cannot move forward together right now, though I appreciate your interest and wish you every success with upcoming creative projects.

Best regards,
Dominik Šuškevič
DP FILMS`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Submission Update',
      heading: 'Thank you for sharing your work, {{name}}',
      bodyHtml: `
        <p style="margin:0 0 14px;">Thank you very much for reaching out as <strong>{{role}}</strong>.</p>
        <p style="margin:0 0 14px;">For the specific needs and schedule of our current short film, we are unable to offer a collaboration slot right now. Thank you for connecting, and I wish you every success in your upcoming projects.</p>
      `
    })
  },

  // Template 4: Password Reset
  {
    id: 'password_reset',
    name: '4. Password Reset / Account Security',
    category: 'General',
    ...buildPasswordResetMail({ email: '{{email}}', code: '{{code}}' })
  },

  // Category Variant: Film Idea
  {
    id: 'variant_film_idea',
    name: 'Variant — Film Idea Feedback',
    category: 'Film Idea',
    subject: 'Thoughts on your film idea: {{name}} — DP FILMS',
    text: `Hi {{name}},

Thank you for pitching your short film idea to DP FILMS.

I would love to learn two quick details:
1. Envisioned runtime (in minutes)?
2. Key locations required?

Warm regards,
Dominik Šuškevič`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Film Concept Review',
      heading: 'Feedback on your film concept, {{name}}',
      bodyHtml: `
        <p style="margin:0 0 14px;">Thank you for sharing your story concept with DP FILMS.</p>
        <div style="padding:14px 16px;background-color:#F1F0EB;border-left:3px solid #113939;font-size:14px;">
          To help review production feasibility:
          <ol style="margin:8px 0 0 18px;padding:0;line-height:1.6;">
            <li>What is the approximate target runtime?</li>
            <li>What primary locations are envisioned?</li>
          </ol>
        </div>
      `
    })
  },

  // Category Variant: Screenplay
  {
    id: 'variant_screenplay',
    name: 'Variant — Screenplay Review',
    category: 'Screenplay',
    subject: 'Screenplay review: {{name}} — DP FILMS',
    text: `Hi {{name}},

Thank you for submitting your screenplay to DP FILMS. Your author copyright remains 100% yours. I am reading through the pages and will respond with thoughts shortly.

Best regards,
Dominik Šuškevič`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Script Coverage',
      heading: 'Screenplay Review in Progress, {{name}}',
      bodyHtml: `
        <p style="margin:0 0 14px;">Thank you for submitting your screenplay. Your author copyright and ownership remain 100% yours at all stages.</p>
        <p style="margin:0;">I am reading the pages carefully with focus on visual rhythm and production feasibility and will follow up shortly.</p>
      `
    })
  },

  // Category Variant: Commercial
  {
    id: 'variant_commercial',
    name: 'Variant — Commercial / Videography',
    category: 'Commercial/Videography Collaboration',
    subject: 'Videography & Production Collaboration: {{name}} — DP FILMS',
    text: `Hi {{name}},

Thank you for your cinematography & videography inquiry. Let's discuss scope, visual direction, and upcoming dates.

Best regards,
Dominik Šuškevič
${CONTACT_PUBLIC_EMAIL}`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Videography Inquiry',
      heading: 'Videography Collaboration, {{name}}',
      bodyHtml: `
        <p style="margin:0 0 14px;">Thank you for reaching out regarding a cinematography or videography commission.</p>
        <p style="margin:0;">Please share your target dates and creative scope so we can schedule a brief production call.</p>
      `
    })
  },

  // Category Variant: Other
  {
    id: 'variant_other',
    name: 'Variant — Other Inquiry',
    category: 'Other',
    subject: 'Regarding your inquiry: {{name}} — DP FILMS',
    text: `Hi {{name}},

Thank you for reaching out regarding {{proposalType}}. I have received your message and will reply shortly.

Best regards,
Dominik Šuškevič`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Creative Inquiry',
      heading: 'Creative Inquiry Received, {{name}}',
      bodyHtml: `
        <p style="margin:0 0 14px;">Thank you for reaching out regarding <strong>{{proposalType}}</strong>.</p>
        <p style="margin:0;">I have received your note and will respond shortly.</p>
      `
    })
  }
];

export function renderHandlebars(str, data) {
  if (!str) return '';
  return str.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
    return data[key] !== undefined && data[key] !== null ? String(data[key]) : '';
  });
}
