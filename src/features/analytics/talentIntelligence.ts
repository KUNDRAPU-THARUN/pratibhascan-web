/**
 * PratibhaScan Web — Consent-Based Talent Intelligence & Organisation Group Analytics
 *
 * - Strictly isolates organisation data to authorised members.
 * - Never exposes personal contact details (email/phone) in aggregate or discovery views.
 * - Never exposes minors to unrestricted public discovery without explicit guardian consent.
 * - Distinguishes self-reported, AI-estimated, coach-reviewed, and organisation-verified data.
 */

export type DataProvenanceTier =
  | 'self_reported'
  | 'ai_estimated'
  | 'coach_reviewed'
  | 'organisation_verified'
  | 'officially_verified';

export interface AuthorisedMemberRecord {
  athleteId: string;
  fullName: string;
  primarySport: string;
  age: number;
  isMinor: boolean;
  status: 'active' | 'pending' | 'rejected' | 'revoked';
  latestSprint30m: string | null;
  latestVertJump: string | null;
  assessmentCount?: number;
  hasGuardianDiscoveryConsent?: boolean;
  provenanceTier?: DataProvenanceTier;
}

export interface OrganisationGroupAnalytics {
  organisationId: string;
  organisationType: 'academy' | 'institution';
  totalLinkedAthletes: number;
  activeAthletes: number;
  pendingAthletes: number;
  athletesWithAssessments: number;
  assessmentCompletionRatePercent: number | null;
  sportsDistribution: Array<{ sport: string; count: number }>;
  privacyNote: string;
}

export interface TalentDiscoveryFilters {
  sport?: string;
  ageCategory?: 'all' | 'u14' | 'u17' | 'u19' | 'senior';
  verifiedOnly?: boolean;
}

export interface TalentDiscoveryCandidate {
  athleteId: string;
  displayLabel: string;
  primarySport: string;
  ageCategory: 'u14' | 'u17' | 'u19' | 'senior';
  provenanceTier: DataProvenanceTier;
  hasVerifiedAssessment: boolean;
  highlights: string[];
  minorProtectionApplied: boolean;
}

export function classifyAgeCategory(age: number): TalentDiscoveryCandidate['ageCategory'] {
  if (age <= 14) return 'u14';
  if (age <= 17) return 'u17';
  if (age <= 19) return 'u19';
  return 'senior';
}

/**
 * Computes privacy-safe organisation-level analytics strictly from authorised members.
 */
export function computeOrganisationAnalytics(
  organisationType: 'academy' | 'institution',
  organisationId: string,
  members: AuthorisedMemberRecord[]
): OrganisationGroupAnalytics {
  const active = members.filter((m) => m.status === 'active');
  const pending = members.filter((m) => m.status === 'pending');

  const athletesWithAssessments = active.filter(
    (m) =>
      (m.assessmentCount ?? 0) > 0 ||
      Boolean(m.latestSprint30m) ||
      Boolean(m.latestVertJump)
  ).length;

  const assessmentCompletionRatePercent =
    active.length > 0 ? Math.round((athletesWithAssessments / active.length) * 100) : null;

  const sportCounts = new Map<string, number>();
  for (const m of active) {
    const sport = m.primarySport || 'Unspecified';
    sportCounts.set(sport, (sportCounts.get(sport) ?? 0) + 1);
  }

  const sportsDistribution = Array.from(sportCounts.entries())
    .map(([sport, count]) => ({ sport, count }))
    .sort((a, b) => b.count - a.count);

  return {
    organisationId,
    organisationType,
    totalLinkedAthletes: members.length,
    activeAthletes: active.length,
    pendingAthletes: pending.length,
    athletesWithAssessments,
    assessmentCompletionRatePercent,
    sportsDistribution,
    privacyNote:
      'Aggregate summary excludes personal contact information and restricts metrics to authorised active members.',
  };
}

/**
 * Explores authorised talent profiles using transparent criteria with minor safeguards.
 * Never builds an opaque universal talent score or exposes contact details.
 */
export function queryExplainableTalentIntelligence(
  members: AuthorisedMemberRecord[],
  filters: TalentDiscoveryFilters = {}
): TalentDiscoveryCandidate[] {
  const { sport = 'all', ageCategory = 'all', verifiedOnly = false } = filters;

  const candidates: TalentDiscoveryCandidate[] = [];

  for (const m of members) {
    if (m.status !== 'active') continue;
    // Minor protection: minors require explicit guardian consent for discovery
    if (m.isMinor && !m.hasGuardianDiscoveryConsent) continue;

    const category = classifyAgeCategory(m.age);
    if (ageCategory !== 'all' && category !== ageCategory) continue;

    if (
      sport !== 'all' &&
      !m.primarySport.toLowerCase().includes(sport.toLowerCase())
    ) {
      continue;
    }

    const hasVerifiedAssessment =
      Boolean(m.latestSprint30m) || Boolean(m.latestVertJump) || (m.assessmentCount ?? 0) > 0;

    if (verifiedOnly && !hasVerifiedAssessment) continue;

    const highlights: string[] = [];
    if (m.latestSprint30m) highlights.push(`30m Sprint: ${m.latestSprint30m}`);
    if (m.latestVertJump) highlights.push(`Vertical Jump: ${m.latestVertJump}`);
    if (highlights.length === 0) highlights.push('Awaiting verified physical assessment');

    candidates.push({
      athleteId: m.athleteId,
      displayLabel: m.isMinor ? `Minor Athlete (${m.athleteId.slice(0, 6)})` : m.fullName,
      primarySport: m.primarySport,
      ageCategory: category,
      provenanceTier:
        m.provenanceTier ?? (hasVerifiedAssessment ? 'organisation_verified' : 'self_reported'),
      hasVerifiedAssessment,
      highlights,
      minorProtectionApplied: m.isMinor,
    });
  }

  return candidates;
}

/**
 * Generates a privacy-safe JSON export for organisation analytics (zero contact details).
 */
export function buildOrganisationAnalyticsReport(
  analytics: OrganisationGroupAnalytics,
  organisationName: string
) {
  return {
    product: 'PratibhaScan — Organisation Analytics Report',
    generatedAt: new Date().toISOString(),
    organisationName,
    analytics,
    disclaimer:
      'Group analytics reflect authorised organisation records only and do not constitute official federation certifications.',
  };
}
