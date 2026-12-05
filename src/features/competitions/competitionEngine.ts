/**
 * PratibhaScan Web — Sports Competitions, Challenges, Fair Scoring & Verification Engine
 *
 * Strict integrity & privacy rules:
 * - Never fabricates sporting events, participants, or rankings.
 * - Never uses AI confidence percentages as competition scores.
 * - Protects minors (< 18 years) from public ranking without explicit consent.
 * - Preserves original submitted result data and maintains an immutable review audit trail.
 * - Distinguishes platform practice challenges from organisation-hosted events and never
 *   claims external sports federation or government endorsement.
 */

export type ChallengeCategory =
  | 'individual_skill'
  | 'movement_consistency'
  | 'training_completion'
  | 'assessment_improvement'
  | 'academy_challenge'
  | 'institution_challenge'
  | 'time_limited_event';

export type ScoringModel =
  | 'highest_validated'
  | 'baseline_improvement'
  | 'repetition_consistency'
  | 'completion_based'
  | 'participation_only';

export type ChallengeStatus = 'upcoming' | 'open' | 'closed' | 'cancelled';

export type DeliveryMode = 'online' | 'in_person' | 'hybrid';

export interface SportChallenge {
  id: string;
  title: string;
  description: string;
  sportCategory: string;
  category: ChallengeCategory;
  scoringModel: ScoringModel;
  lowerIsBetter?: boolean;
  unit?: string;
  deliveryMode: DeliveryMode;
  organiserType: 'platform' | 'academy' | 'institution';
  organiserId: string | null;
  organisingAuthority: string;
  isPracticeChallenge: boolean;
  isPublicDiscovery: boolean;
  eligibilityCriteria: string;
  completionRequirements: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  registrationDeadline: string; // YYYY-MM-DD
  participationLimit: number | null;
  status: ChallengeStatus;
}

export type ResultVerificationStatus =
  | 'not_submitted'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'disputed'
  | 'finalised';

export interface ResultAuditEntry {
  timestamp: string;
  actorId: string;
  action: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'disputed' | 'finalised' | 'withdrawn';
  note: string;
}

export interface ChallengeParticipation {
  id: string;
  challengeId: string;
  athleteId: string;
  displayName: string;
  isMinor: boolean;
  minorPublicConsent: boolean;
  joinedAt: string;
  withdrawn: boolean;
  verificationStatus: ResultVerificationStatus;
  /** Original immutable submitted value */
  originalSubmittedValue: number | null;
  /** Reviewed/approved value (equals originalSubmittedValue unless corrected by audit) */
  approvedValue: number | null;
  measurementSource: 'verified_assessment' | 'training_completion' | 'ai_pose_estimate' | 'none';
  submittedAt: string | null;
  disputeReason?: string;
  auditTrail: ResultAuditEntry[];
}

export interface LeaderboardEntry {
  rank: number;
  athleteId: string;
  displayLabel: string;
  score: number;
  unit: string;
  isProvisional: boolean;
  verificationStatus: ResultVerificationStatus;
  rankingNote: string;
}

export interface LeaderboardResult {
  challengeId: string;
  scoringModel: ScoringModel;
  methodologyNote: string;
  entries: LeaderboardEntry[];
  hiddenMinorCount: number;
}

export interface AchievementBadge {
  id: string;
  category:
    | 'first_assessment'
    | 'training_consistency'
    | 'challenge_participation'
    | 'personal_improvement'
    | 'programme_completion'
    | 'verified_event_achievement';
  awardType: 'participation_award' | 'competitive_award';
  title: string;
  criteria: string;
  issuingOrganisation: string;
  earnedAt: string;
  disclaimer: string;
}

export interface EngagementNotificationPreferences {
  challengeReminders: boolean;
  participationUpdates: boolean;
  achievementAlerts: boolean;
  trainingMilestones: boolean;
}

/**
 * Checks whether an athlete can join a challenge and prevents duplicates or closed/cancelled joins.
 */
