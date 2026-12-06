-- LearnDepth Innovation & Technology Fellowship (LITF)
-- P05 Migration: Allow multiple reviews per admin over time and allow admins
-- to read reviewer/actor names from admin_profiles.

-- 1. Drop unique (application_id, reviewer_id) constraint so admins can add
-- multiple reviews over time for the same application.
ALTER TABLE public.application_reviews
  DROP CONSTRAINT IF EXISTS uq_application_reviewer;

-- 2. Allow all authenticated admins to read admin_profiles for reviewer and
-- audit-event attribution (writes remain restricted to SUPER_ADMIN).
DROP POLICY IF EXISTS "Admins can view own profile and super admins can view all"
  ON public.admin_profiles;

CREATE POLICY "Authenticated admins can view admin profiles"
  ON public.admin_profiles
  FOR SELECT
  TO authenticated
  USING (public.is_admin());
