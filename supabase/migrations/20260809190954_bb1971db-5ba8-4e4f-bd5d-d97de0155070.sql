CREATE TABLE public.curiosidades (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  titulo text NOT NULL,
  resumo text,
  conteudo text,
  categoria text,
  epoca text,
  imagem_url text,
  imagens text[] NOT NULL DEFAULT '{}'::text[],
  video_url text,
  autor text,
  fonte_nome text,
  fonte_url text,
  creditos text,
  destaque boolean NOT NULL DEFAULT false,
  ativo boolean NOT NULL DEFAULT true,
  ordem integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.curiosidades TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.curiosidades TO authenticated;
GRANT ALL ON public.curiosidades TO service_role;

ALTER TABLE public.curiosidades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "curiosidades publicas ativas" ON public.curiosidades
  FOR SELECT TO anon, authenticated USING (ativo = true);

CREATE POLICY "admins gerenciam curiosidades" ON public.curiosidades
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER curiosidades_updated_at BEFORE UPDATE ON public.curiosidades
  FOR EACH ROW EXECUTE FUNCTION tg_updated_at();