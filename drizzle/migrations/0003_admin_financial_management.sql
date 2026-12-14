CREATE TYPE public.deposit_status AS ENUM ('pending','approved','rejected');
CREATE TYPE public.withdrawal_status AS ENUM ('pending','approved','processing','completed','rejected');
CREATE TYPE public.financial_transaction_kind AS ENUM ('deposit','withdrawal');
CREATE TYPE public.financial_transaction_status AS ENUM ('pending','completed','rejected');
CREATE TYPE public.transaction_direction AS ENUM ('credit','debit');
CREATE TABLE public.deposits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, amount numeric(36,18) NOT NULL CHECK(amount>0), currency text NOT NULL CHECK(currency~'^[A-Z0-9]{2,10}$'),
  payment_method text NOT NULL CHECK(length(payment_method) BETWEEN 2 AND 80), transaction_hash text NOT NULL CHECK(length(transaction_hash) BETWEEN 3 AND 255),
  status public.deposit_status NOT NULL DEFAULT 'pending', admin_reason text, submitted_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz, reviewed_by uuid,
  UNIQUE(payment_method,transaction_hash)
);
CREATE TABLE public.withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, amount numeric(36,18) NOT NULL CHECK(amount>0), currency text NOT NULL CHECK(currency~'^[A-Z0-9]{2,10}$'),
  wallet_address text NOT NULL CHECK(length(wallet_address) BETWEEN 3 AND 255), payment_method text NOT NULL CHECK(length(payment_method) BETWEEN 2 AND 80),
  status public.withdrawal_status NOT NULL DEFAULT 'pending', admin_reason text, payment_reference text, submitted_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz, reviewed_by uuid, processed_at timestamptz, completed_at timestamptz
);
CREATE TABLE public.financial_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, kind public.financial_transaction_kind NOT NULL, direction public.transaction_direction NOT NULL,
  amount numeric(36,18) NOT NULL CHECK(amount>0), currency text NOT NULL, status public.financial_transaction_status NOT NULL DEFAULT 'pending',
  reference_id uuid NOT NULL, reference_label text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(kind,reference_id)
);
GRANT SELECT ON public.deposits,public.withdrawals,public.financial_transactions TO authenticated;
GRANT ALL ON public.deposits,public.withdrawals,public.financial_transactions TO service_role;
ALTER TABLE public.deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own deposits" ON public.deposits FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE POLICY "Users read own withdrawals" ON public.withdrawals FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE POLICY "Users read own transactions" ON public.financial_transactions FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE INDEX deposits_user_date_idx ON public.deposits(user_id,submitted_at DESC);
CREATE INDEX deposits_status_date_idx ON public.deposits(status,submitted_at DESC);
CREATE INDEX withdrawals_user_date_idx ON public.withdrawals(user_id,submitted_at DESC);
CREATE INDEX withdrawals_status_date_idx ON public.withdrawals(status,submitted_at DESC);
CREATE INDEX financial_transactions_user_date_idx ON public.financial_transactions(user_id,created_at DESC);
CREATE INDEX financial_transactions_status_date_idx ON public.financial_transactions(status,created_at DESC);
CREATE INDEX financial_transactions_reference_idx ON public.financial_transactions(reference_id);
CREATE FUNCTION public.is_finance_staff() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.has_role((select auth.uid()),'super_admin') OR public.has_role((select auth.uid()),'admin') OR public.has_role((select auth.uid()),'finance_manager') $$;
REVOKE ALL ON FUNCTION public.is_finance_staff() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_finance_staff() TO authenticated,service_role;
CREATE FUNCTION public.prepare_new_deposit() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
  IF NEW.status<>'pending' OR NEW.reviewed_at IS NOT NULL OR NEW.reviewed_by IS NOT NULL THEN RAISE EXCEPTION 'New deposits must start pending'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER deposits_start_pending BEFORE INSERT ON public.deposits FOR EACH ROW EXECUTE FUNCTION public.prepare_new_deposit();
CREATE FUNCTION public.prepare_new_withdrawal() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
  IF NEW.status<>'pending' OR NEW.payment_reference IS NOT NULL OR NEW.completed_at IS NOT NULL THEN RAISE EXCEPTION 'New withdrawals must start pending without payment confirmation'; END IF;
  INSERT INTO public.account_balances(user_id,currency) VALUES(NEW.user_id,NEW.currency) ON CONFLICT(user_id,currency) DO NOTHING;
  UPDATE public.account_balances SET available=available-NEW.amount,locked=locked+NEW.amount,updated_at=now() WHERE user_id=NEW.user_id AND currency=NEW.currency AND available>=NEW.amount;
  IF NOT FOUND THEN RAISE EXCEPTION 'Insufficient available balance'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER withdrawals_lock_funds BEFORE INSERT ON public.withdrawals FOR EACH ROW EXECUTE FUNCTION public.prepare_new_withdrawal();
