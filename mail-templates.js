// ==========================================================================
// Dominik Šuškevič — Branded Email Templates for Blaze Trigger Email
// Collection in Firestore: "mailTemplates" & queue collection: "mail"
// Supports 4 languages (EN / LT / FR / PL). No legacy brand line.
// ==========================================================================

export const EMAIL_LOGO_URL = 'https://films.dominikphotofficial.lt/assets/dp-films-logo.png?v=4';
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

const EMAIL_LOCALE = {
  en: {
    footer: 'Dominik Šuškevič · Kaunas, Lithuania · films.dominikphotofficial.lt',
    filmoUrl: `${SITE_PUBLIC_URL}/en/filmography`,
    ctaFilmo: 'View Filmography',
    confirmEyebrow: 'Message Confirmation',
    confirmSubject: (name) => `Message received: ${name} — Dominik Šuškevič`,
    confirmHeading: (sName) => `Thank you for writing, ${sName}`,
    confirmGreeting: (name) => `Hi ${name},`,
    confirmIntro: (type, role, country) => `Thank you for getting in touch (${type} · ${role}${country ? `, ${country}` : ''}).`,
    confirmBody: 'I have received your message and will reply within 48 hours.',
    confirmRef: 'Reference ID',
    confirmSignoff: 'Best regards,',
    resetEyebrow: 'Account Security',
    resetSubject: 'Password Reset Request — Dominik Šuškevič Admin',
    resetHeading: 'Reset your password',
    resetBody: (sEmail) => `We received a request to reset the password for <strong>${sEmail}</strong>.`,
    resetCodeLabel: 'Verification code',
    resetIgnore: 'If you did not initiate this request, you can safely ignore this message.',
    resetCta: 'Reset Password',
    resetText: (email, url, code) => `Hello,\n\nWe received a request to reset the password for your account (${email}).\nReset link: ${url}\nVerification code: ${code}\n\nIf you did not request this change, you can safely ignore this email.\n\nDominik Šuškevič`
  },
  lt: {
    footer: 'Dominik Šuškevič · Kaunas, Lietuva · films.dominikphotofficial.lt',
    filmoUrl: `${SITE_PUBLIC_URL}/lt/filmografija`,
    ctaFilmo: 'Žiūrėti filmografiją',
    confirmEyebrow: 'Žinutės patvirtinimas',
    confirmSubject: (name) => `Žinutė gauta: ${name} — Dominik Šuškevič`,
    confirmHeading: (sName) => `Ačiū, kad parašėte, ${sName}`,
    confirmGreeting: (name) => `Sveiki, ${name},`,
    confirmIntro: (type, role, country) => `Ačiū, kad kreipėtės (${type} · ${role}${country ? `, ${country}` : ''}).`,
    confirmBody: 'Gavau jūsų žinutę ir atsakysiu per 48 valandas.',
    confirmRef: 'Kodas',
    confirmSignoff: 'Pagarbiai,',
    resetEyebrow: 'Paskyros saugumas',
    resetSubject: 'Slaptažodžio atkūrimas — Dominik Šuškevič Admin',
    resetHeading: 'Slaptažodžio atkūrimas',
    resetBody: (sEmail) => `Gavome prašymą atkurti paskyros <strong>${sEmail}</strong> slaptažodį.`,
    resetCodeLabel: 'Patvirtinimo kodas',
    resetIgnore: 'Jei šio veiksmo neatlikote, tiesiog ignoruokite šį laišką.',
    resetCta: 'Atkurti slaptažodį',
    resetText: (email, url, code) => `Sveiki,\n\nGavome prašymą atkurti paskyros (${email}) slaptažodį.\nNuoroda: ${url}\nKodas: ${code}\n\nJei šio prašymo nesiuntėte, tiesiog ignoruokite šį laišką.\n\nDominik Šuškevič`
  },
  fr: {
    footer: 'Dominik Šuškevič · Kaunas, Lituanie · films.dominikphotofficial.lt',
    filmoUrl: `${SITE_PUBLIC_URL}/fr/filmographie`,
    ctaFilmo: 'Voir la filmographie',
    confirmEyebrow: 'Confirmation du message',
    confirmSubject: (name) => `Message reçu : ${name} — Dominik Šuškevič`,
    confirmHeading: (sName) => `Merci pour votre message, ${sName}`,
    confirmGreeting: (name) => `Bonjour ${name},`,
    confirmIntro: (type, role, country) => `Merci de m’avoir écrit (${type} · ${role}${country ? `, ${country}` : ''}).`,
    confirmBody: 'J’ai bien reçu votre message et je vous répondrai sous 48 heures.',
    confirmRef: 'Référence',
    confirmSignoff: 'Cordialement,',
    resetEyebrow: 'Sécurité du compte',
    resetSubject: 'Réinitialisation du mot de passe — Dominik Šuškevič Admin',
    resetHeading: 'Réinitialiser votre mot de passe',
    resetBody: (sEmail) => `Nous avons reçu une demande de réinitialisation du mot de passe pour <strong>${sEmail}</strong>.`,
    resetCodeLabel: 'Code de vérification',
    resetIgnore: 'Si vous n’êtes pas à l’origine de cette demande, vous pouvez ignorer cet e-mail.',
    resetCta: 'Réinitialiser le mot de passe',
    resetText: (email, url, code) => `Bonjour,\n\nNous avons reçu une demande de réinitialisation du mot de passe pour votre compte (${email}).\nLien : ${url}\nCode : ${code}\n\nSi vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.\n\nDominik Šuškevič`
  },
  pl: {
    footer: 'Dominik Šuškevič · Kowno, Litwa · films.dominikphotofficial.lt',
    filmoUrl: `${SITE_PUBLIC_URL}/pl/filmografia`,
    ctaFilmo: 'Zobacz filmografię',
    confirmEyebrow: 'Potwierdzenie wiadomości',
    confirmSubject: (name) => `Otrzymano wiadomość: ${name} — Dominik Šuškevič`,
    confirmHeading: (sName) => `Dziękuję za wiadomość, ${sName}`,
    confirmGreeting: (name) => `Cześć ${name},`,
    confirmIntro: (type, role, country) => `Dziękuję za kontakt (${type} · ${role}${country ? `, ${country}` : ''}).`,
    confirmBody: 'Otrzymałem Twoją wiadomość i odpowiem w ciągu 48 godzin.',
    confirmRef: 'Numer zgłoszenia',
    confirmSignoff: 'Pozdrawiam,',
    resetEyebrow: 'Bezpieczeństwo konta',
    resetSubject: 'Resetowanie hasła — Dominik Šuškevič Admin',
    resetHeading: 'Zresetuj hasło',
    resetBody: (sEmail) => `Otrzymaliśmy prośbę o zresetowanie hasła dla konta <strong>${sEmail}</strong>.`,
    resetCodeLabel: 'Kod weryfikacyjny',
    resetIgnore: 'Jeśli to nie Ty wysłałeś tę prośbę, możesz zignorować tę wiadomość.',
    resetCta: 'Zresetuj hasło',
    resetText: (email, url, code) => `Cześć,\n\nOtrzymaliśmy prośbę o zresetowanie hasła dla Twojego konta (${email}).\nLink: ${url}\nKod: ${code}\n\nJeśli to nie Ty, zignoruj tę wiadomość.\n\nDominik Šuškevič`
  },
  ar: {
    dir: 'rtl',
    footer: 'Dominik Šuškevič · كاوناس، ليتوانيا · films.dominikphotofficial.lt',
    filmoUrl: `${SITE_PUBLIC_URL}/ar/filmography`,
    ctaFilmo: 'استعراض الأفلام',
    confirmEyebrow: 'تأكيد الاستلام',
    confirmSubject: (name) => `تم استلام رسالتك: ${name} — Dominik Šuškevič`,
    confirmHeading: (sName) => `شكرًا لتواصلك، ${sName}`,
    confirmGreeting: (name) => `مرحبًا ${name}،`,
    confirmIntro: (type, role, country) => `شكرًا لمراسلتك (${type} · ${role}${country ? `، ${country}` : ''}).`,
    confirmBody: 'تم استلام رسالتك أو طلبك بنجاح وسأرد عليك عبر البريد الإلكتروني بعد المراجعة.',
    confirmRef: 'رقم المرجع',
    confirmSignoff: 'مع أطيب التحيات،',
    resetEyebrow: 'أمان الحساب',
    resetSubject: 'إعادة تعيين كلمة المرور — Dominik Šuškevič Admin',
    resetHeading: 'إعادة تعيين كلمة المرور',
    resetBody: (sEmail) => `تلقينا طلبًا لإعادة تعيين كلمة المرور للحساب <strong>${sEmail}</strong>.`,
    resetCodeLabel: 'رمز التحقق',
    resetIgnore: 'إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة بأمان.',
    resetCta: 'إعادة تعيين كلمة المرور',
    resetText: (email, url, code) => `مرحبًا،\n\nتلقينا طلبًا لإعادة تعيين كلمة المرور لحسابك (${email}).\nالرابط: ${url}\nرمز التحقق: ${code}\n\nإذا لم تطلب هذا التغيير، يمكنك تجاهل هذه الرسالة.\n\nDominik Šuškevič`
  }
};

