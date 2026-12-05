/**
 * PratibhaScan Web — Pose Landmark Reliability Engine
 *
 * Evaluates frame-level landmark visibility, viewport boundary clipping,
 * sudden inter-frame landmark jumps (occlusion / multi-person ID swap risk),
 * and provides outlier-damped smoothing without hiding genuine movement.
 *
 * Note: Assessment reliability reflects camera/tracking suitability only —
 * never athletic ability or medical validity.
 */

import type { NormalizedLandmark } from '../types/pose.types';
import { POSE_LANDMARKS } from './biomechanics';

export interface PoseReliabilityReport {
  isReliable: boolean;
  status: 'optimal' | 'moderate' | 'low_confidence' | 'insufficient';
  averageVisibility: number;
  missingLandmarkCount: number;
  clippedLandmarkCount: number;
  jumpDetected: boolean;
  maxDisplacement: number;
  flags: string[];
  guidance: string;
}

export interface LandmarkReliabilityOptions {
  requiredIndices?: number[];
  minVisibility?: number;
  /** Maximum plausible normalized displacement between consecutive frames [0-1] */
  maxFrameJump?: number;
  /** Viewport edge margin to detect partial framing / clipping */
  edgeMargin?: number;
}

const DEFAULT_SQUAT_INDICES = [
  POSE_LANDMARKS.LEFT_SHOULDER,
  POSE_LANDMARKS.RIGHT_SHOULDER,
  POSE_LANDMARKS.LEFT_HIP,
  POSE_LANDMARKS.RIGHT_HIP,
  POSE_LANDMARKS.LEFT_KNEE,
  POSE_LANDMARKS.RIGHT_KNEE,
  POSE_LANDMARKS.LEFT_ANKLE,
  POSE_LANDMARKS.RIGHT_ANKLE,
];

/**
 * Evaluates a single pose frame against visibility, bounds, and inter-frame jump thresholds.
 */
export function evaluatePoseReliability(
  landmarks: NormalizedLandmark[] | null | undefined,
  previousLandmarks?: NormalizedLandmark[] | null,
  options: LandmarkReliabilityOptions = {}
): PoseReliabilityReport {
  const {
    requiredIndices = DEFAULT_SQUAT_INDICES,
    minVisibility = 0.5,
    maxFrameJump = 0.25,
    edgeMargin = 0.02,
  } = options;

  if (!landmarks || landmarks.length === 0) {
    return {
      isReliable: false,
      status: 'insufficient',
      averageVisibility: 0,
      missingLandmarkCount: requiredIndices.length,
      clippedLandmarkCount: 0,
      jumpDetected: false,
      maxDisplacement: 0,
      flags: ['no_pose_detected'],
      guidance: 'Step into the camera frame so your full body is visible.',
    };
  }

  let visibilitySum = 0;
  let missingLandmarkCount = 0;
  let clippedLandmarkCount = 0;
  let maxDisplacement = 0;
  const flags: string[] = [];

  for (const idx of requiredIndices) {
    const lm = landmarks[idx];
    if (!lm || !Number.isFinite(lm.x) || !Number.isFinite(lm.y)) {
      missingLandmarkCount++;
      continue;
    }

    const vis = lm.visibility ?? 0;
    const pres = lm.presence ?? 1;
    const effectiveConfidence = Math.min(vis, pres);
    visibilitySum += Number.isFinite(effectiveConfidence) ? effectiveConfidence : 0;

    if (effectiveConfidence < minVisibility) {
      missingLandmarkCount++;
    }

    if (
      lm.x < edgeMargin ||
      lm.x > 1 - edgeMargin ||
      lm.y < edgeMargin ||
      lm.y > 1 - edgeMargin
    ) {
      clippedLandmarkCount++;
    }

    const prev = previousLandmarks?.[idx];
    if (prev && Number.isFinite(prev.x) && Number.isFinite(prev.y)) {
      const dx = lm.x - prev.x;
      const dy = lm.y - prev.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > maxDisplacement) {
        maxDisplacement = dist;
      }
    }
  }

  const averageVisibility =
    requiredIndices.length > 0
      ? Math.round((visibilitySum / requiredIndices.length) * 100) / 100
      : 0;

  const roundedDisp = Math.round(maxDisplacement * 1000) / 1000;
  const jumpDetected = maxDisplacement > maxFrameJump;

  if (missingLandmarkCount > 0) flags.push('low_landmark_visibility');
  if (clippedLandmarkCount > 0) flags.push('edge_clipping');
  if (jumpDetected) flags.push('sudden_landmark_jump');

  if (missingLandmarkCount >= Math.ceil(requiredIndices.length / 2) || averageVisibility < minVisibility * 0.6) {
    return {
      isReliable: false,
      status: 'insufficient',
      averageVisibility,
      missingLandmarkCount,
      clippedLandmarkCount,
      jumpDetected,
      maxDisplacement: roundedDisp,
      flags,
      guidance: 'Ensure full body is unobstructed in even lighting before continuing.',
    };
  }

  if (jumpDetected) {
    return {
      isReliable: false,
      status: 'low_confidence',
      averageVisibility,
      missingLandmarkCount,
      clippedLandmarkCount,
      jumpDetected: true,
      maxDisplacement: roundedDisp,
      flags,
      guidance: 'Sudden tracking jump detected. Keep a single subject in frame with steady camera.',
    };
  }

  if (missingLandmarkCount > 0 || clippedLandmarkCount > 1) {
    return {
      isReliable: false,
      status: 'low_confidence',
      averageVisibility,
      missingLandmarkCount,
      clippedLandmarkCount,
      jumpDetected: false,
      maxDisplacement: roundedDisp,
      flags,
      guidance: 'Step slightly back so head, hips, knees, and ankles stay inside the frame.',
    };
  }

  if (clippedLandmarkCount === 1 || averageVisibility < 0.72) {
    return {
      isReliable: true,
      status: 'moderate',
      averageVisibility,
      missingLandmarkCount: 0,
      clippedLandmarkCount,
      jumpDetected: false,
      maxDisplacement: roundedDisp,
      flags,
      guidance: 'Tracking usable; minor framing or lighting improvement recommended.',
    };
  }

  return {
    isReliable: true,
    status: 'optimal',
    averageVisibility,
    missingLandmarkCount: 0,
    clippedLandmarkCount: 0,
    jumpDetected: false,
    maxDisplacement: roundedDisp,
    flags: [],
    guidance: 'Pose landmarks are clearly visible and stable.',
  };
}

/**
 * Applies confidence-weighted EMA smoothing to a numeric angle measurement
 * while avoiding lag during genuine movement and rejecting non-finite inputs.
 */
export function smoothAngleWithConfidence(
  rawAngle: number | null | undefined,
  previousSmoothed: number | null,
  confidence: number,
  baseAlpha = 0.65
): number | null {
  if (rawAngle === null || rawAngle === undefined || !Number.isFinite(rawAngle)) {
    return previousSmoothed;
  }
  if (previousSmoothed === null || !Number.isFinite(previousSmoothed)) {
    return Math.round(rawAngle * 10) / 10;
  }

  const clampedConf = Math.max(0.25, Math.min(1, Number.isFinite(confidence) ? confidence : 0.5));
  const adaptiveAlpha = Math.max(0.2, Math.min(0.85, baseAlpha * clampedConf));
  return Math.round((adaptiveAlpha * rawAngle + (1 - adaptiveAlpha) * previousSmoothed) * 10) / 10;
}
