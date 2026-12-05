import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  computeLeaderboard,
  evaluateAchievements,
  joinChallenge,
  type ChallengeParticipation,
  type EngagementNotificationPreferences,
  type SportChallenge,
  withdrawParticipation,
} from './competitionEngine';
import { Award, Bell, Calendar, Plus, ShieldCheck, Trophy, Users } from 'lucide-react';

interface CompetitionsHubCardProps {
  role: 'athlete' | 'academy' | 'institution';
  actorId: string;
  actorName: string;
  sportFocus?: string;
  isMinor?: boolean;
  verifiedAssessmentCount?: number;
}

export function CompetitionsHubCard({
  role,
  actorId,
  actorName,
  sportFocus = 'Athletics',
  isMinor = false,
  verifiedAssessmentCount = 0,
}: CompetitionsHubCardProps) {
  const [challenges, setChallenges] = useState<SportChallenge[]>([
    {
      id: 'prac-consistency-1',
      title: 'Platform Practice: 3-Session Movement Consistency',
      description:
        'Non-ranked practice challenge focused on completing 3 supervised training or Pose Studio sessions.',
      sportCategory: sportFocus,
      category: 'movement_consistency',
      scoringModel: 'participation_only',
      deliveryMode: 'online',
      organiserType: 'platform',
      organiserId: null,
      organisingAuthority: 'PratibhaScan Practice Challenge',
      isPracticeChallenge: true,
      isPublicDiscovery: true,
      eligibilityCriteria: 'Open to registered athletes; minor guardian notice applies.',
      completionRequirements: 'Complete 3 logged sessions under safe, comfortable effort.',
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      registrationDeadline: '2026-12-28',
      participationLimit: null,
      status: 'open',
    },
  ]);

  const [participations, setParticipations] = useState<ChallengeParticipation[]>([]);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [notifPrefs, setNotifPrefs] = useState<EngagementNotificationPreferences>({
    challengeReminders: true,
    participationUpdates: true,
    achievementAlerts: true,
    trainingMilestones: true,
  });

  const achievements = useMemo(
    () =>
      evaluateAchievements({
        verifiedAssessmentCount,
        completedTrainingSessions: 0,
        completedChallenges: participations.filter(
          (p) => p.athleteId === actorId && p.verificationStatus === 'finalised'
        ).length,
        verifiedEventWinsOrTopResults: 0,
      }),
    [verifiedAssessmentCount, participations, actorId]
  );

  const handleJoin = (challenge: SportChallenge) => {
    const res = joinChallenge(
      challenge,
      { id: actorId, fullName: actorName, isMinor, minorPublicConsent: false },
      participations
    );
    setParticipations(res.participations);
    setStatusNotice(res.error ?? `Joined "${challenge.title}".`);
  };

  const handleWithdraw = (challengeId: string) => {
    setParticipations((prev) => withdrawParticipation(prev, challengeId, actorId));
    setStatusNotice('Withdrew from challenge.');
  };

  const handleCreateOrgEvent = () => {
    const trimmed = newEventTitle.trim();
    if (!trimmed) return;
    const created: SportChallenge = {
      id: `org-evt-${Date.now()}`,
      title: trimmed,
      description: `${role === 'academy' ? 'Academy' : 'Institution'}-hosted evaluation event.`,
      sportCategory: sportFocus,
      category: role === 'academy' ? 'academy_challenge' : 'institution_challenge',
      scoringModel: 'highest_validated',
      deliveryMode: 'in_person',
      organiserType: role === 'academy' ? 'academy' : 'institution',
      organiserId: actorId,
      organisingAuthority: actorName,
      isPracticeChallenge: false,
      isPublicDiscovery: false,
      eligibilityCriteria: 'Affiliated athletes with active consent.',
      completionRequirements: 'Evaluator-verified assessment submission.',
      startDate: '2026-12-10',
      endDate: '2026-12-20',
      registrationDeadline: '2026-12-09',
      participationLimit: 50,
      status: 'open',
    };
    setChallenges((prev) => [created, ...prev]);
    setNewEventTitle('');
    setStatusNotice(`Created private organisation event "${created.title}".`);
  };

  return (
    <section id="competitions-hub" className="pt-2">
      <Card className="border-navy-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-navy-100 pb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-navy-900 flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-amber-500" />
                {role === 'athlete'
                  ? 'Challenges, Achievements & Competitions'
                  : 'Organisation Events & Challenge Management'}
              </h3>
              <Badge variant="default" className="text-[10px]">
                {role === 'athlete' ? 'Privacy-Safe Participation' : 'Organiser Isolation Active'}
              </Badge>
            </div>
            <p className="text-xs text-navy-500 mt-0.5">
              {role === 'athlete'
                ? 'Practice challenges and authorised events. Platform recognition is not an official federation certificate.'
                : 'Create organisation events, review submissions with audit trails, and publish verified results.'}
            </p>
          </div>
        </div>

        {statusNotice && (
          <div className="rounded-lg border border-primary-200 bg-primary-50/50 px-3 py-2 text-xs text-primary-800">
            {statusNotice}
          </div>
        )}

        {role !== 'athlete' && (
          <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-4 space-y-3">
            <p className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-primary-600" /> Create Authorised Event / Challenge
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                placeholder="Enter event or challenge title..."
                aria-label="New organisation event title"
                className="flex-1 rounded-lg border border-navy-200 bg-white px-3 py-1.5 text-xs text-navy-900"
              />
              <Button variant="primary" size="sm" onClick={handleCreateOrgEvent} className="text-xs">
                <Plus className="h-3.5 w-3.5 mr-1" /> Create Event
              </Button>
            </div>
          </div>
        )}

        {/* Challenges List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {challenges.map((ch) => {
            const joined = participations.find(
              (p) => p.challengeId === ch.id && p.athleteId === actorId && !p.withdrawn
            );
            const board = computeLeaderboard(ch, participations, false);

            return (
              <div
                key={ch.id}
                className="rounded-xl border border-navy-200 bg-navy-50/40 p-4 space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-navy-900">{ch.title}</p>
                    <p className="text-[11px] text-navy-500">
                      {ch.organisingAuthority} • {ch.deliveryMode} • {ch.sportCategory}
                    </p>
                  </div>
                  <Badge variant={ch.isPracticeChallenge ? 'default' : 'success'} className="text-[10px]">
                    {ch.isPracticeChallenge ? 'Practice' : 'Org Event'}
                  </Badge>
                </div>

                <p className="text-[11px] text-navy-700">{ch.description}</p>
                <div className="flex items-center gap-2 text-[11px] text-navy-500">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>
                    {ch.startDate} to {ch.endDate} (Deadline: {ch.registrationDeadline})
                  </span>
                </div>
                <p className="text-[10px] text-navy-500">{board.methodologyNote}</p>

                {role === 'athlete' && (
                  <div className="pt-1 flex items-center gap-2">
                    {joined ? (
                      <>
                        <Badge variant="success" className="text-[10px]">
                          Joined ({joined.verificationStatus})
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleWithdraw(ch.id)}
                          className="text-[11px] h-7"
                        >
                          Withdraw
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleJoin(ch)}
                        className="text-[11px] h-7"
                      >
                        Join Challenge
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Athlete Achievements & Notification Preferences */}
        {role === 'athlete' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-navy-200 bg-navy-50/40 p-4 space-y-2">
              <p className="font-bold text-navy-900 flex items-center gap-1.5">
                <Award className="h-4 w-4 text-amber-500" /> Digital Recognition ({achievements.length})
              </p>
              {achievements.length === 0 ? (
                <p className="text-[11px] text-navy-500">
                  No milestones earned yet. Complete verified assessments or challenges to unlock badges.
                </p>
              ) : (
                <div className="space-y-2">
                  {achievements.map((ach) => (
                    <div key={ach.id} className="rounded-lg bg-white border border-navy-200 p-2.5">
                      <p className="font-semibold text-navy-900">{ach.title}</p>
                      <p className="text-[10px] text-navy-500">
                        {ach.issuingOrganisation} • {ach.disclaimer}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-navy-200 bg-navy-50/40 p-4 space-y-2">
              <p className="font-bold text-navy-900 flex items-center gap-1.5">
                <Bell className="h-4 w-4 text-primary-600" /> Engagement Preferences
              </p>
              <label className="flex items-center gap-2 text-[11px] text-navy-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifPrefs.challengeReminders}
                  onChange={(e) =>
                    setNotifPrefs((p) => ({ ...p, challengeReminders: e.target.checked }))
                  }
                />
                Challenge &amp; milestone reminders (opt-out anytime)
              </label>
              <p className="text-[10px] text-navy-500 flex items-center gap-1 pt-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                {isMinor
                  ? 'Minor safeguard active: hidden from public leaderboards without explicit guardian consent.'
                  : 'Private athlete contact details are never displayed on leaderboards.'}
              </p>
            </div>
          </div>
        )}
      </Card>
    </section>
  );
}
