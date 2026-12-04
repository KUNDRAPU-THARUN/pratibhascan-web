import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Trophy,
  Camera,
  TrendingUp,
  FolderLock,
  ArrowRight,
  CheckCircle2,
  FileText,
  Activity,
} from 'lucide-react';

type ShowcaseTabId = 'dashboard' | 'arena' | 'pose' | 'progress' | 'vault';

interface ShowcaseTab {
  id: ShowcaseTabId;
  label: string;
  badge: string;
  title: string;
  description: string;
  route?: string;
  routeLabel?: string;
  availabilityNote: string;
}

const SHOWCASE_TABS: ShowcaseTab[] = [
  {
    id: 'dashboard',
    label: 'Athlete Dashboard',
    badge: 'Live Web & Android',
    title: 'Centralized Athlete Hub & Daily Readiness',
    description:
      'Athletes view their sport profile, physical biometrics, recent assessment history, and quick access to AI movement analysis in one clean workspace.',
    route: '/dashboard/athlete',
    routeLabel: 'Open Athlete Dashboard',
    availabilityNote: 'Implemented in Web (/dashboard/athlete) and Android App.',
  },
  {
    id: 'arena',
    label: 'Sports Arena: Badminton',
    badge: 'Android Ecosystem Preview',
    title: 'Sport-Specific Arenas & Skill Modules',
    description:
      'Sport-focused training environments organize drills, footwork modules, and skill progressions. On Web, Badminton is supported across athlete and academy profiles.',
    route: '/register',
    routeLabel: 'Select Your Sport',
    availabilityNote: 'Demonstrated in Android Sports Arena; profile & roster support active on Web.',
  },
  {
    id: 'pose',
    label: 'Live AI Pose Analysis',
    badge: 'Live Web & Android',
    title: 'Real-Time 33-Landmark Movement Tracking',
    description:
      'Browser-based MediaPipe Pose Landmarker tracks body keypoints locally on-device, calculating knee/hip angles, trunk lean, calibration status, and squat repetitions.',
    route: '/dashboard/pose-detection',
    routeLabel: 'Launch AI Pose Studio',
    availabilityNote: 'Implemented in Web (/dashboard/pose-detection) with local camera processing.',
  },
  {
    id: 'progress',
    label: 'Performance Progress',
    badge: 'Live Web & Android',
    title: 'Multi-Trial Records & Exercise Progression',
    description:
      'Compare multi-trial physical test results across speed, jump, agility, flexibility, endurance, and squat sessions with clear verification status.',
    route: '/dashboard/assessments',
    routeLabel: 'Explore Assessment Battery',
    availabilityNote: 'Implemented in Web (/dashboard/assessments) and Athlete Dashboard.',
  },
  {
    id: 'vault',
    label: 'The Vault',
    badge: 'Android Ecosystem Preview',
    title: 'Organized Athlete Documents & Reports',
    description:
      'A dedicated space for athletes to keep assessment reports, participation certificates, and sporting documents organized alongside their printable Athletic Passport.',
    route: '/preview/athlete',
    routeLabel: 'Preview Athletic Passport',
    availabilityNote: 'Vault document view featured in Android; printable Athletic Passport active on Web.',
  },
];

