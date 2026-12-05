/**
 * PratibhaScan Web — Personalised Athlete Performance & Adaptive Recommendation Engine
 *
 * Operates strictly on an athlete's own authorised assessment history.
 * - Never invents missing historical values.
 * - Never infers medical conditions or injury risk.
 * - Distinguishes observed results from assistive recommendations.
 * - Enforces minor safeguards requiring qualified coach/guardian involvement.
 */

import type { AthleteDashboardData } from './athleteService';

export type RecommendationCategory =
  | 'technique_practice'
  | 'movement_consistency'
  | 'controlled_repetition'
  | 'mobility_practice'
  | 'assessment_repetition'
  | 'coach_review';

export interface ProtocolTrendSeries {
  protocolCode: string;
  protocolTitle: string;
  unit: string;
  lowerIsBetter: boolean;
  points: Array<{
    sessionId: string;
    date: string;
    bestScore: number;
    verified: boolean;
    trialCount: number;
  }>;
  trend: 'improved' | 'steady' | 'declined' | 'insufficient_history';
  delta: number | null;
  honestyNote: string;
}

export interface AthletePerformanceSummary {
  athleteId: string;
  primarySport: string;
  isMinor: boolean;
  totalSessions: number;
  verifiedSessions: number;
  protocolSeries: ProtocolTrendSeries[];
  observedHighlights: string[];
  improvementAreas: string[];
  dataCompletenessNote: string;
}

export interface AdaptiveTrainingRecommendation {
  id: string;
  category: RecommendationCategory;
  title: string;
  reason: string;
  evidence: string;
  practiceFocus: string;
  difficultyLevel: 'introductory' | 'foundational' | 'progressive';
  requiresCoachOrGuardianReview: boolean;
  limitations: string;
}

/**
 * Builds chronological per-protocol longitudinal series from real assessment sessions.
 * Never fabricates missing points or compares incompatible protocols.
 */
export function buildLongitudinalAnalytics(
  sessions: AthleteDashboardData['assessmentSessions']
): ProtocolTrendSeries[] {
  const byProtocol = new Map<
    string,
    {
      protocolCode: string;
      protocolTitle: string;
      unit: string;
      lowerIsBetter: boolean;
      points: ProtocolTrendSeries['points'];
    }
  >();

  const sortedSessions = [...sessions].sort((a, b) => a.date.localeCompare(b.date));

  for (const session of sortedSessions) {
    for (const res of session.results) {
      if (typeof res.bestScore !== 'number' || !Number.isFinite(res.bestScore)) {
        continue;
      }

      const trials = [res.trial1, res.trial2, res.trial3].filter(
        (t): t is number => typeof t === 'number' && Number.isFinite(t)
      );

      if (!byProtocol.has(res.protocolCode)) {
        byProtocol.set(res.protocolCode, {
          protocolCode: res.protocolCode,
          protocolTitle: res.protocolTitle,
          unit: res.unit,
          lowerIsBetter: res.lowerIsBetter,
          points: [],
        });
      }

      byProtocol.get(res.protocolCode)!.points.push({
        sessionId: session.id,
        date: session.date,
        bestScore: res.bestScore,
        verified: session.verified,
        trialCount: trials.length,
      });
    }
  }

  const seriesList: ProtocolTrendSeries[] = [];

  for (const entry of byProtocol.values()) {
    const { points, lowerIsBetter } = entry;

    if (points.length < 2) {
      seriesList.push({
        ...entry,
        trend: 'insufficient_history',
        delta: null,
        honestyNote:
          'Only one recorded session for this protocol; repeat under matching conditions to evaluate trend.',
      });
      continue;
    }

    const first = points[0].bestScore;
    const latest = points[points.length - 1].bestScore;
    const rawDelta = Math.round((latest - first) * 100) / 100;
    const improvement = lowerIsBetter ? first - latest : latest - first;

    let trend: ProtocolTrendSeries['trend'] = 'steady';
    if (Math.abs(improvement) < 0.01) {
      trend = 'steady';
    } else if (improvement > 0) {
      trend = 'improved';
    } else {
      trend = 'declined';
    }

    seriesList.push({
      ...entry,
      trend,
      delta: rawDelta,
      honestyNote:
        points.some((p) => !p.verified)
          ? 'Includes draft/unverified session(s); compare verified sessions under consistent venue/equipment.'
          : 'Based on verified sessions recorded for the same protocol.',
    });
  }

  return seriesList;
}

/**
 * Generates an explainable personal performance summary strictly from the athlete's real history.
 */
