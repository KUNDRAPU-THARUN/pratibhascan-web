# PRATIBHASCAN — LIVE WEBSITE & THREE-ROLE DASHBOARD AUDIT

**Date:** December 4, 2026  
**Target Live Website:** `https://pratibhascan-web.vercel.app/`  
**Local Repository:** `C:\Users\kthar\OneDrive\Documents\Web-PratibhaScan`  
**Audit Type:** Read-Only Verification & Redesign Planning (No code modified, no commits/deployments made)

---

## 1. Current Website Status

- **Live Deployment (`https://pratibhascan-web.vercel.app/`):** Operational, returning HTTP 200 with zero console errors, zero broken images, and zero horizontal overflow at Desktop (`1440px`) and Mobile (`375px`).
- **Visual Theme:** Public pages use the Dark Sports AI theme (`#020617` background, `#111827` / `#1E293B` cards, `#3B82F6` primary actions, `#FBBF24` gold accents, `#10B981` green highlights, `#334155` borders) with the official 4-bracket blue scanner + yellow star logo (`BrandMark` + `BrandWordmark`).
- **Navigation (`PublicHeader.tsx`):** `Home` (`/#home`), `Platform` (`/#platform`), `AI Technology` (`/#ai-technology`), `Sports` (`/#sports`), `How It Works` (`/#how-it-works`), `About` (`/#about`), `Login` (`/login`), and `Get Started Free` (`/register`).
- **Footer (`PublicFooter.tsx`):** Includes official PratibhaScan logo, `AI-Powered Talent Assessment` tagline, valid navigation & dashboard links, `Privacy Policy` and `Terms & Conditions` modals, `support@pratibhascan.com`, and `© 2026 PratibhaScan. All rights reserved.` Zero `KAARYAN LABS` marketing branding remains on public pages.

---

## 2. Current Deployed vs. Local Differences

- **Sync Status:** Live `https://pratibhascan-web.vercel.app/` is synchronized with local `main` (`72a0314`).
- **Untracked/New Local Audit Artifacts:** Only this audit report (`docs/PRATIBHASCAN_THREE_ROLE_AUDIT.md`) and the newly captured dashboard screenshots (`docs/screenshots/dashboards/*.png`) exist locally outside `72a0314`.

---

## 3. Exact Dashboard Routes

Defined in `src/routes/AppRoutes.tsx` inside `<Route path="/dashboard" element={<ProtectedRoute requireOnboarding={true}><DashboardShell /></ProtectedRoute>}>`:

| Role | Authenticated Route | Public Preview Route |
|------|---------------------|----------------------|
| **Athlete** | `/dashboard/athlete` | `/preview/athlete` |
| **Academy** | `/dashboard/academy` | `/preview/academy` |
| **Institution** | `/dashboard/institution` | `/preview/institution` |
| **Index Redirect** | `/dashboard` → `/dashboard/${role \|\| 'athlete'}` | `/preview` → `/preview/athlete` |
| **Shared Modules** | `/dashboard/assessments`, `/dashboard/pose-detection`, `/dashboard/design-system` | `/preview/assessments`, `/preview/pose-detection`, `/preview/design-system` |

---

## 4. Athlete Dashboard Features (`/dashboard/athlete`)

- **Source Component:** `src/features/athlete/AthleteView.tsx` + `athleteService.ts`
- **Authentication & Role Validation:** Requires authenticated `user` (`ProtectedRoute`), `isSuspended === false`, `isOnboarded === true`, and `allowedRoles={['athlete']}`.
- **Main Components & Data Displayed:**
  - Verification status banner (`Authenticated Portal` + `Verified Session`).
  - Header actions: `Edit Profile` (`AthleteEditModal`), `Export Passport` (`AthletePassportExportModal` for PDF/print), `Share Profile`.
  - Biometric Identity Card: Athlete name, sport, location, age/DOB, Standing Height, Body Mass + BMI, Wingspan & Ape Index, Affiliated Organization.
  - Personal Best Cards: 30m Acceleration Sprint, Vertical Countermovement Jump, 20m Yo-Yo / Beep Test.
  - `Standardized Protocol Assessment Log`: Multi-trial (`Trial 1`, `Trial 2`, `Trial 3`, `Best Mark`, `Status`) table with evaluator & session metadata.
  - `Historical Performance Trends & Percentile Shifts` section.
