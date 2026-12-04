# PRATIBHASCAN WEBSITE AUDIT

**Date:** December 4, 2026  
**Project Directory:** `C:\Users\kthar\OneDrive\Documents\Web-PratibhaScan`  
**Live Website Inspected:** `https://pratibhascan-web.vercel.app/`  
**Reference PDF Status:** `PratibhaScan_Platform_Screenshots.pdf` was not present in `docs/reference/` or the local workspace; audit uses the live website inspection, local repository inspection, and the official Android branding/screen specifications supplied in the redesign brief.

---

## 1. Existing Website Condition (Live vs Local Repository)

Both `https://pratibhascan-web.vercel.app/` and the local `main` branch (`20b12af`) are currently synchronized and serving a **light-themed** (`#F8FAFC` background) SaaS landing page.

### Live Inspection Findings (`https://pratibhascan-web.vercel.app/`)
- **Browser Title:** `PratibhaScan | AI Sports Talent Assessment`
- **Body Background:** `rgb(248, 250, 252)` (`#F8FAFC` light theme)
- **Header Links:** `Platform`, `Three Roles`, `Assessment Tech`, `How It Works`, `Benefits`, `Sign In`, `Get Started`
- **Hero H1:** `Standardized Sports Talent Assessment & Athlete Performance Platform`
- **Footer:** `PratibhaScan Sports Tech`, `support@pratibhascan.com`, `Privacy Standards`, `Ethical AI & Fair Play`, `Terms of Use`
- **Registration (`/register`) & Login (`/login`):** Functional with Supabase Auth + instant local sandbox fallback (`demoAccounts.ts`).

---

## 2. Existing Design Problems & Gaps

1. **Theme & Brand Mismatch with Android App:**
   - The current web landing page uses a light `#F8FAFC` corporate SaaS layout with a generic lightning-bolt gradient icon (`PratibhaScanIcon`) instead of the **official Android PratibhaScan brand identity** (deep navy `#020617`, card surface `#1E293B` / `#111827`, electric blue `#3B82F6`, gold `#FBBF24`, green `#10B981`, and the official 4-bracket blue scanner + yellow star icon).
2. **Wordmark Discrepancy:**
   - Current wordmark renders `Pratibha` (dark navy) + `Scan` (blue) with a `SPORTS AI` pill and `DISCOVER POTENTIAL. MEASURE PROGRESS.` tagline.
   - Official Android brand specification requires: **Pratibha** (`#FFFFFF`) + **Scan** (`#10B981` green), tagline **AI-Powered Talent Assessment**, paired with the exact 4-bracket `#3B82F6` scanner frame + `#FBBF24` five-point star SVG.
3. **Outdated Section Structure:**
   - Current landing page lacks dedicated sections for **Sports** (distinguishing profile sports vs. implemented AI squat assessment), **Real Product Showcase** (Athlete Dashboard, Badminton Arena, Live AI Pose Analysis, Performance Progress, The Vault), **Athlete Performance**, and **The Vault**.
4. **Static Assets:**
   - `public/icons/logo.svg` and `public/images/hero-banner.svg` still use the older custom lightning/circle artwork instead of the official scanner-bracket + star mark.

---

## 3. Existing Reusable Components & Routes

### Routes (`src/routes/AppRoutes.tsx`)
- Public: `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`
- Protected (Onboarding & Dashboards): `/onboarding`, `/dashboard`, `/dashboard/athlete`, `/dashboard/academy`, `/dashboard/institution`, `/dashboard/assessments`, `/dashboard/pose-detection`, `/dashboard/design-system`
- Preview Mode: `/preview`, `/preview/athlete`, `/preview/academy`, `/preview/institution`, `/preview/assessments`, `/preview/pose-detection`

### Existing UI & Layout Components
- `src/components/layout/PublicLayout.tsx`, `PublicHeader.tsx`, `PublicFooter.tsx`
- `src/components/brand/Wordmark.tsx`
- `src/components/ui/`: `button.tsx`, `card.tsx`, `badge.tsx`, `modal.tsx`, `input.tsx`, `form-field.tsx`, `states.tsx`

---

## 4. Verified Implemented Features vs. Missing/Android-Only Features

