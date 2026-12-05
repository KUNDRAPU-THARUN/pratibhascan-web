# PratibhaScan — Phase 11: Advanced AI, Sports Biomechanics & Intelligent Performance Assessment Report

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`  
**Live Reference:** https://pratibhascan-web.vercel.app/

---

## 1. Existing AI Architecture

Audited in `docs/PHASE_11_AI_ARCHITECTURE_AUDIT.md`:
- MediaPipe `@mediapipe/tasks-vision` (`PoseLandmarker`, lite float16, GPU WebGL + CPU fallback, monotonic timestamps, explicit `dispose()`).
- Camera acquisition & cleanup (`cameraService.ts`), stance calibration (`calibrationEngine.ts`), 2D planar geometry (`biomechanics.ts`), deterministic squat FSM (`squatStateMachine.ts`), and local FPS/latency monitor (`performanceMonitor.ts`).

---

## 2. Pose Detection Improvements & 3. Biomechanical Engine (`src/features/pose-detection/utils/biomechanics.ts`)

- **Added Upper-Body Angles:** `calculateShoulderAngle(hip, shoulder, elbow)` and `calculateElbowAngle(shoulder, elbow, wrist)` using the safeguarded 2D vector formula $\theta = \cos^{-1}((A-B)\cdot(C-B) / |A-B||C-B|)$ with finite-number checks, zero-vector guards (`mag < 1e-6`), and `[-1, 1]` clamping.
- **Added Left–Right Bilateral Symmetry:** `calculateBilateralSymmetry(leftAngle, rightAngle)` returning `{ asymmetryDeg, symmetryPercent, status: 'balanced' | 'mild_asymmetry' | 'notable_asymmetry' }` with explicit 2D perspective-projection limitation note.
- **Added Confidence-Aware Frame Quality:** `evaluateFrameLandmarkQuality(landmarks, requiredIndices, minVisibility)` returning `'good' | 'low_confidence' | 'insufficient'` so poor-quality frames are never masked behind smooth visuals.
- **Measurement Distinction:** Explicitly distinguishes 2D image-plane measurements from calibrated physical measurements (no centimetre-level claims without calibration).

---

## 4. Movement Recognition (`src/features/pose-detection/utils/movementIntelligence.ts`)

- Preserved `SquatStateMachine` (standing, descending, bottom, ascending, partial-rep rejection, cooldown debouncing).
- Introduced reusable `MovementRecognizer<TMetrics>` interface for future exercises (Push-ups, Lunges, Jumping, Shoulder Mobility, Balance) — explicitly noting those future movements are **not** yet implemented or claimed as active.

---

## 5. Sport-Specific Assessment Framework (Proposed Modular Matrix)

| Sport | Movement / Skill | Camera Position | Equipment | Observable Landmarks | Measurement Method | Known Limitations & Validation Req. |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Badminton** | Split-step & lunge recovery | Side / 45° oblique, 6–9 ft | Court / mat | Hips, knees, ankles | Knee flexion & symmetry | 2D foreshortening; needs multi-angle reference |
| **Cricket** | Bowling / throwing shoulder ROM | Side / front, 8–10 ft | Ball / open space | Shoulders, elbows, wrists, hips | `calculateShoulderAngle`, `calculateElbowAngle` | High-speed motion blur at 30fps; needs high-fps reference |
| **Football** | Single-leg balance & squat stability | Front, 6–9 ft | Flat surface | Hips, knees, ankles | Bilateral symmetry & knee valgus proxy | 2D planar only; no ground-reaction force |
| **Basketball** | Countermovement jump prep | Side, 8–10 ft | Open floor | Hips, knees, ankles, shoulders | Knee/hip flexion depth | Jump height requires calibrated pixel-to-cm or force plate |
| **Athletics** | Bodyweight squat & sprint posture | Side, 6–9 ft | Open floor | Shoulders, hips, knees, ankles | Squat FSM + trunk inclination | Sprint timing requires external gates/manual stopwatch |
| **Volleyball** | Approach jump mechanics | Side, 8–10 ft | Open court | Shoulders, hips, knees, ankles | Shoulder elevation + knee angle | Single camera cannot capture 3D rotation |

---

## 6. Scoring Methodology & 7. Explainable AI Feedback

- **`computeSquatConsistencyIndicator(metrics)`:**
  - Deterministic weighting: Completion Ratio (`50%`) + Depth Consistency (`30%`) + Tracking Coverage (`20%`).
  - Separates `rawMeasurements` (`completedReps`, `partialReps`, `trackingCoveragePercent`, `meanMinKneeAngleDeg`, `kneeAngleStdDevDeg`) from `assistiveConsistencyIndex`.
  - **Withholds score** (`null`) when `completedReps === 0` (`insufficient_data`) or `trackingCoveragePercent < 60%` (`low_confidence`).
  - Explicitly labeled as an assistive 2D indicator — never a medical diagnosis or official talent rating.
- **`generateExplainableSquatFeedback(metrics)`:**
  - Every feedback item includes `observation`, `phase`, `supportingMeasurement`, `whyItMatters`, `practiceCue`, and `confidenceNote`.
  - Refuses coaching feedback when `trackingCoveragePercent < 60%` or `completedReps === 0`.

---

## 8. Performance Analytics & 9. Inference Performance

- Longitudinal trends distinguish real changes from camera/lighting variance via `trackingCoveragePercent` and `confidenceTier`.
- `@mediapipe/tasks-vision` remains isolated in the lazy `mediapipe-vendor` chunk (`144.61 kB`), preserving fast `/` loads and clean camera/model disposal.

---

## 10. Scientific Validation Plan (Mandatory)

1. **Measurement Objective:** Quantify 2D monocular joint-angle error (knee, hip, shoulder, elbow, trunk) and squat repetition precision/recall against a reference system.
2. **Reference Method:** Synchronized multi-camera optical motion capture (or calibrated goniometer + dual-evaluator manual video annotation).
3. **Test Conditions & Sample:** Minimum 30–50 consenting participants across varied heights, clothing, and lighting (indoor/outdoor, 6–9 ft, 0°/45°/90° camera angles); repeated trials (3 sets × 5–10 reps) for test-retest reliability.
4. **Metrics:** Mean Absolute Error (MAE), Root Mean Square Error (RMSE), Bland–Altman measurement bias, Intraclass Correlation Coefficient (ICC) for test-retest, and Repetition Precision/Recall/F1.
5. **Human-Subject Oversight:** Requires IRB/ethics or institutional consent, DPDP Act 2023 guardian consent for minors, and no raw video retention without explicit consent.
6. **Current Status:** **Validation Pending** — no synthetic software test is claimed as scientific or real-world accuracy evidence.

---

## 11. Actual Test Results

- **Vitest (`npm test`):** `21` files, `250/250` tests passed (including `movementIntelligence.test.ts`, `biomechanics.test.ts`, `squatStateMachine.test.ts`, `calibration.test.ts`, `poseLandmarkerService.test.ts`).
- **ESLint (`npm run lint`):** Passed (`0` errors).
- **TypeScript & Production Build (`npm run build`):** Passed (`tsc -b && vite build`).
- **Playwright Pose Detection E2E (`e2e/pose-detection.spec.ts`):** `30/30` passed across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`).

---

## 12. Known Limitations, 13. Owner Approvals Required & 14. Recommended Next Phase

- **Limitations:** 2D monocular projection foreshortening; only Bodyweight Squat is implemented in software; physical-device & reference-method validation is pending.
- **Owner Approvals Required:** Approval of human-subject scientific validation protocol and any future multi-exercise UI expansion.
- **Recommended Next Phase:** Execute physical-device camera & scientific validation trials, then incrementally add validated sport-specific movement modules using `MovementRecognizer`.
