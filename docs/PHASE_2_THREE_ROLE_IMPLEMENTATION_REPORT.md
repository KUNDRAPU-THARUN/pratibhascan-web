# PratibhaScan — Phase 2: Three-Role Website Experience & Product Integration Report

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`  
**Live Reference:** https://pratibhascan-web.vercel.app/

---

## 1. Existing Features & Exact Routes Verified

Inspected directly from `src/routes/AppRoutes.tsx`, `src/pages/LandingPage.tsx`, `src/components/layout/PublicHeader.tsx`, `src/components/layout/PublicFooter.tsx`, and feature modules:

- **Public Marketing & Auth Routes:**
  - `/` — `LandingPage` (Hero, Platform Overview, AI Technology, How It Works, Sports & Protocols, Product Showcase, Athlete Performance, The Vault & Privacy, Final CTA)
  - `/login` — `LoginPage` (Supabase Auth + 1-click Demo Login when Supabase env vars are absent)
  - `/register` — `RegisterPage` (Role selection: `athlete`, `academy`, `institution` + Zod validation)
  - `/forgot-password`, `/reset-password`, `/auth/callback`
  - `/onboarding` — `OnboardingPage` (`ProtectedRoute` with `requireOnboarding={false}`)
- **Authenticated Role Dashboard Routes (`ProtectedRoute` with `requireOnboarding={true}`):**
  - `/dashboard` — `DashboardRoleRedirect` (redirects to `/dashboard/${role || 'athlete'}`)
  - `/dashboard/athlete` — `AthleteView` (`allowedRoles={['athlete']}`)
  - `/dashboard/academy` — `AcademyView` (`allowedRoles={['academy']}`)
  - `/dashboard/institution` — `InstitutionView` (`allowedRoles={['institution']}`)
  - `/dashboard/assessments` — `AssessmentsView`
  - `/dashboard/pose-detection` — `PoseDetectionView`
  - `/dashboard/design-system` — `DesignSystemView`
- **Public Demonstration Preview Routes (Non-authenticated):**
  - `/preview` -> `/preview/athlete`, `/preview/academy`, `/preview/institution`, `/preview/assessments`, `/preview/pose-detection`, `/preview/design-system`

---

## 2. Role-Specific Functionality Verified in Source Code

- **Athletes (`src/features/athlete/AthleteView.tsx`):**
  - Biometric & Athletic Passport profile (standing height, body mass, wingspan & ape index, primary sport, DOB, district/state, DPDP Act 2023 minor safeguard banner).
  - Edit Profile (`AthleteEditModal`), Export Printable Athletic Passport (`AthletePassportExportModal`), and Share Profile.
  - Standardized Protocol Assessment Log (multi-trial scores for 30m Sprint, Vertical Countermovement Jump, 20m Beep Test, etc.) and Historical Performance Trends.
  - AI Pose Detection Studio (`/dashboard/pose-detection`) with 33-landmark MediaPipe tracking, stance calibration, and bodyweight squat repetition counting.
  - Android ecosystem companion features: Sports Arena (Badminton) and The Vault (document organization).
- **Academies (`src/features/academy/AcademyView.tsx`):**
  - Verified Academy Profile & editing (`AcademyEditModal`).
  - Cohort Athlete Roster with search (name, sport, ID) and filters by sport discipline and status (`All`, `Active`, `Pending`).
  - Inbound Athlete Affiliation Requests with one-click **Approve** / **Reject** actions (`approveAffiliation`, `rejectAffiliation`) and outbound invites (`AffiliationInviteModal`).
  - Individual Athlete Passport inspection (`AthleteDetailInspectModal`) showing 30m Sprint and Vertical Jump marks alongside DPDP Act 2023 statutory safeguard notice.
- **Institutions (`src/features/institution/InstitutionView.tsx`):**
  - Accredited Institution Profile supporting Schools, Universities, District/State Sports Boards, and Federations (`InstitutionEditModal`).
  - Aggregate cohort metrics & Active Student Sport Disciplines breakdown.
  - Institution Student Roster with search and filters by sport and status (`All`, `Active`, `Pending`).
  - Inbound Student Affiliation Requests with **Approve** / **Reject** actions (`approveStudentAffiliation`, `rejectStudentAffiliation`), student enrollment (`StudentEnrollModal`), and student detail inspection (`StudentDetailInspectModal`).

---

## 3. Changes Implemented

1. **Role-Aware Registration (`src/features/auth/RegisterPage.tsx`):**
   - Added `useSearchParams()` support for `?role=athlete`, `?role=academy`, and `?role=institution` so homepage role entry points pre-select the corresponding role tab while preserving existing Zod validation, role switcher, and Supabase onboarding flow.
2. **Three-Role Public Sections (`src/pages/landing/RolePortalsSection.tsx` & `src/pages/LandingPage.tsx`):**
   - Added dedicated `#roles` section with `#role-athlete`, `#role-academy`, and `#role-institution` deep-dive cards.
   - Each card documents only verified features, displays a genuine application screenshot, and provides role-specific CTAs (`I'm an Athlete`, `I'm an Academy`, `I'm an Institution`) linking to `/register?role=...` plus preview links (`/preview/athlete`, `/preview/academy`, `/preview/institution`).
   - Added quick role-entry pills (`I'm an Athlete`, `I'm an Academy`, `I'm an Institution`) directly in the Hero section of `LandingPage.tsx`.
