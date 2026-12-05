/**
 * PratibhaScan Web — Phase 21 Real-World Pilot Validation & Issue Classification
 *
 * Strictly separates automated/simulated checks from physical-device & human-subject
 * validation. Never invents reference accuracy or pilot participant metrics.
 */

export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low';

export interface PilotIssueRecord {
  id: string;
  description: string;
  reproductionSteps: string;
  expectedResult: string;
  actualResult: string;
  severity: IssueSeverity;
  affectedRole: 'athlete' | 'academy' | 'institution' | 'public';
  rootCause: string;
  proposedFix: string;
  verificationStatus: 'open' | 'fixed_verified' | 'pending_physical_test';
}

export interface ValidationComparisonPair {
  testId: string;
  aiEstimatedDeg: number;
  referenceMeasuredDeg: number;
}

export interface ValidationErrorSummary {
  sampleCount: number;
  meanAbsoluteErrorDeg: number | null;
  rmseDeg: number | null;
  meanBiasDeg: number | null;
  status: 'validated_sample' | 'pending_reference_data';
  note: string;
}

/**
 * Computes MAE, RMSE, and signed measurement bias between AI 2D estimates and
 * an independent reference method (e.g., goniometer / optical motion capture).
 * Returns 'pending_reference_data' if no real comparison pairs exist.
 */
export function computeValidationErrorMetrics(
  pairs: ValidationComparisonPair[]
): ValidationErrorSummary {
  const valid = pairs.filter(
    (p) => Number.isFinite(p.aiEstimatedDeg) && Number.isFinite(p.referenceMeasuredDeg)
  );

  if (valid.length === 0) {
    return {
      sampleCount: 0,
      meanAbsoluteErrorDeg: null,
      rmseDeg: null,
      meanBiasDeg: null,
      status: 'pending_reference_data',
      note: 'No real-world reference-method pairs recorded yet; scientific accuracy remains pending.',
    };
  }

  let absSum = 0;
  let sqSum = 0;
  let biasSum = 0;

  for (const p of valid) {
    const err = p.aiEstimatedDeg - p.referenceMeasuredDeg;
    absSum += Math.abs(err);
    sqSum += err * err;
    biasSum += err;
  }

  const n = valid.length;
  return {
    sampleCount: n,
    meanAbsoluteErrorDeg: Math.round((absSum / n) * 100) / 100,
    rmseDeg: Math.round(Math.sqrt(sqSum / n) * 100) / 100,
    meanBiasDeg: Math.round((biasSum / n) * 100) / 100,
    status: 'validated_sample',
    note: `Computed from ${n} paired AI-vs-reference observation(s).`,
  };
}

export interface PilotReadinessGate {
  category:
    | 'automated_testing'
    | 'simulated_testing'
    | 'manual_browser_testing'
    | 'physical_device_testing'
    | 'real_athlete_pilot';
  label: string;
  status: 'completed' | 'pending_owner_execution';
  evidence: string;
}

export const PILOT_READINESS_GATES: readonly PilotReadinessGate[] = [
  {
    category: 'automated_testing',
    label: 'TypeScript, ESLint, Vite Build & Vitest Unit Suite',
    status: 'completed',
    evidence: 'Executed locally on every build; covers biomechanics, auth, RLS logic, training, competitions, and analytics.',
  },
  {
    category: 'simulated_testing',
    label: 'Playwright Mocked-Camera & Responsive Viewport E2E',
    status: 'completed',
    evidence: 'Verified across Desktop (1440px), Tablet (768px), and Mobile (375px) with mocked MediaStream.',
  },
  {
    category: 'manual_browser_testing',
    label: 'Cross-Browser Hardware Camera Check (Android Chrome, iOS Safari, Edge)',
    status: 'pending_owner_execution',
    evidence: 'Requires physical device access with real camera permissions.',
  },
  {
    category: 'physical_device_testing',
    label: 'Controlled Lighting, Distance, Occlusion & Reference Goniometer Study',
    status: 'pending_owner_execution',
    evidence: 'Pending 30-50 participant trial for MAE, RMSE, bias, and ICC.',
  },
  {
    category: 'real_athlete_pilot',
    label: 'Consent-Gated Academy / Institution Pilot Cohort',
    status: 'pending_owner_execution',
    evidence: 'Requires guardian/participant consent sign-off and Supabase migration approval.',
  },
];
