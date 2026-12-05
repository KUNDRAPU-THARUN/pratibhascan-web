# PratibhaScan — Phase 5: SEO, Accessibility, Privacy & Performance Optimisation Report

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`  
**Live Reference:** https://pratibhascan-web.vercel.app/

---

## 1. Initial Audit Findings

- **SEO:** `public/robots.txt` and `public/sitemap.xml` were missing; `index.html` lacked `<link rel="canonical">`, `og:url`, and `og:site_name`; all routes shared identical `<title>` and `<meta name="description">` values, and private/preview routes lacked `noindex, nofollow` directives.
- **Performance:** All routes (including `@mediapipe/tasks-vision`, `PoseDetectionView`, `AthleteView`, `AcademyView`, `InstitutionView`, `AssessmentsView`) were eagerly bundled into a single `1,155.26 kB` (`301.53 kB` gzip) JavaScript chunk. Public `<img>` elements lacked explicit `width` and `height` attributes.
- **Accessibility:** `PublicLayout` lacked a keyboard `"Skip to main content"` link; `Modal` (`src/components/ui/modal.tsx`) supported `role="dialog"`, `aria-modal`, and `Escape` dismissal, but did not move focus into the dialog on open or restore focus on close. (`@media (prefers-reduced-motion: reduce)` and `:focus-visible` outlines were already present in `src/styles/index.css`.)
- **Privacy & Trust:** Footer Privacy Policy modal lacked a clear breakdown of what data is collected, why it is collected, camera usage boundaries, and privacy contact details.

---

## 2. SEO Improvements

- **`public/robots.txt`:** Added explicit `Allow` for `/`, `/login`, `/register`, `/forgot-password`, and `Disallow` for `/dashboard`, `/onboarding`, `/auth/`, `/reset-password`, and `/preview`, plus `Sitemap: https://pratibhascan-web.vercel.app/sitemap.xml`.
- **`public/sitemap.xml`:** Added public indexable URLs (`/`, `/register`, `/login`, `/forgot-password`), excluding all private dashboards and preview routes.
- **`index.html`:** Added `<link rel="canonical" href="https://pratibhascan-web.vercel.app/" />`, `<meta name="robots" content="index, follow" />`, `og:site_name`, and `og:url`.
- **`src/hooks/usePageMeta.ts` & `src/routes/AppRoutes.tsx`:** Added `useRouteSeoMeta()` to dynamically set unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, and `<meta name="robots">` (`index, follow` on public routes; `noindex, nofollow` on `/dashboard/*`, `/onboarding`, `/preview/*`, `/reset-password`, `/auth/*`, and 404).

---

## 3. Accessibility Improvements (WCAG 2.2 AA)

- **`src/components/layout/PublicLayout.tsx`:** Added a visually-hidden-until-focused `"Skip to main content"` link targeting `<main id="main-content" tabIndex={-1}>`.
- **`src/components/ui/modal.tsx`:** Added focus-on-open (`modalRef.current?.focus()` with `tabIndex={-1}`) and focus restoration to the triggering element on close.
- **Preserved:** `:focus-visible` outlines, `@media (prefers-reduced-motion: reduce)` in `src/styles/index.css`, `aria-expanded` disclosures, `role="tablist"`/`role="tab"`/`role="tabpanel"`, and `aria-invalid`/`role="alert"` form errors.

---

## 4. Performance Improvements

