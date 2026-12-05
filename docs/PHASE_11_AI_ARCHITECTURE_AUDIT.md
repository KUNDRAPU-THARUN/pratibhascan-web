# PratibhaScan — Phase 11: Initial AI Architecture Audit

**Date:** December 5, 2026  
**Project:** `Web-PratibhaScan`

---

## 1. Current AI & Camera Pipeline

1. **Camera Acquisition (`src/features/pose-detection/services/cameraService.ts`):**
   - Manages `navigator.mediaDevices.getUserMedia`, front/rear camera switching, permission-denied/not-found error handling, and explicit `MediaStreamTrack.stop()` cleanup.
2. **Model Loading & Inference (`src/features/pose-detection/services/poseLandmarkerService.ts`):**
   - Loads Google MediaPipe `@mediapipe/tasks-vision` (`PoseLandmarker`, lite quantized float16 model) lazily on Pose Studio routes (`mediapipe-vendor` chunk `144.61 kB`).
   - Uses GPU (WebGL) delegate by default with automatic CPU fallback and enforces monotonically increasing video frame timestamps.
   - Provides `dispose()` for explicit memory cleanup.
3. **Landmark Transformation & Calibration (`landmarkTransform.ts`, `calibrationEngine.ts`):**
   - Normalizes coordinates, checks full-body visibility (`head`, `hips`, `knees`, `feet`), estimates framing distance, and tracks pose stability before enabling rep counting.
4. **Biomechanical Geometry (`src/features/pose-detection/utils/biomechanics.ts`):**
   - Computes 2D planar angles (`calculateJointAngle`, `calculateTrunkInclination`, `calculateSquatAngles`) with finite-number checks, zero-vector guards (`mag < 1e-6`), and `Math.acos` clamping `[-1, 1]`.
5. **Movement Recognition (`src/features/pose-detection/utils/squatStateMachine.ts`):**
   - Deterministic FSM (`idle`, `standing`, `descending`, `bottom`, `ascending`) with EMA temporal smoothing, hysteresis, minimum duration gates, partial-rep counting (`partialRepCount`), cooldown debouncing, and tracking coverage percentage.
6. **Performance Monitoring (`performanceMonitor.ts`):**
   - Tracks FPS and inference latency locally without uploading raw video frames.

---

## 2. Identified Limitations & Proposed Phase 11 Enhancements

- **Limitation 1 (Upper-Body & Symmetry Coverage):** `biomechanics.ts` only exposed knee, hip, and trunk angles. Phase 11 adds shoulder (`Hip–Shoulder–Elbow`), elbow (`Shoulder–Elbow–Wrist`), bilateral left/right symmetry (`calculateBilateralSymmetry`), and confidence-aware frame quality (`evaluateFrameLandmarkQuality`).
- **Limitation 2 (Explainable Feedback & Confidence Gating):** `SquatStateMachine` produced concise strings without structured supporting measurements or explicit low-confidence gating. Phase 11 adds `movementIntelligence.ts` with structured, evidence-backed explainable feedback that refuses coaching recommendations when tracking coverage `< 60%` or `repetitionCount === 0`.
- **Limitation 3 (Single-Exercise Coupling):** Only bodyweight squats are implemented. Phase 11 introduces a reusable `MovementRecognizer` interface for future exercises (without claiming unimplemented exercises are active).
- **Limitation 4 (2D Monocular Projection):** All landmarks are 2D image-plane projections; centimetre-level accuracy and clinical/medical claims are explicitly disclaimed pending physical-device & reference-method validation.
