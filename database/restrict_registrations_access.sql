-- Keep applications private to the project team.
--
-- Run this once in the Supabase SQL Editor. It can be run again safely.
--
-- After it, applications can be read only from the Supabase dashboard or with
-- the service key. Visitors can still apply, through submit_registration().
-- No application is changed or deleted.

BEGIN;

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated users to view registrations" ON public.registrations;

-- Taking the table rights away also covers any other policy added by hand.
REVOKE SELECT, UPDATE, DELETE, TRUNCATE ON public.registrations FROM PUBLIC, anon, authenticated;

-- Postgres lets everyone run a new function unless told otherwise.
DO $$
BEGIN
    IF to_regprocedure('public.get_registration_stats()') IS NOT NULL THEN
        REVOKE EXECUTE ON FUNCTION public.get_registration_stats() FROM PUBLIC, anon, authenticated;
        GRANT EXECUTE ON FUNCTION public.get_registration_stats() TO service_role;
    END IF;
END;
$$;

COMMIT;

-- The result to expect: can_read, can_change and can_see_stats are false in both rows.
SELECT
    r.role,
    has_any_column_privilege(r.role, 'public.registrations', 'SELECT') AS can_read,
    has_any_column_privilege(r.role, 'public.registrations', 'UPDATE')
        OR has_table_privilege(r.role, 'public.registrations', 'DELETE') AS can_change,
    COALESCE(has_function_privilege(r.role, to_regprocedure('public.get_registration_stats()'), 'EXECUTE'), false) AS can_see_stats
FROM (VALUES ('anon'), ('authenticated')) AS r(role);