- **Route-Level Code Splitting (`src/routes/AppRoutes.tsx`):** Kept `PublicLayout` and `LandingPage` eager for fast `/` load; converted `DashboardShell`, `AthleteView`, `AcademyView`, `InstitutionView`, `AssessmentsView`, `PoseDetectionView`, `DesignSystemView`, `OnboardingPage`, `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `AuthCallbackPage`, and `NotFoundPage` to `React.lazy()` with `<Suspense fallback={<RouteLoadingFallback />}>`.
- **Vendor Chunk Splitting (`vite.config.ts`):** Added `build.rollupOptions.output.manualChunks` for `react-vendor`, `supabase-vendor`, `mediapipe-vendor`, and `ui-icons`.
- **MediaPipe Isolation:** `@mediapipe/tasks-vision` (`144.61 kB`) and `pose-detection` (`93.60 kB`) are now isolated into lazy chunks loaded only on `/dashboard/pose-detection` or `/preview/pose-detection`, leaving camera initialization and pose detection intact.
- **CLS Prevention:** Added explicit `width={1280} height={800}` attributes to screenshot `<img>` elements in `RolePortalsSection.tsx`, `ProductShowcase.tsx`, and `LandingPage.tsx`.

---

## 5. Privacy & Trust Changes

- **Enhanced Privacy Policy Modal (`src/components/layout/PublicFooter.tsx`):** Clearly states what information is collected (account credentials, role profile details, submitted assessment records), why it is collected, local-only browser camera processing in AI Pose Studio (no raw video upload), minor safeguard notices, and `support@pratibhascan.com` contact—without inventing encryption certifications, retention periods, or deletion SLAs.

---

## 6. Responsive UI Fixes

- Verified Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`) viewports across landing, auth, pose studio, and SEO routes with zero horizontal overflow, zero broken images, and zero console errors.

---

## 7. Files Modified & Added

- **Modified:**
  - `index.html`
  - `vite.config.ts`
  - `src/routes/AppRoutes.tsx`
  - `src/components/layout/PublicLayout.tsx`
  - `src/components/layout/PublicFooter.tsx`
  - `src/components/ui/modal.tsx`
  - `src/pages/LandingPage.tsx`
  - `src/pages/landing/ProductShowcase.tsx`
  - `src/pages/landing/RolePortalsSection.tsx`
- **Added:**
  - `public/robots.txt`
  - `public/sitemap.xml`
  - `src/hooks/usePageMeta.ts`
  - `e2e/seo-accessibility.spec.ts`
  - `docs/PHASE_5_SEO_ACCESSIBILITY_PRIVACY_PERFORMANCE_REPORT.md`

---

## 8. Tests Executed & Actual Results

- **Vitest Unit Tests (`npm test`):** Passed — `18` test files, `236` tests passed.
- **ESLint (`npm run lint`):** Passed — `0` errors.
- **TypeScript & Production Build (`npm run build`):** Passed (`tsc -b && vite build`, `0` chunk-size warnings).
- **Playwright E2E (`npx playwright test e2e/seo-accessibility.spec.ts e2e/landing-redesign.spec.ts e2e/auth-onboarding.spec.ts e2e/pose-detection.spec.ts`):** Passed — `57/57` tests passed across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`), including all 10 Pose Detection Studio tests with mocked camera.
- **Note on `e2e/authenticated-flow.spec.ts` & `e2e/assessment-flow.spec.ts`:** Not re-run in this pass because they require a live local Supabase Docker container (`scripts/seed-e2e-accounts.js`).

---

## 9. Remaining Issues

- `e2e/authenticated-flow.spec.ts` and `e2e/assessment-flow.spec.ts` require a running local Supabase instance to execute.
- Live Lighthouse audit against the deployed Vercel URL was not run because the local changes have not been deployed yet.

---

## 10. Items Requiring Owner Approval (Legal / Operational)

Before publishing a full standalone Legal/Privacy page, the product owner should define and approve:
1. **Data Retention Period:** How long athlete, academy, and institution records are retained after inactivity or account closure.
2. **Account & Data Deletion Workflow:** Self-service deletion vs. email request SLA for `support@pratibhascan.com`.
3. **Designated Grievance / Data Protection Officer Contact:** Required for DPDP Act 2023 compliance if operating at scale in India.
4. **Formal Legal Entity Name & Jurisdiction:** Governing law and registered entity details for Terms & Conditions.

---

## 11. Before-and-After Performance Measurements (Production Bundle)

| Metric | Before Phase 5 | After Phase 5 | Change |
| :--- | :--- | :--- | :--- |
| Main Entry JS (`index-*.js`) | `1,155.26 kB` (`301.53 kB` gzip) | `139.88 kB` (`35.28 kB` gzip) | **-87.9%** |
| MediaPipe Isolation | Bundled in main entry | `mediapipe-vendor` (`144.61 kB`) + `pose-detection` (`93.60 kB`) lazy-loaded | **Isolated** |
| Vite Chunk Warning (>500 kB) | Present | None (`0` warnings) | **Resolved** |
