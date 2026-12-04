import { BrandMark } from '@/components/brand/BrandMark';
import { Activity, Camera, ShieldCheck } from 'lucide-react';

/**
 * Hero product preview illustrating the PratibhaScan AI Pose Analysis & Assessment interface.
 * Clearly labeled as an illustrative preview of the implemented MediaPipe Pose Detection Studio.
 */
export function HeroPoseVisual() {
  return (
    <div className="relative rounded-2xl border border-[#334155] bg-[#111827] p-4 sm:p-5 shadow-2xl">
      {/* Top App Bar */}
      <div className="flex items-center justify-between border-b border-[#334155] pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <BrandMark size="sm" />
          <div>
            <p className="text-xs font-bold text-white leading-none">AI Pose Detection Studio</p>
            <p className="text-[10px] text-[#94A3B8] mt-0.5">Illustrative Preview • On-Device MediaPipe</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-2.5 py-0.5 text-[10px] font-semibold text-[#10B981]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
          Local Camera Ready
        </span>
      </div>

      {/* Main Split Preview: Pose Skeleton Viewport + Live Kinematics */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
        {/* Skeleton Viewport */}
        <div className="sm:col-span-7 relative rounded-xl border border-[#334155] bg-[#020617] p-4 flex flex-col justify-between min-h-[250px] overflow-hidden">
          <div className="flex items-center justify-between text-[10px] text-[#94A3B8]">
            <span className="inline-flex items-center gap-1 font-mono text-[#3B82F6]">
              <Camera className="h-3 w-3" />
              33-LANDMARK SKELETON
            </span>
            <span className="font-mono text-[#FBBF24]">SQUAT PHASE: INFLECTION</span>
          </div>

          {/* Athlete Squat Pose Skeleton SVG */}
          <svg
            viewBox="0 0 260 190"
            className="w-full h-44 my-1"
            role="img"
            aria-label="Illustrative athlete squat pose skeleton with biomechanical joint landmarks"
          >
            {/* Subtle calibration grid */}
            <line x1="20" y1="165" x2="240" y2="165" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="130" y1="15" x2="130" y2="170" stroke="#1E293B" strokeWidth="1" strokeDasharray="3 3" />

            {/* Scanner Corner Framing */}
            <path d="M24,35 V20 H39" stroke="#3B82F6" strokeWidth="1.75" fill="none" strokeLinecap="round" />
            <path d="M221,20 H236 V35" stroke="#3B82F6" strokeWidth="1.75" fill="none" strokeLinecap="round" />
            <path d="M24,155 V170 H39" stroke="#3B82F6" strokeWidth="1.75" fill="none" strokeLinecap="round" />
            <path d="M221,170 H236 V155" stroke="#3B82F6" strokeWidth="1.75" fill="none" strokeLinecap="round" />

            {/* Skeleton Connections (Side-view Squat Posture) */}
            {/* Head to Shoulder */}
            <line x1="138" y1="42" x2="128" y2="62" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
            {/* Torso (Shoulder to Hip) */}
            <line x1="128" y1="62" x2="96" y2="108" stroke="#06B6D4" strokeWidth="3" strokeLinecap="round" />
            {/* Arm (Shoulder -> Elbow -> Wrist) */}
            <line x1="128" y1="62" x2="154" y2="76" stroke="#3B82F6" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="154" y1="76" x2="178" y2="70" stroke="#3B82F6" strokeWidth="2.2" strokeLinecap="round" />
            {/* Thigh (Hip -> Knee) */}
            <line x1="96" y1="108" x2="144" y2="112" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
            {/* Shin (Knee -> Ankle) */}
            <line x1="144" y1="112" x2="134" y2="160" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
            {/* Foot */}
            <line x1="134" y1="160" x2="154" y2="162" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />

            {/* Angle Arc at Knee */}
            <path d="M 130,111 A 15,15 0 0,0 141,126" fill="none" stroke="#FBBF24" strokeWidth="1.5" />
            <text x="155" y="122" fill="#FBBF24" fontSize="9" fontFamily="monospace" fontWeight="700">
              ∠Knee
            </text>

            {/* Angle Arc at Hip */}
            <path d="M 107,95 A 15,15 0 0,1 112,109" fill="none" stroke="#06B6D4" strokeWidth="1.5" />
            <text x="64" y="106" fill="#06B6D4" fontSize="9" fontFamily="monospace" fontWeight="700">
              ∠Hip
            </text>

            {/* Landmark Nodes */}
            <circle cx="138" cy="42" r="5" fill="#FBBF24" stroke="#020617" strokeWidth="1.5" />
            <circle cx="128" cy="62" r="4.5" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="154" cy="76" r="3.5" fill="#3B82F6" />
            <circle cx="178" cy="70" r="3.5" fill="#3B82F6" />
            <circle cx="96" cy="108" r="5" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="144" cy="112" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="134" cy="160" r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
          </svg>

          <div className="flex items-center justify-between text-[10px] text-[#94A3B8] border-t border-[#1E293B] pt-2">
            <span>Frame Processing: Browser Only</span>
            <span className="text-[#10B981] font-medium">Zero Video Upload</span>
          </div>
        </div>

        {/* Right Telemetry Stack */}
        <div className="sm:col-span-5 flex flex-col justify-between gap-2.5">
          <div className="rounded-xl border border-[#334155] bg-[#1E293B]/80 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Movement Module
              </span>
              <Activity className="h-3.5 w-3.5 text-[#3B82F6]" />
            </div>
            <p className="text-sm font-bold text-white mt-1">Bodyweight Squat</p>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">State-machine rep tracking</p>
          </div>

          <div className="rounded-xl border border-[#334155] bg-[#1E293B]/80 p-3 space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              Tracked Indicators
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-[#020617]/70 p-2 border border-[#334155]/70">
                <p className="text-[9px] text-[#94A3B8]">Knee Angle</p>
                <p className="text-xs font-mono font-bold text-[#10B981]">∠ H-K-A</p>
              </div>
              <div className="rounded-lg bg-[#020617]/70 p-2 border border-[#334155]/70">
                <p className="text-[9px] text-[#94A3B8]">Hip Angle</p>
                <p className="text-xs font-mono font-bold text-[#06B6D4]">∠ S-H-K</p>
              </div>
              <div className="rounded-lg bg-[#020617]/70 p-2 border border-[#334155]/70">
                <p className="text-[9px] text-[#94A3B8]">Trunk Lean</p>
                <p className="text-xs font-mono font-bold text-[#FBBF24]">Posture</p>
              </div>
              <div className="rounded-lg bg-[#020617]/70 p-2 border border-[#334155]/70">
                <p className="text-[9px] text-[#94A3B8]">Calibration</p>
                <p className="text-xs font-mono font-bold text-white">Stance</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#334155] bg-[#1E293B]/60 p-3 flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-[#FBBF24] shrink-0" />
            <p className="text-[10px] text-[#94A3B8] leading-snug">
              Experimental AI posture feedback paired with standardized coach-verified assessments.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
