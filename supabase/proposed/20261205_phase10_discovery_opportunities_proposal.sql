-- ==============================================================================
-- PRATIBHASCAN — PHASE 10 PROPOSED MIGRATION (NOT APPLIED — REQUIRES OWNER APPROVAL)
-- Purpose: Opt-in Talent Discovery, Opportunities, Applications, Shortlists,
--          Notifications, and Scoped Coach/Scout Authorizations.
-- ==============================================================================

-- 1. Opt-in discovery flag on athletes (default FALSE; minors blocked without guardian consent)
ALTER TABLE public.athletes
  ADD COLUMN IF NOT EXISTS discovery_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS discovery_updated_at TIMESTAMPTZ;

-- 2. Extend evaluator_authorizations with access_scope (evaluator | coach | scout)
ALTER TABLE public.evaluator_authorizations
  ADD COLUMN IF NOT EXISTS access_scope TEXT NOT NULL DEFAULT 'evaluator'
  CHECK (access_scope IN ('evaluator', 'coach', 'scout'));

-- 3. Opportunities published ONLY by verified Academies or Institutions
CREATE TABLE IF NOT EXISTS public.opportunities (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  organization_type TEXT NOT NULL CHECK (organization_type IN ('academy', 'institution')),
  academy_id UUID REFERENCES public.academies(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'trial', 'scholarship', 'training_programme', 'camp', 'coaching', 'admission', 'talent_id'
  )),
  sport TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  location TEXT NOT NULL,
  deadline DATE NOT NULL,
  application_instructions TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'archived')),
  created_by UUID REFERENCES public.user_profiles(id) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (organization_type = 'academy' AND academy_id IS NOT NULL AND institution_id IS NULL) OR
    (organization_type = 'institution' AND institution_id IS NOT NULL AND academy_id IS NULL)
  )
);

ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;

-- Only verified organisations can publish opportunities
CREATE POLICY "opportunities_insert_verified_org"
  ON public.opportunities FOR INSERT
  TO authenticated
  WITH CHECK (
    created_by = auth.uid() AND (
      (organization_type = 'academy' AND academy_id IN (
        SELECT id FROM public.academies WHERE owner_id = auth.uid() AND verified = TRUE
      )) OR
      (organization_type = 'institution' AND institution_id IN (
        SELECT id FROM public.institutions WHERE owner_id = auth.uid() AND verified = TRUE
      ))
    )
  );

CREATE POLICY "opportunities_select_open"
  ON public.opportunities FOR SELECT
  TO authenticated
  USING (status = 'open' OR created_by = auth.uid());

-- 4. Opportunity Applications (does NOT grant private document access without explicit consent)
CREATE TABLE IF NOT EXISTS public.opportunity_applications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE CASCADE NOT NULL,
  athlete_id UUID REFERENCES public.athletes(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN (
    'submitted', 'under_review', 'shortlisted', 'trial_invited', 'accepted', 'declined', 'withdrawn'
  )),
  share_verified_assessments BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (opportunity_id, athlete_id)
);

ALTER TABLE public.opportunity_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "applications_athlete_own"
  ON public.opportunity_applications FOR ALL
  TO authenticated
  USING (athlete_id = auth.uid())
  WITH CHECK (athlete_id = auth.uid());

-- 5. Organisation-Scoped Talent Shortlists
CREATE TABLE IF NOT EXISTS public.talent_shortlists (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  organization_type TEXT NOT NULL CHECK (organization_type IN ('academy', 'institution')),
  academy_id UUID REFERENCES public.academies(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE,
  athlete_id UUID REFERENCES public.athletes(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL DEFAULT 'shortlisted' CHECK (status IN ('shortlisted', 'contact_requested', 'archived')),
  internal_notes TEXT,
  created_by UUID REFERENCES public.user_profiles(id) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.talent_shortlists ENABLE ROW LEVEL SECURITY;

-- 6. User-Scoped Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notifications_own"
  ON public.notifications FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ==============================================================================
-- ROLLBACK CONSIDERATIONS:
--   DROP TABLE IF EXISTS public.notifications;
--   DROP TABLE IF EXISTS public.talent_shortlists;
--   DROP TABLE IF EXISTS public.opportunity_applications;
--   DROP TABLE IF EXISTS public.opportunities;
--   ALTER TABLE public.evaluator_authorizations DROP COLUMN IF EXISTS access_scope;
--   ALTER TABLE public.athletes DROP COLUMN IF EXISTS discovery_opt_in, DROP COLUMN IF EXISTS discovery_updated_at;
-- ==============================================================================
