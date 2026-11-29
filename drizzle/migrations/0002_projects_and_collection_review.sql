ALTER TABLE public.products ADD COLUMN needs_review boolean NOT NULL DEFAULT false;
CREATE TABLE public.projects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL DEFAULT '', location text NOT NULL DEFAULT '', sector text NOT NULL DEFAULT '', description text NOT NULL DEFAULT '', image text NOT NULL DEFAULT '', display_order integer NOT NULL DEFAULT 0, published boolean NOT NULL DEFAULT false);
GRANT SELECT ON public.projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "published projects" ON public.projects FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin projects" ON public.projects FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));