- **Navigation (`DashboardSidebar.tsx`):** `Athletic Passport`, `Assessment Battery`, `Performance Trends`, plus shared `Assessment Battery`, `AI Pose Studio`, `Design System Tokens`.

---

## 5. Academy Dashboard Features (`/dashboard/academy`)

- **Source Component:** `src/features/academy/AcademyView.tsx` + `academyService.ts`
- **Authentication & Role Validation:** Requires authenticated `user`, `isOnboarded === true`, `allowedRoles={['academy']}`.
- **Main Components & Data Displayed:**
  - Academy Header (`Apex Sports Academy`, `Verified Center`, location, offered sports, registration number), `Edit Profile` (`AcademyEditModal`), `+ Add Athlete` (`AffiliationInviteModal`).
  - `DPDP Act 2023 Compliance Notice` banner for minor (<18) guardian consent.
  - Inbound Affiliation Queue (`1 Athlete Affiliation Request Awaiting Review`) with `View Details`, `Reject`, and `Approve` actions.
  - 4 KPI Cards: `Enrolled Cohort`, `Pending Requests`, `Certified Coaches`, `Logged Assessments`.
  - `Cohort Athlete Roster` table with search input, status filters (`All`, `Active`, `Pending`), sport filter, minor safeguard tags, and `Inspect >` (`AthleteDetailInspectModal`).
  - `Comparative Cohort Benchmarking` section.
- **Navigation (`DashboardSidebar.tsx`):** `Roster Management`, `Batch Assessments`, `Cohort Comparison`, plus shared System Modules.

---

## 6. Institution Dashboard Features (`/dashboard/institution`)

- **Source Component:** `src/features/institution/InstitutionView.tsx` + `institutionService.ts`
- **Authentication & Role Validation:** Requires authenticated `user`, `isOnboarded === true`, `allowedRoles={['institution']}`.
- **Main Components & Data Displayed:**
  - Institution Header (`Department of Youth & Sports Affairs`, `District / State Sports Board`, `Verified Institution`), `Edit Profile` (`InstitutionEditModal`), `+ Enroll Student` (`StudentEnrollModal`).
  - `DPDP Act 2023 Student Safeguard Notice` banner.
  - 4 KPI Cards: `Affiliated Students`, `Pending Requests`, `Staff Evaluators`, `Logged Assessments`.
  - `Active Student Sport Disciplines` breakdown cards (Athletics, Football, Badminton, Swimming, Basketball).
  - `Institution Student Roster` table with search, status filters, sport filter, and `Inspect >` (`StudentDetailInspectModal`).
- **Navigation (`DashboardSidebar.tsx`):** `Scouting Intelligence`, `Standardized Tests`, `Federation Reports`, plus shared System Modules.

---

## 7. Authentication & Role Access

- **Provider:** `src/features/auth/AuthContext.tsx` (Supabase Auth when configured, with local sandbox fallback via `demoAccounts.ts` when remote Supabase env vars are absent).
- **Route Guard (`src/features/auth/ProtectedRoute.tsx`):**
  1. Shows loading spinner while `isLoading`.
  2. Redirects unauthenticated visitors to `/login`.
  3. Blocks suspended accounts (`isSuspended`).
  4. Enforces strict role isolation (`allowedRoles`): if an Athlete visits `/dashboard/academy`, renders an `Access Restricted` screen with a button back to `/dashboard/athlete`.
  5. Enforces onboarding completion (`requireOnboarding && !isOnboarded` → `/onboarding`).