export function joinChallenge(
  challenge: SportChallenge,
  athlete: { id: string; fullName: string; isMinor: boolean; minorPublicConsent?: boolean },
  existingParticipations: ChallengeParticipation[],
  nowIso = new Date().toISOString()
): { participations: ChallengeParticipation[]; error: string | null } {
  if (challenge.status !== 'open') {
    return {
      participations: existingParticipations,
      error: `Challenge is currently ${challenge.status} and cannot accept new registrations.`,
    };
  }

  const activeForChallenge = existingParticipations.filter(
    (p) => p.challengeId === challenge.id && !p.withdrawn
  );

  if (activeForChallenge.some((p) => p.athleteId === athlete.id)) {
    return {
      participations: existingParticipations,
      error: 'Duplicate participation is not allowed for the same challenge.',
    };
  }

  if (
    challenge.participationLimit !== null &&
    activeForChallenge.length >= challenge.participationLimit
  ) {
    return {
      participations: existingParticipations,
      error: 'Challenge participation limit has been reached.',
    };
  }

  const newEntry: ChallengeParticipation = {
    id: `part-${challenge.id}-${athlete.id}`,
    challengeId: challenge.id,
    athleteId: athlete.id,
    displayName: athlete.isMinor ? `Athlete (${athlete.id.slice(0, 6)})` : athlete.fullName,
    isMinor: athlete.isMinor,
    minorPublicConsent: Boolean(athlete.minorPublicConsent),
    joinedAt: nowIso,
    withdrawn: false,
    verificationStatus: 'not_submitted',
    originalSubmittedValue: null,
    approvedValue: null,
    measurementSource: 'none',
    submittedAt: null,
    auditTrail: [],
  };

  return {
    participations: [...existingParticipations, newEntry],
    error: null,
  };
}

/**
 * Withdraws an athlete from a challenge while preserving audit history.
 */
export function withdrawParticipation(
  participations: ChallengeParticipation[],
  challengeId: string,
  athleteId: string,
  nowIso = new Date().toISOString()
): ChallengeParticipation[] {
  return participations.map((p) =>
    p.challengeId === challengeId && p.athleteId === athleteId && !p.withdrawn
      ? {
          ...p,
          withdrawn: true,
          auditTrail: [
            ...p.auditTrail,
            {
              timestamp: nowIso,
              actorId: athleteId,
              action: 'withdrawn',
              note: 'Athlete withdrew from participation.',
            },
          ],
        }
      : p
  );
}

/**
 * Submits an eligible result while preserving originalSubmittedValue and blocking duplicate/closed submissions.
 */
export function submitChallengeResult(
  participations: ChallengeParticipation[],
  challenge: SportChallenge,
  athleteId: string,
  value: number,
  measurementSource: ChallengeParticipation['measurementSource'],
  nowIso = new Date().toISOString()
): { participations: ChallengeParticipation[]; error: string | null } {
  if (challenge.status === 'cancelled' || challenge.status === 'closed') {
    return {
      participations,
      error: `Submissions are closed because the challenge is ${challenge.status}.`,
    };
  }

  if (!Number.isFinite(value)) {
    return { participations, error: 'Submitted measurement must be a valid finite number.' };
  }

  const target = participations.find(
    (p) => p.challengeId === challenge.id && p.athleteId === athleteId && !p.withdrawn
  );

  if (!target) {
    return { participations, error: 'Athlete has not joined this challenge.' };
  }

  if (target.verificationStatus !== 'not_submitted') {
    return {
      participations,
      error: 'Duplicate result submission is blocked; original submission is preserved.',
    };
  }

  const updated = participations.map((p) =>
    p.id === target.id
      ? {
          ...p,
          verificationStatus: 'submitted' as const,
          originalSubmittedValue: value,
          approvedValue: null,
          measurementSource,
          submittedAt: nowIso,
          auditTrail: [
            ...p.auditTrail,
            {
              timestamp: nowIso,
              actorId: athleteId,
              action: 'submitted' as const,
              note: `Submitted ${value} (${measurementSource}).`,
            },
          ],
        }
      : p
  );

  return { participations: updated, error: null };
}

/**
 * Organiser review transition with immutable audit trail and strict ownership check.
 */
export function reviewCompetitionResult(
  entry: ChallengeParticipation,
  challenge: SportChallenge,
  actorOrgId: string | null,
  action: 'under_review' | 'approved' | 'rejected' | 'disputed' | 'finalised',
  note: string,
  nowIso = new Date().toISOString()
): { entry: ChallengeParticipation; error: string | null } {
  if (
    challenge.organiserType !== 'platform' &&
    (!actorOrgId || challenge.organiserId !== actorOrgId)
  ) {
    return {
      entry,
      error: 'Unauthorised: organisation does not own this competition.',
    };
  }

  if (entry.verificationStatus === 'finalised' && action !== 'disputed') {
    return {
      entry,
      error: 'Finalised results cannot be altered directly; open a dispute if review is required.',
    };
  }

  const approvedValue =
    action === 'approved' || action === 'finalised'
      ? entry.approvedValue ?? entry.originalSubmittedValue
      : action === 'rejected'
      ? null
      : entry.approvedValue;

  return {
    entry: {
      ...entry,
      verificationStatus: action,
      approvedValue,
      disputeReason: action === 'disputed' ? note : entry.disputeReason,
      auditTrail: [
        ...entry.auditTrail,
        {
          timestamp: nowIso,
          actorId: actorOrgId ?? 'platform',
          action,
          note,
        },
      ],
    },
    error: null,
  };
}

