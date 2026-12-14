CREATE TYPE public.account_status AS ENUM ('active','suspended');
ALTER TABLE public.profiles ADD COLUMN status public.account_status NOT NULL DEFAULT 'active';
CREATE TABLE public.account_balances (
  user_id uuid NOT NULL,
  currency text NOT NULL CHECK (currency ~ '^[A-Z0-9]{2,10}$'),
  available numeric(36,18) NOT NULL DEFAULT 0 CHECK (available >= 0),
  locked numeric(36,18) NOT NULL DEFAULT 0 CHECK (locked >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,currency)
);
GRANT SELECT ON public.account_balances TO authenticated;
GRANT ALL ON public.account_balances TO service_role;
ALTER TABLE public.account_balances ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own balances" ON public.account_balances FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
CREATE INDEX account_balances_user_idx ON public.account_balances(user_id);
CREATE FUNCTION public.is_account_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.has_role((select auth.uid()),'super_admin') OR public.has_role((select auth.uid()),'admin') $$;
REVOKE ALL ON FUNCTION public.is_account_admin() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_account_admin() TO authenticated,service_role;
CREATE FUNCTION public.admin_user_directory(_page integer DEFAULT 1,_query text DEFAULT '',_status text DEFAULT 'all',_sort text DEFAULT 'newest') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT (public.is_account_admin() OR public.has_role(auth.uid(),'support_manager')) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT u.id,u.email,coalesce(p.username,'') AS username,coalesce(p.status,'active'::public.account_status) AS status,u.created_at,u.last_sign_in_at,
      (SELECT coalesce(jsonb_agg(role),'[]'::jsonb) FROM public.user_roles WHERE user_id=u.id) AS roles,
      (SELECT coalesce(jsonb_agg(jsonb_build_object('currency',b.currency,'available',b.available,'locked',b.locked) ORDER BY b.currency),'[]'::jsonb) FROM public.account_balances b WHERE b.user_id=u.id) AS balances
    FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id
    WHERE (_status='all' OR coalesce(p.status,'active'::public.account_status)::text=_status)
      AND (_query='' OR coalesce(u.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(p.username,'') ILIKE '%'||left(_query,100)||'%' OR u.id::text=left(_query,100))
  ), paged AS (SELECT * FROM matching ORDER BY CASE WHEN _sort='name' THEN username END ASC,CASE WHEN _sort='oldest' THEN created_at END ASC,created_at DESC,id LIMIT 10 OFFSET (greatest(1,least(_page,100000))-1)*10)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result;
  RETURN result;
END $$;
CREATE FUNCTION public.admin_user_details(_user_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT (public.is_account_admin() OR public.has_role(auth.uid(),'support_manager')) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT jsonb_build_object(
    'id',u.id,'email',u.email,'username',coalesce(p.username,''),'status',coalesce(p.status,'active'::public.account_status),'created_at',u.created_at,'last_sign_in_at',u.last_sign_in_at,
    'roles',(SELECT coalesce(jsonb_agg(role),'[]'::jsonb) FROM public.user_roles WHERE user_id=u.id),
    'balances',(SELECT coalesce(jsonb_agg(jsonb_build_object('currency',b.currency,'available',b.available,'locked',b.locked,'updated_at',b.updated_at) ORDER BY b.currency),'[]'::jsonb) FROM public.account_balances b WHERE b.user_id=u.id),
    'deposits','[]'::jsonb,'withdrawals','[]'::jsonb,'transactions','[]'::jsonb,'referrals','[]'::jsonb,'investmentRecordsAvailable',false
  ) INTO result FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id WHERE u.id=_user_id;
  IF result IS NULL THEN RAISE EXCEPTION 'Account not found'; END IF;
  RETURN result;
END $$;
CREATE FUNCTION public.admin_assert_account_action(_user_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE current_status public.account_status; BEGIN
  IF NOT public.is_account_admin() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _user_id=auth.uid() THEN RAISE EXCEPTION 'You cannot change or delete your own account here'; END IF;
  IF EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id) THEN RAISE EXCEPTION 'Staff accounts cannot be changed or deleted here'; END IF;
  SELECT coalesce(p.status,'active'::public.account_status) INTO current_status FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id WHERE u.id=_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Account not found'; END IF;
  RETURN jsonb_build_object('id',_user_id,'status',current_status);
END $$;
CREATE FUNCTION public.admin_update_profile(_user_id uuid,_username text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
  IF NOT public.is_account_admin() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _username !~ '^[A-Za-z0-9_-]{3,30}$' THEN RAISE EXCEPTION 'Username must be 3–30 letters, numbers, underscores or hyphens'; END IF;
  UPDATE public.profiles SET username=_username WHERE id=_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.profile_updated',_user_id::text);
END $$;
CREATE FUNCTION public.admin_set_account_status(_user_id uuid,_status public.account_status) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
  PERFORM public.admin_assert_account_action(_user_id);
  UPDATE public.profiles SET status=_status WHERE id=_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.account_'||_status::text,_user_id::text);
END $$;
REVOKE ALL ON FUNCTION public.admin_user_directory(integer,text,text,text),public.admin_user_details(uuid),public.admin_assert_account_action(uuid),public.admin_update_profile(uuid,text),public.admin_set_account_status(uuid,public.account_status) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_user_directory(integer,text,text,text),public.admin_user_details(uuid),public.admin_assert_account_action(uuid),public.admin_update_profile(uuid,text),public.admin_set_account_status(uuid,public.account_status) TO authenticated,service_role;
COMMENT ON COLUMN public.profiles.status IS 'Administrative account status; separate from authentication credentials and roles.';