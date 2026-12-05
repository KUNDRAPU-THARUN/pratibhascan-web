import { describe, it, expect } from 'vitest';
import {
  ORGANISATION_CATEGORIES,
  partnershipEnquirySchema,
} from '@/components/partnerships/PartnershipEnquiryModal';

describe('Phase 14 — Institutional Partnership Enquiry Validation', () => {
  it('supports all 10 institutional & sports organisation categories', () => {
    expect(ORGANISATION_CATEGORIES).toContain('School');
    expect(ORGANISATION_CATEGORIES).toContain('University');
    expect(ORGANISATION_CATEGORIES).toContain('State Sports Association');
    expect(ORGANISATION_CATEGORIES).toHaveLength(10);
  });

  it('validates a complete institutional partnership enquiry', () => {
    const result = partnershipEnquirySchema.safeParse({
      organisationName: 'Bengaluru Sports College',
      category: 'College',
      contactPerson: 'Dr. Ramesh Kumar',
      officialEmail: 'sports@bsc.edu.in',
      contactPhone: '+91 9876543210',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      objective: 'Evaluate standardized physical assessment workflows for 200 students.',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email and too-short objective', () => {
    const result = partnershipEnquirySchema.safeParse({
      organisationName: 'AB',
      category: 'School',
      contactPerson: 'R',
      officialEmail: 'not-an-email',
      contactPhone: '123',
      state: 'Karnataka',
      district: 'B',
      objective: 'Too short',
    });
    expect(result.success).toBe(false);
  });
});
