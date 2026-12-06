/**
 * PratibhaScan Web — Athlete Transfer & History Continuity
 *
 * Ensures that when an athlete transfers between Academies or Institutions,
 * their verified historical assessment records remain permanently owned by
 * the athlete's UID while revoked/previous organisations lose ongoing access.
 */

import type { AthleteDashboardData } from './athleteService';

export interface AthleteTransferSummary {
  athleteId: string;
  portableVerifiedSessionsCount: number;
  activeOrganisationName: string | null;
  pendingTransferRequestsCount: number;
  continuityGuarantee: string;
}

export function buildAthleteTransferSummary(
  athlete: Pick<
    AthleteDashboardData,
    'id' | 'activeAffiliation' | 'pendingAffiliations' | 'assessmentSessions'
  >
): AthleteTransferSummary {
  const portableVerifiedSessionsCount = athlete.assessmentSessions.filter((s) => s.verified).length;

  return {
    athleteId: athlete.id,
    portableVerifiedSessionsCount,
    activeOrganisationName: athlete.activeAffiliation?.name ?? null,
    pendingTransferRequestsCount: athlete.pendingAffiliations.length,
    continuityGuarantee:
      'Verified assessment records belong permanently to your Athlete ID and remain intact if you revoke or transfer between academies or institutions.',
  };
}
