-- Make the site owner able to edit/delete projects in the admin dashboard.
-- The UI already has the edit/delete buttons (gated by RBAC); the blocker was
-- that the owner's account had no user_roles row, so RLS blocked the writes.
-- This migration grants the owner admin and lets the owner (matched by email)
-- write to content tables directly via RLS, independent of the roles table.

-- 1) Helper: is the current auth user the site owner?
CREATE OR REPLACE FUNCTION public.is_site_owner()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = auth.uid()
      AND lower(email) = lower('gyanvincent111222@gmail.com')
  )
$$;

GRANT EXECUTE ON FUNCTION public.is_site_owner() TO anon, authenticated;

-- 2) Idempotently grant the owner an admin role row (so has_role() also passes).
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE lower(email) = lower('gyanvincent111222@gmail.com')
ON CONFLICT DO NOTHING;

-- 3) Replace the admin-only write policies on the content tables with
--    owner-OR-admin policies. Any existing "Admin writes%" policy on each
--    table is dropped first so names can't collide.
DO $$
DECLARE
  t text;
  pol text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles','skills','projects','certificates','testimonials',
    'blog_posts','education','services','site_settings'
  ] LOOP
    FOR pol IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = t AND policyname LIKE 'Admin writes%'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %1$L ON public.%2$I;', pol, t);
    END LOOP;
    EXECUTE format(
      'CREATE POLICY %1$L ON public.%2$I FOR ALL TO authenticated
       USING (public.is_site_owner() OR public.has_role(auth.uid(), ''admin''))
       WITH CHECK (public.is_site_owner() OR public.has_role(auth.uid(), ''admin''));',
      'Admin writes ' || t, t
    );
  END LOOP;
END $$;
