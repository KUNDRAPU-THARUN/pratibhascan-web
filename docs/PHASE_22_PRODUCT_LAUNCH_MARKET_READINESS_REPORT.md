# PratibhaScan — Phase 22: Product Launch Strategy, Market Readiness & Customer Acquisition Report

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`  
**Live website:** https://pratibhascan-web.vercel.app/  
**Repository:** `KUNDRAPU-THARUN/pratibhascan-web`

---

## 1. Executive Summary

Phase 22 establishes PratibhaScan's **controlled commercial launch and market-readiness foundations**, strengthening public transparency & FAQ coverage (`LandingPage.tsx`), adding duplicate-submission protection to organisation enquiries (`PartnershipEnquiryModal.tsx`), adding `SoftwareApplication` JSON-LD structured data (`index.html`), and documenting commercial pricing research, customer acquisition journeys, support structure, and a structured market-validation interview plan.

**Phase 22 Completion Status:** **PARTIALLY COMPLETED** — Public conversion, trust/FAQ, SEO metadata, enquiry validation, and software foundations are complete, while **real-world customer discovery interviews, owner-approved INR pricing, GST/invoicing sign-off, payment gateway activation, and Phase 21 physical validation** remain pending before full commercial launch.

---

## 2. Phase 1–21 Dependency Verification

- **Phases 1–20 (Software):** Implemented on `main` (`c374213` pushed to GitHub); `7` staged SQL proposals in `supabase/proposed/` await owner approval.
- **Phase 21 (Real-World Pilot Validation):** **CONDITIONALLY READY** — Automated & mocked-camera checks pass, while physical-device & human-subject trials have not yet been executed. Therefore, PratibhaScan does **not** claim athlete/institution validation in public copy.

---

## 3. Product Positioning

**Core Positioning:** **PratibhaScan — AI-Powered Sports Talent Assessment**
- **Athletes:** Understand personal performance, use on-device 2D AI bodyweight squat analysis, track multi-trial history, and manage personal goals.
- **Academies:** Coordinate authorised athlete assessments, review group insights, and manage roster affiliations with athlete consent.
- **Institutions:** Manage student-athlete programmes, two-person verified physical testing, and group-level reporting.
- **Guardrail:** Zero claims of identifying future champions, guaranteeing athletic success, or replacing qualified coaching/medical evaluation.

---

## 4. Public Website Improvements (`src/pages/LandingPage.tsx`)

- Added **Section 9B — AI Transparency & Frequently Asked Questions (`#faq`)** explaining:
  1. What 2D AI Pose Assessment does and does not do (no medical diagnosis or 3D lab claims).
  2. How assistive AI estimates differ from two-person verified physical battery results.
  3. Camera permission and framing troubleshooting (6–9 ft, even lighting, single subject).
  4. How Academies/Institutions request a pilot review (clarifying an enquiry is not an automatic partnership).
- Zero fabricated testimonials, partner logos, user counts, or certifications.

---

## 5. Athlete, 6. Academy & 7. Institution Acquisition Journeys

- **Athlete:** `/` → `/register?role=athlete` → `/onboarding` → `/dashboard/athlete` → `/dashboard/pose-detection`.
- **Academy:** `/` → `/register?role=academy` (or footer Partnership Enquiry modal) → `/onboarding` → `/dashboard/academy`.
- **Institution:** `/` → `/register?role=institution` (or footer Partnership Enquiry modal) → `/onboarding` → `/dashboard/institution`.

---

## 8. Enquiry Workflow (`src/components/partnerships/PartnershipEnquiryModal.tsx`)

- Validated via `partnershipEnquirySchema` (Zod) capturing only required contact/organisation fields.
- Added session-level duplicate-submission protection (`sessionStorage` key on `officialEmail` + `organisationName`).
- Backend persistence of enquiries awaits owner approval of `supabase/proposed/` SQL.

---

## 9. Commercial Model Readiness & 10. Pricing Research Requirements

Building on Phase 15 (`src/lib/entitlements.ts`):
- **Plan Tiers (Unpublished Prices):** `Athlete Free` (active ₹0), `Athlete Premium`, `Academy Plan`, `Institution Plan`, `Custom Organisation Plan` (`approvedPriceInr: null` pending owner approval).
- **Pricing Research Checklist (Hypotheses vs Validation Required):**
  1. Benchmark Indian sports academy & school/college SaaS willingness-to-pay per athlete/cohort.
  2. Confirm free-vs-paid feature boundaries without locking individual athletes out of core assessment history.
  3. Define GST/GSTIN invoicing, sequential credit notes, RBI e-mandate/UPI AutoPay, cancellation, and refund terms before enabling Razorpay/Cashfree.

---

## 11. Customer Support Foundation

- Structured public FAQ (`#faq` on `/`) + role-aware `FeedbackModal.tsx` covering Registration, Dashboard Usability, AI Assessment, Assessment Results, Training, Competitions, Analytics, and Technical Errors.
- No unapproved SLA response times promised.

---

## 12. SEO and Digital Presence (`index.html`, `public/robots.txt`, `public/sitemap.xml`)

- Added `SoftwareApplication` JSON-LD structured data in `index.html` without fabricated ratings or prices.
- `robots.txt` and `sitemap.xml` allow `/`, `/register`, `/login`, `/forgot-password` while disallowing `/dashboard`, `/onboarding`, `/auth/`, `/reset-password`, and `/preview`.

---

## 13. Market Validation Plan (Structured Hypotheses & Interview Guide)

- **Verified Facts:** Automated software, auth, RLS, and mocked-camera flows work in CI; zero real customer revenue or validated willingness-to-pay data exists yet.
- **Interview Framework (To Execute With Real Prospects):**
  - **Athletes (10–15 interviews):** Current tracking habits, smartphone camera comfort, trust in 2D feedback.
  - **Academies (5–10 interviews):** Roster size, manual Excel/paper pain points, coach verification workflow, annual/monthly budget.
  - **Institutions (5–10 interviews):** Physical education test-day logistics, CSV/report compliance, guardian consent needs.

---

## 14. Privacy and Security Review

- Preserved Supabase RLS, role isolation, minor safeguards, and `KAARYAN LABS`-free public branding (`independentBranding.test.ts`: `17/17` passed).
- Zero payment secrets or third-party ad trackers introduced.

---

## 15. Actual Testing Results

- **Vitest (`npm test`):** `30` files, `285/285` tests passed.
- **ESLint (`npm run lint`):** `0` errors (`1` pre-existing warning on `PartnershipEnquiryModal.tsx`).
- **TypeScript & Vite Build (`npm run build`):** `tsc -b && vite build` exited with code `0`.
- **Playwright E2E (`seo-accessibility`, `landing-redesign`, `auth-onboarding`, `pose-detection`):** `57/57` tests passed (`1.5m`) across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`).

---

## 16. Known Limitations & 17. Owner Approvals Required

1. **Owner Approvals Required:** Final INR pricing & GST/refund terms; payment gateway choice (Razorpay vs Cashfree); `supabase/proposed/*.sql` migrations; Vercel CLI login (`npx vercel login`) for direct CLI deploys; Phase 21 physical validation & customer interviews.
2. **Known Limitations:** Live payments are inactive; pricing page is unpublished; enquiry modal uses client-side validation/mailto until backend table approval.

---

## 18. Recommended Phase 23

Execute **Owner-Approved SQL Migrations, Real Customer Discovery Interviews & Physical-Device Pilot Launch**.
