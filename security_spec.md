# DP FILMS — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Admin Gate:** Only verified Google accounts (`request.auth.token.email_verified == true`) matching `dominikphotofficial.lt@gmail.com` or `@dominikphotofficial.lt` may write CMS data (`films`, `projects`, `siteContent`, `mailTemplates`, `team`) or read private PII (`submissions`, `mail`, `team`).
2. **No Shadow Fields:** Every document write across all collections validates exact allowed keys (`hasOnly`) and required keys (`hasAll`) plus string length bounds.
3. **Public Submission Integrity:** Public visitors can only `create` a `submissions/{id}` document with `status == 'new'` (or omitted), `fileUrl == null`, and `createdAt == request.time`. They cannot read, list, update, or delete any submission.
4. **Email Queue Isolation:** Public visitors can only `create` a `mail/{id}` notification directed strictly to `['info@dominikphotofficial.lt']` without `template` injection, and only when the linked `submissionId` exists atomically (`existsAfter`).
5. **Published CMS Filtering:** Unauthenticated visitors can only `get` or `list` `films` and `projects` where `published == true`. Drafts (`published == false`) are strictly restricted to Admins.
6. **PII Isolation:** `team/{memberId}` (collaborator emails) and `submissions/{submissionId}` (applicant contact handles) are completely unreadable to non-admins.
7. **Temporal Integrity:** Server-validated `request.time` is required for `createdAt` on public submissions/mail and `updatedAt` on CMS writes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof:** Auth token `{ email: 'admin@dominikphotofficial.lt', email_verified: false }` attempts to write `/films/test-film` -> **DENIED**.
2. **Unauthorized Domain User:** Auth token `{ email: 'attacker@gmail.com', email_verified: true }` attempts to read `/submissions` -> **DENIED**.
3. **Shadow Field Injection on Submission:** Public POST to `/submissions/sub_1` includes `{ ..., isAdmin: true, status: 'accepted' }` -> **DENIED**.
4. **Client Timestamp Forgery:** Public POST to `/submissions/sub_1` sets `createdAt` to a client timestamp instead of `request.time` -> **DENIED**.
5. **ID Poisoning:** Public POST to `/submissions/` uses a 300-char ID or invalid characters `../admin` -> **DENIED**.
6. **Value Poisoning (1MB String):** Public POST sends a 1MB `message` string exceeding `8000` bytes -> **DENIED**.
7. **Orphan Mail Relay Abuse:** Public POST to `/mail/m1` attempts to send spam to `['victim@example.com']` -> **DENIED**.
8. **Template Injection by Public:** Public POST to `/mail/m1` includes `template: { name: 'accepted' }` -> **DENIED**.
9. **Non-Atomic Mail Write:** Public POST to `/mail/m1` references non-existent `submissionId: 'fake_id'` -> **DENIED**.
10. **Draft Film Leak via Query:** Unauthenticated client queries `/films` without filtering `where('published', '==', true)` -> **DENIED**.
11. **PII Leak on Team Directory:** Unauthenticated or non-admin user attempts `get` or `list` on `/team` -> **DENIED**.
12. **CMS Array Exhaustion:** Admin or spoofing client attempts to attach 50 stills or non-string/oversized fields to `/films/f1` -> **DENIED**.
