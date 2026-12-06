/**
 * PratibhaScan Web — AI Pose Detection Studio View
 * Company: KAARYAN LABS
 * Product: PratibhaScan
 *
 * Professional, real-time computer vision studio leveraging MediaPipe Tasks Vision
 * for on-device 33-point human pose estimation, camera calibration, and squat analysis.
 */

import React, { useState, useRef } from 'react';
import { useCamera } from './hooks/useCamera';
import { usePoseDetection } from './hooks/usePoseDetection';
import { useSquatCounter } from './hooks/useSquatCounter';
import { useCalibration } from './hooks/useCalibration';
import { SitupStateMachine, type SitupSessionMetrics } from './utils/situpStateMachine';
import { JumpAnalysisEngine, type JumpSessionMetrics } from './utils/jumpAnalysisEngine';
import { inspectVideoChecksum, type VideoChecksumResult } from './utils/videoChecksum';
import { CameraPreview } from './components/CameraPreview';
import { CameraControls } from './components/CameraControls';
import { PoseStatusPanel } from './components/PoseStatusPanel';
import { SquatCounterPanel } from './components/SquatCounterPanel';
import { CalibrationCard } from './components/CalibrationCard';
import { SquatSessionSummaryModal } from './components/SquatSessionSummaryModal';
import { CameraPermissionNotice } from './components/CameraPermissionNotice';
import { ShieldCheck, AlertTriangle, Sparkles, Lock, Info, Dumbbell, Monitor } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface PoseDetectionViewProps {
  isPreview?: boolean;
}

