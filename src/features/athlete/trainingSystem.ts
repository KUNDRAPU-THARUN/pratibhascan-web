/**
 * PratibhaScan Web — Athlete Development, Goals, Training Plans & Deterministic Assistant
 *
 * Independent athlete development foundations:
 * - Never fabricates streaks, incomplete sessions, or unvalidated AI targets.
 * - Never diagnoses medical conditions or predicts injuries.
 * - Enforces minor safeguards (< 18 years) requiring coach/guardian involvement.
 * - Keeps athlete-entered preferences distinct from evaluator-verified assessments.
 */

import type { AthleteDashboardData } from './athleteService';
import {
  generateAthletePerformanceSummary,
  type AthletePerformanceSummary,
} from './performanceIntelligence';

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface AthleteDevelopmentProfile {
  athleteId: string;
  selectedSport: string;
  experienceLevel?: 'beginner' | 'intermediate' | 'advanced';
  preferredDays: Weekday[];
  availableMinutesPerSession: number;
  priorities: string[];
  updatedAt: string;
}

export type GoalStatus = 'active' | 'completed' | 'discontinued';

export interface AthleteGoal {
  id: string;
  title: string;
  description: string;
  category:
    | 'movement_consistency'
    | 'squat_technique'
    | 'training_consistency'
    | 'validated_measurement'
    | 'programme_completion'
    | 'sport_preparation';
  /** Optional validated target metric; omitted for non-numerical goals */
  targetMetricLabel?: string;
  startingValue?: number | null;
  targetValue?: number | null;
  currentValue?: number | null;
  unit?: string;
  startDate: string;
  targetDate?: string;
  status: GoalStatus;
  progressNote: string;
}

export type ProgrammeType =
  | 'technique'
  | 'consistency'
  | 'assessment_prep'
  | 'weekly_schedule'
  | 'multi_week';

export type ProgrammeStatus = 'active' | 'paused' | 'completed' | 'stopped';

export interface TrainingProgramme {
  id: string;
  name: string;
  objective: string;
  type: ProgrammeType;
  source: 'athlete_created' | 'ai_suggested' | 'coach_shared';
  durationWeeks: number;
  trainingDays: Weekday[];
  sessionDurationMinutes: number;
  difficultyLevel: 'introductory' | 'foundational' | 'progressive';
  status: ProgrammeStatus;
  activities: Array<{
    title: string;
    instructions: string;
    durationMinutes: number;
    hasAiPoseAssessment?: boolean;
  }>;
  requiresCoachOrGuardianReview: boolean;
}

export type SessionStatus =
  | 'planned'
  | 'completed'
  | 'missed'
  | 'skipped'
  | 'rest'
  | 'rescheduled';

export interface ScheduledTrainingSession {
  id: string;
  programmeId: string;
  programmeName: string;
  scheduledDate: string; // YYYY-MM-DD local date
  title: string;
  objective: string;
  durationMinutes: number;
  status: SessionStatus;
  hasAiPoseAssessment: boolean;
  notes?: string;
  completedAt?: string;
  rescheduledFrom?: string;
}

export interface TrainingProgressMetrics {
  plannedCount: number;
  completedCount: number;
  missedCount: number;
  skippedCount: number;
  rescheduledCount: number;
  restCount: number;
  /** Completed / (Completed + Planned + Missed); excludes rest & skipped from denominator */
  completionRatePercent: number | null;
  calculationExplanation: string;
}

export interface AssistantResponse {
  question: string;
  answer: string;
  evidenceUsed: string[];
  suggestions: string[];
  limitations: string;
  minorSafeguardApplied: boolean;
}

/**
 * Formats a Date into local YYYY-MM-DD without UTC timezone drift.
 */
export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const WEEKDAY_MAP: Record<number, Weekday> = {
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
};

/**
 * Creates a conservative, non-medical starter training programme tailored to the athlete's sport & age.
 */
export function createStarterProgramme(
  athlete: Pick<AthleteDashboardData, 'primarySport' | 'isMinor'>,
  preferredDays: Weekday[] = ['Mon', 'Wed', 'Fri'],
  sessionMinutes = 25
): TrainingProgramme {
  const safeMinutes = Math.max(15, Math.min(45, Math.round(sessionMinutes)));
  return {
    id: `prog-${Date.now()}`,
    name: `${athlete.primarySport} — Consistency & Technique Foundation`,
    objective: 'Build repeatable warm-up, movement control, and assessment readiness.',
    type: 'consistency',
    source: 'ai_suggested',
    durationWeeks: 4,
    trainingDays: preferredDays.length > 0 ? preferredDays : ['Mon', 'Wed', 'Fri'],
    sessionDurationMinutes: safeMinutes,
    difficultyLevel: athlete.isMinor ? 'introductory' : 'foundational',
    status: 'active',
    requiresCoachOrGuardianReview: athlete.isMinor,
    activities: [
      {
        title: 'Dynamic Mobility & Warm-Up',
        instructions: 'Gentle joint mobility and light movement preparation at comfortable effort.',
        durationMinutes: 8,
      },
      {
        title: 'Controlled Bodyweight Squat Technique',
        instructions:
          'Perform controlled squats with full-body camera framing (6–9 ft) using Pose Detection Studio.',
        durationMinutes: Math.max(7, safeMinutes - 13),
        hasAiPoseAssessment: true,
      },
      {
        title: 'Cool-Down & Session Reflection',
        instructions: 'Light stretching and brief log of perceived effort and technique focus.',
        durationMinutes: 5,
      },
    ],
  };
}

