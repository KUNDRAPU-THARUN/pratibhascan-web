# PratibhaScan — Phase 12: Scalability & Enterprise Architecture Audit

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`

---

## 1. Current Architecture & Scalability Strengths

- **Frontend Delivery:** React 18 + Vite 6 SPA on Vercel CDN with route-level `React.lazy()` and `manualChunks` (`index-*.js` at `146.86 kB`, `37.29 kB` gzip; MediaPipe isolated in `mediapipe-vendor` `144.61 kB`).
- **On-Device AI Inference:** MediaPipe Pose Landmarker runs 100% client-side in the user's browser, so inference compute scales horizontally with user devices rather than backend GPU servers.
- **Database & Security:** Supabase PostgreSQL with Row Level Security (RLS) enforced on `user_profiles`, `athletes`, `academies`, `institutions`, `athlete_affiliations`, `evaluator_authorizations`, `assessment_protocols`, `assessment_sessions`, and `assessment_results`.
- **Existing Indexes (`20261112000000_initial_schema.sql`):** 11 indexes covering `user_profiles(role, is_suspended)`, `academies(owner_id)`, `institutions(owner_id)`, `athlete_affiliations(athlete_id/academy_id/institution_id, status)`, `evaluator_authorizations(evaluator_id, status)`, `assessment_sessions(athlete_id, evaluator_id)`, and `assessment_results(session_id)`.

---

## 2. Potential Bottlenecks & Limitations

1. **Database Sorting & Org-Wide History Queries:** `assessment_sessions` has single-column `athlete_id` and `evaluator_id` indexes, but lacks composite `(athlete_id, assessment_date DESC)`, `(academy_id, assessment_date DESC)`, and `(institution_id, assessment_date DESC)` indexes for paginated longitudinal history at scale.
2. **Client Network Resilience:** Service calls lacked a shared timeout and idempotent-only retry utility for transient network blips.
3. **Dependency Security (`npm audit --omit=dev`):** `react-router` / `react-router-dom` `6.x` has 2 advisories (1 moderate, 1 high) fixed in `react-router-dom@7.18.7` (major breaking upgrade requiring planned migration).
4. **Storage:** Web currently uses client-side Printable Athletic Passport and JSON exports (no Supabase Storage buckets active yet).
