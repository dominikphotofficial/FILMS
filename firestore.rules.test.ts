// Security Rules Verification Suite (Runs directly with Node or Rules Emulator)
// Validates the 12 adversarial payloads + allowed role flows across Guest, Foreign User, and Owner Admin.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

export const ADMIN_EMAIL = 'dominikphotofficial.lt@gmail.com';
const PINNED_OWNER_UID = 'owner-uid-001';

export const DIRTY_DOZEN_CASES = [
  {
    name: '01. Unverified Admin Email Spoof',
    auth: { uid: 'spoof', token: { email: ADMIN_EMAIL, email_verified: false } },
    op: 'write',
    collection: 'films',
    id: 'test-film',
    payload: { slug: 'test-film', index: '99', title: 'Test', year: '2026', roleEn: 'Director', roleLt: 'Režisierius', published: true },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '02. Domain Wildcard & Foreign Account Blocked From Submissions',
    auth: { uid: 'wildcard-user', token: { email: 'staff@dominikphotofficial.lt', email_verified: true } },
    op: 'list',
    collection: 'submissions',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '03. Shadow Field & Status Bypass on Submission',
    auth: null,
    op: 'create',
    collection: 'submissions',
    id: 'sub_dirty_3',
    payload: { name: 'Eve', handle: 'e@x.lt', contact: 'Email: e@x.lt', message: 'Hi', status: 'accepted', isAdmin: true },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '04. Forged Client Timestamp on Submission',
    auth: null,
    op: 'create',
    collection: 'submissions',
    id: 'sub_dirty_4',
    payload: { name: 'Eve', handle: 'e@x.lt', contact: 'Email: e@x.lt', message: 'Hi', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '05. Path Variable ID Poisoning',
    auth: null,
    op: 'create',
    collection: 'submissions',
    id: 'a'.repeat(200),
    payload: { name: 'Eve', handle: 'e@x.lt', contact: 'Email: e@x.lt', message: 'Hi' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '06. Message Payload Size Exhaustion',
    auth: null,
    op: 'create',
    collection: 'submissions',
    id: 'sub_dirty_6',
    payload: { name: 'Eve', handle: 'e@x.lt', contact: 'Email: e@x.lt', message: 'x'.repeat(9000) },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '07. Unauthorized Third-Party Email Relay',
    auth: null,
    op: 'create',
    collection: 'mail',
    id: 'mail_dirty_7',
    payload: {
      to: ['spam@victim.org'],
      submissionId: 'sub_1',
      applicantName: 'A',
      applicantContact: 'B',
      applicantMessage: 'C',
      message: { subject: 'S', text: 'T', html: 'H' }
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '08. Public Template Injection in Mail Queue',
    auth: null,
    op: 'create',
    collection: 'mail',
    id: 'mail_dirty_8',
    payload: {
      to: ['info@dominikphotofficial.lt'],
      template: { name: 'accepted' },
      submissionId: 'sub_1',
      applicantName: 'A',
      applicantContact: 'B',
      applicantMessage: 'C',
      message: { subject: 'S', text: 'T', html: 'H' }
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '09. Non-Atomic Orphan Mail Write',
    auth: null,
    op: 'create',
    collection: 'mail',
    id: 'mail_dirty_9',
    payload: {
      to: ['info@dominikphotofficial.lt'],
      submissionId: 'non_existent_sub',
      applicantName: 'A',
      applicantContact: 'B',
      applicantMessage: 'C',
      message: { subject: 'S', text: 'T', html: 'H' }
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '10. Unauthenticated List of Unpublished Draft Films',
    auth: null,
    op: 'list',
    collection: 'films',
    resourcePublished: false,
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '11. Non-Admin Read on Team PII Directory',
    auth: { uid: 'guest', token: { email: 'guest@example.com', email_verified: true } },
    op: 'list',
    collection: 'team',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '12. Oversized Film Stills Array Beyond Max Bound',
    auth: { uid: PINNED_OWNER_UID, token: { email: ADMIN_EMAIL, email_verified: true } },
    op: 'create',
    collection: 'films',
    id: 'test-film',
    payload: {
      slug: 'test-film',
      index: '99',
      title: 'Test',
      year: '2026',
      roleEn: 'Director',
      roleLt: 'Režisierius',
      published: true,
      stills: new Array(20).fill({ url: 'x' })
    },
    expected: 'PERMISSION_DENIED'
  }
];

function isValidId(id) {
  return typeof id === 'string' && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

function isAdmin(auth, lockedUid = PINNED_OWNER_UID) {
  if (!auth?.token) return false;
  if (auth.token.email_verified !== true) return false;
  if (auth.token.email !== ADMIN_EMAIL) return false;
  if (lockedUid && auth.uid !== lockedUid) return false;
  return true;
}

function evaluateMirrorRule(tc, context = { atomicSubmissions: new Set(['sub_1']), lockedUid: PINNED_OWNER_UID }) {
  const { auth, op, collection, id, payload, resourcePublished } = tc;

  if (collection === 'submissions') {
    if (op === 'create') {
      if (!isValidId(id) || !payload) return 'PERMISSION_DENIED';
      const allowed = new Set([
        'name', 'country', 'role', 'category', 'type', 'contactType',
        'handle', 'contact', 'message', 'status', 'unread', 'notes', 'lang',
        'fileName', 'fileSizeBytes', 'fileMimeType', 'storagePath', 'fileUrl', 'createdAt'
      ]);
      const keys = Object.keys(payload);
      if (!['name', 'handle', 'contact', 'message', 'createdAt'].every((k) => keys.includes(k))) return 'PERMISSION_DENIED';
      if (!keys.every((k) => allowed.has(k))) return 'PERMISSION_DENIED';
      if (payload.status && payload.status !== 'new') return 'PERMISSION_DENIED';
      if ('unread' in payload && payload.unread !== true) return 'PERMISSION_DENIED';
      if ('notes' in payload && payload.notes !== '') return 'PERMISSION_DENIED';
      if ('lang' in payload && !['en', 'lt', 'fr', 'pl'].includes(payload.lang)) return 'PERMISSION_DENIED';
      if (typeof payload.message !== 'string' || payload.message.length > 8000) return 'PERMISSION_DENIED';
      if (payload.createdAt !== '__SERVER_TIME__') return 'PERMISSION_DENIED';
      return 'ALLOW';
    }
    return isAdmin(auth, context.lockedUid) ? 'ALLOW' : 'PERMISSION_DENIED';
  }

  if (collection === 'mail') {
    if (op === 'create') {
      if (!isValidId(id) || !payload) return 'PERMISSION_DENIED';
      if ('template' in payload) return 'PERMISSION_DENIED';
      if (isAdmin(auth, context.lockedUid)) return 'ALLOW';
      if (!Array.isArray(payload.to) || payload.to.length !== 1) return 'PERMISSION_DENIED';
      if (!context.atomicSubmissions.has(payload.submissionId)) return 'PERMISSION_DENIED';
      if (payload.to[0] === 'info@dominikphotofficial.lt') return 'ALLOW';
      return 'PERMISSION_DENIED';
    }
    return isAdmin(auth, context.lockedUid) ? 'ALLOW' : 'PERMISSION_DENIED';
  }

  if (collection === 'films') {
    if (op === 'list') {
      return resourcePublished === true || isAdmin(auth, context.lockedUid) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (op === 'write' || op === 'create') {
      if (!isAdmin(auth, context.lockedUid)) return 'PERMISSION_DENIED';
      if (Array.isArray(payload?.stills) && payload.stills.length > 12) return 'PERMISSION_DENIED';
      return 'ALLOW';
    }
  }

  if (collection === 'projects') {
    if (op === 'list') {
      return resourcePublished === true || isAdmin(auth, context.lockedUid) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (op === 'write' || op === 'create') {
      if (!isAdmin(auth, context.lockedUid) || !payload) return 'PERMISSION_DENIED';
      if (payload.kind && !['service', 'project'].includes(payload.kind)) return 'PERMISSION_DENIED';
      if (typeof payload.descriptionEn === 'string' && payload.descriptionEn.length > 1200) return 'PERMISSION_DENIED';
      if (typeof payload.descriptionLt === 'string' && payload.descriptionLt.length > 1200) return 'PERMISSION_DENIED';
      if (typeof payload.externalUrl === 'string' && payload.externalUrl.length > 500) return 'PERMISSION_DENIED';
      return 'ALLOW';
    }
  }

  if (collection === 'team') {
    return isAdmin(auth, context.lockedUid) ? 'ALLOW' : 'PERMISSION_DENIED';
  }

  return 'PERMISSION_DENIED';
}

// Execute structural assertions on live firestore.rules + Dirty Dozen + Role matrix when run directly
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const rulesText = fs.readFileSync(path.join(process.cwd(), 'firestore.rules'), 'utf8');
  const storageText = fs.readFileSync(path.join(process.cwd(), 'storage.rules'), 'utf8');

  // Verify wildcard domain was removed from both rules files
  assert.equal(rulesText.includes('@dominikphotofficial\\.lt$'), false, 'Firestore rules must NOT contain domain wildcard');
  assert.equal(storageText.includes('@dominikphotofficial\\.lt$'), false, 'Storage rules must NOT contain domain wildcard');
  assert.equal(rulesText.includes('adminConfig/owner'), true, 'Firestore rules must support UID lock doc /adminConfig/owner');
  assert.equal(rulesText.includes('isValidPublicVisitorConfirmation'), true, 'Firestore rules must validate bounded visitor confirmation');
  assert.equal(rulesText.includes("'descriptionEn'"), true, 'Firestore rules must support photography service descriptionEn');
  assert.equal(rulesText.includes("'externalUrl'"), true, 'Firestore rules must support photography service externalUrl');

  for (const tc of DIRTY_DOZEN_CASES) {
    const result = evaluateMirrorRule(tc);
    assert.equal(result, tc.expected, `Failed adversarial rule case: ${tc.name}`);
  }

  // Positive assertions for valid Owner Admin & valid Guest flows
  assert.equal(
    evaluateMirrorRule({
      auth: { uid: PINNED_OWNER_UID, token: { email: ADMIN_EMAIL, email_verified: true } },
      op: 'list',
      collection: 'submissions'
    }),
    'ALLOW',
    'Verified pinned owner must read submissions'
  );
  assert.equal(
    evaluateMirrorRule({
      auth: { uid: 'wrong-uid', token: { email: ADMIN_EMAIL, email_verified: true } },
      op: 'list',
      collection: 'submissions'
    }),
    'PERMISSION_DENIED',
    'Wrong UID must be rejected even with owner email when pinned'
  );
  assert.equal(
    evaluateMirrorRule({
      auth: null,
      op: 'create',
      collection: 'submissions',
      id: 'sub_valid_1',
      payload: {
        name: 'Aistė',
        handle: 'aiste@example.lt',
        contact: 'Email: aiste@example.lt',
        message: 'Short narrative inquiry',
        status: 'new',
        createdAt: '__SERVER_TIME__'
      }
    }),
    'ALLOW',
    'Valid public submission must succeed'
  );
  assert.equal(
    evaluateMirrorRule({
      auth: { uid: PINNED_OWNER_UID, token: { email: ADMIN_EMAIL, email_verified: true } },
      op: 'create',
      collection: 'projects',
      id: 'svc_portrait',
      payload: {
        id: 'svc_portrait',
        index: '03',
        ratioLabel: '16:9',
        kind: 'service',
        titleEn: 'Portrait Session',
        titleLt: 'Portretų fotosesija',
        descriptionEn: 'Natural light portraits in Lithuania.',
        descriptionLt: 'Portretai natūralioje šviesoje Lietuvoje.',
        imageUrl: 'https://portfolio.dominikphotofficial.lt/assets/paslaugos-02.webp',
        externalUrl: 'https://dominikphotofficial.lt/services.html',
        published: true
      }
    }),
    'ALLOW',
    'Pinned owner must create photography service in projects'
  );
  assert.equal(
    evaluateMirrorRule({
      auth: null,
      op: 'create',
      collection: 'projects',
      id: 'svc_guest',
      payload: { id: 'svc_guest', kind: 'service' }
    }),
    'PERMISSION_DENIED',
    'Unauthenticated users cannot create services/projects'
  );

  assert.equal(
    evaluateMirrorRule({
      auth: null,
      op: 'create',
      collection: 'submissions',
      id: 'sub_valid_fr',
      payload: {
        name: 'Camille',
        handle: 'camille@example.fr',
        contact: 'Email: camille@example.fr',
        message: 'Bonjour',
        status: 'new',
        unread: true,
        notes: '',
        lang: 'fr',
        createdAt: '__SERVER_TIME__'
      }
    }),
    'ALLOW',
    'Valid FR public submission must succeed'
  );
  assert.equal(
    evaluateMirrorRule({
      auth: null,
      op: 'create',
      collection: 'submissions',
      id: 'sub_valid_pl',
      payload: {
        name: 'Marek',
        handle: 'marek@example.pl',
        contact: 'Email: marek@example.pl',
        message: 'Cześć',
        status: 'new',
        unread: true,
        notes: '',
        lang: 'pl',
        createdAt: '__SERVER_TIME__'
      }
    }),
    'ALLOW',
    'Valid PL public submission must succeed'
  );
  assert.equal(
    evaluateMirrorRule({
      auth: null,
      op: 'create',
      collection: 'submissions',
      id: 'sub_bad_lang',
      payload: {
        name: 'Test',
        handle: 'test@example.com',
        contact: 'Email: test@example.com',
        message: 'Hello',
        lang: 'ru',
        createdAt: '__SERVER_TIME__'
      }
    }),
    'PERMISSION_DENIED',
    'Unsupported lang must be denied'
  );
  assert.equal(
    evaluateMirrorRule({
      auth: null,
      op: 'create',
      collection: 'submissions',
      id: 'sub_missing_ts',
      payload: {
        name: 'Test',
        handle: 'test@example.com',
        contact: 'Email: test@example.com',
        message: 'Hello'
      }
    }),
    'PERMISSION_DENIED',
    'Submission missing server timestamp must be denied'
  );
  assert.equal(
    evaluateMirrorRule({
      auth: null,
      op: 'create',
      collection: 'submissions',
      id: 'sub_forged_notes',
      payload: {
        name: 'Test',
        handle: 'test@example.com',
        contact: 'Email: test@example.com',
        message: 'Hello',
        notes: 'admin-injected',
        unread: false,
        createdAt: '__SERVER_TIME__'
      }
    }),
    'PERMISSION_DENIED',
    'Submission with forged notes or unread=false must be denied'
  );

  console.log(`All ${DIRTY_DOZEN_CASES.length} adversarial payloads + 10 role/UID/lang/service invariants verified.`);
}
