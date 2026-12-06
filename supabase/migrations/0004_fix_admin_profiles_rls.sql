-- LearnDepth Innovation & Technology Fellowship (LITF)
-- Fix: Ensure authenticated users can always read their own admin_profiles row
-- directly via (id = auth.uid()) and grant explicit EXECUTE on RLS helpers.

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON public.admin_profiles TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

DROP POLICY IF EXISTS "Authenticated admins can view admin profiles"
  ON public.admin_profiles;
DROP POLICY IF EXISTS "Admins can view own profile and super admins can view all"
  ON public.admin_profiles;

CREATE POLICY "Authenticated admins can view admin profiles"
  ON public.admin_profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());
