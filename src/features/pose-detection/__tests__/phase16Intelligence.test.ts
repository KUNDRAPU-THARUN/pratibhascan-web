import { describe, it, expect } from 'vitest';
import {
  evaluatePoseReliability,
  smoothAngleWithConfidence,
} from '../utils/landmarkReliability';
import {
  calculateRangeOfMotion,
  calculateMovementTempo,
  calculateMovementConsistency,
  calculatePostureStability,
  POSE_LANDMARKS,
} from '../utils/biomechanics';
import { evaluateAssessmentQuality } from '../utils/assessmentQuality';
import {
  explainRejectedRepetitions,
  generateExplainableSquatFeedback,
} from '../utils/movementIntelligence';
import { MULTI_SPORT_AI_ARCHITECTURE } from '../utils/multiSportArchitecture';
import {
  buildLongitudinalAnalytics,
  generateAthletePerformanceSummary,
  generateAdaptiveRecommendations,
} from '../../athlete/performanceIntelligence';
import type { NormalizedLandmark } from '../types/pose.types';
import type { SquatSessionMetrics } from '../types/squat.types';

function makeValidLandmarks(offsetX = 0): NormalizedLandmark[] {
  const arr: NormalizedLandmark[] = Array.from({ length: 33 }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
    visibility: 0.95,
    presence: 0.95,
  }));
  const indices = [
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.RIGHT_SHOULDER,
    POSE_LANDMARKS.LEFT_HIP,
    POSE_LANDMARKS.RIGHT_HIP,
    POSE_LANDMARKS.LEFT_KNEE,
    POSE_LANDMARKS.RIGHT_KNEE,
    POSE_LANDMARKS.LEFT_ANKLE,
    POSE_LANDMARKS.RIGHT_ANKLE,
  ];
  for (const idx of indices) {
    arr[idx] = { x: 0.4 + offsetX, y: 0.5, z: 0, visibility: 0.92, presence: 0.95 };
  }
  return arr;
}

const sampleMetrics: SquatSessionMetrics = {
  repetitionCount: 2,
  partialRepCount: 1,
  currentState: 'standing',
  kneeAngle: 170,
  hipAngle: 172,
  trunkAngle: 8,
  minKneeAngleInCurrentRep: null,
  lastRepDurationMs: 2400,
  primarySide: 'bilateral',
  trackingQuality: 'optimal',
  sessionDurationSec: 25,
  isSessionActive: false,
  trackingCoveragePercent: 92,
  movementInterruptions: 0,
  repHistory: [
    {
      repNumber: 1,
      durationMs: 2200,
      minKneeAngle: 94,
      maxHipFlexionAngle: 86,
      completedAt: 10000,
      side: 'bilateral',
      isCompleted: true,
    },
    {
      repNumber: 2,
      durationMs: 1400,
      minKneeAngle: 122,
      maxHipFlexionAngle: 118,
      completedAt: 14000,
      side: 'bilateral',
      isCompleted: false,
      qualityFeedback: 'Partial depth: turned around before parallel',
    },
    {
      repNumber: 3,
      durationMs: 2600,
      minKneeAngle: 92,
      maxHipFlexionAngle: 84,
      completedAt: 18000,
      side: 'bilateral',
      isCompleted: true,
    },
  ],
};