export function generateAthletePerformanceSummary(
  athlete: Pick<
    AthleteDashboardData,
    'id' | 'primarySport' | 'isMinor' | 'assessmentSessions'
  >,
  selectedGoal?: string
): AthletePerformanceSummary {
  const sessions = athlete.assessmentSessions ?? [];
  const verifiedSessions = sessions.filter((s) => s.verified).length;
  const protocolSeries = buildLongitudinalAnalytics(sessions);

  const observedHighlights: string[] = [];
  const improvementAreas: string[] = [];

  if (sessions.length === 0) {
    observedHighlights.push('No completed assessment sessions recorded yet.');
    improvementAreas.push('Complete an initial baseline assessment with a verified evaluator.');
  } else {
    observedHighlights.push(
      `Recorded ${sessions.length} assessment session(s) (${verifiedSessions} verified) for ${athlete.primarySport}.`
    );

    for (const series of protocolSeries) {
      if (series.trend === 'improved' && series.delta !== null) {
        observedHighlights.push(
          `${series.protocolTitle}: improved from ${series.points[0].bestScore} to ${series.points[series.points.length - 1].bestScore} ${series.unit}.`
        );
      } else if (series.trend === 'declined') {
        improvementAreas.push(
          `${series.protocolTitle}: latest result (${series.points[series.points.length - 1].bestScore} ${series.unit}) trailed earlier baseline (${series.points[0].bestScore} ${series.unit}).`
        );
      } else if (series.trend === 'insufficient_history') {
        improvementAreas.push(
          `${series.protocolTitle}: single baseline recorded; schedule a repeat session for trend tracking.`
        );
      }
    }
  }

  if (selectedGoal && selectedGoal.trim().length > 0) {
    observedHighlights.push(`Athlete-selected focus goal: ${selectedGoal.trim()}.`);
  }

  return {
    athleteId: athlete.id,
    primarySport: athlete.primarySport,
    isMinor: athlete.isMinor,
    totalSessions: sessions.length,
    verifiedSessions,
    protocolSeries,
    observedHighlights,
    improvementAreas,
    dataCompletenessNote:
      sessions.length < 2
        ? 'Limited longitudinal history; trends require at least two comparable sessions.'
        : 'Longitudinal summary computed from stored assessment sessions without synthetic interpolation.',
  };
}

/**
 * Produces structured, non-medical adaptive practice recommendations with minor safeguards.
 */
export function generateAdaptiveRecommendations(
  summary: AthletePerformanceSummary
): AdaptiveTrainingRecommendation[] {
  const recommendations: AdaptiveTrainingRecommendation[] = [];
  const minorSafeDifficulty: AdaptiveTrainingRecommendation['difficultyLevel'] = summary.isMinor
    ? 'introductory'
    : 'foundational';

  if (summary.totalSessions === 0) {
    recommendations.push({
      id: 'baseline-assessment',
      category: 'assessment_repetition',
      title: 'Establish Baseline Assessment',
      reason: 'No historical assessment records exist to personalise progression.',
      evidence: '0 recorded assessment sessions in athlete profile.',
      practiceFocus:
        'Complete a supervised baseline battery and AI Pose Squat check in even lighting.',
      difficultyLevel: 'introductory',
      requiresCoachOrGuardianReview: summary.isMinor,
      limitations: 'Baseline scheduling depends on evaluator availability and facility conditions.',
    });
    return recommendations;
  }

  const singlePointProtocols = summary.protocolSeries.filter(
    (s) => s.trend === 'insufficient_history'
  );
  if (singlePointProtocols.length > 0) {
    recommendations.push({
      id: 'repeat-comparable-session',
      category: 'assessment_repetition',
      title: 'Schedule Follow-Up Reassessment',
      reason: 'Trend analysis requires at least two sessions under comparable conditions.',
      evidence: `${singlePointProtocols.length} protocol(s) currently have only 1 recorded session.`,
      practiceFocus: `Re-test ${singlePointProtocols[0].protocolTitle} after 2–4 weeks under similar warm-up and surface conditions.`,
      difficultyLevel: minorSafeDifficulty,
      requiresCoachOrGuardianReview: summary.isMinor,
      limitations: 'Cross-session comparison is unreliable if footwear, surface, or camera setup changes.',
    });
  }

  recommendations.push({
    id: 'controlled-technique-focus',
    category: 'technique_practice',
    title: 'Controlled Movement Quality Practice',
    reason: 'Consistent movement mechanics support reliable longitudinal tracking.',
    evidence: `${summary.totalSessions} session(s) recorded under ${summary.primarySport}.`,
    practiceFocus:
      'Practise slow, controlled bodyweight squats with full-body camera framing (6–9 ft) to build repeatable depth and tempo.',
    difficultyLevel: minorSafeDifficulty,
    requiresCoachOrGuardianReview: summary.isMinor,
    limitations:
      '2D camera feedback is assistive only and does not replace in-person coaching or medical clearance.',
  });

  if (summary.isMinor) {
    recommendations.push({
      id: 'minor-coach-guardian-review',
      category: 'coach_review',
      title: 'Guardian & Coach Supervision Check',
      reason: 'Athlete profile is flagged as a minor (< 18 years).',
      evidence: 'Minor safeguard policy active on athlete account.',
      practiceFocus:
        'Review all practice volumes, rest days, and assessment results with a parent/guardian and qualified coach.',
      difficultyLevel: 'introductory',
      requiresCoachOrGuardianReview: true,
      limitations:
        'PratibhaScan does not prescribe intense training loads or age-unverified progressions.',
    });
  }

  return recommendations;
}
