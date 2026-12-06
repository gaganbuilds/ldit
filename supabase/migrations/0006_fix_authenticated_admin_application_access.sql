-- LearnDepth Innovation & Technology Fellowship (LITF)
-- Migration 0006: Ensure authenticated admins have required PostgreSQL table
-- privileges and safe RLS policies for applications, reviews, and events.

-- 1. Schema and helper function permissions
GRANT USAGE ON SCHEMA public TO authenticated;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND role IN ('ADMIN', 'SUPER_ADMIN')
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- 2. Lock down anonymous access on applications, reviews, and events
REVOKE ALL ON TABLE public.applications FROM anon;
REVOKE ALL ON TABLE public.application_reviews FROM anon;
REVOKE ALL ON TABLE public.application_events FROM anon;

-- 3. Grant table privileges required by the authenticated admin workflow
-- (Row Level Security enforces ADMIN / SUPER_ADMIN authorization per row)
GRANT SELECT, UPDATE ON TABLE public.applications TO authenticated;
GRANT SELECT, INSERT ON TABLE public.application_reviews TO authenticated;
GRANT SELECT, INSERT ON TABLE public.application_events TO authenticated;

-- 4. Ensure RLS remains enabled on all admin-managed tables
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_events ENABLE ROW LEVEL SECURITY;

-- 5. Recreate SELECT policy on public.applications idempotently
DROP POLICY IF EXISTS "Authenticated admins can view applications"
  ON public.applications;

CREATE POLICY "Authenticated admins can view applications"
  ON public.applications
  FOR SELECT
  TO authenticated
  USING (public.is_admin());
