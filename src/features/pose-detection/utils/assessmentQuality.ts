/**
 * PratibhaScan Web — Assessment Quality & Confidence Scoring
 *
 * Strictly separates:
 * 1. Assessment Quality (tracking coverage, frame completeness, camera suitability)
 * 2. Measurement Confidence Tier (data trustworthiness for automated feedback)
 * 3. Athletic Ability (never conflated with camera/tracking quality)
 *
 * Avoids presenting arbitrary percentages as scientifically validated accuracy.
 */

import type { SquatSessionMetrics } from '../types/squat.types';

export interface AssessmentQualityBreakdown {
  qualityTier: 'high' | 'moderate' | 'low' | 'insufficient';
  trackingCoveragePercent: number;
  completedRepCount: number;
  partialRepCount: number;
  movementInterruptions: number;
  cameraSuitabilityNote: string;
  reliabilityDisclaimer: string;
}

/**
 * Evaluates the technical quality of a recorded pose assessment session
 * independently of the athlete's physical performance.
 */
export function evaluateAssessmentQuality(
  metrics: SquatSessionMetrics
): AssessmentQualityBreakdown {
  const coverage = Math.max(0, Math.min(100, Math.round(metrics.trackingCoveragePercent ?? 0)));
  const completedRepCount = metrics.repHistory.filter((r) => r.isCompleted !== false).length;
  const partialRepCount = metrics.partialRepCount ?? 0;
  const movementInterruptions = metrics.movementInterruptions ?? 0;

  let qualityTier: AssessmentQualityBreakdown['qualityTier'] = 'high';
  let cameraSuitabilityNote = 'Camera framing and landmark visibility remained steady throughout the session.';

  if (completedRepCount === 0 && partialRepCount === 0) {
    qualityTier = 'insufficient';
    cameraSuitabilityNote = 'No movement repetitions captured yet.';
  } else if (coverage < 60 || metrics.trackingQuality === 'lost' || metrics.trackingQuality === 'poor') {
    qualityTier = 'low';
    cameraSuitabilityNote =
      'Low landmark visibility or frequent tracking loss; reposition 6–9 ft from camera in even lighting.';
  } else if (coverage < 80 || movementInterruptions >= 2 || metrics.primarySide === 'unknown') {
    qualityTier = 'moderate';
    cameraSuitabilityNote =
      'Usable tracking with minor framing interruptions; side or 45° oblique angle can improve depth consistency.';
  }

  return {
    qualityTier,
    trackingCoveragePercent: coverage,
    completedRepCount,
    partialRepCount,
    movementInterruptions,
    cameraSuitabilityNote,
    reliabilityDisclaimer:
      'Quality tier reflects 2D camera tracking suitability only — not athletic ability, scientific accuracy, or medical validity.',
  };
}