CREATE FUNCTION public.record_financial_transaction() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
  IF TG_TABLE_NAME='deposits' THEN
    INSERT INTO public.financial_transactions(user_id,kind,direction,amount,currency,reference_id,reference_label,created_at) VALUES(NEW.user_id,'deposit','credit',NEW.amount,NEW.currency,NEW.id,NEW.transaction_hash,NEW.submitted_at);
  ELSE
    INSERT INTO public.financial_transactions(user_id,kind,direction,amount,currency,reference_id,reference_label,created_at) VALUES(NEW.user_id,'withdrawal','debit',NEW.amount,NEW.currency,NEW.id,NEW.wallet_address,NEW.submitted_at);
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER deposits_record_transaction AFTER INSERT ON public.deposits FOR EACH ROW EXECUTE FUNCTION public.record_financial_transaction();
CREATE TRIGGER withdrawals_record_transaction AFTER INSERT ON public.withdrawals FOR EACH ROW EXECUTE FUNCTION public.record_financial_transaction();
CREATE FUNCTION public.admin_review_deposit(_deposit_id uuid,_decision public.deposit_status,_reason text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d public.deposits%ROWTYPE; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _decision NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Unsupported decision'; END IF;
  IF _decision='rejected' AND length(trim(_reason))<3 THEN RAISE EXCEPTION 'A rejection reason is required'; END IF;
  SELECT * INTO d FROM public.deposits WHERE id=_deposit_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Deposit not found'; END IF;
  IF d.status<>'pending' THEN RAISE EXCEPTION 'Deposit has already been reviewed; duplicate processing is blocked'; END IF;
  IF _decision='approved' THEN
    INSERT INTO public.account_balances(user_id,currency) VALUES(d.user_id,d.currency) ON CONFLICT(user_id,currency) DO NOTHING;
    UPDATE public.account_balances SET available=available+d.amount,updated_at=now() WHERE user_id=d.user_id AND currency=d.currency;
  END IF;
  UPDATE public.deposits SET status=_decision,admin_reason=nullif(trim(_reason),''),reviewed_at=now(),reviewed_by=auth.uid() WHERE id=d.id;
  UPDATE public.financial_transactions SET status=CASE WHEN _decision='approved' THEN 'completed'::public.financial_transaction_status ELSE 'rejected'::public.financial_transaction_status END,updated_at=now() WHERE kind='deposit' AND reference_id=d.id;
  INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.deposit_'||_decision::text,d.id::text);
END $$;
CREATE FUNCTION public.admin_review_withdrawal(_withdrawal_id uuid,_decision public.withdrawal_status,_reason text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.withdrawals%ROWTYPE; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _decision NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Unsupported decision'; END IF;
  IF _decision='rejected' AND length(trim(_reason))<3 THEN RAISE EXCEPTION 'A rejection reason is required'; END IF;
  SELECT * INTO w FROM public.withdrawals WHERE id=_withdrawal_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Withdrawal not found'; END IF;
  IF _decision='approved' AND w.status<>'pending' THEN RAISE EXCEPTION 'Only a pending withdrawal can be approved'; END IF;
  IF _decision='rejected' AND w.status NOT IN ('pending','approved') THEN RAISE EXCEPTION 'Only an unpaid pending or approved withdrawal can be rejected'; END IF;
  IF _decision='rejected' THEN
    UPDATE public.account_balances SET available=available+w.amount,locked=locked-w.amount,updated_at=now() WHERE user_id=w.user_id AND currency=w.currency AND locked>=w.amount;
    IF NOT FOUND THEN RAISE EXCEPTION 'Locked balance is inconsistent'; END IF;
  END IF;
  UPDATE public.withdrawals SET status=_decision,admin_reason=nullif(trim(_reason),''),reviewed_at=now(),reviewed_by=auth.uid() WHERE id=w.id;
  IF _decision='rejected' THEN UPDATE public.financial_transactions SET status='rejected',updated_at=now() WHERE kind='withdrawal' AND reference_id=w.id; END IF;
  INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.withdrawal_'||_decision::text,w.id::text);
END $$;
CREATE FUNCTION public.admin_process_withdrawal(_withdrawal_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.withdrawals%ROWTYPE; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO w FROM public.withdrawals WHERE id=_withdrawal_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Withdrawal not found'; END IF;
  IF w.status<>'approved' THEN RAISE EXCEPTION 'Only an approved withdrawal can enter processing'; END IF;
  UPDATE public.withdrawals SET status='processing',processed_at=now() WHERE id=w.id;
  INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.withdrawal_processing',w.id::text);
END $$;
CREATE FUNCTION public.admin_complete_withdrawal(_withdrawal_id uuid,_payment_reference text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.withdrawals%ROWTYPE; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF length(trim(_payment_reference))<3 THEN RAISE EXCEPTION 'An actual payment confirmation reference is required'; END IF;
  SELECT * INTO w FROM public.withdrawals WHERE id=_withdrawal_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Withdrawal not found'; END IF;
  IF w.status<>'processing' THEN RAISE EXCEPTION 'Only a processing withdrawal can be completed'; END IF;
  UPDATE public.account_balances SET locked=locked-w.amount,updated_at=now() WHERE user_id=w.user_id AND currency=w.currency AND locked>=w.amount;
  IF NOT FOUND THEN RAISE EXCEPTION 'Locked balance is inconsistent'; END IF;
  UPDATE public.withdrawals SET status='completed',payment_reference=trim(_payment_reference),completed_at=now() WHERE id=w.id;
  UPDATE public.financial_transactions SET status='completed',reference_label=trim(_payment_reference),updated_at=now() WHERE kind='withdrawal' AND reference_id=w.id;
  INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.withdrawal_completed',w.id::text);
END $$;
CREATE FUNCTION public.admin_deposits(_page integer DEFAULT 1,_query text DEFAULT '',_status text DEFAULT 'all') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT d.id,d.user_id,d.amount,d.currency,d.payment_method,d.transaction_hash,d.status,d.admin_reason,d.submitted_at,d.reviewed_at,coalesce(p.username,'') AS username,u.email
    FROM public.deposits d JOIN auth.users u ON u.id=d.user_id LEFT JOIN public.profiles p ON p.id=d.user_id
    WHERE (_status='all' OR d.status::text=_status) AND (_query='' OR d.id::text=left(_query,100) OR d.transaction_hash ILIKE '%'||left(_query,100)||'%' OR coalesce(u.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(p.username,'') ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY submitted_at DESC,id LIMIT 10 OFFSET(greatest(1,least(_page,100000))-1)*10)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
END $$;
CREATE FUNCTION public.admin_withdrawals(_page integer DEFAULT 1,_query text DEFAULT '',_status text DEFAULT 'all') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT w.id,w.user_id,w.amount,w.currency,w.payment_method,w.wallet_address,w.status,w.admin_reason,w.payment_reference,w.submitted_at,w.reviewed_at,w.processed_at,w.completed_at,coalesce(p.username,'') AS username,u.email
    FROM public.withdrawals w JOIN auth.users u ON u.id=w.user_id LEFT JOIN public.profiles p ON p.id=w.user_id
    WHERE (_status='all' OR w.status::text=_status) AND (_query='' OR w.id::text=left(_query,100) OR coalesce(u.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(p.username,'') ILIKE '%'||left(_query,100)||'%' OR w.wallet_address ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY submitted_at DESC,id LIMIT 10 OFFSET(greatest(1,least(_page,100000))-1)*10)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
END $$;
CREATE FUNCTION public.admin_transactions(_page integer DEFAULT 1,_query text DEFAULT '',_kind text DEFAULT 'all',_status text DEFAULT 'all',_from text DEFAULT '',_to text DEFAULT '',_minimum numeric DEFAULT NULL,_maximum numeric DEFAULT NULL,_limit integer DEFAULT 10) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT public.is_finance_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT t.id,t.user_id,t.kind,t.direction,t.amount,t.currency,t.status,t.reference_id,t.reference_label,t.created_at,coalesce(p.username,'') AS username,u.email
    FROM public.financial_transactions t JOIN auth.users u ON u.id=t.user_id LEFT JOIN public.profiles p ON p.id=t.user_id
    WHERE (_kind='all' OR t.kind::text=_kind) AND (_status='all' OR t.status::text=_status)
      AND (_from='' OR t.created_at>=_from::timestamptz) AND (_to='' OR t.created_at<(_to::date+interval '1 day'))
      AND (_minimum IS NULL OR t.amount>=_minimum) AND (_maximum IS NULL OR t.amount>=0 AND t.amount<=_maximum)
      AND (_query='' OR t.id::text=left(_query,100) OR t.user_id::text=left(_query,100) OR t.reference_label ILIKE '%'||left(_query,100)||'%' OR coalesce(u.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(p.username,'') ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY created_at DESC,id LIMIT least(10000,greatest(1,_limit)) OFFSET CASE WHEN _limit=10 THEN (greatest(1,least(_page,100000))-1)*10 ELSE 0 END)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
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
    'referrals','[]'::jsonb,'investmentRecordsAvailable',false
  ) INTO result FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id WHERE u.id=_user_id;
  IF result IS NULL THEN RAISE EXCEPTION 'Account not found'; END IF; RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.admin_review_deposit(uuid,public.deposit_status,text),public.admin_review_withdrawal(uuid,public.withdrawal_status,text),public.admin_process_withdrawal(uuid),public.admin_complete_withdrawal(uuid,text),public.admin_deposits(integer,text,text),public.admin_withdrawals(integer,text,text),public.admin_transactions(integer,text,text,text,text,text,numeric,numeric,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_review_deposit(uuid,public.deposit_status,text),public.admin_review_withdrawal(uuid,public.withdrawal_status,text),public.admin_process_withdrawal(uuid),public.admin_complete_withdrawal(uuid,text),public.admin_deposits(integer,text,text),public.admin_withdrawals(integer,text,text),public.admin_transactions(integer,text,text,text,text,text,numeric,numeric,integer) TO authenticated,service_role;