### Verified Implemented in Web Repository
- **Authentication & Onboarding:** Supabase Auth (`AuthContext.tsx`) with Athlete, Academy, and Institution roles + offline demo sandbox.
- **Athlete Dashboard (`/dashboard/athlete`):** Biometric profile, composite talent score, assessment history, multi-trial results, printable Athletic Passport PDF (`AthletePassportExportModal.tsx`).
- **Academy & Institution Dashboards:** Cohort rosters, batch assessments, two-person verification integrity, guardian consent workflow.
- **6 Standardized Assessment Protocols (`STANDARD_PROTOCOLS`):** 30m Sprint, Standing Broad Jump, 4x10m Shuttle Run, Sit & Reach, 20m Beep Test, Bodyweight Squats.
- **AI Pose Detection Studio (`/dashboard/pose-detection`):** Real-time MediaPipe Tasks Vision Pose Landmarker (`@mediapipe/tasks-vision`), 33-point body landmark tracking, calibration engine, squat state machine (`squatStateMachine.ts`), repetition counting, knee/hip/trunk angles, and local-only camera processing.
- **Profile Sports Selection (`COMMON_SPORTS`):** 14 sports (Athletics, Badminton, Boxing, Wrestling, Swimming, Shooting, Archery, Weightlifting, Table Tennis, Football, Hockey, Basketball, Volleyball, Gymnastics).

### Android-Referenced Features (Not Yet Standalone Web Routes)
- **Badminton Sports Arena** (demonstrated in Android screenshots; on Web, Badminton is selectable in athlete/academy profiles).
- **The Vault** (athlete documents & certificates repository in Android; on Web, athletes have printable Athletic Passport export).
- **Important Honesty Rule:** On the landing page, Web-implemented AI Pose Squat Assessment will be clearly distinguished from profile-selectable sports (like Badminton) and Android/ecosystem product showcases (clearly labeled as illustrative product previews).

---

## 5. Proposed Redesign Strategy

1. **Official Brand Components (`src/components/brand/`):**
   - Create `BrandMark.tsx` (exact SVG vector paths for the 4 `#3B82F6` scanner brackets and `#FBBF24` star), `BrandWordmark.tsx` (`Pratibha` `#FFFFFF` + `Scan` `#10B981` + `AI-Powered Talent Assessment`), and `PratibhaScanLogo.tsx` (combining both + keeping `Wordmark.tsx` compatible).
   - Replace `public/icons/logo.svg` with the official scanner-bracket + star SVG.
2. **Dark Sports AI Design System:**
   - Update `PublicLayout.tsx` to dark sports theme (`#020617` background, `#FFFFFF` primary text, `#94A3B8` secondary text, `#1E293B` / `#111827` cards, `#334155` borders, `#3B82F6` primary actions, `#FBBF24` gold highlights, `#10B981` green progress).
   - Keep authenticated dashboards (`/dashboard/*`) and existing auth routes untouched so all existing functionality and tests remain 100% intact.
3. **11-Section Public Landing Page (`src/pages/LandingPage.tsx`):**
   - Header (Navigation + Login + Get Started Free)
   - Hero ("Discover Your Sporting Potential." + AI Pose Skeleton / Performance Preview)
   - Platform Introduction (4 pillars: Athlete Dashboard, Sports Arena, AI Pose Analysis, Performance Progress)
   - AI Technology ("See Beyond Movement. Understand Performance." + interactive/visual 33-landmark pose skeleton & verified MediaPipe squat analysis)
   - How It Works (4-step connected timeline)
   - Sports ("Explore Your Sporting Potential." — clearly distinguishing AI-assessed Squat movement vs. 14 profile-supported sports including Badminton)
   - Real Product Showcase (Interactive tabbed preview of Public Landing, Athlete Dashboard, Badminton Arena, Live AI Pose Analysis, Performance Progress, and The Vault — clearly labeled as illustrative ecosystem previews)
   - Athlete Performance ("Every Assessment Tells a Story.")
   - The Vault ("Your Athletic Records, Organised.")
   - Final Call to Action ("Your Sporting Potential Starts Here." -> `/register`)
   - Footer (Official logo, valid links, Privacy & Terms modals, no KAARYAN LABS marketing)
