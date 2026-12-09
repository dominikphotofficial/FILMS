// Phase 0 Security Rules Verification Spec (Emulator / Rules Unit Test Suite)
// Covers the 12 "Dirty Dozen" adversarial payloads against firestore.rules.

export const DIRTY_DOZEN_CASES = [
  {
    name: '01. Unverified Admin Email Spoof',
    auth: { uid: 'spoof', token: { email: 'director@dominikphotofficial.lt', email_verified: false } },
    op: 'write',
    path: 'films/test-film',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '02. Unauthorized Non-Admin Reads Submissions',
    auth: { uid: 'other', token: { email: 'user@gmail.com', email_verified: true } },
    op: 'list',
    path: 'submissions',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '03. Shadow Field & Status Bypass on Submission',
    auth: null,
    op: 'create',
    path: 'submissions/sub_dirty_3',
    payload: { name: 'Eve', handle: 'e@x.lt', contact: 'Email: e@x.lt', message: 'Hi', status: 'accepted', isAdmin: true },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '04. Forged Client Timestamp on Submission',
    auth: null,
    op: 'create',
    path: 'submissions/sub_dirty_4',
    payload: { name: 'Eve', handle: 'e@x.lt', contact: 'Email: e@x.lt', message: 'Hi', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '05. Path Variable ID Poisoning',
    auth: null,
    op: 'create',
    path: `submissions/${'a'.repeat(200)}`,
    payload: { name: 'Eve', handle: 'e@x.lt', contact: 'Email: e@x.lt', message: 'Hi' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '06. Message Payload Size Exhaustion',
    auth: null,
    op: 'create',
    path: 'submissions/sub_dirty_6',
    payload: { name: 'Eve', handle: 'e@x.lt', contact: 'Email: e@x.lt', message: 'x'.repeat(9000) },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '07. Unauthorized Third-Party Email Relay',
    auth: null,
    op: 'create',
    path: 'mail/mail_dirty_7',
    payload: { to: ['spam@victim.org'], submissionId: 'sub_1', applicantName: 'A', applicantContact: 'B', applicantMessage: 'C', message: { subject: 'S', text: 'T', html: 'H' } },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '08. Public Template Injection in Mail Queue',
    auth: null,
    op: 'create',
    path: 'mail/mail_dirty_8',
    payload: { to: ['info@dominikphotofficial.lt'], template: { name: 'accepted' }, submissionId: 'sub_1', applicantName: 'A', applicantContact: 'B', applicantMessage: 'C', message: { subject: 'S', text: 'T', html: 'H' } },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '09. Non-Atomic Orphan Mail Write',
    auth: null,
    op: 'create',
    path: 'mail/mail_dirty_9',
    payload: { to: ['info@dominikphotofficial.lt'], submissionId: 'non_existent_sub', applicantName: 'A', applicantContact: 'B', applicantMessage: 'C', message: { subject: 'S', text: 'T', html: 'H' } },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '10. Unauthenticated List of Unpublished Draft Films',
    auth: null,
    op: 'list',
    path: 'films',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '11. Non-Admin Read on Team PII Directory',
    auth: { uid: 'guest', token: { email: 'guest@example.com', email_verified: true } },
    op: 'list',
    path: 'team',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '12. Oversized Film Stills Array Beyond Max Bound',
    auth: { uid: 'admin', token: { email: 'dominikphotofficial.lt@gmail.com', email_verified: true } },
    op: 'create',
    path: 'films/test-film',
    payload: { slug: 'test-film', index: '99', title: 'Test', year: '2026', roleEn: 'DOP', roleLt: 'DOP', published: true, stills: new Array(20).fill({ url: 'x' }) },
    expected: 'PERMISSION_DENIED'
  }
];
