
CREATE TABLE public.categoria_campos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria_slug TEXT NOT NULL,
  chave TEXT NOT NULL,
  rotulo TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'text',
  obrigatorio BOOLEAN NOT NULL DEFAULT false,
  opcoes JSONB NOT NULL DEFAULT '[]'::jsonb,
  ordem INTEGER NOT NULL DEFAULT 0,
  ajuda TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (categoria_slug, chave),
  CHECK (tipo IN ('text','textarea','number','date','url','select','boolean'))
);

GRANT SELECT ON public.categoria_campos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categoria_campos TO authenticated;
GRANT ALL ON public.categoria_campos TO service_role;

ALTER TABLE public.categoria_campos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "campos publicos leitura" ON public.categoria_campos
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "admins gerenciam campos" ON public.categoria_campos
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER categoria_campos_updated_at BEFORE UPDATE ON public.categoria_campos
  FOR EACH ROW EXECUTE FUNCTION public.tg_updated_at();

CREATE INDEX categoria_campos_categoria_idx ON public.categoria_campos (categoria_slug, ordem);
