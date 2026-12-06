/**
 * PratibhaScan Web — Experimental 2D Vertical Jump Movement Recognizer
 *
 * Tracks vertical ankle/hip elevation relative to standing baseline in normalized
 * viewport coordinates and estimates flight duration (ms).
 *
 * Limitation: Normalized 2D viewport displacement only — never claims calibrated
 * centimetre jump height without physical reference calibration.
 */

import type { NormalizedLandmark } from '../types/pose.types';
import { POSE_LANDMARKS } from './biomechanics';
import { evaluatePoseReliability } from './landmarkReliability';
import type { MovementRecognizer } from './movementIntelligence';

export type JumpState = 'idle' | 'standing' | 'airborne' | 'tracking_lost';

export interface JumpSessionMetrics {
  movementId: 'vertical_jump_2d_experimental';
  jumpCount: number;
  currentState: JumpState;
  lastFlightTimeMs: number | null;
  bestFlightTimeMs: number | null;
  peakNormalizedLift: number | null;
  isSessionActive: boolean;
  feedbackMessage: string;
}

export class JumpAnalysisEngine implements MovementRecognizer<JumpSessionMetrics> {
  public readonly movementId = 'vertical_jump_2d_experimental';

  private state: JumpState = 'idle';
  private jumpCount = 0;
  private isSessionActive = false;
  private baselineAnkleY: number | null = null;
  private takeoffTimeMs: number | null = null;
  private currentPeakLift = 0;
  private lastFlightTimeMs: number | null = null;
  private bestFlightTimeMs: number | null = null;
  private peakNormalizedLift: number | null = null;
  private previousLandmarks: NormalizedLandmark[] | null = null;
  private feedbackMessage = 'Stand tall with ankles visible to calibrate baseline.';

  public startSession(): void {
    this.isSessionActive = true;
    if (this.state === 'idle') {
      this.state = 'standing';
      this.feedbackMessage = 'Stand still briefly, then jump vertically.';
    }
  }

  public pauseSession(): void {
    this.isSessionActive = false;
    this.feedbackMessage = 'Vertical jump session paused.';
  }

  public reset(): void {
    this.state = 'idle';
    this.jumpCount = 0;
    this.isSessionActive = false;
    this.baselineAnkleY = null;
    this.takeoffTimeMs = null;
    this.currentPeakLift = 0;
    this.lastFlightTimeMs = null;
    this.bestFlightTimeMs = null;
    this.peakNormalizedLift = null;
    this.previousLandmarks = null;
    this.feedbackMessage = 'Stand tall with ankles visible to calibrate baseline.';
  }

  public processFrame(
    landmarks: NormalizedLandmark[] | null,
    now = typeof performance !== 'undefined' ? performance.now() : Date.now()
  ): JumpSessionMetrics {
    if (!this.isSessionActive) {
      return this.getMetrics();
    }

    const reliability = evaluatePoseReliability(landmarks, this.previousLandmarks, {
      requiredIndices: [
        POSE_LANDMARKS.LEFT_HIP,
        POSE_LANDMARKS.RIGHT_HIP,
        POSE_LANDMARKS.LEFT_ANKLE,
        POSE_LANDMARKS.RIGHT_ANKLE,
      ],
      minVisibility: 0.45,
      maxFrameJump: 0.35,
    });

    if (landmarks && landmarks.length >= 29) {
      this.previousLandmarks = landmarks;
    }

    if (!landmarks || !reliability.isReliable) {
      this.state = 'tracking_lost';
      this.feedbackMessage = reliability.guidance;
      return this.getMetrics();
    }

    const leftAnkle = landmarks[POSE_LANDMARKS.LEFT_ANKLE];
    const rightAnkle = landmarks[POSE_LANDMARKS.RIGHT_ANKLE];
    if (!leftAnkle || !rightAnkle) {
      this.state = 'tracking_lost';
      return this.getMetrics();
    }

    const ankleY = (leftAnkle.y + rightAnkle.y) / 2;

    if (this.baselineAnkleY === null) {
      this.baselineAnkleY = ankleY;
      this.state = 'standing';
      this.feedbackMessage = 'Baseline calibrated. Jump when ready.';
      return this.getMetrics();
    }

    // In normalized screen space, y decreases as the athlete jumps upward
    const lift = this.baselineAnkleY - ankleY;

    if (this.state === 'tracking_lost' || this.state === 'idle') {
      this.state = 'standing';
    }

    if (this.state === 'standing') {
      if (lift > 0.045) {
        this.state = 'airborne';
        this.takeoffTimeMs = now;
        this.currentPeakLift = lift;
        this.feedbackMessage = 'Airborne detected...';
      } else if (Math.abs(lift) < 0.025) {
        // Slowly adapt standing baseline when grounded
        this.baselineAnkleY = this.baselineAnkleY * 0.9 + ankleY * 0.1;
      }
    } else if (this.state === 'airborne') {
      if (lift > this.currentPeakLift) {
        this.currentPeakLift = lift;
      }

      if (lift <= 0.025) {
        const flightMs = this.takeoffTimeMs ? Math.round(now - this.takeoffTimeMs) : 0;
        if (flightMs >= 140 && flightMs <= 1200) {
          this.jumpCount++;
          this.lastFlightTimeMs = flightMs;
          this.bestFlightTimeMs =
            this.bestFlightTimeMs === null ? flightMs : Math.max(this.bestFlightTimeMs, flightMs);
          const roundedLift = Math.round(this.currentPeakLift * 1000) / 1000;
          this.peakNormalizedLift =
            this.peakNormalizedLift === null
              ? roundedLift
              : Math.max(this.peakNormalizedLift, roundedLift);
          this.feedbackMessage = `Jump #${this.jumpCount} logged (${flightMs}ms 2D flight proxy).`;
        } else {
          this.feedbackMessage = 'Movement too brief or long; stand still and retry jump.';
        }
        this.state = 'standing';
        this.takeoffTimeMs = null;
        this.currentPeakLift = 0;
      }
    }

    return this.getMetrics();
  }

  public getMetrics(): JumpSessionMetrics {
    return {
      movementId: this.movementId,
      jumpCount: this.jumpCount,
      currentState: this.state,
      lastFlightTimeMs: this.lastFlightTimeMs,
      bestFlightTimeMs: this.bestFlightTimeMs,
      peakNormalizedLift: this.peakNormalizedLift,
      isSessionActive: this.isSessionActive,
      feedbackMessage: this.feedbackMessage,
    };
  }
}
