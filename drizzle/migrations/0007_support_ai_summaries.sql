CREATE TABLE public.support_ticket_summaries (
 ticket_id uuid PRIMARY KEY REFERENCES public.support_tickets(id) ON DELETE CASCADE,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','generating','ready','unavailable')),
 summary text CHECK (char_length(summary) BETWEEN 1 AND 1200),
 model text NOT NULL DEFAULT 'openai/gpt-6.1-sol',
 generated_at timestamptz,
 CHECK (status <> 'ready' OR summary IS NOT NULL)
);
GRANT SELECT ON public.support_ticket_summaries TO authenticated;
GRANT ALL ON public.support_ticket_summaries TO service_role;
ALTER TABLE public.support_ticket_summaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Support staff read AI summaries" ON public.support_ticket_summaries FOR SELECT TO authenticated USING (public.is_support_staff());
CREATE FUNCTION public.prepare_support_ticket_summary() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 INSERT INTO public.support_ticket_summaries(ticket_id) VALUES(NEW.id);
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.prepare_support_ticket_summary() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER prepare_ai_summary AFTER INSERT ON public.support_tickets FOR EACH ROW EXECUTE FUNCTION public.prepare_support_ticket_summary();