import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { BrandMark } from '@/components/brand/BrandMark';
import { STANDARD_PROTOCOLS } from '@/lib/constants';
import { HeroPoseVisual } from './landing/HeroPoseVisual';
import { ProductShowcase } from './landing/ProductShowcase';
import {
  Activity,
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  FileText,
  FolderLock,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';

const PROFILE_SPORTS = [
  { name: 'Badminton', note: 'Featured in Android Sports Arena & Web Profiles' },
  { name: 'Athletics', note: 'Sprint, Jump & Endurance Protocols' },
  { name: 'Football', note: 'Profile & Academy Roster Support' },
  { name: 'Basketball', note: 'Profile & Academy Roster Support' },
  { name: 'Swimming', note: 'Profile & Academy Roster Support' },
  { name: 'Boxing', note: 'Profile & Academy Roster Support' },
  { name: 'Wrestling', note: 'Profile & Academy Roster Support' },
  { name: 'Table Tennis', note: 'Profile & Academy Roster Support' },
  { name: 'Hockey', note: 'Profile & Academy Roster Support' },
  { name: 'Volleyball', note: 'Profile & Academy Roster Support' },
  { name: 'Shooting', note: 'Profile & Academy Roster Support' },
  { name: 'Archery', note: 'Profile & Academy Roster Support' },
  { name: 'Weightlifting', note: 'Profile & Academy Roster Support' },
  { name: 'Gymnastics', note: 'Profile & Academy Roster Support' },
] as const;

export function LandingPage() {
  const [selectedProtocolCode, setSelectedProtocolCode] = useState<string | null>(null);
  const selectedProtocol = STANDARD_PROTOCOLS.find((p) => p.code === selectedProtocolCode);

  return (
    <div className="bg-[#020617] text-white">
      {/* SECTION 2 — HERO */}
      <section id="home" className="relative overflow-hidden border-b border-[#334155]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#3B82F6]/40 bg-[#1E293B] px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#FBBF24]">
                <BrandMark size="sm" className="h-4 w-4" />
                <span>AI-POWERED TALENT ASSESSMENT</span>
              </div>

              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
                  Discover Your Sporting Potential.
                </h1>
                <p className="text-lg sm:text-2xl font-bold text-[#10B981]">
                  AI-Powered Talent Assessment
                </p>
              </div>

              <p className="text-base sm:text-lg text-[#94A3B8] max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Understand your movement. Assess your performance. Track your progress. PratibhaScan brings AI-powered sports assessment and athlete development tools together in one platform.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="primary"
                    className="w-full sm:w-auto bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold shadow-sm"
                  >
                    Get Started Free
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
                <a href="#platform" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto border-[#334155] bg-[#1E293B] text-white hover:bg-[#334155]/80"
                  >
                    Explore the Platform
                  </Button>
                </a>
              </div>

              {/* Grounded Capability Summary */}
              <div className="pt-4 grid grid-cols-3 gap-3 max-w-lg mx-auto lg:mx-0 text-left">
                <div className="rounded-xl border border-[#334155] bg-[#111827] p-3">
                  <p className="text-[11px] font-semibold text-[#94A3B8]">Pose Tracking</p>
                  <p className="text-sm font-bold text-white mt-0.5">33 Landmarks</p>
                </div>
                <div className="rounded-xl border border-[#334155] bg-[#111827] p-3">
                  <p className="text-[11px] font-semibold text-[#94A3B8]">Platform Roles</p>
                  <p className="text-sm font-bold text-white mt-0.5">3 Role Portals</p>
                </div>
                <div className="rounded-xl border border-[#334155] bg-[#111827] p-3">
                  <p className="text-[11px] font-semibold text-[#94A3B8]">Camera Mode</p>
                  <p className="text-sm font-bold text-[#10B981] mt-0.5">100% On-Device</p>
                </div>
              </div>
            </div>

            {/* Right Product Visual */}
            <div className="lg:col-span-6">
              <HeroPoseVisual />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — PLATFORM INTRODUCTION */}
      <section id="platform" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-block rounded-full border border-[#334155] bg-[#1E293B] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">
            Platform Overview
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Everything You Need for Your Sporting Journey.
          </h2>
          <p className="text-sm sm:text-base text-[#94A3B8]">
            Four integrated spaces connecting athletes, coaches, academies, and sports institutions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="rounded-2xl border border-[#334155] bg-[#1E293B]/60 p-6 space-y-3 hover:border-[#3B82F6]/70 transition-colors">
            <div className="h-11 w-11 rounded-xl bg-[#3B82F6]/15 text-[#3B82F6] flex items-center justify-center border border-[#3B82F6]/30">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Athlete Dashboard</h3>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              A central place for athletes to access physical assessments, biometric profiles, and training records.
            </p>
            <Link to="/dashboard/athlete" className="inline-flex items-center text-xs font-semibold text-[#3B82F6] hover:underline pt-1">
              Open Athlete Hub <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#334155] bg-[#1E293B]/60 p-6 space-y-3 hover:border-[#FBBF24]/70 transition-colors">
            <div className="h-11 w-11 rounded-xl bg-[#FBBF24]/15 text-[#FBBF24] flex items-center justify-center border border-[#FBBF24]/30">
              <Trophy className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Sports Arena</h3>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Sport-specific training environments and skill modules, anchored by Badminton in the mobile ecosystem.
            </p>
            <a href="#showcase" className="inline-flex items-center text-xs font-semibold text-[#FBBF24] hover:underline pt-1">
              Preview Sports Arena <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
            </a>
          </div>

          <div className="rounded-2xl border border-[#334155] bg-[#1E293B]/60 p-6 space-y-3 hover:border-[#10B981]/70 transition-colors">
            <div className="h-11 w-11 rounded-xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center border border-[#10B981]/30">
              <Camera className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">AI Pose Analysis</h3>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Camera-based movement analysis with 33 body landmarks, calibration, and live alignment feedback.
            </p>
            <Link to="/dashboard/pose-detection" className="inline-flex items-center text-xs font-semibold text-[#10B981] hover:underline pt-1">
              Launch Pose Studio <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#334155] bg-[#1E293B]/60 p-6 space-y-3 hover:border-[#06B6D4]/70 transition-colors">
            <div className="h-11 w-11 rounded-xl bg-[#06B6D4]/15 text-[#06B6D4] flex items-center justify-center border border-[#06B6D4]/30">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Performance Progress</h3>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Exercise-wise progress, multi-trial assessment history, and coach-verified performance trends.
            </p>
            <Link to="/dashboard/assessments" className="inline-flex items-center text-xs font-semibold text-[#06B6D4] hover:underline pt-1">
              View Assessment Suite <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 4 — AI TECHNOLOGY */}
      <section id="ai-technology" className="border-y border-[#334155]/60 bg-[#0F172A]/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left AI Explanation */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                <Cpu className="h-3.5 w-3.5" />
                Implemented AI Engine
              </span>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                See Beyond Movement. Understand Performance.
              </h2>

              <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                PratibhaScan uses Google MediaPipe Pose Landmarker directly inside your browser to track 33 anatomical keypoints in real time—without sending camera video to external servers.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#334155] bg-[#111827] p-4 space-y-1.5">
                  <p className="text-sm font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#3B82F6] shrink-0" />
                    MediaPipe Pose Detection
                  </p>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Detects 33 full-body landmarks with automatic GPU acceleration and CPU fallback.
                  </p>
                </div>

                <div className="rounded-xl border border-[#334155] bg-[#111827] p-4 space-y-1.5">
                  <p className="text-sm font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0" />
                    Squat State Machine
                  </p>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Tracks standing, descending, inflection, ascending, and completed bodyweight squat reps.
                  </p>
                </div>

                <div className="rounded-xl border border-[#334155] bg-[#111827] p-4 space-y-1.5">
                  <p className="text-sm font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#FBBF24] shrink-0" />
                    Form &amp; Joint Angles
                  </p>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Computes knee angle, hip angle, and trunk inclination to highlight depth and posture.
                  </p>
                </div>

                <div className="rounded-xl border border-[#334155] bg-[#111827] p-4 space-y-1.5">
                  <p className="text-sm font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#06B6D4] shrink-0" />
                    Stance Calibration
                  </p>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Baseline calibration checks athlete framing, posture readiness, and tracking coverage.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#F97316]/40 bg-[#F97316]/10 p-3.5 text-xs text-[#94A3B8] leading-relaxed">
                <strong className="text-[#F97316]">Experimental AI Notice:</strong> Pose detection is an assistive computer-vision indicator and is not a medical-grade or certified sports measurement. Official records use multi-trial coach verification.
              </div>
            </div>

            {/* Right Skeleton & State Machine Diagram */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-[#334155] bg-[#111827] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">Biomechanical Landmark Pipeline</p>
                    <p className="text-xs text-[#94A3B8]">Illustrative representation of verified Web Pose Studio logic</p>
                  </div>
                  <Link to="/dashboard/pose-detection">
                    <Button size="sm" variant="primary" className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
                      Try Studio
                    </Button>
                  </Link>
                </div>

                {/* State Machine Flow */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-2.5">
                    <span className="text-[10px] font-mono text-[#94A3B8]">PHASE 1</span>
                    <p className="text-xs font-bold text-white mt-0.5">Standing</p>
                  </div>
                  <div className="rounded-lg border border-[#3B82F6]/50 bg-[#3B82F6]/10 p-2.5">
                    <span className="text-[10px] font-mono text-[#3B82F6]">PHASE 2</span>
                    <p className="text-xs font-bold text-white mt-0.5">Descending</p>
                  </div>
                  <div className="rounded-lg border border-[#FBBF24]/50 bg-[#FBBF24]/10 p-2.5">
                    <span className="text-[10px] font-mono text-[#FBBF24]">PHASE 3</span>
                    <p className="text-xs font-bold text-white mt-0.5">Inflection</p>
                  </div>
                  <div className="rounded-lg border border-[#10B981]/50 bg-[#10B981]/10 p-2.5">
                    <span className="text-[10px] font-mono text-[#10B981]">PHASE 4</span>
                    <p className="text-xs font-bold text-white mt-0.5">Rep Counted</p>
                  </div>
                </div>

                {/* Joint Landmarks List */}
                <div className="rounded-xl border border-[#334155] bg-[#020617] p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-[#94A3B8]">
                    <span>Tracked Angles (squatStateMachine.ts)</span>
                    <span className="text-[#10B981] font-mono">On-Device</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="rounded-lg bg-[#111827] border border-[#334155] p-2.5">
                      <p className="font-semibold text-white">Knee Angle</p>
                      <p className="text-[11px] text-[#94A3B8]">Hip–Knee–Ankle vector</p>
                    </div>
                    <div className="rounded-lg bg-[#111827] border border-[#334155] p-2.5">
                      <p className="font-semibold text-white">Hip Angle</p>
                      <p className="text-[11px] text-[#94A3B8]">Shoulder–Hip–Knee vector</p>
                    </div>
                    <div className="rounded-lg bg-[#111827] border border-[#334155] p-2.5">
                      <p className="font-semibold text-white">Trunk Lean</p>
                      <p className="text-[11px] text-[#94A3B8]">Vertical torso alignment</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — HOW IT WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block rounded-full border border-[#334155] bg-[#1E293B] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
            Workflow
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Your Journey to Better Performance.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Create Your Profile',
              desc: 'Register as an Athlete, Academy, or Institution and complete your sports onboarding profile.',
              color: 'text-[#3B82F6] border-[#3B82F6]/30 bg-[#3B82F6]/10',
            },
            {
              step: '02',
              title: 'Choose Your Sport',
              desc: 'Select your primary sport and explore available assessment batteries and training modules.',
              color: 'text-[#FBBF24] border-[#FBBF24]/30 bg-[#FBBF24]/10',
            },
            {
              step: '03',
              title: 'Start Your Assessment',
              desc: 'Use standardized physical field protocols or launch the AI Pose Studio for squat movement analysis.',
              color: 'text-[#10B981] border-[#10B981]/30 bg-[#10B981]/10',
            },
            {
              step: '04',
              title: 'Track Your Progress',
              desc: 'Review verified assessment history, multi-trial trends, and export your Athletic Passport.',
              color: 'text-[#06B6D4] border-[#06B6D4]/30 bg-[#06B6D4]/10',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#334155] bg-[#1E293B]/50 p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border font-mono text-sm font-bold ${item.color}`}>
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6 — SPORTS */}
      <section id="sports" className="border-y border-[#334155]/60 bg-[#0F172A]/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-block rounded-full border border-[#334155] bg-[#1E293B] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#10B981]">
              Sports &amp; Protocols
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Explore Your Sporting Potential.
            </h2>
            <p className="text-sm sm:text-base text-[#94A3B8]">
              We clearly distinguish between AI pose-assessed movements, standardized physical protocols, and sports supported in athlete profiles.
            </p>
          </div>

          {/* 1. Implemented AI Assessment & 6 Standardized Protocols */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-[#10B981]" />
                Standardized Assessment Batteries &amp; AI Squat Analysis
              </h3>
              <Link to="/dashboard/assessments" className="text-xs font-semibold text-[#3B82F6] hover:underline">
                Open Full Protocol Library →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {STANDARD_PROTOCOLS.map((protocol) => {
                const isAiSupported = protocol.code.includes('SQUAT') || protocol.name.toLowerCase().includes('squat');
                return (
                  <button
                    key={protocol.code}
                    type="button"
                    onClick={() => setSelectedProtocolCode(protocol.code)}
                    className="text-left rounded-xl border border-[#334155] bg-[#111827] p-5 hover:border-[#3B82F6] transition-colors cursor-pointer space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#1E293B] border border-[#334155] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#3B82F6]">
                        {protocol.categoryLabel}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isAiSupported
                            ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                            : 'bg-[#1E293B] text-[#94A3B8] border border-[#334155]'
                        }`}
                      >
                        {isAiSupported ? 'AI Pose Supported' : 'Standard Protocol'}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-white">{protocol.name}</h4>
                    <p className="text-xs text-[#94A3B8] line-clamp-2 leading-relaxed">
                      {protocol.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 14 Profile & Roster Sports */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#FBBF24]" />
                Sports Available in Athlete &amp; Academy Profiles
              </h3>
              <span className="text-xs text-[#94A3B8]">
                Profile &amp; Roster Selection (14 Sports)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {PROFILE_SPORTS.map((sport) => (
                <div
                  key={sport.name}
                  className={`rounded-xl border p-3 text-center transition-colors ${
                    sport.name === 'Badminton'
                      ? 'border-[#FBBF24]/50 bg-[#1E293B]'
                      : 'border-[#334155] bg-[#111827]'
                  }`}
                >
                  <p className="text-xs font-bold text-white">{sport.name}</p>
                  <p className="text-[10px] text-[#94A3B8] mt-1 leading-tight">
                    {sport.name === 'Badminton' ? 'Arena & Profile' : 'Profile Support'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — REAL PRODUCT SHOWCASE */}
      <section id="showcase" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-block rounded-full border border-[#334155] bg-[#1E293B] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">
            Product Experience
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Inside the PratibhaScan Platform
          </h2>
          <p className="text-sm sm:text-base text-[#94A3B8]">
            Explore the core workspaces across our web dashboards and Android ecosystem.
          </p>
        </div>

        <ProductShowcase />
      </section>

      {/* SECTION 8 — ATHLETE PERFORMANCE */}
      <section className="border-y border-[#334155]/60 bg-[#0F172A]/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-block rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                Athlete Progress
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Every Assessment Tells a Story.
              </h2>
              <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                Track multi-trial physical test results alongside squat repetition sessions so athletes and coaches can observe changes over time with transparent, structured records.
              </p>
              <ul className="space-y-2.5 text-sm text-[#94A3B8]">
                <li className="flex items-center gap-2.5">
                  <Activity className="h-4 w-4 text-[#3B82F6] shrink-0" />
                  <span>Multi-trial assessment history with best-score tracking</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <TrendingUp className="h-4 w-4 text-[#10B981] shrink-0" />
                  <span>Exercise-wise progression and squat repetition logs</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Users className="h-4 w-4 text-[#FBBF24] shrink-0" />
                  <span>Role-isolated dashboards for Athletes, Academies, and Institutions</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#334155] bg-[#111827] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#334155] pb-3">
                  <span className="text-xs font-bold text-white">Performance Tracking Overview</span>
                  <span className="text-[10px] text-[#94A3B8] bg-[#1E293B] px-2 py-0.5 rounded border border-[#334155]">
                    Illustrative View
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#1E293B] border border-[#334155] p-3.5">
                    <p className="text-[11px] text-[#94A3B8]">Assessment Mode</p>
                    <p className="text-sm font-bold text-white mt-1">3-Trial Recording</p>
                  </div>
                  <div className="rounded-xl bg-[#1E293B] border border-[#334155] p-3.5">
                    <p className="text-[11px] text-[#94A3B8]">Verification</p>
                    <p className="text-sm font-bold text-[#10B981] mt-1">Two-Person Review</p>
                  </div>
                </div>
                <div className="rounded-xl bg-[#020617] border border-[#334155] p-4 space-y-2">
                  <p className="text-xs font-semibold text-white">Printable Athletic Passport</p>
                  <p className="text-xs text-[#94A3B8]">
                    Athletes can export a clean summary of their profile, biometrics, and verified test records directly from the Athlete Dashboard.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9 — THE VAULT & TRUST */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* The Vault Card */}
          <div className="rounded-2xl border border-[#334155] bg-[#111827] p-7 sm:p-8 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-3 py-1 text-xs font-semibold text-[#FBBF24]">
              <FolderLock className="h-3.5 w-3.5" />
              <span>The Vault</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Your Athletic Records, Organised.
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Keep your assessment reports, sporting documents, and certificates structured in one place. On Web, athletes can generate and print their standardized Athletic Passport; the Android ecosystem extends this with The Vault document view.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-[#334155] bg-[#1E293B] p-3.5 flex items-start gap-2.5">
                <FileText className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-white">Assessment Reports</p>
                  <p className="text-[11px] text-[#94A3B8]">Printable Athletic Passport &amp; JSON session logs</p>
                </div>
              </div>
              <div className="rounded-xl border border-[#334155] bg-[#1E293B] p-3.5 flex items-start gap-2.5">
                <FolderLock className="h-4 w-4 text-[#FBBF24] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-white">Organized Records</p>
                  <p className="text-[11px] text-[#94A3B8]">Structured athlete profile &amp; affiliation history</p>
                </div>
              </div>
            </div>
          </div>

          {/* Privacy & Access Card */}
          <div className="rounded-2xl border border-[#334155] bg-[#111827] p-7 sm:p-8 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-1 text-xs font-semibold text-[#10B981]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Privacy &amp; Data Handling</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Your Athletic Journey, Organised in One Place.
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Built with role-based access control, guardian consent workflows for minor athletes, and local browser-only camera processing for AI pose detection.
            </p>
            <div className="space-y-2.5 text-xs text-[#94A3B8]">
              <div className="flex items-start gap-2.5">
                <Lock className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                <span><strong className="text-white">Local Pose Processing:</strong> Camera frames in AI Pose Studio remain in your browser and are not uploaded.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
                <span><strong className="text-white">Role-Based Access:</strong> Separate portals and permissions for Athlete, Academy, and Institution accounts.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="h-4 w-4 text-[#FBBF24] shrink-0 mt-0.5" />
                <span><strong className="text-white">Two-Person Review:</strong> Evaluators cannot self-verify their own recorded assessment sessions.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10 — FINAL CALL TO ACTION */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#334155] bg-gradient-to-br from-[#111827] via-[#0F172A] to-[#1E293B] p-8 sm:p-14 text-center space-y-6">
          <div className="flex justify-center">
            <BrandMark size="lg" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight max-w-3xl mx-auto">
            Your Sporting Potential Starts Here.
          </h2>
          <p className="text-sm sm:text-base text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
            Take the first step towards understanding and improving your sporting performance.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to="/register" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="primary"
                className="w-full sm:w-auto bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto border-[#334155] bg-[#1E293B] text-white hover:bg-[#334155]"
              >
                Sign In to Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Protocol Details Modal */}
      {selectedProtocol && (
        <Modal
          isOpen={Boolean(selectedProtocolCode)}
          onClose={() => setSelectedProtocolCode(null)}
          title={selectedProtocol.name}
          description={`Standard Assessment Category: ${selectedProtocol.categoryLabel}`}
          footerActions={
            <Button variant="outline" size="sm" onClick={() => setSelectedProtocolCode(null)}>
              Close Protocol
            </Button>
          }
        >
          <div className="space-y-4 text-xs sm:text-sm text-navy-700">
            <div>
              <p className="font-bold text-navy-950 mb-1">Methodology &amp; Execution:</p>
              <p className="text-navy-600 leading-relaxed bg-navy-50 p-3 rounded-lg border border-navy-200">
                {selectedProtocol.methodology}
              </p>
            </div>
            <div>
              <p className="font-bold text-navy-950 mb-1">Equipment Required:</p>
              <ul className="list-disc pl-5 space-y-1 text-navy-600">
                {selectedProtocol.equipmentRequired.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="pt-2 border-t border-navy-100 flex items-center justify-between text-xs text-navy-500">
              <span>Standard Reference:</span>
              <span className="font-semibold text-navy-800">{selectedProtocol.standardNormsReference}</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
