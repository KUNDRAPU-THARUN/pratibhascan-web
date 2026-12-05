import { describe, it, expect } from 'vitest';
import {
  FEATURE_ENTITLEMENTS,
  PLAN_CATALOG_PROPOSAL,
  hasFeatureEntitlement,
} from '@/lib/entitlements';

describe('Phase 15 — Feature Entitlements & Subscription Safety', () => {
  it('keeps all currently implemented features free regardless of subscription status', () => {
    const implemented = FEATURE_ENTITLEMENTS.filter((f) => f.implementedInProduct);
    expect(implemented.length).toBeGreaterThan(0);

    for (const feat of implemented) {
      expect(hasFeatureEntitlement(feat.id, 'free')).toBe(true);
      expect(hasFeatureEntitlement(feat.id, 'cancelled')).toBe(true);
      expect(hasFeatureEntitlement(feat.id, 'expired')).toBe(true);
    }
  });

  it('grants premium/organisation candidate features only for active or trial status', () => {
    expect(hasFeatureEntitlement('athlete.advanced_insights', 'free')).toBe(false);
    expect(hasFeatureEntitlement('athlete.advanced_insights', 'past_due')).toBe(false);
    expect(hasFeatureEntitlement('athlete.advanced_insights', 'cancelled')).toBe(false);
    expect(hasFeatureEntitlement('athlete.advanced_insights', 'expired')).toBe(false);
    expect(hasFeatureEntitlement('athlete.advanced_insights', 'trial')).toBe(true);
    expect(hasFeatureEntitlement('athlete.advanced_insights', 'active')).toBe(true);
  });

  it('keeps unapproved paid plan prices as null placeholders', () => {
    const paidPlans = PLAN_CATALOG_PROPOSAL.filter((p) => p.pricingStatus === 'pending_owner_approval');
    expect(paidPlans.length).toBe(3);
    expect(paidPlans.every((p) => p.approvedPriceInr === null)).toBe(true);
    expect(paidPlans.every((p) => p.currency === 'INR')).toBe(true);
  });
});
