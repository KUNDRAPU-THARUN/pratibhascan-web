import { describe, it, expect } from 'vitest';
import {
  askTrainingAssistant,
  buildAthleteDevelopmentReport,
  calculateTrainingProgress,
  createStarterProgramme,
  generateProgrammeSchedule,
  toLocalDateString,
  updateScheduledSessionStatus,
} from '../trainingSystem';
import { FALLBACK_DEMO_ATHLETE_DATA } from '../athleteService';

describe('Phase 17 — Athlete Development, Training Plans & Assistant', () => {
  it('enforces minor safeguards on starter training programmes', () => {
    const minorProg = createStarterProgramme(
      { primarySport: 'Badminton', isMinor: true },
      ['Mon', 'Thu'],
      30
    );
    expect(minorProg.difficultyLevel).toBe('introductory');
    expect(minorProg.requiresCoachOrGuardianReview).toBe(true);
    expect(minorProg.status).toBe('active');
  });

  it('generates non-duplicate schedules and respects paused programmes', () => {
    const prog = createStarterProgramme({ primarySport: 'Athletics', isMinor: false }, ['Mon', 'Wed'], 25);
    const start = new Date(2026, 11, 7); // Mon Dec 7 2026
    const firstPass = generateProgrammeSchedule(prog, [], start, 7);
    expect(firstPass).toHaveLength(7);

    // Calling again over the same dates should not create duplicates
    const secondPass = generateProgrammeSchedule(prog, firstPass, start, 7);
    expect(secondPass).toHaveLength(7);

    // Paused programme should not add new sessions
    const pausedProg = { ...prog, status: 'paused' as const };
    const pausedPass = generateProgrammeSchedule(pausedProg, firstPass, new Date(2026, 11, 14), 7);
    expect(pausedPass).toHaveLength(7);
  });

  it('updates session statuses and computes transparent progress without fabricating streaks', () => {
    const prog = createStarterProgramme({ primarySport: 'Athletics', isMinor: false }, ['Mon', 'Wed'], 25);
    const start = new Date(2026, 11, 7); // Mon
    let sessions = generateProgrammeSchedule(prog, [], start, 4); // Mon (planned), Tue (rest), Wed (planned), Thu (rest)

    const mon = sessions.find((s) => s.scheduledDate === toLocalDateString(start))!;
    sessions = updateScheduledSessionStatus(sessions, mon.id, 'complete', { notes: 'Controlled tempo' });

    const progress = calculateTrainingProgress(sessions);
    expect(progress.completedCount).toBe(1);
    expect(progress.plannedCount).toBe(1);
    expect(progress.restCount).toBe(2);
    expect(progress.completionRatePercent).toBe(50);
  });

  it('prevents rescheduling collision on the same date', () => {
    const prog = createStarterProgramme({ primarySport: 'Athletics', isMinor: false }, ['Mon', 'Wed'], 25);
    const start = new Date(2026, 11, 7);
    const sessions = generateProgrammeSchedule(prog, [], start, 3);
    const mon = sessions[0];
    const wed = sessions[2];

    const updated = updateScheduledSessionStatus(sessions, mon.id, 'reschedule', {
      newDate: wed.scheduledDate,
    });
    expect(updated[0].scheduledDate).toBe(mon.scheduledDate);
  });

  it('grounds deterministic assistant responses in real data and applies minor safeguards', () => {
    const minorAthlete = {
      ...FALLBACK_DEMO_ATHLETE_DATA,
      isMinor: true,
      assessmentSessions: [],
    };
    const response = askTrainingAssistant('What is my next scheduled session?', {
      athlete: minorAthlete,
      goals: [],
      programme: null,
      sessions: [],
    });

    expect(response.minorSafeguardApplied).toBe(true);
    expect(response.evidenceUsed[0]).toContain('0 (0 verified)');
    expect(response.limitations).toContain('Not medical advice');
  });

  it('builds a non-fabricated athlete development report', () => {
    const report = buildAthleteDevelopmentReport({
      athlete: FALLBACK_DEMO_ATHLETE_DATA,
      profile: {
        athleteId: FALLBACK_DEMO_ATHLETE_DATA.id,
        selectedSport: FALLBACK_DEMO_ATHLETE_DATA.primarySport,
        preferredDays: ['Mon', 'Wed', 'Fri'],
        availableMinutesPerSession: 25,
        priorities: ['Consistency'],
        updatedAt: '2026-12-05T00:00:00Z',
      },
      goals: [],
      programme: null,
      sessions: [],
    });

    expect(report.athleteContext.fullName).toBe(FALLBACK_DEMO_ATHLETE_DATA.fullName);
    expect(report.limitationsAndDisclaimers.length).toBeGreaterThanOrEqual(3);
  });
});
