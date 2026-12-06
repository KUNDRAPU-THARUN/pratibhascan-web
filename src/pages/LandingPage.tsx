import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { BrandMark } from '@/components/brand/BrandMark';
import { STANDARD_PROTOCOLS } from '@/lib/constants';
import { HeroPoseVisual } from './landing/HeroPoseVisual';
import { ProductShowcase } from './landing/ProductShowcase';
import { RolePortalsSection } from './landing/RolePortalsSection';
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
  const [aiPreviewTab, setAiPreviewTab] = useState<'calibration' | 'telemetry' | 'summary'>('calibration');
  const [analyticsTab, setAnalyticsTab] = useState<'battery' | 'squat'>('battery');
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

              {/* Role-Specific Entry Points */}
              <div className="pt-2 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Choose your portal to get started
                </p>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <Link
                    to="/register?role=athlete"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B82F6]/40 bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#3B82F6] hover:bg-[#3B82F6]/15 transition-colors"
                  >
                    I&apos;m an Athlete
                    <ChevronRight className="h-3.5 w-3.5 text-[#3B82F6]" />
                  </Link>
                  <Link
                    to="/register?role=academy"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#FBBF24]/40 bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#FBBF24] hover:bg-[#FBBF24]/15 transition-colors"
                  >
                    I&apos;m an Academy
                    <ChevronRight className="h-3.5 w-3.5 text-[#FBBF24]" />
                  </Link>
                  <Link
                    to="/register?role=institution"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#10B981]/40 bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#10B981] hover:bg-[#10B981]/15 transition-colors"
                  >
                    I&apos;m an Institution
                    <ChevronRight className="h-3.5 w-3.5 text-[#10B981]" />
                  </Link>
                </div>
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

      {/* SECTION 3B — THREE-ROLE WEBSITE EXPERIENCE */}
      <RolePortalsSection />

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
                AI That Helps You Understand Movement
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

            {/* Right Genuine AI Pose Studio Gallery & State Machine */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-[#334155] bg-[#111827] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-white">AI Pose Detection Studio</p>
                    <p className="text-xs text-[#94A3B8]">Genuine Web Pose Studio views (/preview/pose-detection)</p>
                  </div>
                  <Link to="/preview/pose-detection">
                    <Button size="sm" variant="primary" className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
                      Explore Studio
                    </Button>
                  </Link>
                </div>

                {/* Interactive AI Screenshot Switcher */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setAiPreviewTab('calibration')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                      aiPreviewTab === 'calibration'
                        ? 'bg-[#3B82F6] text-white border-[#3B82F6]'
                        : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-white'
                    }`}
                  >
                    Camera &amp; Calibration
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiPreviewTab('telemetry')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                      aiPreviewTab === 'telemetry'
                        ? 'bg-[#3B82F6] text-white border-[#3B82F6]'
                        : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-white'
                    }`}
                  >
                    Studio Telemetry
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiPreviewTab('summary')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                      aiPreviewTab === 'summary'
                        ? 'bg-[#3B82F6] text-white border-[#3B82F6]'
                        : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-white'
                    }`}
                  >
                    Session Summary
                  </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#334155] bg-[#020617]">
                  <img
                    src={
                      aiPreviewTab === 'calibration'
                        ? '/images/screenshots/pose-studio.png'
                        : aiPreviewTab === 'telemetry'
                          ? '/images/screenshots/pose-studio-telemetry.png'
                          : '/images/screenshots/pose-session-summary.png'
                    }
                    alt="PratibhaScan AI Pose Detection Studio screenshot"
                    width={1280}
                    height={800}
                    className="w-full h-auto object-cover object-top"
                  />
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
              Sports Arena &amp; Protocols
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Train. Assess. Improve.
            </h2>
            <p className="text-sm sm:text-base text-[#94A3B8]">
              Explore Badminton in the Sports Arena alongside 6 standardized physical protocols and 14 profile sports across Athlete and Academy workspaces.
            </p>
          </div>

          {/* Badminton Sports Arena Showcase */}
          <div className="rounded-2xl border border-[#FBBF24]/40 bg-[#111827] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#334155] pb-4">
              <div className="space-y-1">
                <span className="inline-block rounded-full bg-[#FBBF24]/15 border border-[#FBBF24]/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FBBF24]">
                  Featured Sports Arena · Android &amp; Web Profile
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  Sports Arena: Badminton
                </h3>
              </div>
              <Link to="/register?role=athlete">
                <Button size="sm" variant="primary" className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
                  Select Badminton Profile
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-[#334155] bg-[#1E293B]/60 p-4 space-y-1.5">
                <p className="text-xs font-bold text-white">Training Modules &amp; Footwork</p>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  Organizes court agility drills, 4×10m shuttle run conditioning, and lower-body squat strength tracking.
                </p>
              </div>
              <div className="rounded-xl border border-[#334155] bg-[#1E293B]/60 p-4 space-y-1.5">
                <p className="text-xs font-bold text-white">Coaching &amp; Roster Support</p>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  Badminton athletes affiliate with verified Academies and Institutions on Web for coach-verified assessment logs.
                </p>
              </div>
              <div className="rounded-xl border border-[#334155] bg-[#1E293B]/60 p-4 space-y-1.5">
                <p className="text-xs font-bold text-white">Assessment Options</p>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  Pair Badminton profiles with the 6 standardized field protocols and on-device AI Pose Studio squat analysis.
                </p>
              </div>
            </div>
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
            Explore the PratibhaScan Experience
          </h2>
          <p className="text-sm sm:text-base text-[#94A3B8]">
            Switch between Athlete, Academy, and Institution experiences to inspect real application screens and implemented features without registering first.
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
                Performance Analytics
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                See Your Progress Over Time
              </h2>
              <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                Track multi-trial physical test results alongside squat repetition session summaries so athletes and coaches can review assessment history and exercise-wise progress with transparent, verified records.
              </p>
              <ul className="space-y-2.5 text-sm text-[#94A3B8]">
                <li className="flex items-center gap-2.5">
                  <Activity className="h-4 w-4 text-[#3B82F6] shrink-0" />
                  <span>Multi-trial assessment history with best-mark tracking</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <TrendingUp className="h-4 w-4 text-[#10B981] shrink-0" />
                  <span>Exercise-wise progression, form calibration &amp; repetition logs</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Users className="h-4 w-4 text-[#FBBF24] shrink-0" />
                  <span>Two-person coach verification preventing self-evaluation</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#334155] bg-[#111827] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#334155] pb-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAnalyticsTab('battery')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                        analyticsTab === 'battery'
                          ? 'bg-[#3B82F6] text-white border-[#3B82F6]'
                          : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-white'
                      }`}
                    >
                      Assessment Battery
                    </button>
                    <button
                      type="button"
                      onClick={() => setAnalyticsTab('squat')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                        analyticsTab === 'squat'
                          ? 'bg-[#3B82F6] text-white border-[#3B82F6]'
                          : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-white'
                      }`}
                    >
                      Repetition &amp; Session Log
                    </button>
                  </div>
                  <span className="text-[10px] text-[#10B981] bg-[#1E293B] px-2 py-0.5 rounded border border-[#334155]">
                    Actual App Screen
                  </span>
                </div>
                <div className="overflow-hidden rounded-xl border border-[#334155] bg-[#020617]">
                  <img
                    src={
                      analyticsTab === 'battery'
                        ? '/images/screenshots/performance-progress.png'
                        : '/images/screenshots/pose-session-summary.png'
                    }
                    alt="PratibhaScan performance analytics and assessment history screenshot"
                    width={1280}
                    height={800}
                    className="w-full h-auto object-cover object-top"
                  />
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
              Your Athletic Records in One Place
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Keep your assessment reports, sporting records, and session logs structured in one place. On Web, athletes can generate and print their standardized Athletic Passport and download JSON squat session summaries; the Android ecosystem extends this with The Vault document listing. Document upload is not enabled on Web.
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

      {/* SECTION 9A — PLATFORM TRUST & ARCHITECTURE PILLARS */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#334155] bg-[#1E293B] p-5 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#3B82F6]">
              On-Device AI
            </p>
            <p className="text-sm font-bold text-white">33-Point MediaPipe Engine</p>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Runs locally in your browser with zero raw video upload and automatic CPU fallback for low-end devices.
            </p>
          </div>
          <div className="rounded-2xl border border-[#334155] bg-[#1E293B] p-5 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
              Tamper-Evident Trust
            </p>
            <p className="text-sm font-bold text-white">Two-Person + SHA-256</p>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Blocks self-evaluation, detects duplicate assessment videos via SHA-256, and signs digital certificates.
            </p>
          </div>
          <div className="rounded-2xl border border-[#334155] bg-[#1E293B] p-5 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
              Three-Role Ecosystem
            </p>
            <p className="text-sm font-bold text-white">Athlete, Academy &amp; Institution</p>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Strict organisation isolation with portable athlete history that stays intact across transfers.
            </p>
          </div>
          <div className="rounded-2xl border border-[#334155] bg-[#1E293B] p-5 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#3B82F6]">
              Open Verification
            </p>
            <p className="text-sm font-bold text-white">Discover &amp; Verify</p>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Explore supported sports on{' '}
              <Link to="/discover" className="text-white underline hover:text-[#3B82F6]">
                Discover
              </Link>{' '}
              or validate records on{' '}
              <Link to="/verify" className="text-white underline hover:text-[#10B981]">
                Verify
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 9B — AI TRANSPARENCY, FAQ & SUPPORT */}
      <section id="faq" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#334155] bg-[#111827] p-7 sm:p-9 space-y-6">
          <div className="space-y-2">
            <span className="inline-block rounded-full border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">
              Transparency &amp; Support
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#94A3B8]">
              Clear answers on AI assessment scope, privacy, camera setup, and organisation onboarding.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-[#334155] bg-[#1E293B] p-4 space-y-1.5">
              <p className="font-bold text-white">What does the AI Pose Assessment do—and not do?</p>
              <p className="text-[#94A3B8] leading-relaxed">
                It provides 2D monocular camera estimates for bodyweight squat posture and repetition tracking locally in your browser. It is not a medical diagnosis, injury predictor, or certified 3D biomechanics lab replacement.
              </p>
            </div>
            <div className="rounded-xl border border-[#334155] bg-[#1E293B] p-4 space-y-1.5">
              <p className="font-bold text-white">How are AI estimates different from verified results?</p>
              <p className="text-[#94A3B8] leading-relaxed">
                AI Pose Studio metrics are assistive 2D indicators kept in browser memory. Official physical battery records require multi-trial entry and two-person organisation verification.
              </p>
            </div>
            <div className="rounded-xl border border-[#334155] bg-[#1E293B] p-4 space-y-1.5">
              <p className="font-bold text-white">What if my camera fails to start or tracking drops?</p>
              <p className="text-[#94A3B8] leading-relaxed">
                Allow browser camera permissions, stand 6–9 ft back in even lighting with full-body visibility, and ensure only one athlete is in frame.
              </p>
            </div>
            <div className="rounded-xl border border-[#334155] bg-[#1E293B] p-4 space-y-1.5">
              <p className="font-bold text-white">How can academies or institutions request a pilot demo?</p>
              <p className="text-[#94A3B8] leading-relaxed">
                Register directly as an Academy or Institution, or submit an enquiry via the footer Partnership Enquiry form. Submitting an enquiry starts a review conversation and does not imply an active partnership.
              </p>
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
