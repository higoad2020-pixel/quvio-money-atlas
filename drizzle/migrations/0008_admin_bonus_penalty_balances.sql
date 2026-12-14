ALTER TYPE public.financial_transaction_kind ADD VALUE IF NOT EXISTS 'bonus';
ALTER TYPE public.financial_transaction_kind ADD VALUE IF NOT EXISTS 'penalty';
CREATE TABLE public.admin_balance_adjustments (
 id uuid PRIMARY KEY, user_id uuid NOT NULL, actor_id uuid NOT NULL,
 action text NOT NULL CHECK(action IN ('bonus','penalty')),
 amount numeric(36,18) NOT NULL CHECK(amount>0 AND amount<1000000000000 AND amount=round(amount,8)),
 adjustment_type text NOT NULL CHECK(length(trim(adjustment_type)) BETWEEN 1 AND 100),
 payment_system text NOT NULL CHECK(payment_system IN ('USDT BEP20','USDT TRC20','BNB','TRON TRX')),
 currency text NOT NULL CHECK(currency IN ('USDT','BNB','TRX')),
 balance_after numeric(36,18) NOT NULL CHECK(balance_after>=0), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.admin_balance_adjustments TO authenticated;
GRANT ALL ON public.admin_balance_adjustments TO service_role;
ALTER TABLE public.admin_balance_adjustments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own or permitted admin adjustments" ON public.admin_balance_adjustments FOR SELECT TO authenticated USING(user_id=(select auth.uid()) OR public.is_account_admin() OR public.has_role((select auth.uid()),'support_manager'));
CREATE INDEX admin_balance_adjustments_user_date_idx ON public.admin_balance_adjustments(user_id,created_at DESC);
CREATE INDEX admin_balance_adjustments_actor_idx ON public.admin_balance_adjustments(actor_id);
CREATE FUNCTION public.admin_apply_balance_adjustment(_request_id uuid,_user_id uuid,_action text,_amount text,_type text,_payment_system text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a numeric; c text; after_balance numeric; existing public.admin_balance_adjustments;
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_account_admin() THEN RAISE EXCEPTION 'Forbidden'; END IF;
 IF _request_id IS NULL OR _user_id IS NULL OR _action IS NULL OR _action NOT IN ('bonus','penalty') OR _amount IS NULL OR _amount !~ '^(0|[1-9][0-9]{0,11})(\.[0-9]{1,8})?$' OR _type IS NULL OR length(trim(_type)) NOT BETWEEN 1 AND 100 OR _payment_system IS NULL OR _payment_system NOT IN ('USDT BEP20','USDT TRC20','BNB','TRON TRX') THEN RAISE EXCEPTION 'Invalid adjustment details'; END IF;
 a:=_amount::numeric; IF a<=0 THEN RAISE EXCEPTION 'Amount must be greater than zero'; END IF;
 c:=CASE _payment_system WHEN 'BNB' THEN 'BNB' WHEN 'TRON TRX' THEN 'TRX' ELSE 'USDT' END;
 PERFORM pg_advisory_xact_lock(hashtextextended(_request_id::text,0));
 SELECT * INTO existing FROM public.admin_balance_adjustments WHERE id=_request_id;
 IF FOUND THEN
  IF existing.actor_id<>auth.uid() OR existing.user_id<>_user_id OR existing.action<>_action OR existing.amount<>a OR existing.adjustment_type<>trim(_type) OR existing.payment_system<>_payment_system THEN RAISE EXCEPTION 'Submission reference already used for another adjustment'; END IF;
  RETURN jsonb_build_object('id',existing.id,'currency',existing.currency,'balanceAfter',existing.balance_after,'duplicate',true);
 END IF;
 PERFORM 1 FROM public.profiles WHERE id=_user_id FOR KEY SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Account not found'; END IF;
 INSERT INTO public.account_balances(user_id,currency) VALUES(_user_id,c) ON CONFLICT(user_id,currency) DO NOTHING;
 IF _action='bonus' THEN
  UPDATE public.account_balances SET available=available+a,updated_at=now() WHERE user_id=_user_id AND currency=c RETURNING available INTO after_balance;
 ELSE
  UPDATE public.account_balances SET available=available-a,updated_at=now() WHERE user_id=_user_id AND currency=c AND available>=a RETURNING available INTO after_balance;
  IF NOT FOUND THEN RAISE EXCEPTION 'Insufficient available balance. Locked funds cannot be used for a penalty.'; END IF;
 END IF;
 INSERT INTO public.admin_balance_adjustments(id,user_id,actor_id,action,amount,adjustment_type,payment_system,currency,balance_after) VALUES(_request_id,_user_id,auth.uid(),_action,a,trim(_type),_payment_system,c,after_balance);
 INSERT INTO public.financial_transactions(user_id,kind,direction,amount,currency,status,reference_id,reference_label) VALUES(_user_id,_action::public.financial_transaction_kind,CASE WHEN _action='bonus' THEN 'credit'::public.transaction_direction ELSE 'debit'::public.transaction_direction END,a,c,'completed',_request_id,trim(_type)||' · '||_payment_system);
 INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.'||_action||'_applied',_user_id::text||' · '||_request_id::text||' · '||a::text||' '||c);
 RETURN jsonb_build_object('id',_request_id,'currency',c,'balanceAfter',after_balance,'duplicate',false);
END $$;
REVOKE ALL ON FUNCTION public.admin_apply_balance_adjustment(uuid,uuid,text,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_apply_balance_adjustment(uuid,uuid,text,text,text,text) TO authenticated;