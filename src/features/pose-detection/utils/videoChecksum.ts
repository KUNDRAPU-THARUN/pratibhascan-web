/**
 * PratibhaScan Web — Client-Side SHA-256 Video Checksum & Duplicate Detection
 *
 * Computes exact SHA-256 hashes in volatile browser memory using Web Crypto API
 * so identical assessment video submissions can be flagged without uploading raw video.
 */

export interface VideoChecksumResult {
  fileName: string;
  fileSizeBytes: number;
  sha256Hex: string;
  isDuplicateInSession: boolean;
}

/**
 * Computes lowercase SHA-256 hex digest for a Blob/File or ArrayBuffer.
 */
export async function computeBufferSha256Hex(buffer: ArrayBuffer): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto SHA-256 is unavailable in this browser environment.');
  }
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Hashes a local video File and checks whether its SHA-256 digest matches any prior hash.
 */
export async function inspectVideoChecksum(
  file: Pick<File, 'name' | 'size' | 'arrayBuffer'>,
  knownHashes: Set<string>
): Promise<VideoChecksumResult> {
  const buffer = await file.arrayBuffer();
  const sha256Hex = await computeBufferSha256Hex(buffer);
  const isDuplicateInSession = knownHashes.has(sha256Hex);
  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    sha256Hex,
    isDuplicateInSession,
  };
}
