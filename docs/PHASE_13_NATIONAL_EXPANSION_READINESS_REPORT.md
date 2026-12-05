# PratibhaScan — Phase 13: National Sports Ecosystem Expansion & India-Wide Adoption Readiness Report

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`  
**Live Website:** https://pratibhascan-web.vercel.app/  
**Repository:** `KUNDRAPU-THARUN/pratibhascan-web`

---

## 1. Executive Summary

Phase 13 prepares PratibhaScan for India-wide adoption by expanding onboarding to all **28 States and 8 Union Territories**, establishing a **18-sport capability registry** (clearly separating profile selection from implemented AI pose modules), introducing a **reusable i18n foundation** (`en` default + 7 Indian regional locales flagged for human translation review), and defining a **controlled regional pilot strategy**.

---

## 2. Previous Phase Dependency Audit

| Phase | Status | Key Dependency / Finding |
| :--- | :--- | :--- |
| Phases 2–5 | **COMPLETED** | Three-role landing/showcase, dark auth UI, SEO/a11y/bundle splitting (`index-*.js` ~`146.86 kB`). |
| Phase 6 | **COMPLETED (CONDITIONAL GO)** | Physical-device camera & live Docker Supabase E2E remain pending. |
| Phase 7 | **COMPLETED (READY FOR OWNER APPROVAL)** | Release & rollback plan ready; deployment requires owner sign-off. |
| Phase 8–9 | **COMPLETED** | `healthMonitor`, `ErrorBoundary`, `FeedbackModal`, `OrgAssessmentCoordinationCard`, `csvExport`, Athlete affiliation revocation. |
| Phase 10 | **PARTIALLY COMPLETED / REQUIRES OWNER APPROVAL** | Provenance UI added; Discovery/Opportunities SQL (`supabase/proposed/20261205_phase10_discovery_opportunities_proposal.sql`) awaits owner approval. |
| Phase 11–12 | **COMPLETED / REQUIRES OWNER APPROVAL** | Biomechanics/explainable feedback & `withTimeoutAndRetry` implemented; human-subject validation & Phase 12 SQL indexes await owner approval. |

---

## 3. Existing Platform Readiness Assessment

- **What Works:** Role-isolated registration/onboarding (`/register`, `/onboarding`), Supabase RLS across `athletes`, `academies`, `institutions`, `athlete_affiliations`, 6 standardized protocols, and on-device MediaPipe Pose Studio. — **COMPLETED**
- **Gaps Addressed in Phase 13:** Incomplete 17-state list in `OnboardingPage.tsx`, missing Cricket/Kabaddi/Kho-Kho/Tennis in onboarding sports, and missing i18n foundation. — **COMPLETED**

---

## 4. India-Wide Location Framework (`src/lib/indiaRegions.ts`)

- **Status:** **COMPLETED**
- **Hierarchy:** `Country` (default: `India`) → `State / Union Territory` (all **28 States + 8 Union Territories = 36** standardized entries) → `District` → optional `City / Town`.
- **Privacy:** Avoids collecting precise residential street addresses in Athlete profiles and never exposes private athlete locations publicly.
- **Database Note:** `user_profiles.state` and `user_profiles.district` already support these values without schema changes. Adding `city` or `country` columns later is optional and requires an approved migration if needed. — **REQUIRES OWNER APPROVAL (if city column desired later)**

---

## 5. Multilingual Architecture Proposal (`src/lib/i18n.ts`)

- **Status:** **COMPLETED (Foundation) / REQUIRES OWNER APPROVAL (Human Translation)**
- **Evaluated Languages (8):** English (`en`, `verified_default`), Hindi (`hi`), Telugu (`te`), Tamil (`ta`), Kannada (`kn`), Malayalam (`ml`), Marathi (`mr`), Bengali (`bn`) — all 7 regional locales are explicitly marked `requires_human_review`.
- **Architecture:** Centralized `translate(key, locale)` with automatic fallback to `en`. Plus Jakarta Sans + system Unicode font stacks handle Latin and Indic scripts safely; no unreliable machine-translated strings were published.

---

## 6. Sports Capability Matrix (`src/lib/sportsRegistry.ts`)

- **Status:** **COMPLETED**
- **18 Supported Profile Sports:** Athletics, Badminton, Cricket, Football, Hockey, Basketball, Volleyball, Kabaddi, Wrestling, Boxing, Kho-Kho, Table Tennis, Tennis, Weightlifting, Swimming, Shooting, Archery, Gymnastics.
- **Strict Capability Distinction:**
  - All 18 support **Profile Selection** (`profileSelectionSupported: true`) and general **Standardized Physical Battery** (`standardizedPhysicalBatterySupported: true`).
  - **AI Pose Module (`aiPoseModuleImplemented`):** Currently `false` for sport-specific modules across all 18 sports (only general **Bodyweight Squat** is implemented in Pose Studio). Squat scores are never reused as universal sports scores.

---

## 7. Academy & Institution Onboarding Readiness

- **Status:** **COMPLETED (Existing Workflows) / REQUIRES OWNER APPROVAL (Automated Verification)**
- Registered organisations (`verified = false`) are clearly distinguished from verified organisations (`verified = true` badge). Organisations are never auto-verified, and cross-organisation data remains strictly isolated via Supabase RLS.

---

## 8. Talent Discovery Privacy Assessment

- **Status:** **REQUIRES OWNER APPROVAL** (Phase 10 SQL migration `supabase/proposed/20261205_phase10_discovery_opportunities_proposal.sql`).
- Discovery must be opt-in (`discovery_opt_in = FALSE` default), exclude private contact/address details, block unrestricted adult-to-minor messaging, and gate minor discovery on legally reviewed guardian consent.

---

## 9. Mobile & Low-Bandwidth Improvements

- **Status:** **COMPLETED (Web Bundle & Resilience) / NOT STARTED (Physical Device Testing)**
- Route-level `React.lazy()` keeps the main entry chunk at `146.86 kB` (`37.29 kB` gzip) and isolates MediaPipe (`144.61 kB`) to Pose Studio routes.
- On-device MediaPipe inference works locally once loaded without streaming video over the network; `withTimeoutAndRetry` handles transient read failures.
- Physical mobile device testing under 3G/4G remains **NOT STARTED / PENDING**.

---

## 10. Analytics Readiness

- **Status:** **REQUIRES OWNER APPROVAL**
- No third-party analytics SDK is installed (`VITE_ENABLE_ANALYTICS="false"`). Recommend privacy-conscious aggregated metrics (registered athletes/academies/institutions, completed assessments, failure rates) via Vercel Analytics + Supabase Postgres aggregate views without exposing PII.

---

## 11. Regional Pilot Strategy (Proposed)

- **Status:** **REQUIRES OWNER APPROVAL**
- **Recommended Pilot Selection:** Start with 1–2 states/districts with active partner academies/institutions (e.g., Bengaluru Urban, Karnataka + 1 secondary district) rather than claiming national coverage upfront.
- **Validation Gates Before Scaling:** Verify onboarding completion, real-device camera reliability, feedback collection (`FeedbackModal`), and language clarity before expanding to additional states.

---

## 12. Files Changed & 13. Database / RLS Changes Proposed

- **Added:**
  - `src/lib/indiaRegions.ts`
  - `src/lib/sportsRegistry.ts`
  - `src/lib/i18n.ts`
  - `src/__tests__/nationalExpansion.test.ts`
  - `docs/PHASE_13_NATIONAL_EXPANSION_READINESS_REPORT.md`
- **Modified:**
  - `src/features/onboarding/OnboardingPage.tsx` (uses `INDIAN_STATE_NAMES` — all 36 States & UTs — and `PROFILE_SPORT_NAMES`)
- **Database / RLS Changes:** None applied in Phase 13 (existing `user_profiles.state`/`district` support all 36 regions).

---

## 14. Tests Executed & Actual Results

- **Vitest (`npm test`):** `23` files, `256/256` tests passed (including `nationalExpansion.test.ts`). — **COMPLETED**
- **ESLint (`npm run lint`):** Passed (`0` errors). — **COMPLETED**
- **TypeScript & Production Build (`npm run build`):** Passed (`tsc -b && vite build`). — **COMPLETED**
- **Playwright E2E (`seo-accessibility`, `landing-redesign`, `auth-onboarding`, `pose-detection`):** `57/57` passed across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`). — **COMPLETED**
- **Physical Device / Live Supabase Docker E2E:** **BLOCKED / PENDING** (not available in this environment).

---

## 15. Known Limitations, 16. Outstanding Owner Decisions & 17. Recommended Next Phase

- **Limitations:** Regional i18n dictionaries await native-speaker human translation; physical-device mobile/low-bandwidth field testing is pending; Phase 10 Discovery/Opportunities tables await approval.
- **Owner Decisions Required:**
  1. Approve regional pilot states/districts and human translation review for the 7 Indian languages.
  2. Approve Phase 10 (`20261205_phase10_discovery_opportunities_proposal.sql`) & Phase 12 (`20261205_phase12_scalability_indexes_proposal.sql`) SQL migrations.
  3. Approve `react-router-dom` v7 upgrade and aggregated analytics opt-in.
- **Recommended Next Phase:** Execute the controlled regional pilot after owner deployment approval, complete physical-device camera validation, and populate human-reviewed regional translations.
