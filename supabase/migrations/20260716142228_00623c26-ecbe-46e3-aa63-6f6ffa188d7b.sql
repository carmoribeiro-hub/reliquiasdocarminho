
-- Galeria: array de URLs de imagens adicionais
ALTER TABLE public.produtos
  ADD COLUMN IF NOT EXISTS imagens text[] NOT NULL DEFAULT '{}';

-- Políticas de storage para o bucket 'produtos'
CREATE POLICY "produtos leitura publica"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'produtos');

CREATE POLICY "admins fazem upload produtos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'produtos' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins atualizam produtos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'produtos' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins deletam produtos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'produtos' AND public.has_role(auth.uid(), 'admin'));
