CREATE TYPE public.support_ticket_status AS ENUM ('open','pending','answered','closed');
CREATE TYPE public.support_message_author AS ENUM ('customer','admin');
CREATE TABLE public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, subject text NOT NULL CHECK(length(subject) BETWEEN 3 AND 200), description text NOT NULL CHECK(length(description) BETWEEN 3 AND 5000),
  status public.support_ticket_status NOT NULL DEFAULT 'open', assigned_to uuid, created_at timestamptz NOT NULL DEFAULT now(), last_reply_at timestamptz, closed_at timestamptz
);
CREATE TABLE public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  author_id uuid NOT NULL, author_role public.support_message_author NOT NULL, body text NOT NULL CHECK(length(body) BETWEEN 1 AND 5000), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT ON public.support_tickets,public.support_messages TO authenticated;
GRANT ALL ON public.support_tickets,public.support_messages TO service_role;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own tickets" ON public.support_tickets FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE POLICY "Active customers create tickets" ON public.support_tickets FOR INSERT TO authenticated WITH CHECK(user_id=(select auth.uid()) AND status='open' AND assigned_to IS NULL AND EXISTS(SELECT 1 FROM public.profiles WHERE id=(select auth.uid()) AND status='active'));
CREATE POLICY "Customers read own conversation" ON public.support_messages FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.support_tickets WHERE id=ticket_id AND user_id=(select auth.uid())));
CREATE POLICY "Customers reply to own open tickets" ON public.support_messages FOR INSERT TO authenticated WITH CHECK(author_id=(select auth.uid()) AND author_role='customer' AND EXISTS(SELECT 1 FROM public.support_tickets WHERE id=ticket_id AND user_id=(select auth.uid()) AND status<>'closed') AND EXISTS(SELECT 1 FROM public.profiles WHERE id=(select auth.uid()) AND status='active'));
CREATE INDEX support_tickets_user_date_idx ON public.support_tickets(user_id,created_at DESC);
CREATE INDEX support_tickets_status_date_idx ON public.support_tickets(status,created_at DESC);
CREATE INDEX support_tickets_assignee_idx ON public.support_tickets(assigned_to);
CREATE INDEX support_messages_ticket_date_idx ON public.support_messages(ticket_id,created_at);
CREATE FUNCTION public.is_support_staff() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.has_role((select auth.uid()),'super_admin') OR public.has_role((select auth.uid()),'admin') OR public.has_role((select auth.uid()),'support_manager') $$;
REVOKE ALL ON FUNCTION public.is_support_staff() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_support_staff() TO authenticated,service_role;
CREATE FUNCTION public.update_ticket_conversation() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
  UPDATE public.support_tickets SET last_reply_at=NEW.created_at,status=CASE WHEN NEW.author_role='admin' THEN 'answered'::public.support_ticket_status ELSE 'open'::public.support_ticket_status END,closed_at=NULL WHERE id=NEW.ticket_id;
  RETURN NEW;
END $$;
CREATE TRIGGER support_messages_update_ticket AFTER INSERT ON public.support_messages FOR EACH ROW EXECUTE FUNCTION public.update_ticket_conversation();
CREATE FUNCTION public.admin_support_tickets(_page integer DEFAULT 1,_query text DEFAULT '',_status text DEFAULT 'all') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
  IF NOT public.is_support_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  WITH matching AS (
    SELECT t.id,t.user_id,t.subject,t.description,t.status,t.assigned_to,t.created_at,t.last_reply_at,t.closed_at,coalesce(p.username,'') AS username,u.email,coalesce(ap.username,'') AS assigned_username
    FROM public.support_tickets t JOIN auth.users u ON u.id=t.user_id LEFT JOIN public.profiles p ON p.id=t.user_id LEFT JOIN public.profiles ap ON ap.id=t.assigned_to
    WHERE (_status='all' OR t.status::text=_status) AND (_query='' OR t.id::text=left(_query,100) OR t.subject ILIKE '%'||left(_query,100)||'%' OR coalesce(u.email,'') ILIKE '%'||left(_query,100)||'%' OR coalesce(p.username,'') ILIKE '%'||left(_query,100)||'%')
  ),paged AS(SELECT * FROM matching ORDER BY created_at DESC,id LIMIT 10 OFFSET(greatest(1,least(_page,100000))-1)*10)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM matching),'rows',coalesce((SELECT jsonb_agg(paged) FROM paged),'[]'::jsonb)) INTO result; RETURN result;
