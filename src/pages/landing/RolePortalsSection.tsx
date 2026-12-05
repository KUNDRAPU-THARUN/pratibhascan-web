import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FolderLock,
  GraduationCap,
  ShieldCheck,
  TrendingUp,
  Trophy,
  User,
  Users,
} from 'lucide-react';

interface RolePortalConfig {
  id: string;
  anchorId: string;
  roleParam: 'athlete' | 'academy' | 'institution';
  badge: string;
  badgeColor: string;
  title: string;
  subtitle: string;
  description: string;
  ctaLabel: string;
  previewRoute: string;
  previewLabel: string;
  screenshotSrc: string;
  screenshotAlt: string;
  dashboardRoute: string;
  features: {
    icon: typeof User;
    title: string;
    detail: string;
  }[];
}

const ROLE_PORTALS: RolePortalConfig[] = [
  {
    id: 'athlete',
    anchorId: 'role-athlete',
    roleParam: 'athlete',
    badge: 'For Athletes',
    badgeColor: 'border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#3B82F6]',
    title: 'Your Athletic Passport, AI Pose Studio & Progress Hub',
    subtitle: 'Verified Route: /dashboard/athlete',
    description:
      'Athletes manage their biometric profile, access Sports Arena modules, run on-device AI Pose Analysis, review coach-verified movement assessments, track multi-trial performance progress, and organize records in The Vault & printable Athletic Passport.',
    ctaLabel: "I'm an Athlete",
    previewRoute: '/preview/athlete',
    previewLabel: 'Preview Athlete Hub',
    screenshotSrc: '/images/screenshots/athlete-dashboard.png',
    screenshotAlt: 'Authenticated PratibhaScan Athlete Dashboard showing Athletic Passport, biometrics, and verified assessment log',
    dashboardRoute: '/dashboard/athlete',
    features: [
      {
        icon: User,
        title: 'Athlete Profile & Athletic Passport',
        detail: 'Height, body mass, wingspan & ape index, primary sport, district/state, and printable Passport export.',
      },
      {
        icon: Trophy,
        title: 'Sports Arena',
        detail: 'Sport-specific skill & conditioning modules anchored by Badminton in the Android ecosystem, paired with Web sport profiles.',
      },
      {
        icon: Camera,
        title: 'AI Pose Analysis & Movement Assessment',
        detail: 'On-device 33-landmark MediaPipe Pose Studio with stance calibration and bodyweight squat rep counting alongside 6 physical protocols.',
      },
      {
        icon: TrendingUp,
        title: 'Performance Progress & Assessment History',
        detail: 'Multi-trial score logs (30m Sprint, Vertical Jump, 20m Beep Test) with best-mark tracking and coach verification.',
      },
      {
        icon: FolderLock,
        title: 'The Vault & Printable Records',
        detail: 'Structured assessment reports and sporting documents in Android The Vault, paired with Web Athletic Passport export.',
      },
    ],
  },
  {
    id: 'academy',
    anchorId: 'role-academy',
    roleParam: 'academy',
    badge: 'For Academies',
    badgeColor: 'border-[#FBBF24]/40 bg-[#FBBF24]/10 text-[#FBBF24]',
    title: 'Cohort Roster Management, Affiliation Review & Benchmark Inspection',
    subtitle: 'Verified Route: /dashboard/academy',
    description:
      'Sports academies and training centers manage their verified center profile, review inbound athlete affiliation requests, invite athletes to their roster, search and filter athletes by sport or status, and inspect standardized sprint and jump benchmarks.',
    ctaLabel: "I'm an Academy",
    previewRoute: '/preview/academy',
    previewLabel: 'Preview Academy Portal',
    screenshotSrc: '/images/screenshots/academy-dashboard.png',
    screenshotAlt: 'Authenticated PratibhaScan Academy Dashboard showing Apex Sports Academy roster, affiliation requests, and benchmarks',
    dashboardRoute: '/dashboard/academy',
    features: [
      {
        icon: Building2,
        title: 'Verified Academy Profile',
        detail: 'Manage academy registration details, district/state, supported sports disciplines, and verification status.',
      },
      {
        icon: Users,
        title: 'Cohort Athlete Roster & Filtering',
        detail: 'Search athletes by name, sport, or ID and filter by sport discipline or affiliation status (Active / Pending).',
      },
      {
        icon: CheckCircle2,
        title: 'Inbound Affiliation Approvals & Invites',
        detail: 'Approve or reject incoming athlete affiliation requests in one click, or send outbound academy invitations.',
      },
      {
        icon: ClipboardCheck,
        title: 'Benchmark Inspection & DPDP Safeguard',
        detail: 'Inspect individual athlete profiles with 30m Sprint and Vertical Jump marks alongside statutory minor guardian consent notices.',
      },
    ],
  },
  {
    id: 'institution',
    anchorId: 'role-institution',
    roleParam: 'institution',
    badge: 'For Institutions',
    badgeColor: 'border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]',
    title: 'Student-Athlete Enrollment, Sport Breakdowns & Affiliation Governance',
    subtitle: 'Verified Route: /dashboard/institution',
    description:
      'Schools, universities, district/state sports boards, and federations manage accredited institution profiles, enroll student-athletes, review inbound student affiliation requests, monitor sport discipline distributions, and inspect verified benchmarks.',
    ctaLabel: "I'm an Institution",
    previewRoute: '/preview/institution',
    previewLabel: 'Preview Institution Portal',
    screenshotSrc: '/images/screenshots/institution-dashboard.png',
    screenshotAlt: 'Authenticated PratibhaScan Institution Dashboard showing sport discipline breakdown and student-athlete roster',
    dashboardRoute: '/dashboard/institution',
    features: [
      {
        icon: GraduationCap,
        title: 'Accredited Institution Profile',
        detail: 'Supports Schools, Universities, District/State Sports Boards, and Federations with accreditation status tracking.',
      },
      {
        icon: TrendingUp,
        title: 'Active Student Sport Disciplines',
        detail: 'View enrolled student-athlete counts broken down across Athletics, Football, Badminton, Swimming, and more.',
      },
      {
        icon: Users,
        title: 'Student Roster & Affiliation Review',
        detail: 'Enroll students, approve or reject inbound student affiliation requests, and filter rosters by sport and status.',
      },
      {
        icon: ShieldCheck,
        title: 'Student Safeguard & Benchmark Inspection',
        detail: 'Inspect student-athlete profiles and standardized test marks with DPDP Act 2023 minor safeguard compliance.',
      },
    ],
  },
];

