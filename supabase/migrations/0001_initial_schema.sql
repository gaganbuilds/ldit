-- LearnDepth Innovation & Technology Fellowship (LITF)
-- Initial Database Schema & Row Level Security Policies

-- Enable pgcrypto if not already enabled for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 1. Trigger helper for updated_at
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 2. Tables
-- ============================================================================

-- Admin profiles linked to Supabase Auth users
CREATE TABLE public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) > 0),
  role TEXT NOT NULL CHECK (role IN ('ADMIN', 'SUPER_ADMIN')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fellowship applications
CREATE TABLE public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_number TEXT NOT NULL UNIQUE CHECK (char_length(trim(application_number)) > 0),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) > 0),
  email TEXT NOT NULL CHECK (char_length(trim(email)) > 3),
  phone TEXT NOT NULL CHECK (char_length(trim(phone)) >= 7),
  city TEXT NOT NULL CHECK (char_length(trim(city)) > 0),
  state TEXT NOT NULL CHECK (char_length(trim(state)) > 0),
  college_name TEXT NOT NULL CHECK (char_length(trim(college_name)) > 0),
  degree TEXT NOT NULL CHECK (char_length(trim(degree)) > 0),
  branch TEXT NOT NULL CHECK (char_length(trim(branch)) > 0),
  graduation_year INTEGER NOT NULL CHECK (graduation_year BETWEEN 1990 AND 2100),
  linkedin_url TEXT,
  github_url TEXT,
  portfolio_url TEXT,
  preferred_domain TEXT NOT NULL CHECK (char_length(trim(preferred_domain)) > 0),
  secondary_domain TEXT,
  skills TEXT[] NOT NULL DEFAULT '{}',
  experience TEXT NOT NULL,
  motivation TEXT NOT NULL,
  weekly_availability INTEGER NOT NULL CHECK (weekly_availability BETWEEN 1 AND 168),
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (
    status IN (
      'NEW',
      'UNDER_REVIEW',
      'SHORTLISTED',
      'INTERVIEW_SCHEDULED',
      'ACCEPTED',
      'REJECTED',
      'WITHDRAWN'
    )
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Reviewer evaluations for applications
CREATE TABLE public.application_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.admin_profiles(id) ON DELETE RESTRICT,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_application_reviewer UNIQUE (application_id, reviewer_id)
);

-- Audit log of status transitions and remarks
CREATE TABLE public.application_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  changed_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  old_status TEXT CHECK (
    old_status IS NULL OR old_status IN (
      'NEW',
      'UNDER_REVIEW',
      'SHORTLISTED',
      'INTERVIEW_SCHEDULED',
      'ACCEPTED',
      'REJECTED',
      'WITHDRAWN'
    )
  ),
  new_status TEXT NOT NULL CHECK (
    new_status IN (
      'NEW',
      'UNDER_REVIEW',
      'SHORTLISTED',
      'INTERVIEW_SCHEDULED',
      'ACCEPTED',
      'REJECTED',
      'WITHDRAWN'
    )
  ),
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. Indexes
-- ============================================================================
CREATE INDEX idx_applications_email ON public.applications (lower(email));
CREATE INDEX idx_applications_status ON public.applications (status);
CREATE INDEX idx_applications_preferred_domain ON public.applications (preferred_domain);
CREATE INDEX idx_applications_created_at ON public.applications (created_at DESC);

CREATE INDEX idx_application_reviews_application_id ON public.application_reviews (application_id);
CREATE INDEX idx_application_reviews_reviewer_id ON public.application_reviews (reviewer_id);

CREATE INDEX idx_application_events_application_id ON public.application_events (application_id);
CREATE INDEX idx_application_events_created_at ON public.application_events (created_at DESC);

-- ============================================================================
-- 4. Updated-at Triggers
-- ============================================================================
CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_application_reviews_updated_at
  BEFORE UPDATE ON public.application_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 5. Row Level Security (RLS)
-- ============================================================================
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_events ENABLE ROW LEVEL SECURITY;

-- Helper functions evaluated with definer privileges to avoid recursive RLS lookups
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
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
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
      AND role = 'SUPER_ADMIN'
  );
$$;

-- admin_profiles policies
CREATE POLICY "Admins can view own profile and super admins can view all"
  ON public.admin_profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Super admins can insert admin profiles"
  ON public.admin_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admins can update admin profiles"
  ON public.admin_profiles
  FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admins can delete admin profiles"
  ON public.admin_profiles
  FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- applications policies
-- Public submissions are handled via trusted server-side route using service_role.
-- Anonymous users have zero direct read/write access.
CREATE POLICY "Authenticated admins can view applications"
  ON public.applications
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Authenticated admins can update applications"
  ON public.applications
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Super admins can delete applications"
  ON public.applications
  FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- application_reviews policies
CREATE POLICY "Authenticated admins can view reviews"
  ON public.application_reviews
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Authenticated admins can create their own reviews"
  ON public.application_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin() AND reviewer_id = auth.uid());

CREATE POLICY "Reviewers or super admins can update reviews"
  ON public.application_reviews
  FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND (reviewer_id = auth.uid() OR public.is_super_admin()))
  WITH CHECK (public.is_admin() AND (reviewer_id = auth.uid() OR public.is_super_admin()));

CREATE POLICY "Reviewers or super admins can delete reviews"
  ON public.application_reviews
  FOR DELETE
  TO authenticated
  USING (public.is_admin() AND (reviewer_id = auth.uid() OR public.is_super_admin()));

-- application_events policies (append-only audit trail for admins)
CREATE POLICY "Authenticated admins can view application events"
  ON public.application_events
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Authenticated admins can insert application events"
  ON public.application_events
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin() AND (changed_by IS NULL OR changed_by = auth.uid()));
