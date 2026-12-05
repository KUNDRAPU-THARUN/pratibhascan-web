/**
 * PratibhaScan Web — Biomechanical Angles & Joint Geometry
 * Company: KAARYAN LABS
 * Product: PratibhaScan
 *
 * Pure, robust mathematical functions for 2D joint angle estimation,
 * trunk inclination, and anatomical side arbitration from MediaPipe landmarks.
 *
 * Coordinate System:
 * - MediaPipe Normalized Coordinates (0.0 to 1.0)
 * - Origin (0,0) is at top-left; X extends right, Y extends downwards.
 *
 * Biomechanical Definitions:
 * - Knee Angle (∠H-K-A): 180° = full extension (standing straight); ~90° = thigh parallel to floor.
 * - Hip Angle (∠S-H-K): ~180° = standing upright; ~60°-90° = hip flexion during squat.
 * - Trunk Angle: Angle of torso line (Hip -> Shoulder) from true vertical (0° = vertical).
 *
 * Limitations:
 * Monocular 2D angles are planar projections. Out-of-plane rotation (e.g. subject angled > 45°
 * from camera plane) may produce slight foreshortening variance.
 */

import { NormalizedLandmark } from '../types/pose.types';
import { JointAngles, SquatDepthClassification, TrackedSide } from '../types/squat.types';

// Key BlazePose Landmark Indices
export const POSE_LANDMARKS = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
} as const;

export interface Point2D {
  x: number;
  y: number;
  visibility?: number;
  presence?: number;
}

/**
 * Calculates internal angle ∠A-B-C at apex vertex B in degrees.
 * Implements strict numerical safeguards against NaN, division-by-zero, and floating-point errors.
 *
 * @param a First endpoint point
 * @param b Vertex apex point (joint center)
 * @param c Second endpoint point
 * @returns Angle in degrees [0.0°, 180.0°] or null if points are invalid/degenerate
 */
export function calculateJointAngle(
  a: Point2D | null | undefined,
  b: Point2D | null | undefined,
  c: Point2D | null | undefined
): number | null {
  if (!a || !b || !c) return null;

  // Validate finite numeric values
  if (
    !Number.isFinite(a.x) ||
    !Number.isFinite(a.y) ||
    !Number.isFinite(b.x) ||
    !Number.isFinite(b.y) ||
    !Number.isFinite(c.x) ||
    !Number.isFinite(c.y)
  ) {
    return null;
  }

  // Vectors from vertex b to endpoints a and c
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;

  const mag1 = Math.sqrt(v1x * v1x + v1y * v1y);
  const mag2 = Math.sqrt(v2x * v2x + v2y * v2y);

  // Safeguard: Check for coincident or near-zero points (epsilon = 1e-6)
  if (mag1 < 1e-6 || mag2 < 1e-6) {
    return null;
  }

  // Dot product
  const dot = v1x * v2x + v1y * v2y;

  // Cosine with strict clamping to [-1.0, 1.0] to prevent NaN from precision limits
  const cosTheta = Math.max(-1.0, Math.min(1.0, dot / (mag1 * mag2)));

  // Angle in degrees
  const angleRad = Math.acos(cosTheta);
  const angleDeg = (angleRad * 180.0) / Math.PI;

  return Math.round(angleDeg * 10) / 10;
}

/**
 * Calculates trunk inclination angle in degrees relative to vertical (0° = upright, 90° = horizontal).
 *
 * @param shoulder Point representing shoulder
 * @param hip Point representing hip
 * @returns Angle in degrees [0°, 90°] or null if invalid
 */
export function calculateTrunkInclination(
  shoulder: Point2D | null | undefined,
  hip: Point2D | null | undefined
): number | null {
  if (!shoulder || !hip) return null;

  if (
    !Number.isFinite(shoulder.x) ||
    !Number.isFinite(shoulder.y) ||
    !Number.isFinite(hip.x) ||
    !Number.isFinite(hip.y)
  ) {
    return null;
  }

  // Torso vector from hip up to shoulder
  // In screen coordinates where y points down, "up" is negative Y
  const tx = shoulder.x - hip.x;
  const ty = shoulder.y - hip.y;

  const mag = Math.sqrt(tx * tx + ty * ty);
  if (mag < 1e-6) return null;

  // Dot product with vertical-up vector (0, -1)
  const dot = tx * 0 + ty * -1; // -ty
  const cosTheta = Math.max(-1.0, Math.min(1.0, dot / mag));

  const angleDeg = (Math.acos(cosTheta) * 180.0) / Math.PI;
  return Math.round(angleDeg * 10) / 10;
}

