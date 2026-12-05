import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AthleteDashboardData } from './athleteService';
import {
  askTrainingAssistant,
  buildAthleteDevelopmentReport,
  calculateTrainingProgress,
  createStarterProgramme,
  generateProgrammeSchedule,
  toLocalDateString,
  updateScheduledSessionStatus,
  type AthleteDevelopmentProfile,
  type AthleteGoal,
  type ScheduledTrainingSession,
  type TrainingProgramme,
} from './trainingSystem';
import {
  Calendar,
  CheckCircle2,
  Download,
  MessageSquare,
  Pause,
  Play,
  Plus,
  SkipForward,
  Target,
  Activity,
} from 'lucide-react';

interface AthleteDevelopmentWorkspaceProps {
  athlete: AthleteDashboardData;
}

export function AthleteDevelopmentWorkspace({ athlete }: AthleteDevelopmentWorkspaceProps) {
  const [devProfile] = useState<AthleteDevelopmentProfile>({
    athleteId: athlete.id,
    selectedSport: athlete.primarySport,
    preferredDays: ['Mon', 'Wed', 'Fri'],
    availableMinutesPerSession: 25,
    priorities: ['Movement Consistency', 'Squat Technique'],
    updatedAt: new Date().toISOString(),
  });

  const [goals, setGoals] = useState<AthleteGoal[]>([
    {
      id: 'goal-default-1',
      title: 'Maintain Controlled Bodyweight Squat Form',
      description: 'Focus on repeatable descent depth and upright torso control in Pose Studio.',
      category: 'squat_technique',
      startDate: toLocalDateString(new Date()),
      status: 'active',
      progressNote: 'Active qualitative technique goal (non-numerical).',
    },
  ]);

  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [programme, setProgramme] = useState<TrainingProgramme>(() =>
    createStarterProgramme(athlete, devProfile.preferredDays, devProfile.availableMinutesPerSession)
  );
  const [sessions, setSessions] = useState<ScheduledTrainingSession[]>(() =>
    generateProgrammeSchedule(
      createStarterProgramme(athlete, devProfile.preferredDays, devProfile.availableMinutesPerSession),
      [],
      new Date(),
      7
    )
  );

  const [assistantQuestion, setAssistantQuestion] = useState('What is my next scheduled session?');
  const assistantReply = useMemo(
    () =>
      askTrainingAssistant(assistantQuestion, {
        athlete,
        goals,
        programme,
        sessions,
      }),
    [assistantQuestion, athlete, goals, programme, sessions]
  );

  const progress = useMemo(() => calculateTrainingProgress(sessions), [sessions]);

  const handleAddGoal = () => {
    const trimmed = newGoalTitle.trim();
    if (!trimmed) return;
    setGoals((prev) => [
      ...prev,
      {
        id: `goal-${Date.now()}`,
        title: trimmed,
        description: 'Athlete-entered personal development focus.',
        category: 'training_consistency',
        startDate: toLocalDateString(new Date()),
        status: 'active',
        progressNote: 'Started today.',
      },
    ]);
    setNewGoalTitle('');
  };

  const handleGoalStatus = (goalId: string, status: AthleteGoal['status']) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              status,
              progressNote:
                status === 'completed'
                  ? 'Marked completed by athlete.'
                  : 'Discontinued by athlete.',
            }
          : g
      )
    );
  };

  const handleToggleProgrammePause = () => {
    setProgramme((prev) => ({
      ...prev,
      status: prev.status === 'paused' ? 'active' : 'paused',
    }));
  };

  const handleExportReport = () => {
    const report = buildAthleteDevelopmentReport({
      athlete,
      profile: devProfile,
      goals,
      programme,
      sessions,
    });
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pratibhascan-development-report-${toLocalDateString(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const activeSessions = sessions.filter((s) => s.status !== 'rest').slice(0, 4);

  return (
    <section id="development-workspace" className="pt-2">
      <Card className="border-navy-200 bg-white p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-navy-100 pb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-navy-900">
                My Development, Goals &amp; Training Plan
              </h3>
              <Badge variant="default" className="text-[10px]">
                {programme.difficultyLevel} • {programme.status}
              </Badge>
            </div>
            <p className="text-xs text-navy-500 mt-0.5">
              Athlete-managed goals and schedule kept separate from verified evaluator assessments.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleProgrammePause}
              className="text-xs"
            >
              {programme.status === 'paused' ? (
                <>
                  <Play className="h-3.5 w-3.5 mr-1" /> Resume Plan
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 mr-1" /> Pause Plan
                </>
              )}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportReport} className="text-xs">
              <Download className="h-3.5 w-3.5 mr-1" /> Export Development Report
            </Button>
          </div>
        </div>

        {/* Goals & Progress Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Goals */}
          <div className="rounded-xl border border-navy-200 bg-navy-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
                <Target className="h-4 w-4 text-primary-600" /> Personal Development Goals
              </p>
              <span className="text-[11px] text-navy-500">
                {goals.filter((g) => g.status === 'active').length} active
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                placeholder="Add a training or technique goal..."
                aria-label="New development goal title"
                className="flex-1 rounded-lg border border-navy-200 bg-white px-3 py-1.5 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <Button variant="primary" size="sm" onClick={handleAddGoal} className="text-xs">
                <Plus className="h-3.5 w-3.5 mr-1" /> Add
              </Button>
            </div>

            <div className="space-y-2">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-lg border border-navy-200 bg-white p-2.5 flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-navy-900">{goal.title}</p>
                    <p className="text-[11px] text-navy-500">{goal.progressNote}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {goal.status === 'active' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleGoalStatus(goal.id, 'completed')}
                          className="px-2 py-1 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                        >
                          Complete
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGoalStatus(goal.id, 'discontinued')}
                          className="px-2 py-1 rounded text-[10px] font-semibold bg-navy-100 text-navy-600 hover:bg-navy-200 cursor-pointer"
                        >
                          Stop
                        </button>
                      </>
                    ) : (
                      <Badge variant="default" className="text-[10px] capitalize">
                        {goal.status}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Training Calendar & Consistency */}
          <div className="rounded-xl border border-navy-200 bg-navy-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-primary-600" /> Training Calendar &amp; Consistency
              </p>
              <span className="text-[11px] text-navy-600 font-medium">
                Completed: {progress.completedCount} • Planned: {progress.plannedCount}
              </span>
            </div>

            <div className="space-y-2">
              {activeSessions.map((sess) => (
                <div
                  key={sess.id}
                  className="rounded-lg border border-navy-200 bg-white p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-navy-900">
                      {sess.scheduledDate} — {sess.title}
                    </p>
                    <p className="text-[11px] text-navy-500">
                      {sess.durationMinutes} min • Status: <span className="capitalize">{sess.status}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {sess.hasAiPoseAssessment && (
                      <Link
                        to="/dashboard/pose-detection"
                        className="inline-flex items-center px-2 py-1 rounded text-[10px] font-semibold bg-primary-50 text-primary-700 hover:bg-primary-100"
                      >
                        <Activity className="h-3 w-3 mr-1" /> Pose Studio
                      </Link>
                    )}
                    {sess.status !== 'completed' && sess.status !== 'skipped' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setSessions((prev) =>
                              updateScheduledSessionStatus(prev, sess.id, 'complete')
                            )
                          }
                          className="inline-flex items-center px-2 py-1 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Done
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSessions((prev) =>
                              updateScheduledSessionStatus(prev, sess.id, 'skip')
                            )
                          }
                          className="inline-flex items-center px-2 py-1 rounded text-[10px] font-semibold bg-navy-100 text-navy-600 hover:bg-navy-200 cursor-pointer"
                        >
                          <SkipForward className="h-3 w-3 mr-1" /> Skip
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-navy-500">{progress.calculationExplanation}</p>
          </div>
        </div>

        {/* Deterministic AI Training Assistant */}
        <div className="rounded-xl border border-primary-200 bg-primary-50/30 p-4 space-y-3 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="font-bold text-navy-900 flex items-center gap-1.5">
              <MessageSquare className="h-4 w-4 text-primary-600" /> AI Training Assistant (Deterministic &amp; Explainable)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                'What is my next scheduled session?',
                'How are my goals progressing?',
                'Summarise my training consistency',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAssistantQuestion(preset)}
                  className="px-2 py-1 rounded-md border border-navy-200 bg-white text-[10px] text-navy-700 hover:bg-navy-50 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-navy-200 bg-white p-3 space-y-1.5">
            <p className="font-semibold text-navy-900">{assistantReply.answer}</p>
            <p className="text-[11px] text-navy-600">
              <span className="font-semibold">Evidence used:</span>{' '}
              {assistantReply.evidenceUsed.join(' • ')}
            </p>
            <p className="text-[11px] text-primary-700">{assistantReply.suggestions[0]}</p>
            <p className="text-[10px] text-navy-500">{assistantReply.limitations}</p>
          </div>
        </div>
      </Card>
    </section>
  );
}
