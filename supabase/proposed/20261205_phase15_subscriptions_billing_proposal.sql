-- ==============================================================================
-- PRATIBHASCAN — PHASE 15 PROPOSED BILLING & SUBSCRIPTIONS MIGRATION
-- (NOT APPLIED — REQUIRES EXPLICIT OWNER APPROVAL)
-- Security Rule: Clients may SELECT their own subscription; only server-side
-- service_role / verified webhook Edge Functions may INSERT or UPDATE status.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  user_category TEXT NOT NULL CHECK (user_category IN ('athlete', 'academy', 'institution')),
  billing_interval TEXT NOT NULL CHECK (billing_interval IN ('free', 'monthly', 'annual', 'custom')),
  price_paise INTEGER NOT NULL DEFAULT 0 CHECK (price_paise >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  usage_limits JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "plans_select_authenticated"
  ON public.subscription_plans FOR SELECT
  TO authenticated
  USING (is_active = TRUE);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  plan_id TEXT REFERENCES public.subscription_plans(id) NOT NULL,
  owner_type TEXT NOT NULL CHECK (owner_type IN ('athlete', 'academy', 'institution')),
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  academy_id UUID REFERENCES public.academies(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'free' CHECK (
    status IN ('free', 'trial', 'active', 'past_due', 'cancelled', 'expired')
  ),
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  renews_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Read-only for owner / org administrator; NO client INSERT/UPDATE policies (prevents plan tampering)
CREATE POLICY "subscriptions_select_owner"
  ON public.subscriptions FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    academy_id IN (SELECT id FROM public.academies WHERE owner_id = auth.uid()) OR
    institution_id IN (SELECT id FROM public.institutions WHERE owner_id = auth.uid())
  );

CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE CASCADE NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('razorpay', 'cashfree')),
  provider_event_id TEXT NOT NULL UNIQUE, -- Idempotency key for webhook deduplication
  provider_payment_id TEXT,
  amount_paise INTEGER NOT NULL CHECK (amount_paise >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL CHECK (status IN ('created', 'captured', 'failed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "transactions_select_subscription_owner"
  ON public.payment_transactions FOR SELECT
  TO authenticated
  USING (
    subscription_id IN (
      SELECT id FROM public.subscriptions WHERE
        user_id = auth.uid() OR
        academy_id IN (SELECT id FROM public.academies WHERE owner_id = auth.uid()) OR
        institution_id IN (SELECT id FROM public.institutions WHERE owner_id = auth.uid())
    )
  );

-- ==============================================================================
-- ROLLBACK PLAN:
--   DROP TABLE IF EXISTS public.payment_transactions;
--   DROP TABLE IF EXISTS public.subscriptions;
--   DROP TABLE IF EXISTS public.subscription_plans;
-- ==============================================================================