/**
 * Evaluates visibility and confidence for Left vs. Right kinetic chain landmarks.
 */
export function evaluateSideVisibility(
  landmarks: NormalizedLandmark[],
  minConfidence = 0.5
): {
  leftConfidence: number;
  rightConfidence: number;
  primarySide: TrackedSide;
} {
  if (!landmarks || landmarks.length < 29) {
    return { leftConfidence: 0, rightConfidence: 0, primarySide: 'unknown' };
  }

  const leftIndices = [
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.LEFT_HIP,
    POSE_LANDMARKS.LEFT_KNEE,
    POSE_LANDMARKS.LEFT_ANKLE,
  ];

  const rightIndices = [
    POSE_LANDMARKS.RIGHT_SHOULDER,
    POSE_LANDMARKS.RIGHT_HIP,
    POSE_LANDMARKS.RIGHT_KNEE,
    POSE_LANDMARKS.RIGHT_ANKLE,
  ];

  const getMeanConfidence = (indices: number[]) => {
    let sum = 0;
    for (const idx of indices) {
      const lm = landmarks[idx];
      const vis = lm?.visibility ?? 1.0;
      const pres = lm?.presence ?? 1.0;
      sum += Math.min(vis, pres);
    }
    return sum / indices.length;
  };

  const leftConfidence = getMeanConfidence(leftIndices);
  const rightConfidence = getMeanConfidence(rightIndices);

  const isLeftValid = leftConfidence >= minConfidence;
  const isRightValid = rightConfidence >= minConfidence;

  let primarySide: TrackedSide = 'unknown';
  if (isLeftValid && isRightValid) {
    primarySide = 'bilateral';
  } else if (isLeftValid) {
    primarySide = 'left';
  } else if (isRightValid) {
    primarySide = 'right';
  }

  return {
    leftConfidence: Math.round(leftConfidence * 100) / 100,
    rightConfidence: Math.round(rightConfidence * 100) / 100,
    primarySide,
  };
}

/**
 * Observable planar depth proxy calculated from vertical offset:
 * Δy = y_hip - y_knee in normalized viewport coordinates (where y increases downwards).
 *
 * Biomechanical context:
 * - When standing upright, hip is above knee: hip.y < knee.y (diff < 0).
 * - When thighs reach parallel to ground, hip crease aligns with knee center: |diff| ≤ 0.02.
 * - When in deep squat (below parallel), hip crease sinks below knee top: hip.y > knee.y (diff > 0.02).
 *
 * Limitation: Planar visual proxy; sensitive to camera vertical placement height and elevation pitch angle.
 *
 * @param hip Hip joint landmark
 * @param knee Knee joint landmark
 * @returns Depth classification: 'above_parallel', 'parallel', 'below_parallel', or 'unknown'
 */
export function calculateSquatDepthProxy(
  hip: Point2D | null | undefined,
  knee: Point2D | null | undefined
): SquatDepthClassification {
  if (!hip || !knee || !Number.isFinite(hip.y) || !Number.isFinite(knee.y)) {
    return 'unknown';
  }

  // y increases downward in screen space:
  const diff = hip.y - knee.y;

  if (diff > 0.02) {
    return 'below_parallel';
  } else if (Math.abs(diff) <= 0.02) {
    return 'parallel';
  } else {
    return 'above_parallel';
  }
}

/**
 * Computes complete joint angles for squat analysis from 33 MediaPipe pose landmarks.
 * Performs automatic side selection (profile view or bilateral front view).
 */
