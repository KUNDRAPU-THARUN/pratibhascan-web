import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  FileText,
  FolderLock,
  GraduationCap,
  Info,
  Trophy,
  User,
} from 'lucide-react';

type ExperienceCategoryId = 'athlete' | 'academy' | 'institution';
type AthleteSubViewId = 'dashboard' | 'assessment' | 'arena' | 'pose' | 'progress' | 'vault';

interface ExpandableFeature {
  title: string;
  summary: string;
  details: string;
}

interface AthleteSubView {
  id: AthleteSubViewId;
  label: string;
  badge: string;
  title: string;
  description: string;
  screenshotSrc?: string;
  screenshotAlt?: string;
  unavailableNote?: string;
}

const ATHLETE_SUBVIEWS: AthleteSubView[] = [
  {
    id: 'dashboard',
    label: 'Athlete Dashboard',
    badge: 'Live Web & Android',
    title: 'Athletic Passport & Daily Assessment Hub',
    description:
      'View your biometric profile (standing height, body mass, wingspan & ape index), primary sport, DPDP Act 2023 minor safeguard status, and coach-verified assessment logs.',
    screenshotSrc: '/images/screenshots/athlete-dashboard.png',
    screenshotAlt: 'Authenticated PratibhaScan Athlete Dashboard showing Athletic Passport, biometrics, and verified assessment log',
  },
  {
    id: 'assessment',
    label: 'Daily Assessment',
    badge: 'Live Web Portal',
    title: '6 Standardized Physical Protocols',
    description:
      'Access the standardized evaluation battery (30m Acceleration Sprint, Vertical Jump, 20m Beep Test, Sit-and-Reach, Illinois Agility, Anthropometry) with multi-trial scoring rules.',
    screenshotSrc: '/images/screenshots/performance-progress.png',
    screenshotAlt: 'PratibhaScan Standardized Assessment Suite displaying all 6 physical evaluation protocols',
  },
  {
    id: 'arena',
    label: 'Sports Arena',
    badge: 'Android Ecosystem Preview',
    title: 'Sports Arena: Badminton & Skill Modules',
    description:
      'Sport-specific training environments organize drills and conditioning progressions, anchored by Badminton in the Android app and 14 sport selections on Web.',
    unavailableNote:
      'Android Sports Arena screenshot is not bundled in this Web repository. Badminton is active across Web Athlete & Academy profile selections.',
  },
  {
    id: 'pose',
    label: 'AI Pose Analysis',
    badge: 'Live Web & Android',
    title: 'On-Device 33-Landmark Pose Studio',
    description:
      'Browser-based MediaPipe Pose Landmarker checks body visibility, framing distance, and pose stability locally on-device—counting bodyweight squat repetitions without uploading video.',
    screenshotSrc: '/images/screenshots/pose-studio.png',
    screenshotAlt: 'PratibhaScan AI Pose Detection & Squat Counter studio showing camera framing and calibration',
  },
  {
    id: 'progress',
    label: 'Performance Progress',
    badge: 'Live Web Portal',
    title: 'Session Analytics & Multi-Trial History',
    description:
      'Review completed squat session summaries, JSON telemetry exports, and multi-trial personal best marks across standardized coach-verified assessments.',
    screenshotSrc: '/images/screenshots/pose-session-summary.png',
    screenshotAlt: 'PratibhaScan Squat Session Summary & Analytics modal showing repetition metrics and JSON export',
  },
  {
    id: 'vault',
    label: 'The Vault',
    badge: 'Android Ecosystem Preview',
    title: 'Your Athletic Records in One Place',
    description:
      'Keep assessment reports and sporting documents organized. Web provides Printable Athletic Passport & JSON session exports; Android extends this with The Vault document view.',
    unavailableNote:
      'Android Vault document view screenshot is not bundled in this Web repository. Printable Athletic Passport export is active in the Web Athlete Dashboard.',
  },
];

const EXPERIENCE_CONFIG: Record<
  ExperienceCategoryId,
  {
    id: ExperienceCategoryId;
    label: string;
    icon: typeof User;
    badge: string;
    title: string;
    description: string;
    ctaLabel: string;
    ctaRoute: string;
    registerRoute: string;
    screenshotSrc: string;
    screenshotAlt: string;
    routeLabel: string;
    features: ExpandableFeature[];
  }