END $$;
CREATE FUNCTION public.admin_support_conversation(_ticket_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE ticket jsonb; messages jsonb; BEGIN
  IF NOT public.is_support_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT to_jsonb(x) INTO ticket FROM (SELECT t.id,t.user_id,t.subject,t.description,t.status,t.assigned_to,t.created_at,t.last_reply_at,t.closed_at,coalesce(p.username,'') AS username,u.email,coalesce(ap.username,'') AS assigned_username FROM public.support_tickets t JOIN auth.users u ON u.id=t.user_id LEFT JOIN public.profiles p ON p.id=t.user_id LEFT JOIN public.profiles ap ON ap.id=t.assigned_to WHERE t.id=_ticket_id) x;
  IF ticket IS NULL THEN RAISE EXCEPTION 'Ticket not found'; END IF;
  SELECT coalesce(jsonb_agg(x ORDER BY x.created_at ASC),'[]'::jsonb) INTO messages FROM (SELECT m.id,m.author_id,m.author_role,m.body,m.created_at,coalesce(p.username,'') AS author_username FROM public.support_messages m LEFT JOIN public.profiles p ON p.id=m.author_id WHERE m.ticket_id=_ticket_id) x;
  RETURN jsonb_build_object('ticket',ticket,'messages',messages);
END $$;
CREATE FUNCTION public.admin_reply_ticket(_ticket_id uuid,_body text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE current_status public.support_ticket_status; BEGIN
  IF NOT public.is_support_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF length(trim(_body))<1 OR length(_body)>5000 THEN RAISE EXCEPTION 'Reply must be between 1 and 5000 characters'; END IF;
  SELECT status INTO current_status FROM public.support_tickets WHERE id=_ticket_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Ticket not found'; END IF;
  IF current_status='closed' THEN RAISE EXCEPTION 'Reopen the ticket before replying'; END IF;
  INSERT INTO public.support_messages(ticket_id,author_id,author_role,body) VALUES(_ticket_id,auth.uid(),'admin',trim(_body));
  INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.support_replied',_ticket_id::text);
END $$;
CREATE FUNCTION public.admin_set_ticket_status(_ticket_id uuid,_status public.support_ticket_status) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE previous public.support_ticket_status; BEGIN
  IF NOT public.is_support_staff() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT status INTO previous FROM public.support_tickets WHERE id=_ticket_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Ticket not found'; END IF;
  IF previous=_status THEN RAISE EXCEPTION 'Ticket already has this status'; END IF;
  UPDATE public.support_tickets SET status=_status,closed_at=CASE WHEN _status='closed' THEN now() ELSE NULL END WHERE id=_ticket_id;
  INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.support_'||_status::text,_ticket_id::text);
END $$;
CREATE FUNCTION public.admin_assign_ticket(_ticket_id uuid,_assignee uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
  IF NOT public.is_account_admin() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _assignee IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_assignee AND role IN ('super_admin','admin','support_manager')) THEN RAISE EXCEPTION 'Assignee must be an administrator or support manager'; END IF;
  UPDATE public.support_tickets SET assigned_to=_assignee WHERE id=_ticket_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Ticket not found'; END IF;
  INSERT INTO public.admin_audit_logs(actor_id,action,target) VALUES(auth.uid(),'admin.support_assigned',_ticket_id::text);
END $$;
CREATE FUNCTION public.admin_support_assignees() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ BEGIN
  IF NOT public.is_account_admin() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(x ORDER BY x.username),'[]'::jsonb) FROM (SELECT DISTINCT u.id,coalesce(p.username,'') AS username,u.email FROM auth.users u JOIN public.user_roles r ON r.user_id=u.id AND r.role IN ('super_admin','admin','support_manager') LEFT JOIN public.profiles p ON p.id=u.id LIMIT 100) x);
END $$;
REVOKE ALL ON FUNCTION public.admin_support_tickets(integer,text,text),public.admin_support_conversation(uuid),public.admin_reply_ticket(uuid,text),public.admin_set_ticket_status(uuid,public.support_ticket_status),public.admin_assign_ticket(uuid,uuid),public.admin_support_assignees() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_support_tickets(integer,text,text),public.admin_support_conversation(uuid),public.admin_reply_ticket(uuid,text),public.admin_set_ticket_status(uuid,public.support_ticket_status),public.admin_assign_ticket(uuid,uuid),public.admin_support_assignees() TO authenticated,service_role;