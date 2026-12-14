CREATE OR REPLACE FUNCTION public.admin_deposits(_page integer DEFAULT 1,_query text DEFAULT '',_status text DEFAULT 'all') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT d.id,d.user_id,d.amount,d.currency,d.payment_method,d.transaction_hash,d.status,d.admin_reason,d.submitted_at,d.reviewed_at,coalesce(p.username,'') AS username,u.email
    FROM public.deposits d LEFT JOIN auth.users u ON u.id=d.user_id LEFT JOIN public.profiles p ON p.id=d.user_id
    WHERE (_status='all' OR d.status::text=_status) AND (_query='' OR d.id::text=left(_query,100) OR d.transaction_hash ILIKE '%'||left(_query,100)||'%' OR coalesce(u.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(p.username,'') ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY submitted_at DESC,id LIMIT 10 OFFSET(greatest(1,least(_page,100000))-1)*10)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.admin_withdrawals(_page integer DEFAULT 1,_query text DEFAULT '',_status text DEFAULT 'all') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT w.id,w.user_id,w.amount,w.currency,w.payment_method,w.wallet_address,w.status,w.admin_reason,w.payment_reference,w.submitted_at,w.reviewed_at,w.processed_at,w.completed_at,coalesce(p.username,'') AS username,u.email
    FROM public.withdrawals w LEFT JOIN auth.users u ON u.id=w.user_id LEFT JOIN public.profiles p ON p.id=w.user_id
    WHERE (_status='all' OR w.status::text=_status) AND (_query='' OR w.id::text=left(_query,100) OR coalesce(u.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(p.username,'') ILIKE '%'||left(_query,100)||'%' OR w.wallet_address ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY submitted_at DESC,id LIMIT 10 OFFSET(greatest(1,least(_page,100000))-1)*10)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.admin_transactions(_page integer DEFAULT 1,_query text DEFAULT '',_kind text DEFAULT 'all',_status text DEFAULT 'all',_from text DEFAULT '',_to text DEFAULT '',_minimum numeric DEFAULT NULL,_maximum numeric DEFAULT NULL,_limit integer DEFAULT 10) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT t.id,t.user_id,t.kind,t.direction,t.amount,t.currency,t.status,t.reference_id,t.reference_label,t.created_at,coalesce(p.username,'') AS username,u.email
    FROM public.financial_transactions t LEFT JOIN auth.users u ON u.id=t.user_id LEFT JOIN public.profiles p ON p.id=t.user_id
    WHERE (_kind='all' OR t.kind::text=_kind) AND (_status='all' OR t.status::text=_status)
      AND (_from='' OR t.created_at>=_from::timestamptz) AND (_to='' OR t.created_at<(_to::date+interval '1 day'))
      AND (_minimum IS NULL OR t.amount>=_minimum) AND (_maximum IS NULL OR t.amount>=0 AND t.amount<=_maximum)
      AND (_query='' OR t.id::text=left(_query,100) OR t.user_id::text=left(_query,100) OR t.reference_label ILIKE '%'||left(_query,100)||'%' OR coalesce(u.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(p.username,'') ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY created_at DESC,id LIMIT least(10000,greatest(1,_limit)) OFFSET CASE WHEN _limit=10 THEN (greatest(1,least(_page,100000))-1)*10 ELSE 0 END)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.admin_referrals(_page integer DEFAULT 1,_query text DEFAULT '',_status text DEFAULT 'all',_commission text DEFAULT 'all') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT (public.is_account_admin() OR public.has_role(auth.uid(),'support_manager')) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT r.id,r.referrer_id,r.referred_user_id,r.status,r.registered_at,r.commission_amount,r.commission_status,
      coalesce(rp.username,'') AS referrer_username,ru.email AS referrer_email,rp.referral_code AS referrer_code,
      coalesce(dp.username,'') AS referred_username,du.email AS referred_email,dp.referral_code AS referred_code
    FROM public.referrals r
    LEFT JOIN auth.users ru ON ru.id=r.referrer_id LEFT JOIN auth.users du ON du.id=r.referred_user_id
    LEFT JOIN public.profiles rp ON rp.id=r.referrer_id LEFT JOIN public.profiles dp ON dp.id=r.referred_user_id
    WHERE (_status='all' OR r.status::text=_status) AND (_commission='all' OR r.commission_status::text=_commission)
      AND (_query='' OR r.id::text=left(_query,100) OR coalesce(ru.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(du.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(rp.username,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(dp.username,'') ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY registered_at DESC,id LIMIT 10 OFFSET(greatest(1,least(_page,100000))-1)*10)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.admin_support_tickets(_page integer DEFAULT 1,_query text DEFAULT '',_status text DEFAULT 'all') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT public.is_support_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT t.id,t.user_id,t.subject,t.description,t.status,t.assigned_to,t.created_at,t.last_reply_at,t.closed_at,coalesce(p.username,'') AS username,u.email,coalesce(ap.username,'') AS assigned_username
    FROM public.support_tickets t LEFT JOIN auth.users u ON u.id=t.user_id LEFT JOIN public.profiles p ON p.id=t.user_id LEFT JOIN public.profiles ap ON ap.id=t.assigned_to
    WHERE (_status='all' OR t.status::text=_status) AND (_query='' OR t.id::text=left(_query,100) OR t.subject ILIKE '%'||left(_query,100)||'%' OR coalesce(u.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(p.username,'') ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY created_at DESC,id LIMIT 10 OFFSET(greatest(1,least(_page,100000))-1)*10)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.admin_support_conversation(_ticket_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE ticket jsonb; messages jsonb; BEGIN
  IF NOT public.is_support_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT to_jsonb(x) INTO ticket FROM (SELECT t.id,t.user_id,t.subject,t.description,t.status,t.assigned_to,t.created_at,t.last_reply_at,t.closed_at,coalesce(p.username,'') AS username,u.email,coalesce(ap.username,'') AS assigned_username FROM public.support_tickets t LEFT JOIN auth.users u ON u.id=t.user_id LEFT JOIN public.profiles p ON p.id=t.user_id LEFT JOIN public.profiles ap ON ap.id=t.assigned_to WHERE t.id=_ticket_id) x;
  IF ticket IS NULL THEN RAISE EXCEPTION 'Ticket not found'; END IF;
  SELECT coalesce(jsonb_agg(x ORDER BY x.created_at ASC),'[]'::jsonb) INTO messages FROM (SELECT m.id,m.author_id,m.author_role,m.body,m.created_at,coalesce(p.username,'') AS author_username FROM public.support_messages m LEFT JOIN public.profiles p ON p.id=m.author_id WHERE m.ticket_id=_ticket_id) x;
  RETURN jsonb_build_object('ticket',ticket,'messages',messages);
END $$;