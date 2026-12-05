# PratibhaScan — Phase 15: Business Model, Subscription Plans & Revenue Infrastructure Report

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`  
**Live Website:** https://pratibhascan-web.vercel.app/  
**GitHub:** `KUNDRAPU-THARUN/pratibhascan-web`

---

## 1. Executive Summary & 2. Previous Phase Dependency Audit

Phase 15 establishes PratibhaScan's commercial architecture, centralized feature entitlement system, and payment/compliance readiness without activating live payments, charging users, publishing unapproved prices, or removing existing free features.

- **Phases 2–9, 11–14:** **COMPLETED** (with production deployment & physical-device camera validation awaiting owner approval).
- **Phase 10:** **PARTIALLY COMPLETED / REQUIRES OWNER APPROVAL** (`supabase/proposed/20261205_phase10_discovery_opportunities_proposal.sql`).

---

## 3. Business Model Proposal

- **Model:** Freemium + Organisation SaaS (INR currency, monthly/annual/custom institutional plans, optional owner-approved pilot access).
- **Core Principle:** Individual athletes retain free access to their Athletic Passport, on-device AI Pose Studio, and assessment history; commercial revenue scales with Academy cohort tools and Institution programme management.

---

## 4. Athlete, 5. Academy & 6. Institution Plan Proposals

| Plan ID | Name | Category | Billing | Price (INR) | Target Customer & Value | Status |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `athlete_free` | Athlete Starter | `athlete` | Free | ₹0 | Individual athletes: profile, AI Pose Studio, squat assessment, history, passport export | **COMPLETED (Active)** |
| `athlete_pro_candidate` | Athlete Pro (Proposed) | `athlete` | Monthly / Annual | *Pending Owner Approval* | Competitive athletes: longitudinal multi-session insights & cloud storage | **REQUIRES OWNER APPROVAL** |
| `academy_growth_candidate` | Academy Standard (Proposed) | `academy` | Monthly / Annual | *Pending Owner Approval* | Sports academies: multi-coach cohort analytics & batch programmes | **REQUIRES OWNER APPROVAL** |
| `institution_enterprise_candidate` | Institution & Federation (Proposed) | `institution` | Annual / Custom | *Pending Owner Approval* | Schools, colleges, universities, sports boards: multi-campus programmes & audit exports | **REQUIRES OWNER APPROVAL** |

---

## 7. Feature Entitlement Matrix (`src/lib/entitlements.ts`)

- **Free (All Currently Implemented Features — Preserved):**
  - Athlete: `athlete.profile`, `athlete.pose_studio`, `athlete.squat_counter`, `athlete.history`, `athlete.passport_export`
  - Academy: `academy.roster`, `academy.coordination`
  - Institution: `institution.roster`, `institution.coordination`
- **Premium / Organisation Candidates (Not Yet Gated):**
  - `athlete.advanced_insights` (`premium_candidate`)
  - `academy.multi_coach_analytics`, `institution.district_programmes` (`organisation_subscription_candidate`)
  - `athlete.cloud_vault` (`requires_validation`)

---

## 8. Subscription Architecture & 9. Pricing Interface Status

- **Architecture (`src/lib/entitlements.ts` + `supabase/proposed/20261205_phase15_subscriptions_billing_proposal.sql`):**
  - Supports `free`, `trial`, `active`, `past_due`, `cancelled`, `expired`.
  - Server-side validation only: `subscriptions` table has **NO client INSERT/UPDATE RLS policies**, preventing frontend plan tampering.
- **Pricing Interface Status:** **NOT PUBLISHED (INTENTIONAL)** — Per Phase 15 rules, public pricing UI is kept unpublished until the owner approves final INR pricing, GST presentation, and refund/cancellation terms.

---

## 10. Payment Gateway Comparison & 11. Payment Security Architecture

| Provider | Suitability for India | Key Capabilities | Status |
| :--- | :--- | :--- | :--- |
| **Razorpay** | High | UPI, cards, netbanking, Razorpay Subscriptions, webhook HMAC-SHA256 verification | **REQUIRES OWNER APPROVAL** |
| **Cashfree Payments** | High | UPI AutoPay, Subscriptions API, webhook signature verification | **REQUIRES OWNER APPROVAL** |

**Security Architecture (Zero Live Credentials):**
1. Checkout initiated via Supabase Edge Function (server-side secret keys only).
2. Server-side payment verification + webhook signature verification (HMAC).
3. Idempotent deduplication via `payment_transactions.provider_event_id UNIQUE`.
4. Never store raw card details; never grant paid access from frontend callbacks.

---

## 12. Indian Billing & Compliance Checklist (`REQUIRES OWNER APPROVAL`)

- INR pricing display & tax-inclusive vs. tax-exclusive presentation.
- GST applicability & GSTIN registration verification (no GST compliance claimed without evidence).
- Sequential invoice generation & credit notes.
- RBI e-mandate / UPI AutoPay rules for recurring subscriptions.
- Clear cancellation, refund, and failed-payment grace period policies.

---

## 13. Organisation Billing Architecture & 14. Usage Tracking Proposal

- **Organisation Isolation:** `subscriptions` RLS scopes `academy_id` / `institution_id` strictly to the organisation's `owner_id`.
- **Data Preservation Guarantee:** Organisation cancellation or subscription expiry **never** deletes athlete assessment history or profiles.
- **Usage Tracking (`NOT STARTED / REQUIRES OWNER APPROVAL`):** Count only verified completed assessments and active seats; exclude failed/partial attempts and deduplicate events.

---

## 15. Files Changed & 16. Database Changes Proposed

- **Added:**
  - `src/lib/entitlements.ts`
  - `src/__tests__/entitlements.test.ts`
  - `supabase/proposed/20261205_phase15_subscriptions_billing_proposal.sql`
  - `docs/PHASE_15_BUSINESS_MODEL_SUBSCRIPTIONS_REVENUE_REPORT.md`
- **Database Changes Proposed (Not Applied):** `subscription_plans`, `subscriptions`, `payment_transactions` with rollback SQL.

---

## 17. Actual Tests Executed

- **Vitest (`npm test`):** `25` files, `262/262` tests passed (including `entitlements.test.ts`). — **COMPLETED**
- **ESLint (`npm run lint`):** Passed (`0` errors; 1 pre-existing `react-refresh` warning on `PartnershipEnquiryModal.tsx`). — **COMPLETED**
- **TypeScript & Production Build (`npm run build`):** Passed (`tsc -b && vite build`). — **COMPLETED**
- **Playwright E2E (`seo-accessibility`, `landing-redesign`, `auth-onboarding`, `pose-detection`):** `57/57` tests passed (`1.5m`) across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`). — **COMPLETED**

---

## 18. Outstanding Risks, 19. Owner Decisions & 20. Recommended Next Phase

- **Owner Approvals Required:**
  1. Final INR pricing, billing intervals, and trial/refund/cancellation terms.
  2. GST registration & accounting/invoicing legal sign-off.
  3. Payment gateway selection (Razorpay vs. Cashfree) and sandbox activation approval.
  4. Approval of `supabase/proposed/20261205_phase15_subscriptions_billing_proposal.sql`.
- **Recommended Next Step:** Obtain owner commercial/legal sign-off before building the public `/pricing` page or enabling sandbox Razorpay/Cashfree checkout.
