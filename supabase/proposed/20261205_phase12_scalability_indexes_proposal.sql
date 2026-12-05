-- ==============================================================================
-- PRATIBHASCAN — PHASE 12 PROPOSED SCALABILITY INDEXES (NOT APPLIED — OWNER APPROVAL)
-- Purpose: Speed up paginated athlete & organisation assessment history queries.
-- Security Impact: None (read-only index optimization; RLS policies unchanged).
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_sessions_athlete_date
  ON public.assessment_sessions(athlete_id, assessment_date DESC);

CREATE INDEX IF NOT EXISTS idx_sessions_academy_date
  ON public.assessment_sessions(academy_id, assessment_date DESC)
  WHERE academy_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_sessions_institution_date
  ON public.assessment_sessions(institution_id, assessment_date DESC)
  WHERE institution_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_results_session_protocol
  ON public.assessment_results(session_id, protocol_id);

CREATE INDEX IF NOT EXISTS idx_affiliations_athlete_status_org
  ON public.athlete_affiliations(athlete_id, status, organization_type);

-- ==============================================================================
-- ROLLBACK PLAN:
--   DROP INDEX IF EXISTS public.idx_affiliations_athlete_status_org;
--   DROP INDEX IF EXISTS public.idx_results_session_protocol;
--   DROP INDEX IF EXISTS public.idx_sessions_institution_date;
--   DROP INDEX IF EXISTS public.idx_sessions_academy_date;
--   DROP INDEX IF EXISTS public.idx_sessions_athlete_date;
-- ==============================================================================
