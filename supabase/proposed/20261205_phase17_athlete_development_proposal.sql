-- =============================================================================
-- PRATIBHASCAN — PHASE 17 PROPOSED SCHEMA (REQUIRES OWNER APPROVAL BEFORE APPLYING)
-- =============================================================================
-- Purpose: Persist athlete development preferences, personal goals, training
-- programmes, and scheduled sessions with strict athlete-owned RLS and
-- explicit consent-based coach/academy read-only sharing.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.athlete_development_profiles (
  athlete_id UUID PRIMARY KEY REFERENCES public.athlete_profiles(id) ON DELETE CASCADE,
  selected_sport TEXT NOT NULL,
  experience_level TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
  preferred_days TEXT[] NOT NULL DEFAULT ARRAY['Mon', 'Wed', 'Fri'],
  available_minutes_per_session INTEGER NOT NULL DEFAULT 25 CHECK (available_minutes_per_session BETWEEN 10 AND 120),
  priorities TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.athlete_development_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "athlete_dev_profile_owner_all"
  ON public.athlete_development_profiles
  FOR ALL
  USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

CREATE TABLE IF NOT EXISTS public.athlete_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id UUID NOT NULL REFERENCES public.athlete_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  target_metric_label TEXT,
  starting_value NUMERIC,
  target_value NUMERIC,
  current_value NUMERIC,
  unit TEXT,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  target_date DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discontinued')),
  progress_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.athlete_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "athlete_goals_owner_all"
  ON public.athlete_goals
  FOR ALL
  USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

CREATE TABLE IF NOT EXISTS public.training_programmes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id UUID NOT NULL REFERENCES public.athlete_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  objective TEXT NOT NULL DEFAULT '',
  programme_type TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'athlete_created' CHECK (source IN ('athlete_created', 'ai_suggested', 'coach_shared')),
  duration_weeks INTEGER NOT NULL DEFAULT 4 CHECK (duration_weeks BETWEEN 1 AND 52),
  training_days TEXT[] NOT NULL DEFAULT ARRAY['Mon', 'Wed', 'Fri'],
  session_duration_minutes INTEGER NOT NULL DEFAULT 25,
  difficulty_level TEXT NOT NULL DEFAULT 'introductory' CHECK (difficulty_level IN ('introductory', 'foundational', 'progressive')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'stopped')),
  -- Consent-gated sharing: NULL by default; organisations never get automatic access
  shared_with_academy_id UUID REFERENCES public.academies(id) ON DELETE SET NULL,
  athlete_sharing_consented BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.training_programmes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "training_programmes_owner_all"
  ON public.training_programmes
  FOR ALL
  USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

-- Authorised academy owner may read ONLY when athlete explicitly consented
CREATE POLICY "training_programmes_consented_academy_read"
  ON public.training_programmes
  FOR SELECT
  USING (
    athlete_sharing_consented = TRUE
    AND shared_with_academy_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.academies a
      WHERE a.id = training_programmes.shared_with_academy_id
        AND a.owner_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS public.training_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id UUID NOT NULL REFERENCES public.athlete_profiles(id) ON DELETE CASCADE,
  programme_id UUID NOT NULL REFERENCES public.training_programmes(id) ON DELETE CASCADE,
  scheduled_date DATE NOT NULL,
  title TEXT NOT NULL,
  objective TEXT NOT NULL DEFAULT '',
  duration_minutes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'completed', 'missed', 'skipped', 'rest', 'rescheduled')),
  notes TEXT,
  completed_at TIMESTAMPTZ,
  rescheduled_from DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (programme_id, scheduled_date)
);

ALTER TABLE public.training_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "training_sessions_owner_all"
  ON public.training_sessions
  FOR ALL
  USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

-- =============================================================================
-- ROLLBACK SQL (If needed after approval)
-- =============================================================================
-- DROP TABLE IF EXISTS public.training_sessions;
-- DROP TABLE IF EXISTS public.training_programmes;
-- DROP TABLE IF EXISTS public.athlete_goals;
-- DROP TABLE IF EXISTS public.athlete_development_profiles;
