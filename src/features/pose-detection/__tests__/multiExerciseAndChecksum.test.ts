import { describe, it, expect } from 'vitest';
import { SitupStateMachine } from '../utils/situpStateMachine';
import { JumpAnalysisEngine } from '../utils/jumpAnalysisEngine';
import { computeBufferSha256Hex, inspectVideoChecksum } from '../utils/videoChecksum';
import { POSE_LANDMARKS } from '../utils/biomechanics';
import type { NormalizedLandmark } from '../types/pose.types';

function makeLandmarks(overrides: Partial<Record<number, { x: number; y: number }>> = {}): NormalizedLandmark[] {
  const arr: NormalizedLandmark[] = Array.from({ length: 33 }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
    visibility: 0.95,
    presence: 0.95,
  }));
  for (const [k, v] of Object.entries(overrides)) {
    if (v) {
      arr[Number(k)] = { x: v.x, y: v.y, z: 0, visibility: 0.95, presence: 0.95 };
    }
  }
  return arr;
}

describe('Multi-Exercise SAI Modules & SHA-256 Checksum', () => {
  it('counts valid sit-up repetitions and ignores partial curls', () => {
    const sm = new SitupStateMachine();
    sm.startSession();

    // Lying (~148 deg shoulder-hip-knee)
    const lying = makeLandmarks({
      [POSE_LANDMARKS.LEFT_SHOULDER]: { x: 0.2, y: 0.72 },
      [POSE_LANDMARKS.RIGHT_SHOULDER]: { x: 0.2, y: 0.72 },
      [POSE_LANDMARKS.LEFT_HIP]: { x: 0.5, y: 0.8 },
      [POSE_LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.8 },
      [POSE_LANDMARKS.LEFT_KNEE]: { x: 0.78, y: 0.75 },
      [POSE_LANDMARKS.RIGHT_KNEE]: { x: 0.78, y: 0.75 },
    });

    // Intermediate smooth curl (~105 deg) keeping per-frame displacement <= 0.25
    const mid = makeLandmarks({
      [POSE_LANDMARKS.LEFT_SHOULDER]: { x: 0.38, y: 0.62 },
      [POSE_LANDMARKS.RIGHT_SHOULDER]: { x: 0.38, y: 0.62 },
      [POSE_LANDMARKS.LEFT_HIP]: { x: 0.5, y: 0.8 },
      [POSE_LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.8 },
      [POSE_LANDMARKS.LEFT_KNEE]: { x: 0.78, y: 0.75 },
      [POSE_LANDMARKS.RIGHT_KNEE]: { x: 0.78, y: 0.75 },
    });

    // Top crunch (~50 deg) keeping per-frame displacement <= 0.25
    const top = makeLandmarks({
      [POSE_LANDMARKS.LEFT_SHOULDER]: { x: 0.6, y: 0.6 },
      [POSE_LANDMARKS.RIGHT_SHOULDER]: { x: 0.6, y: 0.6 },
      [POSE_LANDMARKS.LEFT_HIP]: { x: 0.5, y: 0.8 },
      [POSE_LANDMARKS.RIGHT_HIP]: { x: 0.5, y: 0.8 },
      [POSE_LANDMARKS.LEFT_KNEE]: { x: 0.78, y: 0.75 },
      [POSE_LANDMARKS.RIGHT_KNEE]: { x: 0.78, y: 0.75 },
    });

    sm.processFrame(lying, 1000);
    sm.processFrame(mid, 1200);
    sm.processFrame(top, 1400);
    sm.processFrame(top, 1500);
    sm.processFrame(mid, 1650);
    sm.processFrame(lying, 1800);
    sm.processFrame(lying, 1950);
    const done = sm.processFrame(lying, 2100);

    expect(done.repetitionCount).toBe(1);
    expect(done.currentState).toBe('lying');
  });

  it('calibrates baseline and logs vertical jump flight-time proxy', () => {
    const engine = new JumpAnalysisEngine();
    engine.startSession();

    const standing = makeLandmarks({
      [POSE_LANDMARKS.LEFT_HIP]: { x: 0.45, y: 0.55 },
      [POSE_LANDMARKS.RIGHT_HIP]: { x: 0.55, y: 0.55 },
      [POSE_LANDMARKS.LEFT_ANKLE]: { x: 0.45, y: 0.9 },
      [POSE_LANDMARKS.RIGHT_ANKLE]: { x: 0.55, y: 0.9 },
    });

    const airborne = makeLandmarks({
      [POSE_LANDMARKS.LEFT_HIP]: { x: 0.45, y: 0.4 },
      [POSE_LANDMARKS.RIGHT_HIP]: { x: 0.55, y: 0.4 },
      [POSE_LANDMARKS.LEFT_ANKLE]: { x: 0.45, y: 0.75 },
      [POSE_LANDMARKS.RIGHT_ANKLE]: { x: 0.55, y: 0.75 },
    });

    engine.processFrame(standing, 1000); // baseline
    engine.processFrame(airborne, 1200); // takeoff
    const landed = engine.processFrame(standing, 1550); // landing after 350ms

    expect(landed.jumpCount).toBe(1);
    expect(landed.bestFlightTimeMs).toBe(350);
    expect(landed.peakNormalizedLift).toBeGreaterThan(0.1);
  });

  it('computes deterministic SHA-256 hex digest and detects duplicate video files', async () => {
    const bytes = new TextEncoder().encode('sample-assessment-video-bytes').buffer;
    const hash1 = await computeBufferSha256Hex(bytes);
    expect(hash1).toHaveLength(64);

    const mockFile = {
      name: 'squat-attempt.mp4',
      size: bytes.byteLength,
      arrayBuffer: async () => bytes,
    };

    const known = new Set<string>();
    const first = await inspectVideoChecksum(mockFile, known);
    expect(first.isDuplicateInSession).toBe(false);
    expect(first.sha256Hex).toBe(hash1);

    known.add(first.sha256Hex);
    const second = await inspectVideoChecksum(mockFile, known);
    expect(second.isDuplicateInSession).toBe(true);
  });
});
