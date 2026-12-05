import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AthleteDashboardData } from '../athlete/athleteService';
import {
  calculateAssessmentFrequency,
  calculateLatestVsPrevious,
  calculateMedian,
  calculatePersonalBaseline,
  filterPointsByDateRange,
  type TimedMetricPoint,
} from './analyticsCalculations';
import {
  buildOrganisationAnalyticsReport,
  computeOrganisationAnalytics,
  queryExplainableTalentIntelligence,
  type AuthorisedMemberRecord,
} from './talentIntelligence';
import { PerformanceTrendChart } from './PerformanceTrendChart';
import { BarChart3, Download, Search, ShieldCheck } from 'lucide-react';

type AnalyticsDashboardSectionProps =
  | {
      role: 'athlete';
      athlete: AthleteDashboardData;
    }
  | {
      role: 'academy' | 'institution';
      organisationId: string;
      organisationName: string;
      members: AuthorisedMemberRecord[];
    };

export function AnalyticsDashboardSection(props: AnalyticsDashboardSectionProps) {
  const [rangeDays, setRangeDays] = useState<'all' | '30' | '90'>('all');
  const [sportFilter, setSportFilter] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const startDateFilter = useMemo(() => {
    if (rangeDays === 'all') return undefined;
    const d = new Date();
    d.setDate(d.getDate() - Number(rangeDays));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, [rangeDays]);

  if (props.role === 'athlete') {
    const { athlete } = props;
    const allPoints: TimedMetricPoint[] = [];
    const sessionDates: string[] = [];

    for (const sess of athlete.assessmentSessions) {
      sessionDates.push(sess.date);
      for (const res of sess.results) {
        if (typeof res.bestScore === 'number' && Number.isFinite(res.bestScore)) {
          allPoints.push({
            date: sess.date,
            value: res.bestScore,
            protocolCode: res.protocolCode,
            unit: res.unit,
          });
        }
      }
    }

    const firstProtocol = allPoints[0]?.protocolCode ?? 'SPRINT_30M';
    const firstUnit = allPoints[0]?.unit ?? 'seconds';
    const lowerIsBetter =
      athlete.assessmentSessions[0]?.results.find((r) => r.protocolCode === firstProtocol)
        ?.lowerIsBetter ?? false;

    const protocolPoints = filterPointsByDateRange(
      allPoints.filter((p) => p.protocolCode === firstProtocol),
      startDateFilter
    );
    const baseline = calculatePersonalBaseline(protocolPoints);
    const delta = calculateLatestVsPrevious(protocolPoints, lowerIsBetter);
    const median = calculateMedian(protocolPoints.map((p) => p.value));
    const freq = calculateAssessmentFrequency(sessionDates, rangeDays === 'all' ? 90 : Number(rangeDays));

    const handleExportAthleteAnalytics = () => {
      const payload = {
        product: 'PratibhaScan — Athlete Analytics Export',
        exportedAt: new Date().toISOString(),
        athleteName: athlete.fullName,
        protocolCode: firstProtocol,
        unit: firstUnit,
        baseline,
        latestVsPrevious: delta,
        median,
        frequency: freq,
        points: protocolPoints,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pratibhascan-athlete-analytics-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    return (
      <section id="analytics-insights" className="pt-2">
        <Card className="border-navy-200 bg-white p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-navy-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-navy-900 flex items-center gap-1.5">
                <BarChart3 className="h-4 w-4 text-primary-600" /> Performance Analytics &amp; Trends
              </h3>
              <p className="text-xs text-navy-500">
                Computed strictly from your recorded sessions. Incompatible protocols are never mixed.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {(['all', '30', '90'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setRangeDays(opt)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    rangeDays === opt
                      ? 'bg-primary-600 text-white'
                      : 'bg-navy-100 text-navy-700 hover:bg-navy-200'
                  }`}
                >
                  {opt === 'all' ? 'All Time' : `Last ${opt}d`}
                </button>
              ))}
              <Button variant="outline" size="sm" onClick={handleExportAthleteAnalytics} className="text-xs">
                <Download className="h-3.5 w-3.5 mr-1" /> Export Analytics
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-3">
              <p className="text-[11px] text-navy-500">Personal Baseline</p>
              <p className="font-mono font-bold text-navy-900 mt-0.5">
                {baseline ? `${baseline.baselineValue} ${firstUnit}` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-3">
              <p className="text-[11px] text-navy-500">Median ({firstProtocol})</p>
              <p className="font-mono font-bold text-navy-900 mt-0.5">
                {median !== null ? `${median} ${firstUnit}` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-3">
              <p className="text-[11px] text-navy-500">Latest vs Previous</p>
              <p className="font-mono font-bold text-navy-900 mt-0.5">
                {delta ? `${delta.absoluteChange} (${delta.direction})` : 'Need 2+ sessions'}
              </p>
            </div>
            <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-3">
              <p className="text-[11px] text-navy-500">Assessment Frequency</p>
              <p className="font-mono font-bold text-navy-900 mt-0.5">
                {freq.sessionCount} session(s)
              </p>
            </div>
          </div>

          <PerformanceTrendChart
            title={`${firstProtocol} Longitudinal Trend`}
            unit={firstUnit}
            points={protocolPoints}
            lowerIsBetter={lowerIsBetter}
          />
        </Card>
      </section>
    );
  }

  // Academy or Institution Group Analytics + Consent-Based Talent Intelligence
  const orgAnalytics = computeOrganisationAnalytics(
    props.role,
    props.organisationId,
    props.members
  );
  const talentMatches = queryExplainableTalentIntelligence(props.members, {
    sport: sportFilter,
    verifiedOnly,
  });

  const handleExportOrgAnalytics = () => {
    const report = buildOrganisationAnalyticsReport(orgAnalytics, props.organisationName);
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pratibhascan-${props.role}-analytics-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="org-analytics" className="pt-2">
      <Card className="border-navy-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-navy-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-navy-900 flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-primary-600" /> Group Analytics &amp; Talent Intelligence
            </h3>
            <p className="text-xs text-navy-500">{orgAnalytics.privacyNote}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleExportOrgAnalytics} className="text-xs">
            <Download className="h-3.5 w-3.5 mr-1" /> Export Group Report
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-3">
            <p className="text-[11px] text-navy-500">Linked Athletes</p>
            <p className="font-mono font-bold text-navy-900 mt-0.5">{orgAnalytics.totalLinkedAthletes}</p>
          </div>
          <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-3">
            <p className="text-[11px] text-navy-500">Active Consented</p>
            <p className="font-mono font-bold text-navy-900 mt-0.5">{orgAnalytics.activeAthletes}</p>
          </div>
          <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-3">
            <p className="text-[11px] text-navy-500">Assessed Athletes</p>
            <p className="font-mono font-bold text-navy-900 mt-0.5">
              {orgAnalytics.athletesWithAssessments}
            </p>
          </div>
          <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-3">
            <p className="text-[11px] text-navy-500">Completion Rate</p>
            <p className="font-mono font-bold text-navy-900 mt-0.5">
              {orgAnalytics.assessmentCompletionRatePercent !== null
                ? `${orgAnalytics.assessmentCompletionRatePercent}%`
                : '—'}
            </p>
          </div>
        </div>

        {/* Consent-Based Explainable Talent Intelligence */}
        <div className="rounded-xl border border-navy-200 bg-navy-50/40 p-4 space-y-3 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="font-bold text-navy-900 flex items-center gap-1.5">
              <Search className="h-4 w-4 text-primary-600" /> Explainable Talent Intelligence (Consented Roster)
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="text"
                value={sportFilter === 'all' ? '' : sportFilter}
                onChange={(e) => setSportFilter(e.target.value.trim() || 'all')}
                placeholder="Filter by sport..."
                aria-label="Filter talent intelligence by sport"
                className="rounded-lg border border-navy-200 bg-white px-2.5 py-1 text-[11px]"
              />
              <label className="flex items-center gap-1.5 text-[11px] text-navy-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                />
                Verified only
              </label>
            </div>
          </div>

          {talentMatches.length === 0 ? (
            <p className="text-[11px] text-navy-500">
              No consented adult athletes match the selected filter (minors without guardian discovery consent are protected).
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {talentMatches.map((cand) => (
                <div key={cand.athleteId} className="rounded-lg bg-white border border-navy-200 p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-navy-900">{cand.displayLabel}</span>
                    <Badge variant="default" className="text-[10px]">
                      {cand.provenanceTier}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-navy-600">
                    {cand.primarySport} • {cand.ageCategory.toUpperCase()}
                  </p>
                  <p className="text-[11px] text-primary-700">{cand.highlights.join(' • ')}</p>
                </div>
              ))}
            </div>
          )}

          <p className="text-[10px] text-navy-500 flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            No opaque universal talent score. Contact details are stripped and minors require guardian discovery consent.
          </p>
        </div>
      </Card>
    </section>
  );
}
