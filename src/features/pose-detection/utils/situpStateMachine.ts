/**
 * PratibhaScan Web — Experimental 2D Sit-Up Movement Recognizer
 *
 * Implements MovementRecognizer<SitupSessionMetrics> using 2D shoulder-hip-knee
 * trunk flexion angles with hysteresis, confidence gating, and partial-rep tracking.
 *
 * Limitation: 2D monocular side-view estimate pending physical-device validation.
 */

import type { NormalizedLandmark } from '../types/pose.types';
import { calculateJointAngle, POSE_LANDMARKS } from './biomechanics';
import { evaluatePoseReliability, smoothAngleWithConfidence } from './landmarkReliability';
import type { MovementRecognizer } from './movementIntelligence';

export type SitupState = 'idle' | 'lying' | 'crunching' | 'top' | 'lowering' | 'tracking_lost';

export interface SitupSessionMetrics {
  movementId: 'situp_2d_experimental';
  repetitionCount: number;
  partialRepCount: number;
  currentState: SitupState;
  hipFlexionAngle: number | null;
  trackingQuality: 'optimal' | 'moderate' | 'poor' | 'lost';
  isSessionActive: boolean;
  feedbackMessage: string;
}

export class SitupStateMachine implements MovementRecognizer<SitupSessionMetrics> {
  public readonly movementId = 'situp_2d_experimental';

  private state: SitupState = 'idle';
  private repetitionCount = 0;
  private partialRepCount = 0;
  private isSessionActive = false;
  private smoothedHipAngle: number | null = null;
  private repStartTime: number | null = null;
  private lastRepTime: number | null = null;
  private previousLandmarks: NormalizedLandmark[] | null = null;
  private trackingQuality: SitupSessionMetrics['trackingQuality'] = 'optimal';
  private feedbackMessage = 'Lie on side view in frame to begin sit-ups.';

  public startSession(): void {
    this.isSessionActive = true;
    if (this.state === 'idle') {
      this.state = 'lying';
      this.feedbackMessage = 'Ready. Keep knees bent and curl torso upward.';
    }
  }

  public pauseSession(): void {
    this.isSessionActive = false;
    this.feedbackMessage = 'Sit-up session paused.';
  }

  public reset(): void {
    this.state = 'idle';
    this.repetitionCount = 0;
    this.partialRepCount = 0;
    this.isSessionActive = false;
    this.smoothedHipAngle = null;
    this.repStartTime = null;
    this.lastRepTime = null;
    this.previousLandmarks = null;
    this.trackingQuality = 'optimal';
    this.feedbackMessage = 'Lie on side view in frame to begin sit-ups.';
  }

  public processFrame(
    landmarks: NormalizedLandmark[] | null,
    now = typeof performance !== 'undefined' ? performance.now() : Date.now()
  ): SitupSessionMetrics {
    if (!this.isSessionActive) {
      return this.getMetrics();
    }

    const reliability = evaluatePoseReliability(landmarks, this.previousLandmarks, {
      requiredIndices: [
        POSE_LANDMARKS.LEFT_SHOULDER,
        POSE_LANDMARKS.LEFT_HIP,
        POSE_LANDMARKS.LEFT_KNEE,
        POSE_LANDMARKS.RIGHT_SHOULDER,
        POSE_LANDMARKS.RIGHT_HIP,
        POSE_LANDMARKS.RIGHT_KNEE,
      ],
      minVisibility: 0.45,
    });

    if (landmarks && landmarks.length >= 29) {
      this.previousLandmarks = landmarks;
    }

    if (!landmarks || !reliability.isReliable) {
      this.trackingQuality = reliability.status === 'insufficient' ? 'lost' : 'poor';
      this.state = 'tracking_lost';
      this.feedbackMessage = reliability.guidance;
      return this.getMetrics();
    }

    this.trackingQuality = reliability.status === 'optimal' ? 'optimal' : 'moderate';

    const leftHipAngle = calculateJointAngle(
      landmarks[POSE_LANDMARKS.LEFT_SHOULDER],
      landmarks[POSE_LANDMARKS.LEFT_HIP],
      landmarks[POSE_LANDMARKS.LEFT_KNEE]
    );
    const rightHipAngle = calculateJointAngle(
      landmarks[POSE_LANDMARKS.RIGHT_SHOULDER],
      landmarks[POSE_LANDMARKS.RIGHT_HIP],
      landmarks[POSE_LANDMARKS.RIGHT_KNEE]
    );

    const rawAngle =
      leftHipAngle !== null && rightHipAngle !== null
        ? Math.round(((leftHipAngle + rightHipAngle) / 2) * 10) / 10
        : leftHipAngle ?? rightHipAngle;

    if (rawAngle === null) {
      this.state = 'tracking_lost';
      this.trackingQuality = 'lost';
      return this.getMetrics();
    }

    this.smoothedHipAngle = smoothAngleWithConfidence(
      rawAngle,
      this.smoothedHipAngle,
      reliability.averageVisibility
    );
    const angle = this.smoothedHipAngle ?? rawAngle;

    switch (this.state) {
      case 'idle':
      case 'tracking_lost':
        if (angle >= 130) {
          this.state = 'lying';
          this.feedbackMessage = 'Starting position detected. Curl upward.';
        }
        break;

      case 'lying':
        if (this.lastRepTime !== null && now - this.lastRepTime < 250) break;
        if (angle < 120) {
          this.state = 'crunching';
          this.repStartTime = now;
          this.feedbackMessage = 'Curling up... bring chest toward knees.';
        }
        break;

      case 'crunching':
        if (angle <= 85) {
          this.state = 'top';
          this.feedbackMessage = 'Top position reached. Lower with control.';
        } else if (angle > 130) {
          this.partialRepCount++;
          this.state = 'lying';
          this.repStartTime = null;
          this.feedbackMessage = 'Partial rep: curl slightly higher to reach target flexion.';
        }
        break;

      case 'top':
        if (angle > 95) {
          this.state = 'lowering';
          this.feedbackMessage = 'Lowering back to starting position.';
        }
        break;

      case 'lowering':
        if (angle >= 130) {
          const duration = this.repStartTime ? now - this.repStartTime : 0;
          if (duration >= 450) {
            this.repetitionCount++;
            this.lastRepTime = now;
            this.feedbackMessage = `Sit-up #${this.repetitionCount} counted (2D experimental).`;
          } else {
            this.partialRepCount++;
          }
          this.repStartTime = null;
          this.state = 'lying';
        }
        break;
    }

    return this.getMetrics();
  }

  public getMetrics(): SitupSessionMetrics {
    return {
      movementId: this.movementId,
      repetitionCount: this.repetitionCount,
      partialRepCount: this.partialRepCount,
      currentState: this.state,
      hipFlexionAngle: this.smoothedHipAngle,
      trackingQuality: this.trackingQuality,
      isSessionActive: this.isSessionActive,
      feedbackMessage: this.feedbackMessage,
    };
  }
}
