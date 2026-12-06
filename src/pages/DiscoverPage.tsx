import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { INDIA_SPORTS_REGISTRY } from '@/lib/sportsRegistry';
import { INDIAN_STATE_NAMES } from '@/lib/indiaRegions';
import { ArrowRight, Globe2, MapPin, Search, ShieldCheck, Trophy } from 'lucide-react';

export function DiscoverPage() {
  const [sportQuery, setSportQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('Global / All Regions');
  const [roleFilter, setRoleFilter] = useState<'all' | 'athlete' | 'academy' | 'institution'>('all');

  const filteredSports = useMemo(() => {
    const q = sportQuery.trim().toLowerCase();
    return INDIA_SPORTS_REGISTRY.filter((s) =>
      !q || s.name.toLowerCase().includes(q) || s.notes.toLowerCase().includes(q)
    );
  }, [sportQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10 text-white">
      <div className="space-y-3 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-3 py-1 text-xs font-semibold text-[#3B82F6]">
          <Globe2 className="h-3.5 w-3.5" />
          <span>Global &amp; Regional Sports Discovery</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Discover Sports Protocols, Capabilities &amp; Pathways
        </h1>
        <p className="text-sm text-[#94A3B8] leading-relaxed">
          Explore supported sports, standardised fitness battery coverage, AI Pose Studio availability, and regional entry points for Athletes, Academies, and Institutions worldwide.
        </p>
      </div>

      {/* Filters */}
      <Card className="border-[#334155] bg-[#111827] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="space-y-1">
            <label htmlFor="discover-sport" className="text-[#94A3B8] font-medium block">
              Search Sport or Protocol
            </label>
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#94A3B8] absolute left-3 top-2.5" />
              <input
                id="discover-sport"
                type="text"
                value={sportQuery}
                onChange={(e) => setSportQuery(e.target.value)}
                placeholder="e.g., Athletics, Badminton, Cricket..."
                className="w-full rounded-lg border border-[#334155] bg-[#1E293B] pl-8 pr-3 py-2 text-xs text-white placeholder:text-[#94A3B8]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="discover-region" className="text-[#94A3B8] font-medium block">
              Region / State
            </label>
            <div className="relative">
              <MapPin className="h-3.5 w-3.5 text-[#94A3B8] absolute left-3 top-2.5" />
              <select
                id="discover-region"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="w-full rounded-lg border border-[#334155] bg-[#1E293B] pl-8 pr-3 py-2 text-xs text-white"
              >
                <option value="Global / All Regions">Global / All Regions</option>
                {INDIAN_STATE_NAMES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="discover-role" className="text-[#94A3B8] font-medium block">
              Role Pathway
            </label>
            <select
              id="discover-role"
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as 'all' | 'athlete' | 'academy' | 'institution')
              }
              className="w-full rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-2 text-xs text-white"
            >
              <option value="all">All Roles (Athlete, Academy, Institution)</option>
              <option value="athlete">Athlete Pathway</option>
              <option value="academy">Academy &amp; Coach Pathway</option>
              <option value="institution">School, College &amp; Institution Pathway</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Supported Sports Capability Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#FBBF24]" />
            Supported Sports &amp; Assessment Capabilities ({filteredSports.length})
          </h2>
          <span className="text-xs text-[#94A3B8]">Region Context: {regionFilter}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSports.map((sport) => (
            <div
              key={sport.id}
              className="rounded-xl border border-[#334155] bg-[#1E293B] p-4 space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">{sport.name}</span>
                <Badge
                  variant={sport.aiPoseModuleImplemented ? 'success' : 'default'}
                  className="text-[10px]"
                >
                  {sport.aiPoseModuleImplemented ? 'AI Pose Ready' : 'Physical Battery'}
                </Badge>
              </div>
              <p className="text-[#94A3B8] leading-relaxed">{sport.notes}</p>
              <div className="pt-1 flex items-center justify-between text-[11px] text-[#94A3B8]">
                <span>Profile: {sport.profileSelectionSupported ? 'Yes' : 'No'}</span>
                <span>Battery: {sport.standardizedPhysicalBatterySupported ? 'Yes' : 'No'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transparent Notice & Role Entry */}
      <div className="rounded-2xl border border-[#334155] bg-[#111827] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-xs">
          <p className="font-bold text-white flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            Consent-First Discovery &amp; Verified Records
          </p>
          <p className="text-[#94A3B8]">
            Private academy rosters and minor profiles are never exposed publicly. Register to participate or verify an organisation certificate.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Link to="/verify">
            <Button variant="outline" size="sm" className="border-[#334155] bg-[#1E293B] text-white">
              Verify Certificate
            </Button>
          </Link>
          <Link to={roleFilter === 'all' ? '/register' : `/register?role=${roleFilter}`}>
            <Button variant="primary" size="sm" className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
              Get Started <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
