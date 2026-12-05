import { describe, it, expect } from 'vitest';
import {
  areProtocolsComparable,
  calculateAssessmentFrequency,
  calculateLatestVsPrevious,
  calculateMedian,
  calculatePersonalBaseline,
  filterPointsByDateRange,
  type TimedMetricPoint,
} from '../analyticsCalculations';
import {
  buildOrganisationAnalyticsReport,
  computeOrganisationAnalytics,
  queryExplainableTalentIntelligence,
  type AuthorisedMemberRecord,
} from '../talentIntelligence';

describe('Phase 19 — Advanced Analytics & Talent Intelligence', () => {
  it('computes median, baseline, date filtering, and frequency safely', () => {
    expect(calculateMedian([10, 20, Number.NaN, 30])).toBe(20);
    expect(calculateMedian([10, 20, 30, 40])).toBe(25);
    expect(calculateMedian([])).toBeNull();

    const points: TimedMetricPoint[] = [
      { date: '2026-10-01', value: 4.2, protocolCode: 'SPRINT_30M', unit: 'seconds' },
      { date: '2026-11-01', value: 4.05, protocolCode: 'SPRINT_30M', unit: 'seconds' },
      { date: '2026-12-01', value: 3.95, protocolCode: 'SPRINT_30M', unit: 'seconds' },
    ];

    expect(calculatePersonalBaseline(points)?.baselineValue).toBe(4.2);
    expect(filterPointsByDateRange(points, '2026-11-01', '2026-12-01')).toHaveLength(2);
    expect(calculateAssessmentFrequency(['2026-10-01', '2026-11-01'], 60).per30Days).toBe(1);
  });

  it('handles zero denominators and refuses incompatible protocol comparisons', () => {
    const zeroBase: TimedMetricPoint[] = [
      { date: '2026-10-01', value: 0, protocolCode: 'TEST', unit: 'pts' },
      { date: '2026-11-01', value: 5, protocolCode: 'TEST', unit: 'pts' },
    ];
    const zeroDelta = calculateLatestVsPrevious(zeroBase, false);
    expect(zeroDelta?.percentChange).toBeNull();
    expect(zeroDelta?.direction).toBe('improved');

    const incompatible: TimedMetricPoint[] = [
      { date: '2026-10-01', value: 4.2, protocolCode: 'SPRINT_30M', unit: 'seconds', cameraCondition: 'side' },
      { date: '2026-11-01', value: 55.0, protocolCode: 'VERT_JUMP', unit: 'cm', cameraCondition: 'front' },
    ];
    expect(areProtocolsComparable(incompatible[0], incompatible[1])).toBe(false);
    expect(calculateLatestVsPrevious(incompatible, false)).toBeNull();
  });

  it('computes organisation analytics and enforces minor/consent privacy in talent discovery', () => {
    const members: AuthorisedMemberRecord[] = [
      {
        athleteId: 'ath-1',
        fullName: 'Aarav Adult',
        primarySport: 'Athletics',
        age: 20,
        isMinor: false,
        status: 'active',
        latestSprint30m: '3.95s',
        latestVertJump: '58cm',
        assessmentCount: 2,
      },
      {
        athleteId: 'ath-2',
        fullName: 'Minor Unconsented',
        primarySport: 'Athletics',
        age: 15,
        isMinor: true,
        status: 'active',
        latestSprint30m: '4.10s',
        latestVertJump: null,
        assessmentCount: 1,
        hasGuardianDiscoveryConsent: false,
      },
      {
        athleteId: 'ath-3',
        fullName: 'Pending Athlete',
        primarySport: 'Badminton',
        age: 19,
        isMinor: false,
        status: 'pending',
        latestSprint30m: null,
        latestVertJump: null,
      },
    ];

    const orgStats = computeOrganisationAnalytics('academy', 'acad-1', members);
    expect(orgStats.totalLinkedAthletes).toBe(3);
    expect(orgStats.activeAthletes).toBe(2);
    expect(orgStats.pendingAthletes).toBe(1);
    expect(orgStats.assessmentCompletionRatePercent).toBe(100);

    const candidates = queryExplainableTalentIntelligence(members, {
      sport: 'Athletics',
      verifiedOnly: true,
    });
    expect(candidates).toHaveLength(1);
    expect(candidates[0].athleteId).toBe('ath-1');

    const report = buildOrganisationAnalyticsReport(orgStats, 'Apex Academy');
    expect(JSON.stringify(report)).not.toContain('Minor Unconsented');
  });
});
