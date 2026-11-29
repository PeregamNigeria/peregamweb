DROP POLICY IF EXISTS "public read showrooms" ON public.showrooms;
CREATE POLICY "public read listed showrooms" ON public.showrooms FOR SELECT TO anon, authenticated
  USING (status IN ('open','coming_soon') OR public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "read product images" ON storage.objects;
CREATE POLICY "admin read product images" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id='product-images' AND public.has_role(auth.uid(),'admin'));