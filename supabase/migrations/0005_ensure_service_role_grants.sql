-- LearnDepth Innovation & Technology Fellowship (LITF)
-- Ensure service_role has explicit permissions on applications, sequence, and
-- application-number generator function (idempotent).

GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.applications TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.litf_application_seq TO service_role;
GRANT EXECUTE ON FUNCTION public.next_application_number() TO service_role;
