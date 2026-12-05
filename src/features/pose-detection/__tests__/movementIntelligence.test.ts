import { describe, it, expect } from 'vitest';
import {
  calculateShoulderAngle,
  calculateElbowAngle,
  calculateBilateralSymmetry,
  evaluateFrameLandmarkQuality,
  POSE_LANDMARKS,
} from '../utils/biomechanics';
import {
  computeSquatConsistencyIndicator,
  generateExplainableSquatFeedback,
} from '../utils/movementIntelligence';
import type { NormalizedLandmark } from '../types/pose.types';
import type { SquatSessionMetrics } from '../types/squat.types';

function makeBaseMetrics(overrides: Partial<SquatSessionMetrics> = {}): SquatSessionMetrics {
  return {
    currentState: 'standing',
    repetitionCount: 2,
    partialRepCount: 0,
    kneeAngle: 172,
    hipAngle: 170,
    trunkAngle: 5,
    minKneeAngleInCurrentRep: null,
    leftKneeAngle: 172,
    rightKneeAngle: 171,
    leftHipAngle: 170,
    rightHipAngle: 169,
    depthProxy: 'parallel',
    primarySide: 'left',
    trackingQuality: 'optimal',
    isSessionActive: false,
    lastRepDurationMs: 2200,
    sessionDurationSec: 15,
    trackingCoveragePercent: 95,
    movementInterruptions: 0,
    currentFeedbackMessage: 'Repetition 2 complete.',
    repHistory: [
      {
        repNumber: 1,
        durationMs: 2100,
        descentDurationMs: 900,
        bottomDurationMs: 200,
        ascentDurationMs: 1000,
        minKneeAngle: 92,
        maxHipFlexionAngle: 85,
        maxTrunkLeanAngle: 18,
        depthClassification: 'parallel',
        isCompleted: true,
        completedAt: 1000,
        side: 'left',
      },
      {
        repNumber: 2,
        durationMs: 2200,
        descentDurationMs: 950,
        bottomDurationMs: 250,
        ascentDurationMs: 1000,
        minKneeAngle: 95,
        maxHipFlexionAngle: 88,
        maxTrunkLeanAngle: 20,
        depthClassification: 'parallel',
        isCompleted: true,
        completedAt: 4000,
        side: 'left',
      },
    ],
    ...overrides,
  };
}

describe('Phase 11 — Biomechanics & Explainable Movement Intelligence', () => {
  it('computes 90-degree shoulder and elbow angles and guards zero-length vectors', () => {
    expect(
      calculateShoulderAngle({ x: 0.5, y: 0.8 }, { x: 0.5, y: 0.4 }, { x: 0.8, y: 0.4 })
    ).toBe(90);
    expect(
      calculateElbowAngle({ x: 0.2, y: 0.4 }, { x: 0.5, y: 0.4 }, { x: 0.5, y: 0.7 })
    ).toBe(90);
    expect(
      calculateElbowAngle({ x: 0.5, y: 0.4 }, { x: 0.5, y: 0.4 }, { x: 0.6, y: 0.4 })
    ).toBeNull();
  });

  it('evaluates bilateral symmetry across balanced, mild, and notable asymmetry', () => {
    expect(calculateBilateralSymmetry(92, 95)?.status).toBe('balanced');
    expect(calculateBilateralSymmetry(90, 102)?.status).toBe('mild_asymmetry');
    expect(calculateBilateralSymmetry(85, 110)?.status).toBe('notable_asymmetry');
    expect(calculateBilateralSymmetry(null, 90)).toBeNull();
  });

  it('evaluates frame landmark quality for good, low_confidence, and missing landmarks', () => {
    const landmarks: NormalizedLandmark[] = Array.from({ length: 33 }, () => ({
      x: 0.5,
      y: 0.5,
      z: 0,
      visibility: 0.9,
      presence: 0.9,
    }));
    const required = [POSE_LANDMARKS.LEFT_HIP, POSE_LANDMARKS.LEFT_KNEE, POSE_LANDMARKS.LEFT_ANKLE];
    expect(evaluateFrameLandmarkQuality(landmarks, required, 0.5).status).toBe('good');

    landmarks[POSE_LANDMARKS.LEFT_ANKLE].visibility = 0.2;
    expect(evaluateFrameLandmarkQuality(landmarks, required, 0.5).status).toBe('low_confidence');

    expect(evaluateFrameLandmarkQuality(null, required, 0.5).status).toBe('insufficient');
  });

  it('withholds consistency score when tracking coverage < 60% or 0 reps completed', () => {
    const lowCoverage = computeSquatConsistencyIndicator(
      makeBaseMetrics({ trackingCoveragePercent: 45 })
    );
    expect(lowCoverage.confidenceTier).toBe('low_confidence');
    expect(lowCoverage.assistiveConsistencyIndex).toBeNull();

    const zeroReps = computeSquatConsistencyIndicator(
      makeBaseMetrics({ repetitionCount: 0, repHistory: [] })
    );
    expect(zeroReps.confidenceTier).toBe('insufficient_data');
    expect(zeroReps.assistiveConsistencyIndex).toBeNull();
  });

  it('computes reproducible consistency index and explainable feedback for reliable sessions', () => {
    const metrics = makeBaseMetrics({ partialRepCount: 1 });
    const indicator = computeSquatConsistencyIndicator(metrics);
    expect(indicator.confidenceTier).toBe('reliable');
    expect(indicator.assistiveConsistencyIndex).toBeGreaterThan(70);

    const feedback = generateExplainableSquatFeedback(metrics);
    expect(feedback.some((f) => f.id === 'squat-depth-summary')).toBe(true);
    expect(feedback.some((f) => f.id === 'partial-reps-observed')).toBe(true);
    expect(feedback[0].supportingMeasurement).toContain('93.5°');
  });

  it('refuses coaching feedback when tracking coverage is below 60%', () => {
    const feedback = generateExplainableSquatFeedback(
      makeBaseMetrics({ trackingCoveragePercent: 40 })
    );
    expect(feedback).toHaveLength(1);
    expect(feedback[0].id).toBe('low-coverage-gate');
  });
});