> = {
  athlete: {
    id: 'athlete',
    label: 'Athlete Experience',
    icon: User,
    badge: 'For Athletes · /dashboard/athlete',
    title: 'Personal Biometrics, AI Pose Studio & Verified Progress',
    description:
      'Explore how athletes manage their Athletic Passport, run on-device AI movement analysis, review standardized multi-trial assessments, and export their records.',
    ctaLabel: 'Explore Athlete Experience',
    ctaRoute: '/preview/athlete',
    registerRoute: '/register?role=athlete',
    screenshotSrc: '/images/screenshots/athlete-dashboard.png',
    screenshotAlt: 'Authenticated Athlete Dashboard',
    routeLabel: '/dashboard/athlete',
    features: [
      {
        title: 'Biometric Profile & Printable Athletic Passport',
        summary: 'Height, body mass, wingspan, sport discipline, and exportable passport',
        details:
          'Athletes edit their profile via AthleteEditModal, export a printable summary via AthletePassportExportModal, and share their profile link with DPDP Act 2023 minor safeguards.',
      },
      {
        title: 'On-Device AI Pose Studio & Squat Counter',
        summary: '33-landmark MediaPipe tracking with zero video upload',
        details:
          'Processes camera frames locally in the browser to evaluate body visibility, framing distance, pose stability, knee/hip/trunk angles, and bodyweight squat repetitions.',
      },
      {
        title: 'Coach-Verified Multi-Trial Assessment History',
        summary: '30m Sprint, Vertical Jump, 20m Beep Test & 3 more protocols',
        details:
          'Standardized assessments are recorded across multiple trials by authorized evaluators (two-person review prevents self-verification) and displayed with best-mark tracking.',
      },
    ],
  },
  academy: {
    id: 'academy',
    label: 'Academy Experience',
    icon: Building2,
    badge: 'For Academies · /dashboard/academy',
    title: 'Cohort Roster Management & Affiliation Review',
    description:
      'Inspect how sports academies manage their verified center profile, review inbound athlete affiliation requests, filter rosters by sport or status, and inspect benchmarks.',
    ctaLabel: 'Explore Academy Experience',
    ctaRoute: '/preview/academy',
    registerRoute: '/register?role=academy',
    screenshotSrc: '/images/screenshots/academy-dashboard.png',
    screenshotAlt: 'Authenticated PratibhaScan Academy Dashboard showing Apex Sports Academy roster and affiliation requests',
    routeLabel: '/dashboard/academy',
    features: [
      {
        title: 'Cohort Athlete Roster & Multi-Filter Search',
        summary: 'Filter by name, sport discipline, ID, or Active/Pending status',
        details:
          'Academy directors search their affiliated athletes in real time and switch between All, Active, and Pending rosters with sport-level filtering.',
      },
      {
        title: 'One-Click Affiliation Approvals & Invites',
        summary: 'Approve or reject inbound requests and send academy invitations',
        details:
          'Inbound athlete applications appear with Approve/Reject actions (approveAffiliation / rejectAffiliation), alongside AffiliationInviteModal for outbound invites.',
      },
      {
        title: 'Athlete Benchmark Inspection & DPDP Safeguard',
        summary: 'Inspect 30m Sprint & Vertical Jump marks with minor consent notices',
        details:
          'Open AthleteDetailInspectModal to review individual athlete records, while statutory DPDP Act 2023 notices remind staff of guardian consent requirements for minors.',
      },
    ],
  },
  institution: {
    id: 'institution',
    label: 'Institution Experience',
    icon: GraduationCap,
    badge: 'For Institutions · /dashboard/institution',
    title: 'Student-Athlete Enrollment & Sport Discipline Tracking',
    description:
      'See how schools, universities, and state/district sports boards track enrolled student-athletes across sports disciplines, review affiliations, and inspect benchmarks.',
    ctaLabel: 'Explore Institution Experience',
    ctaRoute: '/preview/institution',
    registerRoute: '/register?role=institution',
    screenshotSrc: '/images/screenshots/institution-dashboard.png',
    screenshotAlt: 'Authenticated PratibhaScan Institution Dashboard showing sport disciplines and student-athlete roster',
    routeLabel: '/dashboard/institution',
    features: [
      {
        title: 'Accredited Institution Profile & Sport Breakdown',
        summary: 'Aggregate counts across Athletics, Football, Badminton, Swimming & more',
        details:
          'Supports Schools, Universities, State/District Sports Boards, and Federations with live distribution cards showing enrolled students per sport discipline.',
      },
      {
        title: 'Student Enrollment & Affiliation Governance',
        summary: 'Enroll students via StudentEnrollModal and review inbound requests',
        details:
          'Institutions can enroll student-athletes directly or approve/reject inbound student affiliation applications with Row Level Security isolation.',
      },
      {
        title: 'Student Roster Search & Benchmark Inspection',
        summary: 'Filter student-athletes and inspect verified assessment marks',
        details:
          'Search by student name, sport, or ID, filter by Active/Pending status, and open StudentDetailInspectModal for individual benchmark inspection.',
      },
    ],
  },
};

