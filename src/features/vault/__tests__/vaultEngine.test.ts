import { describe, it, expect } from 'vitest';
import {
  generateDigitalCertificate,
  MAX_VAULT_FILE_BYTES,
  validateVaultFile,
} from '../vaultEngine';

describe('Web Vault & Digital Certificates Engine', () => {
  it('validates file MIME type, size limit, and path traversal safety', () => {
    expect(
      validateVaultFile({ name: 'cert.pdf', type: 'application/pdf', size: 1024 }).valid
    ).toBe(true);

    expect(
      validateVaultFile({ name: '../evil.pdf', type: 'application/pdf', size: 1024 }).valid
    ).toBe(false);

    expect(
      validateVaultFile({ name: 'script.js', type: 'application/javascript', size: 1024 }).valid
    ).toBe(false);

    expect(
      validateVaultFile({
        name: 'huge.png',
        type: 'image/png',
        size: MAX_VAULT_FILE_BYTES + 1,
      }).valid
    ).toBe(false);
  });

  it('refuses certificate issuance for unverified sessions and hashes verified ones', async () => {
    const unverified = await generateDigitalCertificate({
      athleteId: 'ath-1',
      athleteName: 'Aarav',
      primarySport: 'Athletics',
      sessionId: 'sess-1',
      sessionDate: '2026-12-01',
      verified: false,
      evaluatorName: 'Coach',
      organizationName: 'Apex Academy',
      summaryMetrics: ['30m Sprint: 4.0s'],
    });
    expect(unverified.certificate).toBeNull();
    expect(unverified.error).toContain('organisation-verified');

    const verified = await generateDigitalCertificate({
      athleteId: 'ath-1',
      athleteName: 'Aarav',
      primarySport: 'Athletics',
      sessionId: 'sess-1',
      sessionDate: '2026-12-01',
      verified: true,
      evaluatorName: 'Coach',
      organizationName: 'Apex Academy',
      summaryMetrics: ['30m Sprint: 4.0s'],
      nowIso: '2026-12-06T00:00:00Z',
    });
    expect(verified.error).toBeNull();
    expect(verified.certificate?.certificateCode).toMatch(/^PS-CERT-[A-F0-9]{10}$/);
    expect(verified.certificate?.integritySha256).toHaveLength(64);
    expect(verified.certificate?.disclaimer).toContain('Not an official government');
  });
});