export const PoseDetectionView: React.FC<PoseDetectionViewProps> = ({ isPreview = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Active feature mode: 'squat' (Squat Counter Mode) vs 'studio' (Telemetry Monitor)
  const [activeMode, setActiveMode] = useState<'squat' | 'studio'>('squat');

  // Overlay visualization toggles
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [showLandmarks, setShowLandmarks] = useState(true);

  // Calibration visibility & Summary Modal toggles
  const [showCalibrationCard, setShowCalibrationCard] = useState(true);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  // Experimental Multi-Exercise Recognizers & SHA-256 Checksum
  const [experimentalExercise, setExperimentalExercise] = useState<'none' | 'situp' | 'jump'>('none');
  const situpRef = useRef(new SitupStateMachine());
  const jumpRef = useRef(new JumpAnalysisEngine());
  const [situpMetrics, setSitupMetrics] = useState<SitupSessionMetrics>(() => situpRef.current.getMetrics());
  const [jumpMetrics, setJumpMetrics] = useState<JumpSessionMetrics>(() => jumpRef.current.getMetrics());
  const [knownVideoHashes, setKnownVideoHashes] = useState<Set<string>>(() => new Set());
  const [checksumResult, setChecksumResult] = useState<VideoChecksumResult | null>(null);

  // Calibration Engine
  const {
    calibrationState,
    processCalibrationFrame,
    resetCalibration,
    forceCalibrate,
    isCalibrated,
  } = useCalibration();

  // Squat Biomechanics State Machine
  const {
    metrics: squatMetrics,
    processFrame: processSquatFrame,
    startSession: startSquatSession,
    pauseSession: pauseSquatSession,
    resetSession: resetSquatSession,
  } = useSquatCounter();

  // Camera stream management
  const {
    cameraStatus,
    videoRef,
    availableCameras,
    activeDeviceId,
    cameraError,
    startCamera,
    stopCamera,
    switchCamera,
    isMirrored,
  } = useCamera({
    autoStart: false,
    initialFacingMode: 'user',
  });

  const isCameraActive = cameraStatus === 'active';

  // MediaPipe Pose Inference & Canvas Rendering loop
  const {
    modelStatus,
    trackingStatus,
    isPaused,
    togglePause,
    activeDelegate,
    isPersonDetected,
    metrics,
  } = usePoseDetection({
    videoRef,
    canvasRef,
    isCameraActive,
    isMirrored,
    overlaySettings: {
      showSkeleton,
      showLandmarks,
      minVisibilityThreshold: 0.5,
    },
    onLandmarksDetected: (landmarks, timestamp) => {
      processCalibrationFrame(landmarks, timestamp);
      processSquatFrame(landmarks, timestamp);
      if (experimentalExercise === 'situp') {
        setSitupMetrics(situpRef.current.processFrame(landmarks, timestamp));
      } else if (experimentalExercise === 'jump') {
        setJumpMetrics(jumpRef.current.processFrame(landmarks, timestamp));
      }
    },
  });

  // Find label of active camera device
  const activeDevice = availableCameras.find((c) => c.deviceId === activeDeviceId);
  const activeDeviceLabel = activeDevice?.label;

  return (
    <div className="space-y-6 animate-in fade-in max-w-7xl mx-auto pb-12 overflow-x-hidden">
      {/* 1. Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-navy-200 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-950 tracking-tight">
              AI Pose Detection &amp; Squat Counter
            </h1>
            <Badge variant="default" className="bg-primary-50 text-primary-700 border-primary-200 font-bold text-[11px]">
              <Sparkles className="h-3 w-3 mr-1 text-primary-600" />
              Phase 4C Calibration &amp; Analytics
            </Badge>
            {isPreview && (
              <Badge variant="warning" className="text-[10px]">
                Demonstration Mode
              </Badge>
            )}
          </div>
          <p className="text-xs sm:text-sm text-navy-600">
            Real-time biomechanical analysis, camera framing calibration, and automated bodyweight squat tracking
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {/* Mode Switcher Tabs */}
          <div className="inline-flex p-1 bg-navy-100 rounded-xl border border-navy-200">
            <Button
              variant={activeMode === 'squat' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setActiveMode('squat')}
              className={`text-xs font-bold px-3 py-1 h-8 ${
                activeMode === 'squat'
                  ? 'bg-white text-navy-950 shadow-xs'
                  : 'text-navy-600 hover:text-navy-900'
              }`}
            >
              <Dumbbell className="h-3.5 w-3.5 mr-1.5 text-primary-600" />
              Squat Counter
            </Button>
            <Button
              variant={activeMode === 'studio' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setActiveMode('studio')}
              className={`text-xs font-bold px-3 py-1 h-8 ${
                activeMode === 'studio'
                  ? 'bg-white text-navy-950 shadow-xs'
                  : 'text-navy-600 hover:text-navy-900'
              }`}
            >
              <Monitor className="h-3.5 w-3.5 mr-1.5 text-primary-600" />
              Studio Telemetry
            </Button>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
            <Lock className="h-3.5 w-3.5 text-emerald-600" />
            100% Local Inference
          </span>
        </div>
      </div>

      {/* 2. Camera Error or Permission Notice (When applicable) */}
      {cameraError && (
        <CameraPermissionNotice
          error={cameraError}
          onRetry={() => startCamera()}
        />
      )}

      {/* 3. Camera Calibration & Framing Guidance Card (When in Squat mode & enabled) */}
      {activeMode === 'squat' && showCalibrationCard && (
        <CalibrationCard
          calibrationState={calibrationState}
          onRecalibrate={() => resetCalibration('User requested manual recalibration.')}
          onAcceptCalibration={forceCalibrate}
          isCameraActive={isCameraActive}
          onStartCamera={() => startCamera()}
        />
      )}

      {/* 4. Main Camera Viewport Panel */}
      <div className="space-y-4">
        <CameraPreview
          videoRef={videoRef}
          canvasRef={canvasRef}
          cameraStatus={cameraStatus}
          modelStatus={modelStatus}
          trackingStatus={trackingStatus}
          isMirrored={isMirrored}
          isPersonDetected={isPersonDetected}
          onStartCamera={() => startCamera()}
        />

        {/* 5. Interactive Camera Controls */}
        <CameraControls
          cameraStatus={cameraStatus}
          isPaused={isPaused}
          showSkeleton={showSkeleton}
          showLandmarks={showLandmarks}
          availableCameras={availableCameras}
          activeDeviceId={activeDeviceId}
          onStartCamera={() => startCamera()}
          onStopCamera={stopCamera}
          onSwitchCamera={(devId) => {
            switchCamera(devId);
            resetCalibration('Camera device switched.');
          }}
          onTogglePause={togglePause}
          onToggleSkeleton={() => setShowSkeleton((prev) => !prev)}
          onToggleLandmarks={() => setShowLandmarks((prev) => !prev)}
        />

        {/* 6. Active Mode Workspace: Squat Counter Panel vs Studio Telemetry */}
        {activeMode === 'squat' ? (
          <SquatCounterPanel
            metrics={squatMetrics}
            onStart={startSquatSession}
            onPause={pauseSquatSession}
            onReset={resetSquatSession}
            isCameraActive={isCameraActive}
            onOpenSummary={() => setShowSummaryModal(true)}
            onToggleCalibration={() => setShowCalibrationCard((prev) => !prev)}
            isCalibrated={isCalibrated}
          />
        ) : (
          <PoseStatusPanel
            cameraStatus={cameraStatus}
            modelStatus={modelStatus}
            trackingStatus={trackingStatus}
            activeDelegate={activeDelegate}
            metrics={metrics}
            isPersonDetected={isPersonDetected}
            activeDeviceLabel={activeDeviceLabel}
          />
        )}
      </div>

        {/* 6B. Experimental Multi-Exercise Modules & SHA-256 Video Checksum */}
        <div className="rounded-xl border border-navy-200 bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-navy-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-navy-900">
                Experimental SAI Annexure A Modules &amp; SHA-256 Checksum
              </h3>
              <p className="text-xs text-navy-500">
                2D experimental estimators (pending physical validation) &amp; client-side duplicate video hash check.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'none', label: 'Squat Primary' },
                  { id: 'situp', label: 'Sit-Ups (2D Exp.)' },
                  { id: 'jump', label: 'Vertical Jump (2D Exp.)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setExperimentalExercise(item.id);
                    if (item.id === 'situp') {
                      situpRef.current.reset();
                      situpRef.current.startSession();
                      setSitupMetrics(situpRef.current.getMetrics());
                    } else if (item.id === 'jump') {
                      jumpRef.current.reset();
                      jumpRef.current.startSession();
                      setJumpMetrics(jumpRef.current.getMetrics());
                    }
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    experimentalExercise === item.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-navy-100 text-navy-700 hover:bg-navy-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {experimentalExercise === 'situp' && (
            <div className="rounded-lg bg-navy-50 border border-navy-200 p-3 text-xs flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-navy-900">
                  Sit-Up Reps: {situpMetrics.repetitionCount} (Partial: {situpMetrics.partialRepCount})
                </p>
                <p className="text-[11px] text-navy-600">{situpMetrics.feedbackMessage}</p>
              </div>
              <Badge variant="warning" className="text-[10px]">
                2D Experimental • {situpMetrics.currentState}
              </Badge>
            </div>
          )}

          {experimentalExercise === 'jump' && (
            <div className="rounded-lg bg-navy-50 border border-navy-200 p-3 text-xs flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-navy-900">
                  Jumps: {jumpMetrics.jumpCount} • Best Flight Proxy:{' '}
                  {jumpMetrics.bestFlightTimeMs !== null ? `${jumpMetrics.bestFlightTimeMs}ms` : '—'}
                </p>
                <p className="text-[11px] text-navy-600">{jumpMetrics.feedbackMessage}</p>
              </div>
              <Badge variant="warning" className="text-[10px]">
                2D Experimental • {jumpMetrics.currentState}
              </Badge>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-xs">
            <div>
              <p className="font-semibold text-navy-900">Local SHA-256 Video Integrity Check</p>
              <p className="text-[11px] text-navy-500">
                Hash a recorded assessment video locally without uploading to detect exact duplicates.
              </p>
            </div>
            <input
              type="file"
              accept="video/*"
              aria-label="Select video file for SHA-256 checksum"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const result = await inspectVideoChecksum(file, knownVideoHashes);
                setChecksumResult(result);
                if (!result.isDuplicateInSession) {
                  setKnownVideoHashes((prev) => new Set(prev).add(result.sha256Hex));
                }
              }}
              className="text-[11px] text-navy-700"
            />
          </div>

          {checksumResult && (
            <div className="rounded-lg border border-navy-200 bg-navy-50/70 p-2.5 text-[11px] space-y-1">
              <p className="font-semibold text-navy-900">
                {checksumResult.fileName} ({checksumResult.fileSizeBytes} bytes) —{' '}
                {checksumResult.isDuplicateInSession ? 'Duplicate Video Detected' : 'Unique Video Hash'}
              </p>
              <p className="font-mono text-[10px] text-navy-600 break-all">
                SHA-256: {checksumResult.sha256Hex}
              </p>
            </div>
          )}
        </div>

        {/* 7. Mandatory Privacy & Experimental Policy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        {/* Privacy Notice */}
        <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200/90 text-teal-950 flex items-start gap-3 shadow-xs">
          <ShieldCheck className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-teal-900">
              Browser-Local Privacy Guarantee
            </h4>
            <p className="text-xs text-teal-800 leading-relaxed">
              Camera frames are processed locally in your browser by default. No video is uploaded
              or recorded by this feature.
            </p>
          </div>
        </div>

        {/* Experimental Feature Disclaimer */}
        <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/90 text-amber-950 flex items-start gap-3 shadow-xs">
          <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Experimental Studio Disclaimer
            </h4>
            <p className="text-xs text-amber-800 leading-relaxed">
              Pose detection is experimental and is not a certified sports measurement.
            </p>
          </div>
        </div>
      </div>

      {/* 8. Technical Specifications Reference */}
      <div className="p-4 rounded-xl border border-navy-200 bg-white text-navy-700 text-xs space-y-2">
        <div className="flex items-center gap-2 font-bold text-navy-900">
          <Info className="h-4 w-4 text-primary-600" />
          <span>Computer Vision Architecture &amp; MediaPipe Pipeline</span>
        </div>
        <p className="text-navy-600 leading-relaxed text-[11px]">
          PratibhaScan Web implements the official Google MediaPipe Tasks Vision library (
          <code>@mediapipe/tasks-vision</code> v1.2.3) in <code>VIDEO</code> running mode. The model evaluates 33 3D anatomical landmarks per frame using WebAssembly and WebGL acceleration. Body coordinates and tracking points remain entirely in browser volatile memory and are never persisted to the Supabase database during this phase.
        </p>
      </div>

      {/* 9. Session Summary Modal */}
      <SquatSessionSummaryModal
        isOpen={showSummaryModal}
        onClose={() => setShowSummaryModal(false)}
        onResetSession={() => {
          resetSquatSession();
          setShowSummaryModal(false);
        }}
        metrics={squatMetrics}
      />
    </div>
  );
};
