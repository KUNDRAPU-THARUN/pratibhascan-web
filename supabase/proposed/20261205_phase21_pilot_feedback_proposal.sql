-- =============================================================================
-- PRATIBHASCAN — PHASE 21 PROPOSED SCHEMA (REQUIRES OWNER APPROVAL BEFORE APPLYING)
-- =============================================================================
-- Purpose: Privacy-conscious pilot feedback storage (zero unnecessary PII)
-- and controlled AI validation trial logging for authorised evaluators.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.pilot_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  role_context TEXT NOT NULL CHECK (role_context IN ('athlete', 'academy', 'institution', 'public')),
  category TEXT NOT NULL,
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 10 AND 1000),
  device_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.pilot_feedback ENABLE ROW LEVEL SECURITY;

-- Authenticated users can submit feedback and read only their own submissions
CREATE POLICY "pilot_feedback_owner_insert"
  ON public.pilot_feedback
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());

CREATE POLICY "pilot_feedback_owner_select"
  ON public.pilot_feedback
  FOR SELECT
  USING (auth.uid() = user_id);

-- =============================================================================
-- ROLLBACK SQL
-- =============================================================================
-- DROP TABLE IF EXISTS public.pilot_feedback;