- **Test Accounts Used in Audit:** `athlete.e2e@kaaryan.test`, `academy.e2e@kaaryan.test`, `institution.e2e@kaaryan.test` via `/login` 1-click demo buttons on the live Vercel deployment.

---

## 8. Dashboard Screenshots (`1440x900` Full Page)

All three dashboards were successfully accessed via `/login` on `https://pratibhascan-web.vercel.app/` with zero horizontal overflow (`dashOverflow: false`):

1. **Athlete Dashboard:** `docs/screenshots/dashboards/athlete-dashboard.png`
2. **Academy Dashboard:** `docs/screenshots/dashboards/academy-dashboard.png`
3. **Institution Dashboard:** `docs/screenshots/dashboards/institution-dashboard.png`

---

## 9. Missing or Incomplete Features

1. **Homepage Three-Role Visibility Gap:** `LandingPage.tsx` currently highlights Athlete-focused capabilities in Section 3 (`Athlete Dashboard`, `Sports Arena`, `AI Pose Analysis`, `Performance Progress`) and `ProductShowcase.tsx` (5 Athlete/Android tabs), but **does not prominently present dedicated Academy and Institution role cards or showcase tabs on the homepage**.
2. **Phase-1-Flagged Sidebar Links:** In `ROLES_CONFIG` (`src/lib/constants.ts`), `Performance Trends` (`/dashboard/athlete#trends`), `Cohort Comparison` (`/dashboard/academy#cohort`), and `Federation Reports` (`/dashboard/institution#reports`) are marked `isPhase1Ready: false` and act as anchor placeholders rather than dedicated chart/report views.
3. **Visual Theme Split:** The public site is Dark Sports AI (`#020617`), whereas the three authenticated dashboards remain light-themed (`#F8FAFC` / white cards).
4. **Demo Account Email Domain:** Internal synthetic test accounts still use `@kaaryan.test` (non-user-facing in public pages, visible in sidebar email subtitle when signed in as demo user).

---

## 10. Recommended Homepage Changes

1. **Add a Dedicated Three-Role Ecosystem Section (or Expand Platform Overview):** Clearly showcase all three authenticated roles — **Athletes** (`/dashboard/athlete`), **Sports Academies** (`/dashboard/academy`), and **Educational Institutions & Boards** (`/dashboard/institution`) — with accurate implemented capabilities and direct portal/registration links.
2. **Expand Product Showcase Tabs (`ProductShowcase.tsx`):** Add `Academy Hub` and `Institution Portal` tabs alongside `Athlete Dashboard`, `Sports Arena: Badminton`, `Live AI Pose Analysis`, `Performance Progress`, and `The Vault`.
3. **Role-Specific Registration Conversion:** Allow visitors to understand which role to pick on `/register` (Athlete vs. Academy vs. Institution) directly from the homepage Ecosystem cards.
4. **Preserve Official Branding & Honesty:** Keep `#020617`, `#1E293B`, `#3B82F6`, `#FBBF24`, `#10B981`, `#94A3B8`, `#334155`, the official blue scanner-frame + yellow-star logo, and verified-only claims.

---

## 11. Prioritised Redesign Plan (Awaiting Approval)

1. **Priority 1 (High):** Add a **Three-Role Ecosystem** section to `LandingPage.tsx` detailing **Athlete**, **Academy**, and **Institution** workflows with direct CTAs to `/register` and `/preview/*`.
2. **Priority 2 (High):** Add **Academy Hub** and **Institution Portal** tabs to `ProductShowcase.tsx` so coaches and sports boards see their actual roster, affiliation approval, and district/discipline capabilities.
3. **Priority 3 (Medium):** Refine Hero & Final CTA micro-copy so both individual athletes and organizations (academies/institutions) feel addressed without diluting the athlete-first hook.
4. **Priority 4 (Low / Optional):** Optionally add role-preselected query params (e.g., `/register?role=academy`) if desired, without altering Supabase Auth or RLS.
