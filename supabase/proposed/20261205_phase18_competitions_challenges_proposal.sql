-- =============================================================================
-- PRATIBHASCAN — PHASE 18 PROPOSED SCHEMA (REQUIRES OWNER APPROVAL BEFORE APPLYING)
-- =============================================================================
-- Purpose: Sports challenges, competitions, duplicate-free athlete participation,
-- immutable result verification audit trail, and digital achievements with strict
-- organisation-level isolation and minor privacy safeguards.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.sport_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sport_category TEXT NOT NULL,
  challenge_type TEXT NOT NULL,
  scoring_model TEXT NOT NULL CHECK (scoring_model IN (
    'highest_validated', 'baseline_improvement', 'repetition_consistency', 'completion_based', 'participation_only'
  )),
  lower_is_better BOOLEAN NOT NULL DEFAULT FALSE,
  unit TEXT,
  delivery_mode TEXT NOT NULL DEFAULT 'online' CHECK (delivery_mode IN ('online', 'in_person', 'hybrid')),
  organiser_type TEXT NOT NULL CHECK (organiser_type IN ('platform', 'academy', 'institution')),
  academy_id UUID REFERENCES public.academies(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE,
  organising_authority TEXT NOT NULL,
  is_practice_challenge BOOLEAN NOT NULL DEFAULT TRUE,
  is_public_discovery BOOLEAN NOT NULL DEFAULT FALSE,
  eligibility_criteria TEXT NOT NULL DEFAULT '',
  completion_requirements TEXT NOT NULL DEFAULT '',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  registration_deadline DATE NOT NULL,
  participation_limit INTEGER CHECK (participation_limit IS NULL OR participation_limit > 0),
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'open', 'closed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.sport_challenges ENABLE ROW LEVEL SECURITY;

-- Public discovery only shows explicitly authorised public events
CREATE POLICY "challenges_public_discovery_select"
  ON public.sport_challenges
  FOR SELECT
  USING (is_public_discovery = TRUE AND status <> 'cancelled');

-- Organising academy owner manages own academy events only
CREATE POLICY "challenges_academy_owner_all"
  ON public.sport_challenges
  FOR ALL
  USING (
    academy_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.academies a
      WHERE a.id = sport_challenges.academy_id AND a.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    academy_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.academies a
      WHERE a.id = sport_challenges.academy_id AND a.owner_id = auth.uid()
    )
  );

-- Organising institution owner manages own institution events only
CREATE POLICY "challenges_institution_owner_all"
  ON public.sport_challenges
  FOR ALL
  USING (
    institution_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.institutions i
      WHERE i.id = sport_challenges.institution_id AND i.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    institution_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.institutions i
      WHERE i.id = sport_challenges.institution_id AND i.owner_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS public.challenge_participations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL REFERENCES public.sport_challenges(id) ON DELETE CASCADE,
  athlete_id UUID NOT NULL REFERENCES public.athlete_profiles(id) ON DELETE CASCADE,
  minor_public_consent BOOLEAN NOT NULL DEFAULT FALSE,
  withdrawn BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'not_submitted' CHECK (verification_status IN (
    'not_submitted', 'submitted', 'under_review', 'approved', 'rejected', 'disputed', 'finalised'
  )),
  original_submitted_value NUMERIC,
  approved_value NUMERIC,
  measurement_source TEXT NOT NULL DEFAULT 'none',
  submitted_at TIMESTAMPTZ,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (challenge_id, athlete_id)
);

ALTER TABLE public.challenge_participations ENABLE ROW LEVEL SECURITY;

-- Athlete manages own participation (no direct self-approval of approved_value)
CREATE POLICY "participations_athlete_select"
  ON public.challenge_participations
  FOR SELECT
  USING (auth.uid() = athlete_id);

CREATE POLICY "participations_athlete_insert"
  ON public.challenge_participations
  FOR INSERT
  WITH CHECK (auth.uid() = athlete_id AND verification_status = 'not_submitted' AND approved_value IS NULL);

-- Immutable audit trail for verification actions
CREATE TABLE IF NOT EXISTS public.competition_result_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participation_id UUID NOT NULL REFERENCES public.challenge_participations(id) ON DELETE CASCADE,
  actor_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('submitted', 'under_review', 'approved', 'rejected', 'disputed', 'finalised', 'withdrawn')),
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.competition_result_reviews ENABLE ROW LEVEL SECURITY;

-- Athletes can read audit entries for their own participations
CREATE POLICY "result_reviews_athlete_read"
  ON public.competition_result_reviews
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.challenge_participations p
      WHERE p.id = competition_result_reviews.participation_id AND p.athlete_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS public.athlete_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id UUID NOT NULL REFERENCES public.athlete_profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  award_type TEXT NOT NULL CHECK (award_type IN ('participation_award', 'competitive_award')),
  title TEXT NOT NULL,
  criteria TEXT NOT NULL,
  issuing_organisation TEXT NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.athlete_achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "achievements_athlete_read"
  ON public.athlete_achievements
  FOR SELECT
  USING (auth.uid() = athlete_id);

-- =============================================================================
-- ROLLBACK SQL
-- =============================================================================
-- DROP TABLE IF EXISTS public.athlete_achievements;
-- DROP TABLE IF EXISTS public.competition_result_reviews;
-- DROP TABLE IF EXISTS public.challenge_participations;
-- DROP TABLE IF EXISTS public.sport_challenges;