export function calculateSquatAngles(
  landmarks: NormalizedLandmark[],
  minConfidence = 0.5
): JointAngles {
  const { leftConfidence, rightConfidence, primarySide } = evaluateSideVisibility(
    landmarks,
    minConfidence
  );

  if (primarySide === 'unknown') {
    return {
      kneeAngle: null,
      hipAngle: null,
      trunkAngle: null,
      side: 'unknown',
      confidence: Math.max(leftConfidence, rightConfidence),
      leftKneeAngle: null,
      rightKneeAngle: null,
      leftHipAngle: null,
      rightHipAngle: null,
      depthProxy: 'unknown',
      leftConfidence,
      rightConfidence,
    };
  }

  // Left side angles
  const leftKneeAngle = calculateJointAngle(
    landmarks[POSE_LANDMARKS.LEFT_HIP],
    landmarks[POSE_LANDMARKS.LEFT_KNEE],
    landmarks[POSE_LANDMARKS.LEFT_ANKLE]
  );
  const leftHipAngle = calculateJointAngle(
    landmarks[POSE_LANDMARKS.LEFT_SHOULDER],
    landmarks[POSE_LANDMARKS.LEFT_HIP],
    landmarks[POSE_LANDMARKS.LEFT_KNEE]
  );
  const leftTrunkAngle = calculateTrunkInclination(
    landmarks[POSE_LANDMARKS.LEFT_SHOULDER],
    landmarks[POSE_LANDMARKS.LEFT_HIP]
  );
  const leftDepthProxy = calculateSquatDepthProxy(
    landmarks[POSE_LANDMARKS.LEFT_HIP],
    landmarks[POSE_LANDMARKS.LEFT_KNEE]
  );

  // Right side angles
  const rightKneeAngle = calculateJointAngle(
    landmarks[POSE_LANDMARKS.RIGHT_HIP],
    landmarks[POSE_LANDMARKS.RIGHT_KNEE],
    landmarks[POSE_LANDMARKS.RIGHT_ANKLE]
  );
  const rightHipAngle = calculateJointAngle(
    landmarks[POSE_LANDMARKS.RIGHT_SHOULDER],
    landmarks[POSE_LANDMARKS.RIGHT_HIP],
    landmarks[POSE_LANDMARKS.RIGHT_KNEE]
  );
  const rightTrunkAngle = calculateTrunkInclination(
    landmarks[POSE_LANDMARKS.RIGHT_SHOULDER],
    landmarks[POSE_LANDMARKS.RIGHT_HIP]
  );
  const rightDepthProxy = calculateSquatDepthProxy(
    landmarks[POSE_LANDMARKS.RIGHT_HIP],
    landmarks[POSE_LANDMARKS.RIGHT_KNEE]
  );

  let finalKneeAngle: number | null = null;
  let finalHipAngle: number | null = null;
  let finalTrunkAngle: number | null = null;
  let finalDepthProxy: SquatDepthClassification = 'unknown';

  if (primarySide === 'bilateral') {
    // Both sides visible: average valid angles
    if (leftKneeAngle !== null && rightKneeAngle !== null) {
      finalKneeAngle = Math.round(((leftKneeAngle + rightKneeAngle) / 2) * 10) / 10;
    } else {
      finalKneeAngle = leftKneeAngle ?? rightKneeAngle;
    }

    if (leftHipAngle !== null && rightHipAngle !== null) {
      finalHipAngle = Math.round(((leftHipAngle + rightHipAngle) / 2) * 10) / 10;
    } else {
      finalHipAngle = leftHipAngle ?? rightHipAngle;
    }

    if (leftTrunkAngle !== null && rightTrunkAngle !== null) {
      finalTrunkAngle = Math.round(((leftTrunkAngle + rightTrunkAngle) / 2) * 10) / 10;
    } else {
      finalTrunkAngle = leftTrunkAngle ?? rightTrunkAngle;
    }

    // Bilateral depth proxy: below_parallel if either or average is below parallel
    if (leftDepthProxy === 'below_parallel' || rightDepthProxy === 'below_parallel') {
      finalDepthProxy = 'below_parallel';
    } else if (leftDepthProxy === 'parallel' || rightDepthProxy === 'parallel') {
      finalDepthProxy = 'parallel';
    } else {
      finalDepthProxy = 'above_parallel';
    }
  } else if (primarySide === 'left') {
    finalKneeAngle = leftKneeAngle;
    finalHipAngle = leftHipAngle;
    finalTrunkAngle = leftTrunkAngle;
    finalDepthProxy = leftDepthProxy;
  } else {
    // Right side
    finalKneeAngle = rightKneeAngle;
    finalHipAngle = rightHipAngle;
    finalTrunkAngle = rightTrunkAngle;
    finalDepthProxy = rightDepthProxy;
  }

  return {
    kneeAngle: finalKneeAngle,
    hipAngle: finalHipAngle,
    trunkAngle: finalTrunkAngle,
    side: primarySide,
    confidence: primarySide === 'bilateral'
      ? Math.round(((leftConfidence + rightConfidence) / 2) * 100) / 100
      : primarySide === 'left'
      ? leftConfidence
      : rightConfidence,
    leftKneeAngle,
    rightKneeAngle,
    leftHipAngle,
    rightHipAngle,
    depthProxy: finalDepthProxy,
    leftConfidence,
    rightConfidence,
  };
}

