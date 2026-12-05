import type { NormalizedLandmark } from '../types/pose.types';
import type { SquatSessionMetrics } from '../types/squat.types';

/**
 * Reusable movement-recognition contract for future exercises
 * (e.g., push-ups, lunges, jumping, shoulder mobility, balance).
 * Only Bodyweight Squat is currently implemented and validated in software.
 */
export interface MovementRecognizer<TMetrics> {
  readonly movementId: string;
  startSession(now?: number): void;
  pauseSession(now?: number): void;
  reset(): void;
  processFrame(landmarks: NormalizedLandmark[] | null, now?: number): TMetrics;
  getMetrics(now?: number): TMetrics;
}

export interface ExplainableFeedbackItem {
  id: string;
  phase: 'standing' | 'descending' | 'bottom' | 'ascending' | 'session';
  observation: string;
  supportingMeasurement: string;
  whyItMatters: string;
  practiceCue: string;
  confidenceNote: string;
}

export interface SquatConsistencyIndicator {
  /** Assistive indicator [0-100], NOT a clinical or professional talent rating */
  assistiveConsistencyIndex: number | null;
  confidenceTier: 'reliable' | 'low_confidence' | 'insufficient_data';
  rawMeasurements: {
    completedReps: number;
    partialReps: number;
    trackingCoveragePercent: number;
    meanMinKneeAngleDeg: number | null;
    kneeAngleStdDevDeg: number | null;
  };
  limitationNote: string;
}

const MIN_RELIABLE_COVERAGE_PERCENT = 60;

/**
 * Generates reproducible movement quality indicators from raw SquatSessionMetrics.
 * Separates raw measurements from assistive quality indicators and gates on tracking coverage.
 */
export function computeSquatConsistencyIndicator(
  metrics: SquatSessionMetrics
): SquatConsistencyIndicator {
  const coverage = metrics.trackingCoveragePercent ?? 100;
  const completed = metrics.repHistory.filter((r) => r.isCompleted !== false);
  const completedCount = completed.length;

  const minKnees = completed.map((r) => r.minKneeAngle).filter((v) => Number.isFinite(v));
  const meanMinKnee =
    minKnees.length > 0
      ? Math.round((minKnees.reduce((a, b) => a + b, 0) / minKnees.length) * 10) / 10
      : null;

  let stdDev: number | null = null;
  if (minKnees.length > 1 && meanMinKnee !== null) {
    const variance =
      minKnees.reduce((acc, v) => acc + Math.pow(v - meanMinKnee, 2), 0) / minKnees.length;
    stdDev = Math.round(Math.sqrt(variance) * 10) / 10;
  }

  if (completedCount === 0) {
    return {
      assistiveConsistencyIndex: null,
      confidenceTier: 'insufficient_data',
      rawMeasurements: {
        completedReps: 0,
        partialReps: metrics.partialRepCount,
        trackingCoveragePercent: coverage,
        meanMinKneeAngleDeg: null,
        kneeAngleStdDevDeg: null,
      },
      limitationNote:
        'At least one completed repetition is required before computing consistency indicators.',
    };
  }

  if (coverage < MIN_RELIABLE_COVERAGE_PERCENT) {
    return {
      assistiveConsistencyIndex: null,
      confidenceTier: 'low_confidence',
      rawMeasurements: {
        completedReps: completedCount,
        partialReps: metrics.partialRepCount,
        trackingCoveragePercent: coverage,
        meanMinKneeAngleDeg: meanMinKnee,
        kneeAngleStdDevDeg: stdDev,
      },
      limitationNote: `Tracking coverage (${coverage}%) is below the ${MIN_RELIABLE_COVERAGE_PERCENT}% reliability threshold; score withheld.`,
    };
  }

  // Deterministic weighting: completion ratio (50%) + depth consistency (30%) + tracking coverage (20%)
  const totalAttempts = completedCount + metrics.partialRepCount;
  const completionRatio = totalAttempts > 0 ? completedCount / totalAttempts : 1;
  const depthConsistencyFactor =
    stdDev === null ? 1 : Math.max(0, Math.min(1, 1 - stdDev / 30));
  const coverageFactor = Math.max(0, Math.min(1, coverage / 100));

  const index = Math.round(
    (completionRatio * 0.5 + depthConsistencyFactor * 0.3 + coverageFactor * 0.2) * 100
  );

  return {
    assistiveConsistencyIndex: index,
    confidenceTier: 'reliable',
    rawMeasurements: {
      completedReps: completedCount,
      partialReps: metrics.partialRepCount,
      trackingCoveragePercent: coverage,
      meanMinKneeAngleDeg: meanMinKnee,
      kneeAngleStdDevDeg: stdDev,
    },
    limitationNote:
      'Assistive 2D camera consistency indicator only; not a medical diagnosis or official talent rating.',
  };
}

/**
 * Generates structured, explainable feedback grounded strictly in observed measurements.
 * Refuses to generate coaching advice when tracking coverage < 60% or 0 reps are completed.
 */
