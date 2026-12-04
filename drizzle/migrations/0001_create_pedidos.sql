CREATE TABLE public.pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  produto_id uuid,
  produto_titulo text NOT NULL,
  nome text NOT NULL,
  email text,
  telefone text,
  instagram text,
  cidade text,
  estado text,
  cep text,
  status text NOT NULL DEFAULT 'novo' CHECK (status IN ('novo','em contato','vendido','cancelado')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (char_length(nome) BETWEEN 1 AND 120),
  CHECK (char_length(produto_titulo) <= 300),
  CHECK (email IS NULL OR char_length(email) <= 255),
  CHECK (telefone IS NULL OR char_length(telefone) <= 40),
  CHECK (instagram IS NULL OR char_length(instagram) <= 100),
  CHECK (cidade IS NULL OR char_length(cidade) <= 120),
  CHECK (estado IS NULL OR char_length(estado) <= 60),
  CHECK (cep IS NULL OR char_length(cep) <= 20)
);
GRANT INSERT ON public.pedidos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pedidos TO authenticated;
GRANT ALL ON public.pedidos TO service_role;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "visitantes criam pedidos" ON public.pedidos FOR INSERT TO anon, authenticated WITH CHECK (status = 'novo');
CREATE POLICY "admins leem pedidos" ON public.pedidos FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins alteram pedidos" ON public.pedidos FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));