describe('Phase 16 — Pose Reliability, Biomechanics & Personalisation', () => {
  it('detects missing poses, edge clipping, and sudden landmark jumps', () => {
    expect(evaluatePoseReliability(null).status).toBe('insufficient');

    const prev = makeValidLandmarks(0);
    const currNormal = makeValidLandmarks(0.02);
    expect(evaluatePoseReliability(currNormal, prev).isReliable).toBe(true);

    const currJump = makeValidLandmarks(0.35);
    const jumpReport = evaluatePoseReliability(currJump, prev);
    expect(jumpReport.jumpDetected).toBe(true);
    expect(jumpReport.isReliable).toBe(false);
    expect(jumpReport.flags).toContain('sudden_landmark_jump');
  });

  it('smooths angles with confidence weighting and rejects non-finite inputs', () => {
    expect(smoothAngleWithConfidence(Number.NaN, 120, 0.9)).toBe(120);
    const smoothed = smoothAngleWithConfidence(100, 120, 0.8, 0.5);
    expect(smoothed).not.toBeNull();
    expect(smoothed!).toBeGreaterThan(100);
    expect(smoothed!).toBeLessThan(120);
  });

  it('computes 2D ROM, tempo, consistency, and posture stability safely', () => {
    const rom = calculateRangeOfMotion([170, 95, 90, Number.NaN, 165]);
    expect(rom?.minDeg).toBe(90);
    expect(rom?.maxDeg).toBe(170);
    expect(rom?.romDeg).toBe(80);
    expect(rom?.is2DEstimate).toBe(true);

    const tempo = calculateMovementTempo(1200, 300, 1000);
    expect(tempo?.tempoLabel).toBe('1.2s : 0.3s : 1.0s');
    expect(tempo?.totalDurationMs).toBe(2500);

    const consistency = calculateMovementConsistency([90, 92, 94]);
    expect(consistency?.mean).toBe(92);
    expect(consistency?.sampleCount).toBe(3);

    const posture = calculatePostureStability([10, 14, 18]);
    expect(posture?.stabilityStatus).toBe('steady');
  });

  it('evaluates assessment quality separately and explains rejected reps', () => {
    const quality = evaluateAssessmentQuality(sampleMetrics);
    expect(quality.qualityTier).toBe('high');
    expect(quality.completedRepCount).toBe(2);
    expect(quality.partialRepCount).toBe(1);

    const rejected = explainRejectedRepetitions(sampleMetrics);
    expect(rejected).toHaveLength(1);
    expect(rejected[0].repNumber).toBe(2);

    const feedback = generateExplainableSquatFeedback(sampleMetrics);
    expect(feedback.some((f) => f.id === 'rep-tempo-summary')).toBe(true);
  });

  it('builds longitudinal analytics and enforces minor safeguards without fabricating history', () => {
    const sessions = [
      {
        id: 's1',
        date: '2026-10-01',
        venue: 'Track',
        verified: true,
        evaluatorName: 'Coach A',
        organizationName: 'Academy',
        results: [
          {
            id: 'r1',
            protocolCode: 'SPRINT_30M',
            protocolTitle: '30m Sprint',
            protocolCategory: 'Speed',
            unit: 'seconds',
            lowerIsBetter: true,
            trial1: 4.2,
            trial2: 4.15,
            trial3: null,
            bestScore: 4.15,
            percentileRank: null,
            status: 'verified' as const,
          },
        ],
      },
      {
        id: 's2',
        date: '2026-11-15',
        venue: 'Track',
        verified: true,
        evaluatorName: 'Coach A',
        organizationName: 'Academy',
        results: [
          {
            id: 'r2',
            protocolCode: 'SPRINT_30M',
            protocolTitle: '30m Sprint',
            protocolCategory: 'Speed',
            unit: 'seconds',
            lowerIsBetter: true,
            trial1: 4.0,
            trial2: 3.98,
            trial3: 4.02,
            bestScore: 3.98,
            percentileRank: null,
            status: 'verified' as const,
          },
        ],
      },
    ];

    const series = buildLongitudinalAnalytics(sessions);
    expect(series).toHaveLength(1);
    expect(series[0].trend).toBe('improved');

    const summary = generateAthletePerformanceSummary({
      id: 'ath-1',
      primarySport: 'Athletics',
      isMinor: true,
      assessmentSessions: sessions,
    });
    expect(summary.totalSessions).toBe(2);

    const recs = generateAdaptiveRecommendations(summary);
    expect(recs.every((r) => r.requiresCoachOrGuardianReview)).toBe(true);
    expect(recs.some((r) => r.category === 'coach_review')).toBe(true);
  });

  it('separates experimental multi-sport modules from active squat conditioning', () => {
    expect(MULTI_SPORT_AI_ARCHITECTURE).toHaveLength(10);
    const experimental = MULTI_SPORT_AI_ARCHITECTURE.filter(
      (m) => m.productionStatus === 'experimental_not_implemented'
    );
    expect(experimental).toHaveLength(9);
  });
});
