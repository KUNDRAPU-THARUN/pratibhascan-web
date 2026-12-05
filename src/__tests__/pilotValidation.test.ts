import { describe, it, expect } from 'vitest';
import {
  computeValidationErrorMetrics,
  PILOT_READINESS_GATES,
} from '../lib/pilotValidation';

describe('Phase 21 — Real-World Pilot Validation Helpers', () => {
  it('returns pending_reference_data when no physical reference pairs exist', () => {
    const empty = computeValidationErrorMetrics([]);
    expect(empty.status).toBe('pending_reference_data');
    expect(empty.meanAbsoluteErrorDeg).toBeNull();
    expect(empty.rmseDeg).toBeNull();
    expect(empty.meanBiasDeg).toBeNull();
  });

  it('computes MAE, RMSE, and bias accurately from paired observations', () => {
    const summary = computeValidationErrorMetrics([
      { testId: 't1', aiEstimatedDeg: 94, referenceMeasuredDeg: 90 }, // +4
      { testId: 't2', aiEstimatedDeg: 88, referenceMeasuredDeg: 90 }, // -2
    ]);
    expect(summary.status).toBe('validated_sample');
    expect(summary.sampleCount).toBe(2);
    expect(summary.meanAbsoluteErrorDeg).toBe(3);
    expect(summary.meanBiasDeg).toBe(1);
    expect(summary.rmseDeg).toBe(3.16);
  });

  it('strictly separates automated/simulated gates from pending physical/pilot gates', () => {
    const completed = PILOT_READINESS_GATES.filter((g) => g.status === 'completed');
    const pending = PILOT_READINESS_GATES.filter((g) => g.status === 'pending_owner_execution');
    expect(completed.length).toBe(2);
    expect(pending.length).toBe(3);
  });
});
