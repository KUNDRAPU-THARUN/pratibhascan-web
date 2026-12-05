# PratibhaScan — Phase 9: Academy & Institution Ecosystem Expansion Report

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`  
**Live Reference:** https://pratibhascan-web.vercel.app/

---

## 1. Initial Audit & 2. Existing Functionality

Inspected `src/features/academy/academyService.ts`, `src/features/academy/AcademyView.tsx`, `src/features/institution/institutionService.ts`, `src/features/institution/InstitutionView.tsx`, `src/features/athlete/athleteService.ts`, `src/features/athlete/AthleteView.tsx`, and `supabase/migrations/20261112000000_initial_schema.sql`:

- **Already Implemented:**
  - Role-isolated routes (`/dashboard/academy`, `/dashboard/institution`, `/dashboard/athlete`) enforced by `ProtectedRoute` and Supabase RLS.
  - `athlete_affiliations` table with RLS policies (`affiliations_select_involved`, `affiliations_insert_requester`, `affiliations_update_approver`).
  - Academy & Institution profile editing, roster search/filtering, inbound affiliation Approve/Reject, outbound invites/enrollment, and individual athlete/student detail inspection modals.
- **Gaps Identified:**
  1. Academy and Institution dashboards lacked an Assessment Coordination & Completion Summary card and live CSV report export.
  2. `AthleteView.tsx` displayed affiliation info in the hero card, but lacked an interactive **Organisation Access & Membership** section allowing athletes to accept/decline pending invitations or revoke an active organisation's access.

---

## 3. Academy Features Implemented (`src/features/academy/AcademyView.tsx`)

- Added **Academy Assessment Coordination & Reporting** (`src/components/dashboard/OrgAssessmentCoordinationCard.tsx`) displaying real cohort metrics computed from `roster`:
  - Completion Rate (`%` of active athletes with ≥1 recorded assessment session)
  - Assessed Members count
  - Needs Assessment count (active athletes with 0 sessions)
  - Direct **"Coordinate Assessment"** link to `/dashboard/assessments`
  - Clean empty state when `activeMembers.length === 0`
- Added **Export CSV Report** using `src/lib/csvExport.ts` (with spreadsheet formula-injection escaping for `=`, `+`, `-`, `@`), exporting only the Academy's own authorised filtered roster.

---

## 4. Institution Features Implemented (`src/features/institution/InstitutionView.tsx`)

- Added **Institution Assessment Coordination & Reporting** (`OrgAssessmentCoordinationCard`) computing completion rate, assessed students, and students needing assessment from real `students` records, with empty state and `"Coordinate Assessment"` link to `/dashboard/assessments`.
- Added **Export CSV Report** exporting only the Institution's own authorised filtered student roster.

---

## 5. Athlete–Organisation Connection & 6. Privacy & Consent Findings

- Added `respondToAthleteAffiliation(affiliationId, status)` in `src/features/athlete/athleteService.ts` using existing `athlete_affiliations` RLS (`affiliations_update_approver` where `athlete_id = auth.uid()`).
- Added **Organisation Access & Membership** section in `src/features/athlete/AthleteView.tsx`:
  - Shows active Academy/Institution affiliation with clear visibility statement (*"Authorised to view your profile and verified assessment records while active."*) and a **"Revoke Access"** button (`status: 'revoked'`).
  - Lists pending invitations/requests with **"Accept"** (`active`) and **"Decline"** (`rejected`) actions.
  - Displays a clear empty state when no active or pending affiliations exist.

---

## 7. Access-Control Findings & 8. Database Changes

- **No Schema or RLS Changes Required:** All Phase 9 workflows use existing tables (`academies`, `institutions`, `athletes`, `athlete_affiliations`, `assessment_sessions`, `assessment_results`) and existing Supabase RLS policies.
- Academy and Institution users cannot modify official athlete assessment results, and CSV exports/coordination cards strictly use the authorised organisation's own RLS-scoped records.

---

## 9. Files Modified & Added

- **Added:**
  - `src/lib/csvExport.ts`
  - `src/components/dashboard/OrgAssessmentCoordinationCard.tsx`
  - `src/__tests__/csvExport.test.ts`
  - `docs/PHASE_9_ACADEMY_INSTITUTION_ECOSYSTEM_REPORT.md`
- **Modified:**
  - `src/features/academy/AcademyView.tsx`
  - `src/features/institution/InstitutionView.tsx`
  - `src/features/athlete/athleteService.ts`
  - `src/features/athlete/AthleteView.tsx`

---

## 10. Test Results (After Final Edit)

- **Vitest (`npm test`):** `20` files, `244/244` tests passed (including `csvExport.test.ts`, `academyData.test.ts`, `institutionData.test.ts`, `athleteData.test.ts`, `securityRegression.test.ts`).
- **ESLint (`npm run lint`):** Passed (`0` errors).
- **TypeScript & Production Build (`npm run build`):** Passed (`tsc -b && vite build`, `0` chunk warnings).
- **Playwright E2E (`seo-accessibility`, `landing-redesign`, `auth-onboarding`, `pose-detection`):** `57/57` passed across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`).

---

## 11. Outstanding Issues & 12. Recommended Next Phase

- **Outstanding:**
  - Live Supabase Docker container tests (`authenticated-flow.spec.ts`, `assessment-flow.spec.ts`, `supabase/tests/database/*.sql`) were not run because local Docker Supabase was not started in this environment.
  - Athlete-initiated "Search & Request to Join an Academy/Institution" directory is not yet implemented (would require a public/authenticated organisation discovery RLS policy if desired—recommended for owner review before Phase 10).
- **Readiness:** The platform is ready for owner review, live Supabase E2E verification, and controlled production deployment.