/**
 * Calculates 2D planar shoulder angle (Hip -> Shoulder -> Elbow) in degrees [0, 180].
 */
export function calculateShoulderAngle(
  hip: Point2D | null | undefined,
  shoulder: Point2D | null | undefined,
  elbow: Point2D | null | undefined
): number | null {
  return calculateJointAngle(hip, shoulder, elbow);
}

/**
 * Calculates 2D planar elbow angle (Shoulder -> Elbow -> Wrist) in degrees [0, 180].
 */
export function calculateElbowAngle(
  shoulder: Point2D | null | undefined,
  elbow: Point2D | null | undefined,
  wrist: Point2D | null | undefined
): number | null {
  return calculateJointAngle(shoulder, elbow, wrist);
}

export interface BilateralSymmetryResult {
  asymmetryDeg: number;
  symmetryPercent: number;
  status: 'balanced' | 'mild_asymmetry' | 'notable_asymmetry';
}

/**
 * Compares left and right planar joint angles to quantify left-right movement symmetry.
 * Note: 2D camera projection perspective may introduce apparent asymmetry if the subject is rotated relative to the lens.
 */
export function calculateBilateralSymmetry(
  leftAngle: number | null | undefined,
  rightAngle: number | null | undefined
): BilateralSymmetryResult | null {
  if (
    leftAngle === null ||
    leftAngle === undefined ||
    rightAngle === null ||
    rightAngle === undefined ||
    !Number.isFinite(leftAngle) ||
    !Number.isFinite(rightAngle)
  ) {
    return null;
  }

  const maxAngle = Math.max(Math.abs(leftAngle), Math.abs(rightAngle));
  const asymmetryDeg = Math.round(Math.abs(leftAngle - rightAngle) * 10) / 10;
  const symmetryPercent =
    maxAngle < 1e-6 ? 100 : Math.max(0, Math.round((1 - asymmetryDeg / maxAngle) * 1000) / 10);

  const status: BilateralSymmetryResult['status'] =
    asymmetryDeg <= 8
      ? 'balanced'
      : asymmetryDeg <= 15
      ? 'mild_asymmetry'
      : 'notable_asymmetry';

  return { asymmetryDeg, symmetryPercent, status };
}

export interface FrameLandmarkQuality {
  isReliable: boolean;
  averageVisibility: number;
  missingCount: number;
  status: 'good' | 'low_confidence' | 'insufficient';
}

/**
 * Confidence-aware frame quality validator for required BlazePose landmark indices.
 */
export function evaluateFrameLandmarkQuality(
  landmarks: NormalizedLandmark[] | null | undefined,
  requiredIndices: number[],
  minVisibility = 0.5
): FrameLandmarkQuality {
  if (!landmarks || landmarks.length === 0 || requiredIndices.length === 0) {
    return {
      isReliable: false,
      averageVisibility: 0,
      missingCount: requiredIndices.length,
      status: 'insufficient',
    };
  }

  let visibilitySum = 0;
  let missingCount = 0;

  for (const idx of requiredIndices) {
    const lm = landmarks[idx];
    const vis = lm?.visibility ?? 0;
    if (!lm || !Number.isFinite(lm.x) || !Number.isFinite(lm.y) || vis < minVisibility) {
      missingCount++;
    }
    visibilitySum += Number.isFinite(vis) ? vis : 0;
  }

  const averageVisibility = Math.round((visibilitySum / requiredIndices.length) * 100) / 100;

  if (missingCount === 0 && averageVisibility >= minVisibility) {
    return { isReliable: true, averageVisibility, missingCount, status: 'good' };
  }

  if (missingCount < requiredIndices.length && averageVisibility >= minVisibility * 0.6) {
    return { isReliable: false, averageVisibility, missingCount, status: 'low_confidence' };
  }

  return { isReliable: false, averageVisibility, missingCount, status: 'insufficient' };
}

export interface RangeOfMotionResult {
  minDeg: number;
  maxDeg: number;
  romDeg: number;
  sampleCount: number;
  is2DEstimate: true;
  limitationNote: string;
}

