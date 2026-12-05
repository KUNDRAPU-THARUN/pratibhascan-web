-- ==============================================================================
-- PRATIBHASCAN — PHASE 14 PROPOSED MIGRATION (NOT APPLIED — OWNER APPROVAL)
-- Purpose: Organisation Verification Audit Trail, Institutional Assessment
--          Programmes, and Protected Partnership Enquiries.
-- ==============================================================================

-- 1. Organisation Verification Requests & Audit Trail
CREATE TABLE IF NOT EXISTS public.organisation_verification_requests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  organization_type TEXT NOT NULL CHECK (organization_type IN ('academy', 'institution')),
  academy_id UUID REFERENCES public.academies(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE,
  submitted_by UUID REFERENCES public.user_profiles(id) NOT NULL,
  registration_doc_path TEXT, -- Private Supabase Storage path (never public URL)
  official_website TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (
    status IN ('submitted', 'under_review', 'approved', 'rejected', 'expired')
  ),
  reviewed_by UUID REFERENCES public.user_profiles(id),
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (organization_type = 'academy' AND academy_id IS NOT NULL AND institution_id IS NULL) OR
    (organization_type = 'institution' AND institution_id IS NOT NULL AND academy_id IS NULL)
  )
);

ALTER TABLE public.organisation_verification_requests ENABLE ROW LEVEL SECURITY;

-- 2. Institutional Assessment Programmes
CREATE TABLE IF NOT EXISTS public.institutional_assessment_programmes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  organization_type TEXT NOT NULL CHECK (organization_type IN ('academy', 'institution')),
  academy_id UUID REFERENCES public.academies(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  programme_type TEXT NOT NULL CHECK (programme_type IN (
    'school_assessment', 'college_assessment', 'academy_performance', 'selection', 'periodic'
  )),
  sport TEXT NOT NULL,
  scheduled_start DATE,
  scheduled_end DATE,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'archived')),
  created_by UUID REFERENCES public.user_profiles(id) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.institutional_assessment_programmes ENABLE ROW LEVEL SECURITY;

-- 3. Protected Partnership Enquiries (insert-only for public/auth; read restricted to platform admins)
CREATE TABLE IF NOT EXISTS public.partnership_enquiries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  organisation_name TEXT NOT NULL,
  category TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  official_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  objective TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.partnership_enquiries ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- ROLLBACK PLAN:
--   DROP TABLE IF EXISTS public.partnership_enquiries;
--   DROP TABLE IF EXISTS public.institutional_assessment_programmes;
--   DROP TABLE IF EXISTS public.organisation_verification_requests;
-- ==============================================================================