/**
 * Computes a fair leaderboard with tie handling, provisional vs final separation,
 * and minor privacy protection.
 */
export function computeLeaderboard(
  challenge: SportChallenge,
  participations: ChallengeParticipation[],
  includeProvisional = false
): LeaderboardResult {
  let hiddenMinorCount = 0;

  const eligible = participations.filter((p) => {
    if (p.challengeId !== challenge.id || p.withdrawn) return false;
    if (p.isMinor && !p.minorPublicConsent) {
      hiddenMinorCount++;
      return false;
    }
    if (includeProvisional) {
      return (
        p.verificationStatus === 'approved' ||
        p.verificationStatus === 'finalised' ||
        p.verificationStatus === 'submitted' ||
        p.verificationStatus === 'under_review'
      );
    }
    return p.verificationStatus === 'approved' || p.verificationStatus === 'finalised';
  });

  const scored = eligible
    .map((p) => {
      const score =
        p.verificationStatus === 'approved' || p.verificationStatus === 'finalised'
          ? p.approvedValue
          : p.originalSubmittedValue;
      return { p, score };
    })
    .filter((item): item is { p: ChallengeParticipation; score: number } => item.score !== null);

  scored.sort((a, b) =>
    challenge.lowerIsBetter ? a.score - b.score : b.score - a.score
  );

  const entries: LeaderboardEntry[] = [];
  let currentRank = 1;

  for (let i = 0; i < scored.length; i++) {
    if (i > 0 && scored[i].score !== scored[i - 1].score) {
      currentRank = i + 1;
    }
    const { p, score } = scored[i];
    const isProvisional = p.verificationStatus !== 'finalised';

    entries.push({
      rank: currentRank,
      athleteId: p.athleteId,
      displayLabel: p.displayName,
      score,
      unit: challenge.unit ?? 'pts',
      isProvisional,
      verificationStatus: p.verificationStatus,
      rankingNote: isProvisional
        ? 'Provisional result pending final organiser verification.'
        : 'Verified final result.',
    });
  }

  return {
    challengeId: challenge.id,
    scoringModel: challenge.scoringModel,
    methodologyNote:
      challenge.scoringModel === 'participation_only'
        ? 'Participation-based recognition only (no performance ranking).'
        : `Ranked by ${challenge.scoringModel} (${challenge.lowerIsBetter ? 'lower is better' : 'higher is better'}). AI confidence is never used as a score.`,
    entries,
    hiddenMinorCount,
  };
}

/**
 * Awards non-fabricated achievements strictly from verified/real milestones.
 */
export function evaluateAchievements(context: {
  verifiedAssessmentCount: number;
  completedTrainingSessions: number;
  completedChallenges: number;
  verifiedEventWinsOrTopResults: number;
  nowIso?: string;
}): AchievementBadge[] {
  const nowIso = context.nowIso ?? new Date().toISOString();
  const disclaimer =
    'Platform digital recognition only; not an official sports federation or government certification.';
  const badges: AchievementBadge[] = [];

  if (context.verifiedAssessmentCount >= 1) {
    badges.push({
      id: 'ach-first-assessment',
      category: 'first_assessment',
      awardType: 'participation_award',
      title: 'First Verified Assessment',
      criteria: 'Complete at least 1 organisation-verified assessment session.',
      issuingOrganisation: 'PratibhaScan Platform',
      earnedAt: nowIso,
      disclaimer,
    });
  }

  if (context.completedTrainingSessions >= 3) {
    badges.push({
      id: 'ach-training-consistency',
      category: 'training_consistency',
      awardType: 'participation_award',
      title: 'Training Consistency Milestone',
      criteria: 'Log at least 3 completed training sessions.',
      issuingOrganisation: 'PratibhaScan Platform',
      earnedAt: nowIso,
      disclaimer,
    });
  }

  if (context.completedChallenges >= 1) {
    badges.push({
      id: 'ach-challenge-participant',
      category: 'challenge_participation',
      awardType: 'participation_award',
      title: 'Challenge Finisher',
      criteria: 'Complete and submit at least 1 authorised challenge.',
      issuingOrganisation: 'PratibhaScan Platform',
      earnedAt: nowIso,
      disclaimer,
    });
  }

  if (context.verifiedEventWinsOrTopResults >= 1) {
    badges.push({
      id: 'ach-verified-event',
      category: 'verified_event_achievement',
      awardType: 'competitive_award',
      title: 'Verified Event Recognition',
      criteria: 'Achieve a finalised, organiser-approved competition result.',
      issuingOrganisation: 'Event Organising Authority',
      earnedAt: nowIso,
      disclaimer,
    });
  }

  return badges;
}
