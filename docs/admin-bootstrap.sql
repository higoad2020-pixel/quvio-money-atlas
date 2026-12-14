-- MANUAL ONLY: run in a privileged Lovable Cloud SQL session after the
-- selected owner has created a normal Quvio account. Never run from the browser.
-- This is deliberately not part of the automatic migration history.
BEGIN;
DO $$
DECLARE owner_id uuid;
BEGIN
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'super_admin') THEN
    RAISE EXCEPTION 'A super administrator already exists. Stop and review existing staff.';
  END IF;
  SELECT id INTO owner_id FROM auth.users WHERE lower(email) = 'higoad2020@gmail.com';
  IF owner_id IS NULL THEN
    RAISE EXCEPTION 'Create the higoad2020@gmail.com Quvio account before running this setup.';
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (owner_id, 'super_admin');
  INSERT INTO public.admin_audit_logs (actor_id, action, target)
  VALUES (owner_id, 'admin.first_super_admin_assigned', 'manual privileged bootstrap');
END $$;
COMMIT;
