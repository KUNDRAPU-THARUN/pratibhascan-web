import { describe, it, expect } from 'vitest';
import { buildAthleteTransferSummary } from '../athleteTransfer';
import { FALLBACK_DEMO_ATHLETE_DATA } from '../athleteService';
import { translate } from '@/lib/i18n';

describe('Athlete Transfer Continuity & Global i18n', () => {
  it('preserves verified assessment counts across organisation transfers', () => {
    const summary = buildAthleteTransferSummary(FALLBACK_DEMO_ATHLETE_DATA);
    expect(summary.athleteId).toBe(FALLBACK_DEMO_ATHLETE_DATA.id);
    expect(summary.portableVerifiedSessionsCount).toBe(1);
    expect(summary.continuityGuarantee).toContain('Athlete ID');

    const detached = buildAthleteTransferSummary({
      ...FALLBACK_DEMO_ATHLETE_DATA,
      activeAffiliation: null,
    });
    expect(detached.activeOrganisationName).toBeNull();
    expect(detached.portableVerifiedSessionsCount).toBe(1);
  });

  it('resolves Hindi and English navigation keys safely', () => {
    expect(translate('nav.discover', 'en')).toBe('Discover');
    expect(translate('nav.discover', 'hi')).toBe('खोजें');
    expect(translate('nav.verify', 'te')).toBe('Verify'); // fallback to English
  });
});
