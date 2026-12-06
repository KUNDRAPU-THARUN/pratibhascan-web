-- =============================================================================
-- PRATIBHASCAN — PHASE 23 PROPOSED SCHEMA (REQUIRES OWNER APPROVAL BEFORE APPLYING)
-- =============================================================================
-- Purpose: Private Athlete Vault document metadata and verifiable Digital
-- Certificates with strict owner-only Storage/RLS policies.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.athlete_vault_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id UUID NOT NULL REFERENCES public.athlete_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'identity_proof', 'medical_clearance', 'federation_id', 'assessment_certificate', 'competition_record'
  )),
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL CHECK (mime_type IN ('application/pdf', 'image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880),
  storage_path TEXT NOT NULL UNIQUE,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.athlete_vault_documents ENABLE ROW LEVEL SECURITY;

-- Strict owner-only access: private athlete documents are never publicly readable
CREATE POLICY "vault_docs_owner_all"
  ON public.athlete_vault_documents
  FOR ALL
  USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

CREATE TABLE IF NOT EXISTS public.digital_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_code TEXT NOT NULL UNIQUE,
  athlete_id UUID NOT NULL REFERENCES public.athlete_profiles(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.assessment_sessions(id) ON DELETE RESTRICT,
  issuing_organisation TEXT NOT NULL,
  verified_by TEXT NOT NULL,
  integrity_sha256 TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.digital_certificates ENABLE ROW LEVEL SECURITY;

-- Athletes can read their own certificates; no client self-issuance
CREATE POLICY "digital_certificates_athlete_read"
  ON public.digital_certificates
  FOR SELECT
  USING (auth.uid() = athlete_id);

-- =============================================================================
-- ROLLBACK SQL
-- =============================================================================
-- DROP TABLE IF EXISTS public.digital_certificates;
-- DROP TABLE IF EXISTS public.athlete_vault_documents;
