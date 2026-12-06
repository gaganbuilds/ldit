-- LearnDepth Innovation & Technology Fellowship (LITF)
-- P03 Migration: Additional application fields, atomic application number sequence,
-- and case-insensitive email uniqueness for duplicate submission protection.

-- 1. Add missing columns to public.applications
ALTER TABLE public.applications
  ADD COLUMN IF NOT EXISTS current_year_of_study TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tools_used TEXT,
  ADD COLUMN IF NOT EXISTS learning_goals TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS availability_start TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS declaration_accepted BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Atomic sequence and generator function for LITF-YYYY-XXXX
CREATE SEQUENCE IF NOT EXISTS public.litf_application_seq
  START WITH 1
  INCREMENT BY 1
  NO MAXVALUE
  CACHE 1;

CREATE OR REPLACE FUNCTION public.next_application_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  seq_val BIGINT;
  current_year TEXT;
BEGIN
  seq_val := nextval('public.litf_application_seq');
  current_year := to_char(now() AT TIME ZONE 'UTC', 'YYYY');
  RETURN 'LITF-' || current_year || '-' || lpad(seq_val::TEXT, 4, '0');
END;
$$;

ALTER TABLE public.applications
  ALTER COLUMN application_number SET DEFAULT public.next_application_number();

-- 3. Enforce unique email (case-insensitive) to prevent duplicate submissions
DROP INDEX IF EXISTS public.idx_applications_email;
CREATE UNIQUE INDEX IF NOT EXISTS uq_applications_lower_email
  ON public.applications (lower(email));
