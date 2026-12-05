# PratibhaScan — Phase 10: Sports Partnerships, Talent Discovery & Institutional Adoption Report

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`  
**Live Reference:** https://pratibhascan-web.vercel.app/

---

## 1. Initial Feasibility Audit

Inspected `docs/PHASE_9_ACADEMY_INSTITUTION_ECOSYSTEM_REPORT.md`, `supabase/migrations/20261112000000_initial_schema.sql`, `AthleteView.tsx`, `AcademyView.tsx`, and `InstitutionView.tsx`:

- **Reusable Existing Capabilities:**
  - `athletes`, `academies`, `institutions`, `athlete_affiliations`, `assessment_sessions`, `assessment_results`, and `evaluator_authorizations` (scoped evaluator/coach authorizations per Academy or Institution).
  - Role-isolated dashboards (`/dashboard/athlete`, `/dashboard/academy`, `/dashboard/institution`) and `ProtectedRoute` enforcement.
- **Requires New Backend Schema & RLS (Proposed, Not Applied):**
  - Cross-organisation opt-in Talent Discovery (`athletes.discovery_opt_in`, default `false`)
  - Opportunity Publishing (`opportunities` table, restricted to `verified = true` organisations)
  - Opportunity Applications (`opportunity_applications` table with consent-gated report sharing)
  - Organisation Shortlisting (`talent_shortlists` table)
  - In-App Notifications (`notifications` table)
  - Scoped Coach / Scout authorizations (`evaluator_authorizations.access_scope`)

---

## 2. Athlete Profile Capabilities Implemented

- Added **Record Provenance & Discovery Visibility** section in `src/features/athlete/AthleteView.tsx` distinguishing:
  1. **Self-Reported:** Biometrics (height, weight, wingspan), primary/secondary sport, and contact details entered by the athlete.
  2. **Organisation-Verified:** Multi-trial physical test results conducted and signed off by an authorized evaluator at an affiliated organisation.
  3. **Assistive AI Indicator:** Pose Studio landmark and squat metrics explicitly labeled as assistive indicators — not official competition results or certifications.
  4. **Discovery Visibility:** Explicitly defaults to `Private (Opt-Out Default)`.

---

## 3. Talent Discovery, 4. Opportunity Management & 5. Application Workflows (Proposed Architecture)

Because these workflows require new Supabase tables and RLS policies (and per Phase 10 rules we must not apply unapproved migrations or invent fake partnerships/opportunities), we prepared a complete, owner-reviewable SQL migration and RLS specification in:
- `supabase/proposed/20261205_phase10_discovery_opportunities_proposal.sql`

**Key Design Guarantees:**
- **Opt-In Discovery:** `athletes.discovery_opt_in` defaults to `FALSE`; minors (`< 18`) remain excluded from discovery until guardian consent rules are legally approved.
- **Verified Opportunity Publishing:** Only `academies` and `institutions` with `verified = TRUE` can insert rows into `opportunities`.
- **Consent-Gated Applications:** Submitting an `opportunity_applications` row does NOT automatically grant access to private documents; sharing verified assessments requires `share_verified_assessments = TRUE`.
- **Zero Fake Rankings:** No single AI score is presented as a definitive measure of sporting talent.

---

## 6. Organisation Verification

- Existing `academies.verified` and `institutions.verified` boolean flags in Supabase control the `Verified Center` / `Verified Institution` badges in `AcademyView.tsx` and `InstitutionView.tsx`.
- Unverified organisations cannot display a verified badge or publish opportunities under the proposed `opportunities_insert_verified_org` RLS policy.

---

## 7. Coach & Talent Scout Role Proposal

- **Audit Result:** Adding separate top-level `coach` and `scout` roles to `user_profiles.role` is **not** immediately necessary because `public.evaluator_authorizations` already scopes staff per `academy_id` or `institution_id` with `status` (`active` / `revoked`) and `is_authorized_evaluator()`.
- **Proposed Extension:** Add `access_scope TEXT NOT NULL DEFAULT 'evaluator' CHECK (access_scope IN ('evaluator', 'coach', 'scout'))` to `evaluator_authorizations`:
  - **Evaluator / Coach:** Can conduct and verify multi-trial assessments for active affiliated athletes of their organisation; cannot self-verify own sessions (two-person rule).
  - **Talent Scout:** Read-only access to `discovery_opt_in = TRUE` athlete summaries and `talent_shortlists` for their organisation; cannot modify assessment results, cannot access private Vault documents, and cannot message minors directly.
  - **Revocation:** Organisation owner can revoke `evaluator_authorizations.status` immediately; all actions remain auditable via `created_by` / `evaluator_id`.

---

## 8. Consent, Trust, Safety & Privacy Safeguards

- Default opt-out (`discovery_opt_in = FALSE`).
- No public messaging between unknown adults and minors.
- Private contact details and documents are excluded from discovery summaries.
- Bulk scraping/downloading is not exposed to unauthenticated or unauthorized users.
- Minor discovery & communication workflows remain gated on formal legal/owner approval of guardian consent rules.

---

## 9. Backend Changes Proposed (Not Applied)

- Proposed SQL migration with rollback SQL: `supabase/proposed/20261205_phase10_discovery_opportunities_proposal.sql`.
- **No production or local migrations were applied.**

---

## 10. Files Modified & Added

- **Modified:** `src/features/athlete/AthleteView.tsx` (Record Provenance & Discovery Visibility section)
- **Added:**
  - `supabase/proposed/20261205_phase10_discovery_opportunities_proposal.sql`
  - `docs/PHASE_10_TALENT_DISCOVERY_PARTNERSHIPS_REPORT.md`

---

## 11. Test Results (After Final Edit)

- **Vitest (`npm test`):** `20` files, `244/244` tests passed.
- **ESLint (`npm run lint`):** Passed (`0` errors).
- **TypeScript & Production Build (`npm run build`):** Passed (`tsc -b && vite build`, `0` chunk warnings).
- **Playwright E2E (`seo-accessibility`, `landing-redesign`, `auth-onboarding`, `pose-detection`):** `57/57` passed across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`).

---

## 12. Remaining Limitations & 13. Recommended Next Phase

- **Incomplete (Awaiting Owner Approval):**
  1. Approval of `supabase/proposed/20261205_phase10_discovery_opportunities_proposal.sql` (including minor/guardian consent legal sign-off).
  2. Building the live Discovery Directory, Opportunity Board, Application Tracker, and Notification Center UI wired to those approved tables.
- **Recommended Next Step:** Owner reviews and approves the Phase 10 SQL migration + legal consent rules, after which the live Discovery & Opportunities UI can be enabled.
