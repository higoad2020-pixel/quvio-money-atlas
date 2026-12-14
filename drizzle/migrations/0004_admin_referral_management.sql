ALTER TABLE public.profiles ADD COLUMN referral_code text;
CREATE UNIQUE INDEX profiles_referral_code_idx ON public.profiles(referral_code) WHERE referral_code IS NOT NULL;
UPDATE public.profiles SET referral_code=upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)) WHERE referral_code IS NULL;
CREATE TYPE public.referral_status AS ENUM ('active','inactive');
CREATE TYPE public.referral_commission_status AS ENUM ('none','pending','paid');
CREATE TABLE public.referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), referrer_id uuid NOT NULL, referred_user_id uuid NOT NULL UNIQUE,
  status public.referral_status NOT NULL DEFAULT 'active', registered_at timestamptz NOT NULL DEFAULT now(),
  commission_amount numeric(36,18) NOT NULL DEFAULT 0 CHECK(commission_amount>=0), commission_status public.referral_commission_status NOT NULL DEFAULT 'none',
  CHECK(referrer_id<>referred_user_id), CHECK((commission_status='none' AND commission_amount=0) OR commission_status<>'none')
);
GRANT SELECT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own referral relationships" ON public.referrals FOR SELECT TO authenticated USING(referrer_id=(select auth.uid()) OR referred_user_id=(select auth.uid()));
CREATE INDEX referrals_referrer_date_idx ON public.referrals(referrer_id,registered_at DESC);
CREATE INDEX referrals_referred_idx ON public.referrals(referred_user_id);
CREATE INDEX referrals_status_date_idx ON public.referrals(status,registered_at DESC);
CREATE OR REPLACE FUNCTION public.create_account_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE code text; sponsor uuid; BEGIN
  LOOP code:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)); EXIT WHEN NOT EXISTS(SELECT 1 FROM public.profiles WHERE referral_code=code); END LOOP;
  INSERT INTO public.profiles(id,username,referral_code) VALUES(NEW.id,coalesce(NEW.raw_user_meta_data->>'username',''),code);
  IF nullif(trim(NEW.raw_user_meta_data->>'referral_code'),'') IS NOT NULL THEN
    SELECT id INTO sponsor FROM public.profiles WHERE referral_code=upper(trim(NEW.raw_user_meta_data->>'referral_code')) AND id<>NEW.id;
    IF sponsor IS NOT NULL THEN INSERT INTO public.referrals(referrer_id,referred_user_id) VALUES(sponsor,NEW.id); END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE FUNCTION public.admin_referrals(_page integer DEFAULT 1,_query text DEFAULT '',_status text DEFAULT 'all',_commission text DEFAULT 'all') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT (public.is_account_admin() OR public.has_role(auth.uid(),'support_manager')) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT r.id,r.referrer_id,r.referred_user_id,r.status,r.registered_at,r.commission_amount,r.commission_status,
      coalesce(rp.username,'') AS referrer_username,ru.email AS referrer_email,rp.referral_code AS referrer_code,
      coalesce(dp.username,'') AS referred_username,du.email AS referred_email,dp.referral_code AS referred_code
    FROM public.referrals r
    JOIN auth.users ru ON ru.id=r.referrer_id JOIN auth.users du ON du.id=r.referred_user_id
    LEFT JOIN public.profiles rp ON rp.id=r.referrer_id LEFT JOIN public.profiles dp ON dp.id=r.referred_user_id
    WHERE (_status='all' OR r.status::text=_status) AND (_commission='all' OR r.commission_status::text=_commission)
      AND (_query='' OR r.id::text=left(_query,100) OR coalesce(ru.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(du.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(rp.username,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(dp.username,'') ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY registered_at DESC,id LIMIT 10 OFFSET(greatest(1,least(_page,100000))-1)*10)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
END $$;
CREATE FUNCTION public.admin_referral_stats() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ BEGIN
  IF NOT (public.is_account_admin() OR public.has_role(auth.uid(),'support_manager')) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  RETURN jsonb_build_object(
    'totalReferrals',(SELECT count(*) FROM public.referrals),
    'referralRegistrations',(SELECT count(*) FROM public.referrals WHERE registered_at>=now()-interval '30 days'),
    'activeReferrals',(SELECT count(*) FROM public.referrals WHERE status='active'),
    'commissionTracked',(SELECT EXISTS(SELECT 1 FROM public.referrals WHERE commission_status<>'none')),
    'commissionTotal',(SELECT coalesce(sum(commission_amount),0) FROM public.referrals WHERE commission_status<>'none'),
    'pendingCommissionTotal',(SELECT coalesce(sum(commission_amount),0) FROM public.referrals WHERE commission_status='pending')
  );
END $$;
CREATE OR REPLACE FUNCTION public.admin_user_details(_user_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT (public.is_account_admin() OR public.has_role(auth.uid(),'support_manager')) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT jsonb_build_object(
    'id',u.id,'email',u.email,'username',coalesce(p.username,''),'status',coalesce(p.status,'active'::public.account_status),'created_at',u.created_at,'last_sign_in_at',u.last_sign_in_at,
    'roles',(SELECT coalesce(jsonb_agg(role),'[]'::jsonb) FROM public.user_roles WHERE user_id=u.id),
    'balances',(SELECT coalesce(jsonb_agg(jsonb_build_object('currency',b.currency,'available',b.available,'locked',b.locked,'updated_at',b.updated_at) ORDER BY b.currency),'[]'::jsonb) FROM public.account_balances b WHERE b.user_id=u.id),
    'deposits',(SELECT coalesce(jsonb_agg(x ORDER BY x.submitted_at DESC),'[]'::jsonb) FROM (SELECT d.id,d.amount,d.currency,d.status,d.submitted_at FROM public.deposits d WHERE d.user_id=u.id LIMIT 50) x),
    'withdrawals',(SELECT coalesce(jsonb_agg(x ORDER BY x.submitted_at DESC),'[]'::jsonb) FROM (SELECT w.id,w.amount,w.currency,w.status,w.submitted_at FROM public.withdrawals w WHERE w.user_id=u.id LIMIT 50) x),
    'transactions',(SELECT coalesce(jsonb_agg(x ORDER BY x.created_at DESC),'[]'::jsonb) FROM (SELECT t.id,t.kind,t.amount,t.currency,t.status,t.created_at FROM public.financial_transactions t WHERE t.user_id=u.id LIMIT 50) x),
    'referrals',(SELECT coalesce(jsonb_agg(x ORDER BY x.registered_at DESC),'[]'::jsonb) FROM (SELECT r.id,r.referrer_id,r.referred_user_id,r.status,r.registered_at,r.commission_amount,r.commission_status,coalesce(rp.username,'') AS referrer_username,coalesce(dp.username,'') AS referred_username FROM public.referrals r LEFT JOIN public.profiles rp ON rp.id=r.referrer_id LEFT JOIN public.profiles dp ON dp.id=r.referred_user_id WHERE r.referrer_id=u.id OR r.referred_user_id=u.id LIMIT 50) x),
    'investmentRecordsAvailable',false
  ) INTO result FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id WHERE u.id=_user_id;
  IF result IS NULL THEN RAISE EXCEPTION 'Account not found'; END IF; RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.admin_referrals(integer,text,text,text),public.admin_referral_stats() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_referrals(integer,text,text,text),public.admin_referral_stats() TO authenticated,service_role;