import { describe, it, expect } from 'vitest';
import {
  computeLeaderboard,
  evaluateAchievements,
  joinChallenge,
  reviewCompetitionResult,
  submitChallengeResult,
  withdrawParticipation,
  type SportChallenge,
} from '../competitionEngine';

const baseEvent: SportChallenge = {
  id: 'evt-1',
  title: '30m Sprint Academy Trial',
  description: 'Organiser-verified sprint trial.',
  sportCategory: 'Athletics',
  category: 'academy_challenge',
  scoringModel: 'highest_validated',
  lowerIsBetter: true,
  unit: 's',
  deliveryMode: 'in_person',
  organiserType: 'academy',
  organiserId: 'acad-1',
  organisingAuthority: 'Apex Sports Academy',
  isPracticeChallenge: false,
  isPublicDiscovery: false,
  eligibilityCriteria: 'Affiliated athletes',
  completionRequirements: 'Verified 30m sprint timing',
  startDate: '2026-12-01',
  endDate: '2026-12-31',
  registrationDeadline: '2026-12-20',
  participationLimit: 2,
  status: 'open',
};

describe('Phase 18 — Sports Competitions, Challenges & Verification Engine', () => {
  it('prevents duplicate participation and enforces participation limits & closed events', () => {
    const first = joinChallenge(
      baseEvent,
      { id: 'ath-1', fullName: 'Aarav', isMinor: false },
      []
    );
    expect(first.error).toBeNull();
    expect(first.participations).toHaveLength(1);

    const duplicate = joinChallenge(
      baseEvent,
      { id: 'ath-1', fullName: 'Aarav', isMinor: false },
      first.participations
    );
    expect(duplicate.error).toContain('Duplicate');

    const second = joinChallenge(
      baseEvent,
      { id: 'ath-2', fullName: 'Riya', isMinor: false },
      first.participations
    );
    expect(second.error).toBeNull();

    const overLimit = joinChallenge(
      baseEvent,
      { id: 'ath-3', fullName: 'Kiran', isMinor: false },
      second.participations
    );
    expect(overLimit.error).toContain('limit');

    const closedJoin = joinChallenge(
      { ...baseEvent, status: 'cancelled' },
      { id: 'ath-4', fullName: 'Maya', isMinor: false },
      []
    );
    expect(closedJoin.error).toContain('cancelled');
  });

  it('handles withdrawal, prevents duplicate submissions, and preserves original values', () => {
    const joined = joinChallenge(
      baseEvent,
      { id: 'ath-1', fullName: 'Aarav', isMinor: false },
      []
    ).participations;

    const submitted = submitChallengeResult(
      joined,
      baseEvent,
      'ath-1',
      3.95,
      'verified_assessment'
    );
    expect(submitted.error).toBeNull();
    expect(submitted.participations[0].originalSubmittedValue).toBe(3.95);

    const dupSubmit = submitChallengeResult(
      submitted.participations,
      baseEvent,
      'ath-1',
      3.8,
      'verified_assessment'
    );
    expect(dupSubmit.error).toContain('Duplicate');

    const withdrawn = withdrawParticipation(submitted.participations, baseEvent.id, 'ath-1');
    expect(withdrawn[0].withdrawn).toBe(true);
    expect(withdrawn[0].auditTrail.some((a) => a.action === 'withdrawn')).toBe(true);
  });

  it('enforces organiser isolation, audit trail, and dispute workflow on result review', () => {
    const joined = joinChallenge(
      baseEvent,
      { id: 'ath-1', fullName: 'Aarav', isMinor: false },
      []
    ).participations;
    const submitted = submitChallengeResult(
      joined,
      baseEvent,
      'ath-1',
      4.02,
      'verified_assessment'
    ).participations[0];

    const unauthorised = reviewCompetitionResult(
      submitted,
      baseEvent,
      'other-acad',
      'approved',
      'Trying cross-org approval'
    );
    expect(unauthorised.error).toContain('Unauthorised');

    const finalised = reviewCompetitionResult(
      submitted,
      baseEvent,
      'acad-1',
      'finalised',
      'Verified by two evaluators'
    );
    expect(finalised.error).toBeNull();
    expect(finalised.entry.approvedValue).toBe(4.02);

    const disputed = reviewCompetitionResult(
      finalised.entry,
      baseEvent,
      'acad-1',
      'disputed',
      'Timing gate recalibration check'
    );
    expect(disputed.entry.verificationStatus).toBe('disputed');
  });

  it('ranks ties fairly, separates provisional vs final, and protects minors without consent', () => {
    let parts = joinChallenge(
      { ...baseEvent, participationLimit: 10 },
      { id: 'ath-1', fullName: 'Aarav', isMinor: false },
      []
    ).participations;
    parts = joinChallenge(
      { ...baseEvent, participationLimit: 10 },
      { id: 'ath-2', fullName: 'Riya', isMinor: false },
      parts
    ).participations;
    parts = joinChallenge(
      { ...baseEvent, participationLimit: 10 },
      { id: 'ath-3', fullName: 'Minor Athlete', isMinor: true, minorPublicConsent: false },
      parts
    ).participations;

    parts = submitChallengeResult(parts, baseEvent, 'ath-1', 4.1, 'verified_assessment').participations;
    parts = submitChallengeResult(parts, baseEvent, 'ath-2', 4.1, 'verified_assessment').participations;
    parts = submitChallengeResult(parts, baseEvent, 'ath-3', 3.9, 'verified_assessment').participations;

    parts = parts.map((p) =>
      reviewCompetitionResult(p, baseEvent, 'acad-1', 'finalised', 'Verified').entry
    );

    const board = computeLeaderboard(baseEvent, parts, false);
    expect(board.hiddenMinorCount).toBe(1);
    expect(board.entries).toHaveLength(2);
    expect(board.entries[0].rank).toBe(1);
    expect(board.entries[1].rank).toBe(1); // Tie handled cleanly
  });

  it('awards achievements strictly from real milestones with non-certification disclaimer', () => {
    const empty = evaluateAchievements({
      verifiedAssessmentCount: 0,
      completedTrainingSessions: 0,
      completedChallenges: 0,
      verifiedEventWinsOrTopResults: 0,
    });
    expect(empty).toHaveLength(0);

    const earned = evaluateAchievements({
      verifiedAssessmentCount: 1,
      completedTrainingSessions: 3,
      completedChallenges: 1,
      verifiedEventWinsOrTopResults: 1,
    });
    expect(earned).toHaveLength(4);
    expect(earned.every((a) => a.disclaimer.includes('not an official sports federation'))).toBe(true);
  });
});