/**
 * Generates non-duplicate scheduled sessions for a programme over the requested horizon.
 * Never auto-completes sessions.
 */
export function generateProgrammeSchedule(
  programme: TrainingProgramme,
  existingSessions: ScheduledTrainingSession[],
  startDate: Date = new Date(),
  daysHorizon = 14
): ScheduledTrainingSession[] {
  if (programme.status === 'paused' || programme.status === 'stopped') {
    return existingSessions;
  }

  const existingKeys = new Set(
    existingSessions.map((s) => `${s.programmeId}::${s.scheduledDate}`)
  );
  const generated: ScheduledTrainingSession[] = [...existingSessions];

  for (let i = 0; i < daysHorizon; i++) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
    const weekday = WEEKDAY_MAP[d.getDay()];
    const dateStr = toLocalDateString(d);
    const dedupeKey = `${programme.id}::${dateStr}`;

    if (existingKeys.has(dedupeKey)) {
      continue;
    }

    const isTrainingDay = programme.trainingDays.includes(weekday);
    generated.push({
      id: `sess-${programme.id}-${dateStr}`,
      programmeId: programme.id,
      programmeName: programme.name,
      scheduledDate: dateStr,
      title: isTrainingDay ? programme.name : 'Scheduled Rest & Recovery Day',
      objective: isTrainingDay
        ? programme.objective
        : 'Rest day for recovery; no structured training load scheduled.',
      durationMinutes: isTrainingDay ? programme.sessionDurationMinutes : 0,
      status: isTrainingDay ? 'planned' : 'rest',
      hasAiPoseAssessment:
        isTrainingDay && programme.activities.some((a) => a.hasAiPoseAssessment === true),
    });
    existingKeys.add(dedupeKey);
  }

  return generated.sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
}

/**
 * Updates a scheduled session (complete, skip, reschedule) without auto-completing or duplicating.
 */
export function updateScheduledSessionStatus(
  sessions: ScheduledTrainingSession[],
  sessionId: string,
  action: 'complete' | 'skip' | 'miss' | 'reschedule',
  options?: { newDate?: string; notes?: string; nowIso?: string }
): ScheduledTrainingSession[] {
  return sessions.map((session) => {
    if (session.id !== sessionId) return session;

    if (action === 'complete') {
      return {
        ...session,
        status: 'completed',
        completedAt: options?.nowIso ?? new Date().toISOString(),
        notes: options?.notes ?? session.notes,
      };
    }

    if (action === 'skip') {
      return {
        ...session,
        status: 'skipped',
        notes: options?.notes ?? session.notes,
      };
    }

    if (action === 'miss') {
      return {
        ...session,
        status: 'missed',
        notes: options?.notes ?? session.notes,
      };
    }

    if (action === 'reschedule' && options?.newDate) {
      const collision = sessions.some(
        (other) =>
          other.id !== session.id &&
          other.programmeId === session.programmeId &&
          other.scheduledDate === options.newDate &&
          other.status !== 'skipped'
      );
      if (collision) {
        return session;
      }
      return {
        ...session,
        rescheduledFrom: session.scheduledDate,
        scheduledDate: options.newDate,
        status: 'rescheduled',
        notes: options?.notes ?? session.notes,
      };
    }

    return session;
  });
}

/**
 * Computes transparent training consistency metrics from real scheduled sessions.
 */
export function calculateTrainingProgress(
  sessions: ScheduledTrainingSession[]
): TrainingProgressMetrics {
  const plannedCount = sessions.filter((s) => s.status === 'planned' || s.status === 'rescheduled').length;
  const completedCount = sessions.filter((s) => s.status === 'completed').length;
  const missedCount = sessions.filter((s) => s.status === 'missed').length;
  const skippedCount = sessions.filter((s) => s.status === 'skipped').length;
  const rescheduledCount = sessions.filter((s) => s.status === 'rescheduled').length;
  const restCount = sessions.filter((s) => s.status === 'rest').length;

  const denominator = completedCount + plannedCount + missedCount;
  const completionRatePercent =
    denominator > 0 ? Math.round((completedCount / denominator) * 100) : null;

  return {
    plannedCount,
    completedCount,
    missedCount,
    skippedCount,
    rescheduledCount,
    restCount,
    completionRatePercent,
    calculationExplanation:
      'Completion rate = completed / (completed + planned + missed). Rest days and skipped sessions are excluded from active training denominator.',
  };
}

/**
 * Deterministic, explainable AI Training Assistant grounded strictly in authorised athlete data.
 * Uses zero external paid APIs, avoids medical advice, and applies minor safeguards.
 */
