import type { UserRole } from '@/types';

export type SubscriptionStatus =
  | 'free'
  | 'trial'
  | 'active'
  | 'past_due'
  | 'cancelled'
  | 'expired';

export type FeatureClassification =
  | 'free'
  | 'premium_candidate'
  | 'organisation_subscription_candidate'
  | 'requires_validation';

export interface FeatureEntitlementSpec {
  id: string;
  category: UserRole;
  label: string;
  classification: FeatureClassification;
  implementedInProduct: boolean;
}

export interface PlanProposalSpec {
  id: string;
  name: string;
  category: UserRole;
  billingInterval: 'free' | 'monthly' | 'annual' | 'custom';
  currency: 'INR';
  /** Null until explicitly approved by the product owner */
  approvedPriceInr: number | null;
  pricingStatus: 'free_tier' | 'pending_owner_approval';
  targetCustomer: string;
  includedFeatureIds: string[];
}

/**
 * Central feature entitlement registry.
 * All currently implemented features remain 'free' so existing users are never blocked.
 */
export const FEATURE_ENTITLEMENTS: readonly FeatureEntitlementSpec[] = [
  // Athlete
  { id: 'athlete.profile', category: 'athlete', label: 'Biometric Profile & Athletic Passport', classification: 'free', implementedInProduct: true },
  { id: 'athlete.pose_studio', category: 'athlete', label: 'On-Device AI Pose Studio', classification: 'free', implementedInProduct: true },
  { id: 'athlete.squat_counter', category: 'athlete', label: 'Bodyweight Squat Assessment', classification: 'free', implementedInProduct: true },
  { id: 'athlete.history', category: 'athlete', label: 'Assessment History & Trends', classification: 'free', implementedInProduct: true },
  { id: 'athlete.passport_export', category: 'athlete', label: 'Printable Athletic Passport & JSON Export', classification: 'free', implementedInProduct: true },
  { id: 'athlete.advanced_insights', category: 'athlete', label: 'Longitudinal Multi-Session Biomechanical Insights', classification: 'premium_candidate', implementedInProduct: false },
  { id: 'athlete.cloud_vault', category: 'athlete', label: 'Cloud Document Vault Storage', classification: 'requires_validation', implementedInProduct: false },

  // Academy
  { id: 'academy.roster', category: 'academy', label: 'Athlete Roster & Affiliation Management', classification: 'free', implementedInProduct: true },
  { id: 'academy.coordination', category: 'academy', label: 'Assessment Coordination & CSV Export', classification: 'free', implementedInProduct: true },
  { id: 'academy.multi_coach_analytics', category: 'academy', label: 'Multi-Coach Cohort Analytics & Batch Programmes', classification: 'organisation_subscription_candidate', implementedInProduct: false },

  // Institution
  { id: 'institution.roster', category: 'institution', label: 'Student-Athlete Roster & Sport Breakdown', classification: 'free', implementedInProduct: true },
  { id: 'institution.coordination', category: 'institution', label: 'Institutional Assessment Coordination & CSV Export', classification: 'free', implementedInProduct: true },
  { id: 'institution.district_programmes', category: 'institution', label: 'Multi-Campus Assessment Programmes & Audit Exports', classification: 'organisation_subscription_candidate', implementedInProduct: false },
] as const;

export const PLAN_CATALOG_PROPOSAL: readonly PlanProposalSpec[] = [
  {
    id: 'athlete_free',
    name: 'Athlete Starter',
    category: 'athlete',
    billingInterval: 'free',
    currency: 'INR',
    approvedPriceInr: 0,
    pricingStatus: 'free_tier',
    targetCustomer: 'Individual athletes across India',
    includedFeatureIds: [
      'athlete.profile',
      'athlete.pose_studio',
      'athlete.squat_counter',
      'athlete.history',
      'athlete.passport_export',
    ],
  },
  {
    id: 'athlete_pro_candidate',
    name: 'Athlete Pro (Proposed)',
    category: 'athlete',
    billingInterval: 'monthly',
    currency: 'INR',
    approvedPriceInr: null,
    pricingStatus: 'pending_owner_approval',
    targetCustomer: 'Competitive athletes seeking longitudinal insights & cloud document storage',
    includedFeatureIds: [
      'athlete.profile',
      'athlete.pose_studio',
      'athlete.squat_counter',
      'athlete.history',
      'athlete.passport_export',
      'athlete.advanced_insights',
    ],
  },
  {
    id: 'academy_growth_candidate',
    name: 'Academy Standard (Proposed)',
    category: 'academy',
    billingInterval: 'annual',
    currency: 'INR',
    approvedPriceInr: null,
    pricingStatus: 'pending_owner_approval',
    targetCustomer: 'Sports academies and coaching centres',
    includedFeatureIds: [
      'academy.roster',
      'academy.coordination',
      'academy.multi_coach_analytics',
    ],
  },
  {
    id: 'institution_enterprise_candidate',
    name: 'Institution & Federation (Proposed)',
    category: 'institution',
    billingInterval: 'custom',
    currency: 'INR',
    approvedPriceInr: null,
    pricingStatus: 'pending_owner_approval',
    targetCustomer: 'Schools, colleges, universities, and sports boards',
    includedFeatureIds: [
      'institution.roster',
      'institution.coordination',
      'institution.district_programmes',
    ],
  },
] as const;

/**
 * Evaluates whether a server-verified subscription status entitles access to a feature.
 * Free features are always accessible; paid candidates require 'active' or 'trial'.
 */
export function hasFeatureEntitlement(
  featureId: string,
  serverValidatedStatus: SubscriptionStatus = 'free'
): boolean {
  const spec = FEATURE_ENTITLEMENTS.find((f) => f.id === featureId);
  if (!spec) return false;
  if (spec.classification === 'free') return true;
  if (spec.classification === 'requires_validation') return false;
  return serverValidatedStatus === 'active' || serverValidatedStatus === 'trial';
}
