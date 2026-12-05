import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ClipboardCheck, Download, ArrowRight, CheckCircle2, Clock } from 'lucide-react';

export interface OrgMemberSummary {
  id: string;
  fullName: string;
  primarySport: string;
  status: string;
  assessmentCount: number;
}

interface OrgAssessmentCoordinationCardProps {
  orgLabel: 'Academy' | 'Institution';
  members: OrgMemberSummary[];
  onExportCsv: () => void;
}

export function OrgAssessmentCoordinationCard({
  orgLabel,
  members,
  onExportCsv,
}: OrgAssessmentCoordinationCardProps) {
  const activeMembers = members.filter((m) => m.status === 'active');
  const assessedMembers = activeMembers.filter((m) => m.assessmentCount > 0);
  const needsAssessmentMembers = activeMembers.filter((m) => m.assessmentCount === 0);
  const completionRate =
    activeMembers.length > 0 ? Math.round((assessedMembers.length / activeMembers.length) * 100) : 0;

  return (
    <Card className="border-navy-200 bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-navy-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-primary-600" />
            <h3 className="text-base font-bold text-navy-900">
              {orgLabel} Assessment Coordination &amp; Reporting
            </h3>
            <Badge variant="teal" className="text-[10px]">
              Live Records
            </Badge>
          </div>
          <p className="text-xs text-navy-500">
            Track assessment completion across active {orgLabel.toLowerCase()} members and export authorised cohort summaries.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={onExportCsv}
            disabled={members.length === 0}
            className="text-xs"
          >
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Export CSV Report
          </Button>
          <Link to="/dashboard/assessments">
            <Button variant="primary" size="sm" className="text-xs">
              Coordinate Assessment
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Button>
          </Link>
        </div>
      </div>

      {activeMembers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-navy-200 bg-navy-50/50 p-6 text-center space-y-1">
          <p className="text-xs font-semibold text-navy-800">
            No active {orgLabel.toLowerCase()} members yet
          </p>
          <p className="text-[11px] text-navy-500">
            Approve pending affiliations or invite athletes to begin tracking assessment completion.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-navy-200 bg-navy-50/60 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-navy-500">
              <span>Completion Rate</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-extrabold text-navy-950 mt-1">{completionRate}%</p>
            <p className="text-[11px] text-navy-500 mt-0.5">
              {assessedMembers.length} of {activeMembers.length} active members assessed
            </p>
          </div>

          <div className="rounded-xl border border-navy-200 bg-navy-50/60 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-navy-500">
              <span>Assessed Members</span>
              <ClipboardCheck className="h-4 w-4 text-primary-600" />
            </div>
            <p className="text-2xl font-extrabold text-navy-950 mt-1">{assessedMembers.length}</p>
            <p className="text-[11px] text-navy-500 mt-0.5">
              At least 1 recorded assessment session
            </p>
          </div>

          <div className="rounded-xl border border-navy-200 bg-navy-50/60 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-navy-500">
              <span>Needs Assessment</span>
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
            <p className="text-2xl font-extrabold text-navy-950 mt-1">
              {needsAssessmentMembers.length}
            </p>
            <p className="text-[11px] text-navy-500 mt-0.5">
              Active members with 0 recorded sessions
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}
