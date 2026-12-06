/**
 * PratibhaScan Web — The Vault & Verifiable Digital Certificate Engine
 *
 * - Strictly validates file types (PDF, JPEG, PNG, WebP) and max size (5 MB).
 * - Refuses to generate Digital Certificates for unverified/draft sessions.
 * - Computes a deterministic SHA-256 integrity fingerprint for issued certificates.
 * - Explicitly disclaims that platform certificates are organisation-verified records,
 *   not government or national federation accreditations.
 */

import { computeBufferSha256Hex } from '../pose-detection/utils/videoChecksum';

export type VaultDocumentCategory =
  | 'identity_proof'
  | 'medical_clearance'
  | 'federation_id'
  | 'assessment_certificate'
  | 'competition_record';

export interface VaultDocumentRecord {
  id: string;
  athleteId: string;
  title: string;
  category: VaultDocumentCategory;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  uploadedAt: string;
  storageStatus: 'local_staged' | 'supabase_private';
}

export interface DigitalCertificateRecord {
  certificateCode: string;
  athleteId: string;
  athleteName: string;
  primarySport: string;
  sessionId: string;
  sessionDate: string;
  issuingOrganisation: string;
  verifiedBy: string;
  summaryMetrics: string[];
  issuedAt: string;
  integritySha256: string;
  disclaimer: string;
}

export const ALLOWED_VAULT_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const MAX_VAULT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validates file type, size, and safe filename before staging or uploading to The Vault.
 */
export function validateVaultFile(file: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; error: string | null } {
  if (!file.name || file.name.includes('..') || file.name.includes('/') || file.name.includes('\\')) {
    return { valid: false, error: 'Invalid filename.' };
  }

  if (!ALLOWED_VAULT_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: 'Unsupported file format. Only PDF, JPEG, PNG, and WebP files are permitted.',
    };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { valid: false, error: 'File appears to be empty.' };
  }

  if (file.size > MAX_VAULT_FILE_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 5 MB maximum upload limit.',
    };
  }

  return { valid: true, error: null };
}

/**
 * Generates a verifiable Digital Certificate strictly for organisation-verified sessions.
 */
export async function generateDigitalCertificate(input: {
  athleteId: string;
  athleteName: string;
  primarySport: string;
  sessionId: string;
  sessionDate: string;
  verified: boolean;
  evaluatorName: string;
  organizationName: string;
  summaryMetrics: string[];
  nowIso?: string;
}): Promise<{ certificate: DigitalCertificateRecord | null; error: string | null }> {
  if (!input.verified) {
    return {
      certificate: null,
      error: 'Digital certificates can only be issued for organisation-verified assessment sessions.',
    };
  }

  const issuedAt = input.nowIso ?? new Date().toISOString();
  const canonicalPayload = JSON.stringify({
    athleteId: input.athleteId,
    sessionId: input.sessionId,
    sessionDate: input.sessionDate,
    organizationName: input.organizationName,
    evaluatorName: input.evaluatorName,
    summaryMetrics: input.summaryMetrics,
  });

  const encoded = new TextEncoder().encode(canonicalPayload).buffer;
  const integritySha256 = await computeBufferSha256Hex(encoded);
  const certificateCode = `PS-CERT-${integritySha256.slice(0, 10).toUpperCase()}`;

  return {
    certificate: {
      certificateCode,
      athleteId: input.athleteId,
      athleteName: input.athleteName,
      primarySport: input.primarySport,
      sessionId: input.sessionId,
      sessionDate: input.sessionDate,
      issuingOrganisation: input.organizationName,
      verifiedBy: input.evaluatorName,
      summaryMetrics: input.summaryMetrics,
      issuedAt,
      integritySha256,
      disclaimer:
        'PratibhaScan Organisation-Verified Record. Not an official government or national sports federation accreditation.',
    },
    error: null,
  };
}