export function RolePortalsSection() {
  return (
    <section id="roles" className="border-y border-[#334155]/60 bg-[#0F172A]/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-14">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-block rounded-full border border-[#334155] bg-[#1E293B] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
            Three-Role Ecosystem
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Built for Athletes, Academies, and Institutions.
          </h2>
          <p className="text-sm sm:text-base text-[#94A3B8]">
            Choose your role to enter the dedicated PratibhaScan workspace with role-isolated permissions and verified Supabase authentication.
          </p>

          {/* Quick Jump Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <a
              href="#role-athlete"
              className="rounded-full border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-3.5 py-1.5 text-xs font-semibold text-[#3B82F6] hover:bg-[#3B82F6]/20 transition-colors"
            >
              Athletes
            </a>
            <a
              href="#role-academy"
              className="rounded-full border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FBBF24] hover:bg-[#FBBF24]/20 transition-colors"
            >
              Academies
            </a>
            <a
              href="#role-institution"
              className="rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-3.5 py-1.5 text-xs font-semibold text-[#10B981] hover:bg-[#10B981]/20 transition-colors"
            >
              Institutions
            </a>
          </div>
        </div>

        {/* Role Deep-Dive Cards */}
        <div className="space-y-12">
          {ROLE_PORTALS.map((portal, idx) => {
            const isReversed = idx % 2 === 1;
            return (
              <div
                key={portal.id}
                id={portal.anchorId}
                className="rounded-2xl border border-[#334155] bg-[#111827] p-6 sm:p-8 lg:p-10 shadow-xl"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Copy & Verified Feature List */}
                  <div className={`lg:col-span-6 space-y-5 ${isReversed ? 'lg:order-2' : ''}`}>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${portal.badgeColor}`}
                      >
                        {portal.badge}
                      </span>
                      <span className="text-[11px] font-mono text-[#94A3B8]">{portal.subtitle}</span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {portal.title}
                    </h3>

                    <p className="text-sm text-[#94A3B8] leading-relaxed">{portal.description}</p>

                    <div className="space-y-3 pt-1">
                      {portal.features.map((feat) => {
                        const Icon = feat.icon;
                        return (
                          <div
                            key={feat.title}
                            className="rounded-xl border border-[#334155]/80 bg-[#1E293B]/60 p-3.5 flex items-start gap-3"
                          >
                            <div className="h-8 w-8 rounded-lg bg-[#020617] border border-[#334155] flex items-center justify-center shrink-0 text-[#3B82F6]">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm font-bold text-white">{feat.title}</p>
                              <p className="text-xs text-[#94A3B8] leading-relaxed mt-0.5">{feat.detail}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Role-Specific Entry Point CTAs */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                      <Link to={`/register?role=${portal.roleParam}`} className="w-full sm:w-auto">
                        <Button
                          variant="primary"
                          size="md"
                          className="w-full sm:w-auto bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold"
                        >
                          {portal.ctaLabel}
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </Link>
                      <Link to={portal.previewRoute} className="w-full sm:w-auto">
                        <Button
                          variant="outline"
                          size="md"
                          className="w-full sm:w-auto border-[#334155] bg-[#1E293B] text-white hover:bg-[#334155]"
                        >
                          {portal.previewLabel}
                        </Button>
                      </Link>
                    </div>
                  </div>

                  {/* Genuine Application Screenshot */}
                  <div className={`lg:col-span-6 ${isReversed ? 'lg:order-1' : ''}`}>
                    <div className="rounded-xl border border-[#334155] bg-[#020617] p-2.5 sm:p-3 shadow-2xl space-y-2.5">
                      <div className="flex items-center justify-between px-1.5 text-[11px] text-[#94A3B8]">
                        <span className="font-mono text-[#10B981] font-semibold">
                          Actual Application Screen
                        </span>
                        <span className="font-mono">{portal.dashboardRoute}</span>
                      </div>
                      <div className="overflow-hidden rounded-lg border border-[#334155]/80 bg-[#0F172A]">
                        <img
                          src={portal.screenshotSrc}
                          alt={portal.screenshotAlt}
                          width={1280}
                          height={800}
                          className="w-full h-auto object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