export function ProductShowcase() {
  const [activeCategory, setActiveCategory] = useState<ExperienceCategoryId>('athlete');
  const [activeAthleteView, setActiveAthleteView] = useState<AthleteSubViewId>('dashboard');
  const [expandedFeatureIndex, setExpandedFeatureIndex] = useState<number | null>(0);

  const currentExp = EXPERIENCE_CONFIG[activeCategory];
  const currentAthleteSub =
    ATHLETE_SUBVIEWS.find((v) => v.id === activeAthleteView) || ATHLETE_SUBVIEWS[0];

  const handleCategoryChange = (id: ExperienceCategoryId) => {
    setActiveCategory(id);
    setExpandedFeatureIndex(0);
  };

  return (
    <div className="space-y-6">
      {/* Role-Based Showcase Tabs */}
      <div
        role="tablist"
        aria-label="PratibhaScan Experience Categories"
        className="flex flex-wrap gap-2.5 justify-center"
      >
        {(Object.keys(EXPERIENCE_CONFIG) as ExperienceCategoryId[]).map((catId) => {
          const item = EXPERIENCE_CONFIG[catId];
          const Icon = item.icon;
          const isActive = catId === activeCategory;
          return (
            <button
              key={catId}
              role="tab"
              aria-selected={isActive}
              aria-controls={`showcase-panel-${catId}`}
              id={`showcase-tab-${catId}`}
              type="button"
              onClick={() => handleCategoryChange(catId)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                isActive
                  ? 'bg-[#3B82F6] text-white border-[#3B82F6] shadow-sm'
                  : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-white hover:border-[#475569]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Active Experience Panel */}
      <div
        role="tabpanel"
        id={`showcase-panel-${currentExp.id}`}
        aria-labelledby={`showcase-tab-${currentExp.id}`}
        className="rounded-2xl border border-[#334155] bg-[#111827] p-5 sm:p-8 shadow-xl space-y-6"
      >
        {/* Athlete Sub-Gallery Switcher */}
        {activeCategory === 'athlete' && (
          <div className="flex flex-wrap items-center gap-2 border-b border-[#334155] pb-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mr-1">
              Athlete Modules:
            </span>
            {ATHLETE_SUBVIEWS.map((sub) => {
              const isSubActive = sub.id === activeAthleteView;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setActiveAthleteView(sub.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer border ${
                    isSubActive
                      ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40'
                      : 'bg-[#1E293B]/70 text-[#94A3B8] border-[#334155] hover:text-white'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Copy & Expandable Feature Details */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#334155] bg-[#1E293B] px-3 py-1 text-[11px] font-semibold text-[#FBBF24]">
              <span>
                {activeCategory === 'athlete' ? currentAthleteSub.badge : currentExp.badge}
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {activeCategory === 'athlete' ? currentAthleteSub.title : currentExp.title}
            </h3>

            <p className="text-sm text-[#94A3B8] leading-relaxed">
              {activeCategory === 'athlete'
                ? currentAthleteSub.description
                : currentExp.description}
            </p>

            {/* Expandable Implemented Feature Details */}
            <div className="space-y-2 pt-1">
              {currentExp.features.map((feat, idx) => {
                const isExpanded = expandedFeatureIndex === idx;
                return (
                  <div
                    key={feat.title}
                    className="rounded-xl border border-[#334155] bg-[#1E293B]/50 overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedFeatureIndex(isExpanded ? null : idx)}
                      className="w-full flex items-center justify-between gap-3 p-3.5 text-left hover:bg-[#1E293B] transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-white">{feat.title}</p>
                        <p className="text-[11px] text-[#94A3B8] mt-0.5">{feat.summary}</p>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 text-[#94A3B8] shrink-0 transition-transform ${
                          isExpanded ? 'rotate-180 text-[#3B82F6]' : ''
                        }`}
                      />
                    </button>
                    {isExpanded && (
                      <div className="px-3.5 pb-3.5 pt-0 text-xs text-[#94A3B8] leading-relaxed border-t border-[#334155]/60">
                        <p className="pt-2.5">{feat.details}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link to={currentExp.ctaRoute} className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="md"
                  className="w-full sm:w-auto bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold"
                >
                  {currentExp.ctaLabel}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link to={currentExp.registerRoute} className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="md"
                  className="w-full sm:w-auto border-[#334155] bg-[#1E293B] text-white hover:bg-[#334155]"
                >
                  Create Account
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Genuine Application Screenshot Gallery */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#334155] bg-[#020617] p-3 sm:p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-2.5">
                <span className="text-xs font-semibold text-white">
                  {activeCategory === 'athlete' ? currentAthleteSub.label : currentExp.label}
                </span>
                <span className="rounded bg-[#1E293B] px-2 py-0.5 text-[10px] font-medium text-[#10B981] border border-[#334155]">
                  {activeCategory === 'athlete' && currentAthleteSub.unavailableNote
                    ? 'Android Ecosystem Feature'
                    : `Genuine App Screenshot · ${currentExp.routeLabel}`}
                </span>
              </div>

              {activeCategory === 'athlete' ? (
                currentAthleteSub.screenshotSrc ? (
                  <div className="overflow-hidden rounded-lg border border-[#334155]/80 bg-[#0F172A]">
                    <img
                      src={currentAthleteSub.screenshotSrc}
                      alt={currentAthleteSub.screenshotAlt || currentAthleteSub.label}
                      width={1280}
                      height={800}
                      className="w-full h-auto object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="space-y-3 py-4">
                    <div className="rounded-lg bg-[#1E293B]/70 border border-[#334155] p-4 flex items-start gap-3">
                      {currentAthleteSub.id === 'arena' ? (
                        <Trophy className="h-5 w-5 text-[#FBBF24] shrink-0 mt-0.5" />
                      ) : (
                        <FolderLock className="h-5 w-5 text-[#FBBF24] shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-white">
                          {currentAthleteSub.id === 'arena'
                            ? 'Badminton Sports Arena (Android)'
                            : 'The Vault Document View (Android)'}
                        </p>
                        <p className="text-xs text-[#94A3B8] leading-relaxed">
                          {currentAthleteSub.unavailableNote}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg bg-[#111827] border border-[#334155] p-3.5 flex items-start gap-2.5 text-xs text-[#94A3B8]">
                      {currentAthleteSub.id === 'vault' ? (
                        <FileText className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
                      ) : (
                        <Info className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
                      )}
                      <span>
                        {currentAthleteSub.id === 'arena'
                          ? 'On Web, Badminton is supported in Athlete and Academy profile selections alongside 13 other sports.'
                          : 'On Web, athletes can export their Printable Athletic Passport and JSON squat session logs.'}
                      </span>
                    </div>
                  </div>
                )
              ) : (
                <div className="overflow-hidden rounded-lg border border-[#334155]/80 bg-[#0F172A]">
                  <img
                    src={currentExp.screenshotSrc}
                    alt={currentExp.screenshotAlt}
                    width={1280}
                    height={800}
                    className="w-full h-auto object-cover object-top"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