const getEmailLocale = (lang) => EMAIL_LOCALE[lang] || EMAIL_LOCALE.en;

export function wrapBrandedEmailHtml({
  eyebrow = 'Dominik Šuškevič',
  heading = '',
  bodyHtml = '',
  ctaLabel = '',
  ctaUrl = '',
  footerNote = '',
  lang = 'en',
  logoUrl = EMAIL_LOGO_URL
} = {}) {
  const safeLogo = escapeEmailHtml(logoUrl || EMAIL_LOGO_URL);
  const loc = getEmailLocale(lang);

  const isRtl = lang === 'ar' || loc.dir === 'rtl';
  const dirAttr = isRtl ? 'dir="rtl"' : 'dir="ltr"';
  const alignStyle = isRtl ? 'text-align:right;' : 'text-align:left;';
  const logoPad = isRtl ? 'padding-right:14px;' : 'padding-left:14px;';

  const ctaBlock = ctaLabel && ctaUrl
    ? `
      <tr>
        <td style="padding: 8px 28px 24px 28px;${alignStyle}">
          <a href="${escapeEmailHtml(ctaUrl)}"
             style="display:inline-block;padding:14px 24px;background-color:#113939;color:#F1F0EB;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;letter-spacing:${isRtl ? '0' : '0.08em'};text-transform:${isRtl ? 'none' : 'uppercase'};border:1px solid #113939;border-radius:0;">
            ${ctaLabel}
          </a>
        </td>
      </tr>
    `
    : '';

  return `
<div ${dirAttr} style="margin:0;padding:24px 12px;background-color:#F1F0EB;font-family:Arial,Helvetica,sans-serif;color:#111313;direction:${isRtl ? 'rtl' : 'ltr'};${alignStyle}">
  <table role="presentation" ${dirAttr} width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border:1px solid #111313;border-collapse:collapse;">
    <tr>
      <td style="background-color:#111313;padding:20px 28px;border-bottom:3px solid #113939;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
          <tr>
            <td style="vertical-align:middle;width:48px;">
              <div style="width:40px;height:40px;background-color:#FFFFFF;border:1px solid #D9DAD5;padding:3px;box-sizing:border-box;">
                <img src="${safeLogo}" alt="Dominik Šuškevič" width="32" height="32" style="display:block;width:32px;height:32px;object-fit:contain;border:0;">
              </div>
            </td>
            <td style="vertical-align:middle;${logoPad}${alignStyle}">
              <div style="font-size:16px;font-weight:800;letter-spacing:${isRtl ? '0' : '0.04em'};color:#F1F0EB;line-height:1;">Dominik Šuškevič</div>
              <div style="font-size:11px;letter-spacing:${isRtl ? '0' : '0.12em'};text-transform:${isRtl ? 'none' : 'uppercase'};color:#8CC7BF;margin-top:4px;">${eyebrow}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 28px 14px 28px;border-bottom:1px solid #D9DAD5;${alignStyle}">
        <h2 style="margin:0;font-size:22px;line-height:1.25;color:#111313;font-weight:800;letter-spacing:${isRtl ? '0' : '-0.02em'};">${heading}</h2>
      </td>
    </tr>
    <tr>
      <td style="padding:22px 28px;font-size:15px;line-height:1.68;color:#111313;${alignStyle}">
        ${bodyHtml}
      </td>
    </tr>
    ${ctaBlock}
    <tr>
      <td style="background-color:#113939;padding:18px 28px;color:#F1F0EB;font-size:12px;line-height:1.55;${alignStyle}">
        <div style="font-weight:700;letter-spacing:${isRtl ? '0' : '0.06em'};text-transform:${isRtl ? 'none' : 'uppercase'};color:#8CC7BF;margin-bottom:4px;">Dominik Šuškevič</div>
        <div style="color:#D9DAD5;">${footerNote || loc.footer}</div>
        <div style="margin-top:6px;direction:ltr;display:inline-block;">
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
// 1. Visitor Confirmation Email (EN / LT / FR / PL)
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
  const loc = getEmailLocale(lang);
  const sName = escapeEmailHtml(name);
  const sId = escapeEmailHtml(submissionId);

  const subject = loc.confirmSubject(name).slice(0, 250);

  const text = [
    loc.confirmGreeting(name),
    '',
    loc.confirmIntro(proposalType, role, country),
    loc.confirmBody,
    submissionId ? `${loc.confirmRef}: ${submissionId}` : '',
    '',
    loc.confirmSignoff,
    'Dominik Šuškevič',
    SITE_PUBLIC_URL,
    CONTACT_PUBLIC_EMAIL
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '')).join('\n').slice(0, 15000);

  const borderSide = lang === 'ar' ? 'border-right:3px solid #113939;' : 'border-left:3px solid #113939;';
  const bodyHtml = `
    <p style="margin:0 0 14px;">${escapeEmailHtml(loc.confirmGreeting(name))}</p>
    <p style="margin:0 0 14px;">${escapeEmailHtml(loc.confirmIntro(proposalType, role, country))}</p>
    <p style="margin:0 0 18px;">${escapeEmailHtml(loc.confirmBody)}</p>
    ${sId ? `<div style="padding:12px 16px;background-color:#F1F0EB;${borderSide}font-size:12px;color:#111313;"><strong>${escapeEmailHtml(loc.confirmRef)}:</strong> <span dir="ltr">${sId}</span></div>` : ''}
  `;

  const html = wrapBrandedEmailHtml({
    eyebrow: loc.confirmEyebrow,
    heading: loc.confirmHeading(sName),
    bodyHtml,
    ctaLabel: loc.ctaFilmo,
    ctaUrl: loc.filmoUrl,
    lang,
    logoUrl
  }).slice(0, 38000);

  return { subject, text, html };
}

// ==========================================================================
// 2. Admin Notification Email (-> info@dominikphotofficial.lt)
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

  const subject = `New message: ${name} (${role}, ${country})`.slice(0, 250);

  const text = [
    'NEW MESSAGE — films.dominikphotofficial.lt',
    '===========================================',
    `Submission ID: ${submissionId}`,
    `Full Name:     ${name}`,
    `Country:       ${country}`,
    `Role:          ${role} [${category}]`,
    `Topic:         ${type}`,
    `Contact Type:  ${contactType}`,
    `Handle/Email:  ${handle}`,
    `Language:      ${String(lang || 'en').toUpperCase()}`,
    `Submitted:     ${new Date().toUTCString()}`,
    attachmentText,
    '-------------------------------------------',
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
      <tr><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;color:#526160;font-size:13px;">Topic</td><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;font-size:14px;">${sType}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;color:#526160;font-size:13px;">Contact</td><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;font-size:14px;"><strong>${sContactType}:</strong> ${sHandle}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;color:#526160;font-size:13px;">Language / ID</td><td style="padding:8px 0;border-bottom:1px solid #D9DAD5;font-size:13px;">${escapeEmailHtml(String(lang || 'en').toUpperCase())} &middot; ${sId}</td></tr>
      ${attachmentHtml}
    </table>
    <div style="background-color:#F1F0EB;border-left:3px solid #113939;padding:16px;font-size:14px;line-height:1.6;white-space:pre-wrap;">${sMsg}</div>
  `;

  const html = wrapBrandedEmailHtml({
    eyebrow: 'New Message',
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
// 3. Branded Password Reset / Account Security Template (EN / LT / FR / PL)
// ==========================================================================
export function buildPasswordResetMail({
  email = '',
  resetUrl = `${SITE_PUBLIC_URL}/admin.html`,
  code = '{{code}}',
  lang = 'en',
  logoUrl = EMAIL_LOGO_URL
} = {}) {
  const loc = getEmailLocale(lang);
  const sEmail = escapeEmailHtml(email || '{{email}}');
  const sCode = escapeEmailHtml(code || '{{code}}');

  const bodyHtml = `
    <p style="margin:0 0 14px;">${loc.resetBody(sEmail)}</p>
    <div style="margin:18px 0;padding:14px 16px;background-color:#F1F0EB;border-left:3px solid #113939;font-size:13px;">
      <strong>${escapeEmailHtml(loc.resetCodeLabel)}:</strong> <span style="font-family:monospace;font-size:15px;">${sCode}</span>
    </div>
    <p style="margin:0;color:#526160;font-size:13px;">${escapeEmailHtml(loc.resetIgnore)}</p>
  `;

  const html = wrapBrandedEmailHtml({
    eyebrow: loc.resetEyebrow,
    heading: loc.resetHeading,
    bodyHtml,
    ctaLabel: loc.resetCta,
    ctaUrl: resetUrl,
    lang,
    logoUrl
  });

  return {
    subject: loc.resetSubject,
    text: loc.resetText(email || '{{email}}', resetUrl, code),
    html
  };
}

// ==========================================================================
// Seed Library for Firestore "mailTemplates" Collection
// ==========================================================================
export const defaultMailTemplates = [
  {
    id: 'received',
    name: '1. Visitor Confirmation (Received)',
    category: 'General',
    subject: 'Message received: {{name}} — Dominik Šuškevič',
    text: `Hi {{name}},\n\nThank you for getting in touch as {{role}} ({{country}}).\n\nI have received your message about {{proposalType}} and will reply within 48 hours.\n\nBest regards,\nDominik Šuškevič\n${SITE_PUBLIC_URL}\n${CONTACT_PUBLIC_EMAIL}`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Message Confirmation',
      heading: 'Thank you for writing, {{name}}',
      bodyHtml: `<p style="margin:0 0 14px;">I have received your message as <strong>{{role}}</strong> from <strong>{{country}}</strong> about <strong>{{proposalType}}</strong>.</p><p style="margin:0;">I will reply within 48 hours.</p>`,
      ctaLabel: 'View Filmography',
      ctaUrl: `${SITE_PUBLIC_URL}/en/filmography`
    })
  },
  {
    id: 'admin_alert',
    name: '2. Admin Notification (New Message)',
    category: 'General',
    subject: 'New message: {{name}} ({{role}}, {{country}})',
    text: `NEW MESSAGE\nFull Name: {{name}}\nCountry: {{country}}\nRole: {{role}}\nTopic: {{proposalType}}\nMessage: {{message}}`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'New Message',
      heading: '{{name}} — {{role}} ({{country}})',
      bodyHtml: `<p style="margin:0 0 14px;"><strong>Topic:</strong> {{proposalType}}</p><div style="padding:16px;background-color:#F1F0EB;border-left:3px solid #113939;white-space:pre-wrap;">{{message}}</div>`,
      ctaLabel: 'Open Admin Portal',
      ctaUrl: `${SITE_PUBLIC_URL}/admin.html`
    })
  },
  {
    id: 'in_talks',
    name: '3. Admin Reply — Introductory Call',
    category: 'General',
    subject: 'About your message: {{name}} — Dominik Šuškevič',
    text: `Hi {{name}},\n\nI read your message about {{role}}. Are you free for a short call in the coming days?\n\nBest regards,\nDominik Šuškevič\n${CONTACT_PUBLIC_EMAIL}`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Reply',
      heading: 'Let’s talk, {{name}}',
      bodyHtml: `<p style="margin:0 0 14px;">I read your message regarding <strong>{{role}}</strong>. Would you like to schedule a short call?</p><p style="margin:0;">Reply with your preferred times and time zone.</p>`
    })
  },
  {
    id: 'need_more_info',
    name: '3B. Admin Reply — Request Details',
    category: 'General',
    subject: 'Quick question about your message: {{name}}',
    text: `Hi {{name}},\n\nCould you share a link to a few examples of your work for {{role}}?\n\nBest regards,\nDominik Šuškevič`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Follow-up',
      heading: 'A quick question, {{name}}',
      bodyHtml: `<p style="margin:0;">Could you share a link to some recent work for <strong>{{role}}</strong>?</p>`
    })
  },
  {
    id: 'accepted',
    name: '3C. Admin Reply — Welcome',
    category: 'General',
    subject: 'Working together: {{name}} — Dominik Šuškevič',
    text: `Hi {{name}},\n\nI would like to work together on this project as {{role}}.\n\nBest regards,\nDominik Šuškevič`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Collaboration',
      heading: 'Working together, {{name}}',
      bodyHtml: `<p style="margin:0;">I would like to collaborate with you as <strong>{{role}}</strong>. I will send over the next details shortly.</p>`
    })
  },
  {
    id: 'rejected',
    name: '3D. Admin Reply — Polite Decline',
    category: 'General',
    subject: 'Update on your message: {{name}}',
    text: `Hi {{name}},\n\nThank you for reaching out as {{role}}. I cannot take this on right now, though I appreciate you writing.\n\nBest regards,\nDominik Šuškevič`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Update',
      heading: 'Thank you for writing, {{name}}',
      bodyHtml: `<p style="margin:0;">Thank you for reaching out as <strong>{{role}}</strong>. I cannot take this on right now, and I wish you the best with your next project.</p>`
    })
  },
  {
    id: 'password_reset',
    name: '4. Password Reset / Account Security',
    category: 'General',
    ...buildPasswordResetMail({ email: '{{email}}', code: '{{code}}' })
  },
  {
    id: 'variant_film_idea',
    name: 'Variant — Film Idea Feedback',
    category: 'Film Idea',
    subject: 'About your film idea: {{name}}',
    text: `Hi {{name}},\n\nThanks for sending your idea. Two quick questions: what is the approximate length, and which locations do you have in mind?\n\nBest regards,\nDominik Šuškevič`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Film Idea',
      heading: 'About your idea, {{name}}',
      bodyHtml: `<p style="margin:0;">Thanks for writing. What is the approximate length, and which locations do you have in mind?</p>`
    })
  },
  {
    id: 'variant_screenplay',
    name: 'Variant — Screenplay Review',
    category: 'Screenplay',
    subject: 'Script received: {{name}}',
    text: `Hi {{name}},\n\nThank you for sharing your script. Your copyright stays yours. I will read it and reply shortly.\n\nBest regards,\nDominik Šuškevič`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Screenplay',
      heading: 'Script received, {{name}}',
      bodyHtml: `<p style="margin:0;">Thank you for sharing your script. Your copyright stays yours. I will read it and reply shortly.</p>`
    })
  },
  {
    id: 'variant_commercial',
    name: 'Variant — Commission / Video',
    category: 'Commercial/Videography Collaboration',
    subject: 'Video inquiry: {{name}}',
    text: `Hi {{name}},\n\nThanks for writing about a video project. Please share your dates and brief scope.\n\nBest regards,\nDominik Šuškevič\n${CONTACT_PUBLIC_EMAIL}`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Video Inquiry',
      heading: 'Video inquiry, {{name}}',
      bodyHtml: `<p style="margin:0;">Please share your target dates and a short description of the project.</p>`
    })
  },
  {
    id: 'variant_other',
    name: 'Variant — Other Inquiry',
    category: 'Other',
    subject: 'Your message: {{name}}',
    text: `Hi {{name}},\n\nI received your message regarding {{proposalType}} and will reply shortly.\n\nBest regards,\nDominik Šuškevič`,
    html: wrapBrandedEmailHtml({
      eyebrow: 'Message',
      heading: 'Message received, {{name}}',
      bodyHtml: `<p style="margin:0;">I received your message regarding <strong>{{proposalType}}</strong> and will reply shortly.</p>`
    })
  }
];

export function renderHandlebars(str, data) {
  if (!str) return '';
  return str.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
    return data[key] !== undefined && data[key] !== null ? String(data[key]) : '';
  });
}