export function askTrainingAssistant(
  question: string,
  context: {
    athlete: Pick<AthleteDashboardData, 'id' | 'fullName' | 'primarySport' | 'isMinor' | 'assessmentSessions'>;
    goals: AthleteGoal[];
    programme: TrainingProgramme | null;
    sessions: ScheduledTrainingSession[];
  }
): AssistantResponse {
  const q = question.trim().toLowerCase();
  const perfSummary: AthletePerformanceSummary = generateAthletePerformanceSummary(context.athlete);
  const progress = calculateTrainingProgress(context.sessions);
  const activeGoals = context.goals.filter((g) => g.status === 'active');

  const evidenceUsed: string[] = [
    `Assessment sessions recorded: ${perfSummary.totalSessions} (${perfSummary.verifiedSessions} verified)`,
    `Active goals: ${activeGoals.length}`,
    `Training sessions completed: ${progress.completedCount}`,
  ];

  let answer = '';
  const suggestions: string[] = [];

  if (q.includes('schedule') || q.includes('calendar') || q.includes('next') || q.includes('today')) {
    const nextPlanned = context.sessions.find(
      (s) => s.status === 'planned' || s.status === 'rescheduled'
    );
    answer = nextPlanned
      ? `Your next scheduled session is "${nextPlanned.title}" on ${nextPlanned.scheduledDate} (${nextPlanned.durationMinutes} min).`
      : 'There are no upcoming planned training sessions in your current schedule.';
    suggestions.push(
      nextPlanned?.hasAiPoseAssessment
        ? 'You can open the AI Pose Detection Studio during this session for bodyweight squat technique checks.'
        : 'Generate or resume a foundation programme to populate upcoming sessions.'
    );
  } else if (q.includes('goal')) {
    answer =
      activeGoals.length > 0
        ? `You currently have ${activeGoals.length} active development goal(s), starting with "${activeGoals[0].title}" (${activeGoals[0].progressNote}).`
        : 'You have no active development goals yet. You can add either a qualitative technique goal or a measurement goal.';
    suggestions.push('Review goal progress weekly alongside your completed session log.');
  } else if (q.includes('progress') || q.includes('consistency')) {
    answer =
      progress.completionRatePercent !== null
        ? `You have completed ${progress.completedCount} session(s) (${progress.completionRatePercent}% of active scheduled sessions, with ${progress.missedCount} missed and ${progress.skippedCount} skipped).`
        : 'No active scheduled sessions have been tracked yet to compute completion rate.';
    suggestions.push('Keep session loads comfortable and reschedule missed days rather than doubling workouts.');
  } else {
    answer =
      perfSummary.totalSessions > 0
        ? `Based on ${perfSummary.totalSessions} recorded assessment session(s) for ${context.athlete.primarySport}, your key focus is consistent technique and comparable re-testing.`
        : `No assessment sessions are recorded yet for ${context.athlete.primarySport}. Starting with a supervised baseline assessment and introductory consistency programme is recommended.`;
    suggestions.push(
      'Use AI Pose Detection Studio for 2D squat form practice, and review results with a qualified coach.'
    );
  }

  if (context.athlete.isMinor) {
    suggestions.push(
      'Minor safeguard active: review all training schedules and assessment feedback with a parent/guardian and coach.'
    );
  }

  return {
    question,
    answer,
    evidenceUsed,
    suggestions,
    limitations:
      'Deterministic assistant grounded in your stored PratibhaScan records only. Not medical advice or professional coaching.',
    minorSafeguardApplied: context.athlete.isMinor,
  };
}

/**
 * Generates an exportable athlete development report using real stored data only.
 */
export function buildAthleteDevelopmentReport(context: {
  athlete: AthleteDashboardData;
  profile: AthleteDevelopmentProfile;
  goals: AthleteGoal[];
  programme: TrainingProgramme | null;
  sessions: ScheduledTrainingSession[];
}) {
  const perfSummary = generateAthletePerformanceSummary(context.athlete);
  const progress = calculateTrainingProgress(context.sessions);

  return {
    product: 'PratibhaScan — Athlete Development Report',
    generatedAt: new Date().toISOString(),
    athleteContext: {
      fullName: context.athlete.fullName,
      primarySport: context.athlete.primarySport,
      isMinor: context.athlete.isMinor,
    },
    developmentPreferences: context.profile,
    goals: context.goals,
    programmeSummary: context.programme
      ? {
          name: context.programme.name,
          status: context.programme.status,
          source: context.programme.source,
          difficultyLevel: context.programme.difficultyLevel,
        }
      : null,
    trainingProgress: progress,
    assessmentSummary: perfSummary,
    limitationsAndDisclaimers: [
      'AI Pose Studio metrics are 2D monocular estimates pending formal scientific validation.',
      'Athlete-entered preferences and goals are distinct from evaluator-verified assessments.',
      'This report does not constitute medical advice, injury prediction, or guaranteed performance outcomes.',
    ],
  };
}