export function ProductShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>('dashboard');
  const current = SHOWCASE_TABS.find((t) => t.id === activeTab) || SHOWCASE_TABS[0];

  return (
    <div className="space-y-6">
      {/* Accessible Tab Bar */}
      <div
        role="tablist"
        aria-label="PratibhaScan Platform Experiences"
        className="flex flex-wrap gap-2 justify-center"
      >
        {SHOWCASE_TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`showcase-panel-${tab.id}`}
              id={`showcase-tab-${tab.id}`}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                isActive
                  ? 'bg-[#3B82F6] text-white border-[#3B82F6] shadow-sm'
                  : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-white hover:border-[#475569]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Showcase Panel */}
      <div
        role="tabpanel"
        id={`showcase-panel-${current.id}`}
        aria-labelledby={`showcase-tab-${current.id}`}
        className="rounded-2xl border border-[#334155] bg-[#111827] p-6 sm:p-8 shadow-xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Description */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#334155] bg-[#1E293B] px-3 py-1 text-[11px] font-semibold text-[#FBBF24]">
              <span>{current.badge}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {current.title}
            </h3>

            <p className="text-sm text-[#94A3B8] leading-relaxed">
              {current.description}
            </p>

            <p className="text-xs text-[#94A3B8] border-l-2 border-[#3B82F6] pl-3 py-0.5">
              {current.availabilityNote}
            </p>

            {current.route && (
              <div className="pt-2">
                <Link to={current.route}>
                  <Button
                    variant="primary"
                    size="md"
                    className="bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold"
                  >
                    {current.routeLabel}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Right Illustrative App Screen */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#334155] bg-[#020617] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
                <span className="text-xs font-semibold text-white">{current.label}</span>
                <span className="rounded bg-[#1E293B] px-2 py-0.5 text-[10px] font-medium text-[#94A3B8] border border-[#334155]">
                  Illustrative Demonstration
                </span>
              </div>

              {activeTab === 'dashboard' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-3">
                      <LayoutDashboard className="h-4 w-4 text-[#3B82F6] mb-1.5" />
                      <p className="text-[10px] text-[#94A3B8]">Today&apos;s Focus</p>
                      <p className="text-xs font-bold text-white mt-0.5">Assessment Ready</p>
                    </div>
                    <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-3">
                      <Trophy className="h-4 w-4 text-[#FBBF24] mb-1.5" />
                      <p className="text-[10px] text-[#94A3B8]">Primary Sport</p>
                      <p className="text-xs font-bold text-white mt-0.5">Sport Profile</p>
                    </div>
                    <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-3">
                      <CheckCircle2 className="h-4 w-4 text-[#10B981] mb-1.5" />
                      <p className="text-[10px] text-[#94A3B8]">Verification</p>
                      <p className="text-xs font-bold text-white mt-0.5">Coach Sign-Off</p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#111827] border border-[#334155] p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-white">Athletic Passport &amp; Biometrics</p>
                      <p className="text-[11px] text-[#94A3B8]">Height, weight, sport discipline, and verified test history</p>
                    </div>
                    <span className="rounded-md bg-[#3B82F6]/20 text-[#3B82F6] px-2.5 py-1 text-[10px] font-bold">
                      PDF Ready
                    </span>
                  </div>
                </div>
              )}

              {activeTab === 'arena' && (
                <div className="space-y-3">
                  <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#FBBF24]">
                        Badminton Arena
                      </span>
                      <p className="text-sm font-bold text-white mt-0.5">Skill &amp; Conditioning Modules</p>
                    </div>
                    <Trophy className="h-6 w-6 text-[#FBBF24]" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-[#111827] border border-[#334155] p-3">
                      <p className="text-xs font-semibold text-white">Court Agility &amp; Footwork</p>
                      <p className="text-[11px] text-[#94A3B8] mt-1">4x10m Shuttle Run &amp; lower-body conditioning</p>
                    </div>
                    <div className="rounded-lg bg-[#111827] border border-[#334155] p-3">
                      <p className="text-xs font-semibold text-white">Lower-Body Squat Strength</p>
                      <p className="text-[11px] text-[#94A3B8] mt-1">Supported in AI Pose Detection Studio</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'pose' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-2.5">
                      <Camera className="h-4 w-4 text-[#3B82F6] mb-1" />
                      <p className="text-[10px] text-[#94A3B8]">Landmarks</p>
                      <p className="text-xs font-bold text-white">33 Keypoints</p>
                    </div>
                    <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-2.5">
                      <Activity className="h-4 w-4 text-[#10B981] mb-1" />
                      <p className="text-[10px] text-[#94A3B8]">Exercise</p>
                      <p className="text-xs font-bold text-white">Squat Counter</p>
                    </div>
                    <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-2.5">
                      <p className="text-[10px] text-[#94A3B8]">Joint Angles</p>
                      <p className="text-xs font-bold text-[#FBBF24] mt-1">Knee &amp; Hip</p>
                    </div>
                    <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-2.5">
                      <p className="text-[10px] text-[#94A3B8]">Privacy</p>
                      <p className="text-xs font-bold text-[#10B981] mt-1">100% Local</p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#111827] border border-[#334155] p-3 text-xs text-[#94A3B8]">
                    Real-time GPU/CPU MediaPipe inference runs inside the browser with start/stop/switch camera controls and JSON session summary export.
                  </div>
                </div>
              )}

              {activeTab === 'progress' && (
                <div className="space-y-3">
                  <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                        <TrendingUp className="h-4 w-4 text-[#10B981]" />
                        Illustrative Progress Indicators
                      </span>
                      <span className="text-[10px] text-[#10B981] font-semibold">Multi-Trial Tracking</span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between text-[11px] text-[#94A3B8] mb-1">
                          <span>30m Sprint Protocol</span>
                          <span className="text-white">Trial Best Tracked</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#020617] overflow-hidden">
                          <div className="h-full w-3/4 rounded-full bg-[#3B82F6]" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] text-[#94A3B8] mb-1">
                          <span>Standing Broad Jump</span>
                          <span className="text-white">Trial Best Tracked</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#020617] overflow-hidden">
                          <div className="h-full w-4/5 rounded-full bg-[#10B981]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'vault' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-3 flex items-start gap-2.5">
                      <FileText className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-white">Assessment Reports</p>
                        <p className="text-[11px] text-[#94A3B8]">Exportable Athletic Passport &amp; session logs</p>
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-3 flex items-start gap-2.5">
                      <FolderLock className="h-4 w-4 text-[#FBBF24] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-white">Certificates &amp; Records</p>
                        <p className="text-[11px] text-[#94A3B8]">Organized athlete participation documents</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
