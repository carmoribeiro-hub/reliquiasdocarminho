CREATE TABLE public.mensagens_contato (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL CHECK (char_length(nome) BETWEEN 1 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  telefone text CHECK (telefone IS NULL OR char_length(telefone) <= 40),
  mensagem text NOT NULL CHECK (char_length(mensagem) BETWEEN 1 AND 5000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.mensagens_contato TO anon;
GRANT SELECT, INSERT, DELETE ON public.mensagens_contato TO authenticated;
GRANT ALL ON public.mensagens_contato TO service_role;
ALTER TABLE public.mensagens_contato ENABLE ROW LEVEL SECURITY;
CREATE POLICY "visitantes enviam mensagens" ON public.mensagens_contato FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admins leem mensagens" ON public.mensagens_contato FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins apagam mensagens" ON public.mensagens_contato FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));