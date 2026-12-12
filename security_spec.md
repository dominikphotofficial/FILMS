# DP FILMS — Firestore & Storage Security Specification

## 1. Data Invariants
1. **Strict Single-Owner Admin Gate:** Only the verified owner Google account (`request.auth.token.email_verified == true` and `request.auth.token.email == 'dominikphotofficial.lt@gmail.com'`), additionally locked to the pinned UID inside `/adminConfig/owner` once activated, may write CMS data (`films`, `projects`, `siteContent`, `mailTemplates`, `team`, `adminConfig`) or read private PII (`submissions`, `mail`, `team`). Domain wildcards (`*@dominikphotofficial.lt`) are explicitly disabled.
2. **No Shadow Fields:** Every document write across all collections validates exact allowed keys (`hasOnly`) and required keys (`hasAll`) plus strict string/list length bounds.
3. **Public Submission Integrity:** Public visitors can only `create` a `submissions/{id}` document with `status == 'new'` (or omitted), `fileUrl == null`, and `createdAt == request.time`. They cannot read, list, update, or delete any submission.
4. **Email Queue Isolation:** Public visitors can only atomically `create` `mail/{id}` documents linked via `existsAfter`/`getAfter` to a newly created `submissions/{submissionId}`:
   - An admin alert directed strictly to `['info@dominikphotofficial.lt']` without `template` injection.
   - A visitor confirmation (`notificationKind == 'visitor_confirmation'`) ONLY when the linked submission has `contactType == 'Email'` and `to == [submission.handle]`.
5. **Published CMS Filtering:** Unauthenticated visitors can only `get` or `list` `films` and `projects` where `published == true`. Drafts (`published == false`) are strictly restricted to Admins.
6. **PII Isolation:** `team/{memberId}` (collaborator emails) and `submissions/{submissionId}` (applicant contact handles) are completely unreadable to non-admins.
7. **Temporal Integrity:** Server-validated `request.time` is required for `createdAt` on public submissions/mail and `updatedAt` on CMS writes.

## 2. Adversarial Payloads Covered by `firestore.rules.test.ts`
1. **Unverified Admin Email Spoof:** Auth token `{ email: 'dominikphotofficial.lt@gmail.com', email_verified: false }` attempts to write `/films/test-film` -> **DENIED**.
2. **Domain Wildcard / Foreign Account Bypass:** Auth token `{ email: 'other@dominikphotofficial.lt', email_verified: true }` or `{ email: 'user@gmail.com', email_verified: true }` attempts to read `/submissions` -> **DENIED**.
3. **Shadow Field Injection on Submission:** Public POST to `/submissions/sub_1` includes `{ ..., isAdmin: true, status: 'accepted' }` -> **DENIED**.
4. **Client Timestamp Forgery:** Public POST to `/submissions/sub_1` sets `createdAt` to a client timestamp instead of `request.time` -> **DENIED**.
5. **ID Poisoning:** Public POST to `/submissions/` uses a 200+ char ID or invalid characters `../admin` -> **DENIED**.
6. **Value Exhaustion:** Public POST sends a 9000-byte `message` exceeding `8000` bytes -> **DENIED**.
7. **Orphan Third-Party Email Relay:** Public POST to `/mail/m1` attempts to send spam to `['spam@victim.org']` without matching `getAfter` email submission -> **DENIED**.
8. **Template Injection by Public:** Public POST to `/mail/m1` includes `template: { name: 'accepted' }` -> **DENIED**.
9. **Non-Atomic Mail Write:** Public POST to `/mail/m1` references non-existent `submissionId: 'non_existent_sub'` -> **DENIED**.
10. **Draft Film Leak via Query:** Unauthenticated client queries `/films` without filtering `where('published', '==', true)` -> **DENIED**.
11. **PII Leak on Team Directory:** Unauthenticated or non-admin user attempts `get` or `list` on `/team` -> **DENIED**.
12. **CMS Array Exhaustion:** Client attempts to attach 20 stills (`> 12`) to `/films/test-film` -> **DENIED**.
