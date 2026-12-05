# PratibhaScan — Phase 14: Institutional Partnerships, Government & Sports Organisation Integration Readiness Report

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`  
**Live Website:** https://pratibhascan-web.vercel.app/  
**Repository:** `KUNDRAPU-THARUN/pratibhascan-web`

---

## 1. Executive Summary & 2. Previous Phase Dependency Audit

Phase 14 prepares PratibhaScan for responsible institutional adoption across schools, colleges, universities, sports academies, training centres, clubs, and district/state/national sports associations—without claiming any unverified recognition, affiliation, or partnership.

- **Phases 2–9, 11–13:** **COMPLETED** (with Phase 6/7 deployment awaiting owner approval).
- **Phase 10:** **PARTIALLY COMPLETED / REQUIRES OWNER APPROVAL** (`20261205_phase10_discovery_opportunities_proposal.sql`).

---

## 3. Existing Organisation Architecture & 4. Organisation Verification Assessment

- **Existing (`COMPLETED`):** `academies` and `institutions` tables separate registration (`owner_id`, `state`, `district`, `contact_email`) from verification (`verified BOOLEAN DEFAULT FALSE`). `AcademyView.tsx` and `InstitutionView.tsx` clearly distinguish `Verified Center` / `Verified Institution` from `Pending Accreditation`.
- **Proposed (`REQUIRES OWNER APPROVAL`):** `organisation_verification_requests` table in `supabase/proposed/20261205_phase14_institutional_verification_programmes_proposal.sql` supporting private Storage document paths (non-public signed URLs), reviewer audit trail, status (`submitted`, `under_review`, `approved`, `rejected`, `expired`), and renewal expiration.

---

## 5. Academy & Institution Dashboard Audit

- **COMPLETED:** Organisation overview, athlete invitations/enrollment, inbound membership approve/reject, assessment coordination (`OrgAssessmentCoordinationCard`), safe CSV export (`csvExport.ts`), and profile editing.
- **REQUIRES OWNER APPROVAL:** Multi-admin organisation roles beyond the `owner_id` + `evaluator_authorizations` model.

---

## 6. Institutional Assessment Programme Framework

- **Proposed (`REQUIRES OWNER APPROVAL`):** `institutional_assessment_programmes` table supporting `school_assessment`, `college_assessment`, `academy_performance`, `selection`, and `periodic` programmes, strictly distinguishing available physical/squat modules from planned sport modules, self-reported data, assistive AI metrics, and organisation-verified assessments.

---

## 7. Reporting & Export Readiness

- **COMPLETED:** `OrgAssessmentCoordinationCard` + `downloadCsvFile` (formula-injection escaped, real records only, empty states, minor indicators, no public disclosure).

---

## 8. External Integration Architecture (Audit)

| Integration Category | Business Purpose | Data Required / Shared | Auth / Consent | Security Risks & Maintenance | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Institutional Identity (SSO / OIDC) | Staff/student sign-in | Institutional email / subject ID | OIDC / SAML + Supabase Auth | Misconfigured tenant claims; requires key rotation | **NOT STARTED** |
| University / College SIS | Cohort roster sync | Student ID, sport, enrollment status | OAuth2 / API token (server-side only) | Never store credentials in frontend; requires explicit consent | **NOT STARTED** |
| Sports Org / Event Systems | Trial & camp coordination | Verified athlete consent + protocol marks | Scoped API + athlete opt-in | Over-sharing PII; strict scope minimization | **NOT STARTED** |
| Document Verification Services | Verify org registration docs | Org registration ID / doc hash | Server-side Edge Function | Private storage only; no public URLs | **NOT STARTED** |

---

## 9. Partnership Enquiry Workflow (`src/components/partnerships/PartnershipEnquiryModal.tsx`)

- **COMPLETED:** Validated Zod form (`partnershipEnquirySchema`) supporting all 10 organisation categories, all 36 Indian States & UTs, confirmation state explicitly clarifying that an enquiry does not grant verification or partnership status, and safe `mailto:support@pratibhascan.com` dispatch from `PublicFooter.tsx` (`Institutional Enquiry`).
- **REQUIRES OWNER APPROVAL:** Optional `partnership_enquiries` DB table (insert-only for public/auth, admin-only read) in `20261205_phase14_institutional_verification_programmes_proposal.sql`.

---

## 10. Trust & Transparency Requirements & 11. Athlete Consent & Governance

- **COMPLETED:** Zero fake government/federation logos, zero fabricated accreditation badges, zero testimonials, and independent PratibhaScan branding (`independentBranding.test.ts` verified).
- **COMPLETED (Existing RLS + UI):** Athletes control active/pending affiliations (`Revoke Access`, `Accept`, `Decline` in `AthleteView.tsx`) and view explicit Record Provenance (`Self-Reported`, `Organisation-Verified`, `Assistive AI Indicator`).

---

## 12. UI Changes & 13. Files Modified

- **Added:**
  - `src/components/partnerships/PartnershipEnquiryModal.tsx`
  - `src/__tests__/partnershipEnquiry.test.ts`
  - `supabase/proposed/20261205_phase14_institutional_verification_programmes_proposal.sql`
  - `docs/PHASE_14_INSTITUTIONAL_PARTNERSHIP_READINESS_REPORT.md`
- **Modified:**
  - `src/components/layout/PublicFooter.tsx` (`Institutional Enquiry` button + modal)

---

## 14. Database Changes Proposed & 15. Security Assessment

- Proposed (not applied): `supabase/proposed/20261205_phase14_institutional_verification_programmes_proposal.sql` with rollback SQL.
- No existing RLS policies weakened; no service-role keys or private documents exposed.

---

## 16. Actual Test Results

- **Vitest (`npm test`):** `24` files, `259/259` tests passed (including `partnershipEnquiry.test.ts`). — **COMPLETED**
- **ESLint (`npm run lint`):** Passed (`0` errors). — **COMPLETED**
- **TypeScript & Production Build (`npm run build`):** Passed (`tsc -b && vite build`). — **COMPLETED**
- **Playwright E2E (`seo-accessibility`, `landing-redesign`, `auth-onboarding`, `pose-detection`):** Verified across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`).

---

## 17. Outstanding Issues, 18. Owner Approvals Required & 19. Recommended Next Phase

- **Owner Approvals Required:**
  1. Approval of Phase 10, Phase 12, and Phase 14 proposed SQL migrations (`supabase/proposed/*`).
  2. Approval of private Supabase Storage bucket (`org-verification-docs`) and multi-admin permissions if needed.
  3. Approval to commit, push, and deploy Phases 2–14 to Vercel production.
- **Recommended Next Phase:** Execute owner-approved production deployment, run post-deployment smoke & physical-device camera validation, and begin controlled institutional pilot onboarding.