/**
 * Computes 2D planar Range of Motion (ROM) across a sequence of valid joint angles.
 * Filters out non-finite values safely.
 */
export function calculateRangeOfMotion(
  angles: Array<number | null | undefined>
): RangeOfMotionResult | null {
  const valid = angles.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (valid.length === 0) return null;

  const minDeg = Math.round(Math.min(...valid) * 10) / 10;
  const maxDeg = Math.round(Math.max(...valid) * 10) / 10;
  const romDeg = Math.round((maxDeg - minDeg) * 10) / 10;

  return {
    minDeg,
    maxDeg,
    romDeg,
    sampleCount: valid.length,
    is2DEstimate: true,
    limitationNote: '2D monocular image-plane estimate; not calibrated to physical centimetres or 3D rotation.',
  };
}

export interface MovementTempoResult {
  descentSec: number;
  bottomHoldSec: number;
  ascentSec: number;
  totalDurationMs: number;
  tempoLabel: string;
}

/**
 * Formats repetition phase durations into a readable eccentric:pause:concentric tempo summary.
 */
export function calculateMovementTempo(
  descentMs: number | null | undefined,
  bottomHoldMs: number | null | undefined,
  ascentMs: number | null | undefined
): MovementTempoResult | null {
  const d = typeof descentMs === 'number' && Number.isFinite(descentMs) && descentMs >= 0 ? descentMs : 0;
  const b = typeof bottomHoldMs === 'number' && Number.isFinite(bottomHoldMs) && bottomHoldMs >= 0 ? bottomHoldMs : 0;
  const a = typeof ascentMs === 'number' && Number.isFinite(ascentMs) && ascentMs >= 0 ? ascentMs : 0;
  const totalDurationMs = Math.round(d + b + a);

  if (totalDurationMs === 0) return null;

  const descentSec = Math.round((d / 1000) * 10) / 10;
  const bottomHoldSec = Math.round((b / 1000) * 10) / 10;
  const ascentSec = Math.round((a / 1000) * 10) / 10;

  return {
    descentSec,
    bottomHoldSec,
    ascentSec,
    totalDurationMs,
    tempoLabel: `${descentSec.toFixed(1)}s : ${bottomHoldSec.toFixed(1)}s : ${ascentSec.toFixed(1)}s`,
  };
}

export interface MovementConsistencyResult {
  mean: number;
  stdDev: number;
  coefficientOfVariationPercent: number;
  sampleCount: number;
}

/**
 * Computes statistical movement consistency across repeated measurements.
 */
export function calculateMovementConsistency(
  values: Array<number | null | undefined>
): MovementConsistencyResult | null {
  const valid = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (valid.length === 0) return null;

  const mean = valid.reduce((acc, v) => acc + v, 0) / valid.length;
  const variance = valid.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / valid.length;
  const stdDev = Math.sqrt(variance);
  const cv = Math.abs(mean) < 1e-6 ? 0 : (stdDev / Math.abs(mean)) * 100;

  return {
    mean: Math.round(mean * 10) / 10,
    stdDev: Math.round(stdDev * 10) / 10,
    coefficientOfVariationPercent: Math.round(cv * 10) / 10,
    sampleCount: valid.length,
  };
}

export interface PostureStabilityResult {
  meanTrunkDeg: number;
  trunkRangeDeg: number;
  stabilityStatus: 'steady' | 'moderate_variation' | 'high_variation';
  is2DEstimate: true;
  limitationNote: string;
}

/**
 * Evaluates 2D trunk inclination stability across a movement sequence.
 */
export function calculatePostureStability(
  trunkAngles: Array<number | null | undefined>
): PostureStabilityResult | null {
  const rom = calculateRangeOfMotion(trunkAngles);
  const consistency = calculateMovementConsistency(trunkAngles);
  if (!rom || !consistency) return null;

  const stabilityStatus: PostureStabilityResult['stabilityStatus'] =
    rom.romDeg <= 12 ? 'steady' : rom.romDeg <= 25 ? 'moderate_variation' : 'high_variation';

  return {
    meanTrunkDeg: consistency.mean,
    trunkRangeDeg: rom.romDeg,
    stabilityStatus,
    is2DEstimate: true,
    limitationNote: '2D planar torso inclination estimate; sensitive to camera yaw relative to athlete.',
  };
}
