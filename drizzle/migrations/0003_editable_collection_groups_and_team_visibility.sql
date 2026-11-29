ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.categories(id);
ALTER TABLE public.leaders ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true;
ALTER TABLE public.showrooms ADD COLUMN IF NOT EXISTS phone text;
DROP POLICY IF EXISTS "Public read leaders" ON public.leaders;
CREATE POLICY "Published team profiles" ON public.leaders FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(), 'admin'));
GRANT SELECT ON public.leaders TO anon, authenticated;
GRANT ALL ON public.leaders TO service_role;