export function generateExplainableSquatFeedback(
  metrics: SquatSessionMetrics
): ExplainableFeedbackItem[] {
  const coverage = metrics.trackingCoveragePercent ?? 100;
  const completed = metrics.repHistory.filter((r) => r.isCompleted !== false);

  if (coverage < MIN_RELIABLE_COVERAGE_PERCENT) {
    return [
      {
        id: 'low-coverage-gate',
        phase: 'session',
        observation: 'Pose tracking coverage was too low for reliable movement feedback.',
        supportingMeasurement: `Tracking coverage: ${coverage}% (minimum required: ${MIN_RELIABLE_COVERAGE_PERCENT}%)`,
        whyItMatters:
          'Occluded joints, low lighting, or partial framing can distort 2D joint angle estimates.',
        practiceCue:
          'Ensure full-body visibility 6–9 ft from the camera in even lighting before starting.',
        confidenceNote: 'Feedback withheld due to insufficient landmark confidence.',
      },
    ];
  }

  if (completed.length === 0) {
    return [
      {
        id: 'no-completed-reps',
        phase: 'session',
        observation: 'No completed bodyweight squat repetitions were recorded.',
        supportingMeasurement: `Completed reps: 0; Partial reps: ${metrics.partialRepCount}`,
        whyItMatters:
          'Movement phase analysis requires a full descent, bottom inflection, and return to standing.',
        practiceCue:
          'Perform controlled squats until thighs approach parallel and return fully upright.',
        confidenceNote: '2D monocular camera estimate.',
      },
    ];
  }

  const items: ExplainableFeedbackItem[] = [];
  const avgMinKnee =
    Math.round(
      (completed.reduce((acc, r) => acc + r.minKneeAngle, 0) / completed.length) * 10
    ) / 10;

  items.push({
    id: 'squat-depth-summary',
    phase: 'bottom',
    observation:
      avgMinKnee <= 100
        ? 'Consistent parallel or below-parallel knee flexion observed at the bottom phase.'
        : 'Squat depth stayed above parallel across completed repetitions.',
    supportingMeasurement: `Mean minimum knee angle: ${avgMinKnee}° across ${completed.length} completed rep(s)`,
    whyItMatters:
      'Reaching consistent knee flexion depth supports comparable multi-session tracking.',
    practiceCue:
      avgMinKnee <= 100
        ? 'Maintain this controlled bottom position and smooth ascent.'
        : 'Gradually practise descending until hip crease approaches knee level while keeping heels grounded.',
    confidenceNote: `2D image-plane angle (${metrics.primarySide} side, ${coverage}% tracking coverage).`,
  });

  if (metrics.partialRepCount > 0) {
    items.push({
      id: 'partial-reps-observed',
      phase: 'ascending',
      observation: 'Some repetitions did not reach full depth or full standing extension.',
      supportingMeasurement: `Partial reps: ${metrics.partialRepCount} vs. Completed reps: ${completed.length}`,
      whyItMatters:
        'Partial reps are excluded from completed counts to keep repetition tracking consistent.',
      practiceCue: 'Pause briefly at standing between reps to ensure full hip and knee extension.',
      confidenceNote: 'State-machine hysteresis gating active.',
    });
  }

  const timedReps = completed.filter(
    (r) => typeof r.durationMs === 'number' && Number.isFinite(r.durationMs) && r.durationMs > 0
  );
  if (timedReps.length >= 2) {
    const avgDurationSec =
      Math.round(
        (timedReps.reduce((acc, r) => acc + r.durationMs, 0) / timedReps.length / 1000) * 10
      ) / 10;
    items.push({
      id: 'rep-tempo-summary',
      phase: 'session',
      observation: `Average completed repetition duration was ${avgDurationSec.toFixed(1)}s.`,
      supportingMeasurement: `Measured across ${timedReps.length} completed repetition(s) (experimental threshold range: 1.5s–4.5s controlled tempo).`,
      whyItMatters:
        'Consistent repetition tempo helps reduce rushed bottom bounce and improves multi-session comparability.',
      practiceCue:
        'Review repetition pacing with a qualified coach if you want to refine eccentric descent control.',
      confidenceNote: `2D session timer estimate (${coverage}% tracking coverage). Assistive guidance only, not medical advice.`,
    });
  }

  return items;
}

export interface RejectedRepetitionExplanation {
  repNumber: number;
  reasonCode: 'partial_depth' | 'tracking_or_timeout';
  explanation: string;
  observedMeasurement: string;
}

/**
 * Explains why incomplete or partial repetitions were excluded from completed counts.
 */
export function explainRejectedRepetitions(
  metrics: SquatSessionMetrics
): RejectedRepetitionExplanation[] {
  return metrics.repHistory
    .filter((r) => r.isCompleted === false)
    .map((r) => ({
      repNumber: r.repNumber,
      reasonCode: 'partial_depth',
      explanation:
        r.qualityFeedback ??
        'Repetition turned upward before reaching the experimental parallel knee-flexion threshold (<= 100 deg).',
      observedMeasurement: `Min 2D knee angle: ${r.minKneeAngle}°; Duration: ${r.durationMs}ms`,
    }));
}
