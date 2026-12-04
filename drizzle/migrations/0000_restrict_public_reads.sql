DROP POLICY IF EXISTS "campos publicos leitura" ON public.categoria_campos;
DROP POLICY IF EXISTS "leitura publica produtos storage" ON storage.objects;
DROP POLICY IF EXISTS "produtos leitura publica" ON storage.objects;
CREATE POLICY "admins leem produtos storage" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'produtos' AND public.has_role(auth.uid(), 'admin'::public.app_role));