3. **Upgraded Product Showcase (`src/pages/landing/ProductShowcase.tsx`):**
   - Expanded to 7 tabs: `Athlete Dashboard`, `Academy Dashboard`, `Institution Dashboard`, `Sports Arena: Badminton`, `Live AI Pose Analysis`, `Performance Progress`, and `The Vault`.
   - Replaced illustrative placeholders on the 5 Web-implemented tabs with genuine `<img>` screenshots from `public/images/screenshots/`.
   - For `Sports Arena: Badminton` and `The Vault` (Android ecosystem features), preserved honest availability notices stating that Android screenshots are not bundled in this Web repository while highlighting active Web equivalents.
4. **Navigation Updates (`src/components/layout/PublicHeader.tsx`, `src/components/layout/PublicFooter.tsx`):**
   - Added `Roles` (`/#roles`) to header navigation and `Role Portals` (`/#roles`) to footer navigation.
   - Preserved official PratibhaScan branding (`#020617`, `#3B82F6`, `#FBBF24`, `#10B981`, `#1E293B`, `#94A3B8`, `#334155`), blue scanner-frame + yellow-star logo, and zero `KAARYAN LABS` marketing branding.
5. **E2E Coverage (`e2e/landing-redesign.spec.ts`):**
   - Added Test 4 verifying `#role-athlete`, `#role-academy`, `#role-institution`, Academy & Institution Showcase tabs, and `/register?role=athlete|academy|institution` routing.

---

## 4. Screenshots Captured & Integrated

All screenshots stored in `public/images/screenshots/`:
- `athlete-dashboard.png` — Authenticated `AthleteView` (`/dashboard/athlete`, sourced from `docs/screenshots/dashboards/athlete-dashboard.png`)
- `academy-dashboard.png` — Authenticated `AcademyView` (`/dashboard/academy`, sourced from `docs/screenshots/dashboards/academy-dashboard.png`)
- `institution-dashboard.png` — Authenticated `InstitutionView` (`/dashboard/institution`, sourced from `docs/screenshots/dashboards/institution-dashboard.png`)
- `pose-studio.png` — Live Web `PoseDetectionView` (`/preview/pose-detection`, captured via Playwright at `1280×800`)
- `performance-progress.png` — Live Web `AssessmentsView` (`/preview/assessments`, captured via Playwright at `1280×800`)

**Unavailable Screenshots (Reported Honestly):**
- Android `Sports Arena: Badminton` and Android `The Vault` document view screenshots are not present in this Web repository and were not fabricated.

---

## 5. Test & Build Results

- **Unit Tests (`npm test`):** Passed — `18` test files, `236` tests passed (including `independentBranding.test.ts`).
- **Lint (`npm run lint`):** Passed — `0` ESLint errors or warnings.
- **TypeScript & Production Build (`npm run build`):** Passed (`tsc -b && vite build` built `dist/` cleanly in 7.15s).
- **Playwright E2E (`npx playwright test e2e/landing-redesign.spec.ts`):** Passed — `12/12` tests passed across:
  - `Desktop Chrome 1440px` (`4/4` passed, `0` console errors, `0` broken images, `0` horizontal overflow)
  - `Tablet 768px` (`4/4` passed, `0` console errors, `0` broken images, `0` horizontal overflow)
  - `Mobile 375px` (`4/4` passed, `0` console errors, `0` broken images, `0` horizontal overflow)

---

## 6. Remaining Issues & Notes

1. **Android-Only Feature Screenshots:** `Sports Arena: Badminton` and `The Vault` are Android-ecosystem features; if Android APK screenshots are provided later, they can be dropped into `public/images/screenshots/` and wired into `ProductShowcase.tsx`.
2. **Auth Form & Preview Mode Polish (Outside Phase 2 Landing Scope):** Earlier live-site QA observed input icon vertical misalignment on `/login` / `/register` / `/forgot-password` and mobile header/card cramping on `/preview/athlete` (`390×844`). Those can be addressed in a targeted UI polish pass if desired.
3. **Git Status:** Per instructions, no changes have been committed, pushed, or deployed.
