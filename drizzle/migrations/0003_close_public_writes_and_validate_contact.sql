-- Visitantes não recebem nenhuma permissão de escrita sobre o conteúdo editorial.
REVOKE ALL ON public.produtos, public.categorias, public.curiosidades, public.categoria_campos FROM anon;
GRANT SELECT ON public.produtos, public.categorias, public.curiosidades TO anon;

-- Papéis e dados enviados por visitantes nunca são públicos para leitura.
REVOKE ALL ON public.user_roles, public.pedidos, public.mensagens_contato FROM anon;
GRANT INSERT ON public.pedidos, public.mensagens_contato TO anon;

-- As políticas de RLS continuam limitando estas permissões a administradores.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.produtos, public.categorias, public.curiosidades, public.categoria_campos, public.user_roles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.pedidos TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.mensagens_contato TO authenticated;
GRANT ALL ON public.produtos, public.categorias, public.curiosidades, public.categoria_campos, public.user_roles, public.pedidos, public.mensagens_contato TO service_role;

-- Mantém o formulário público, mas substitui a regra irrestrita por validação concreta.
DROP POLICY IF EXISTS "visitantes enviam mensagens" ON public.mensagens_contato;
CREATE POLICY "visitantes enviam mensagens"
ON public.mensagens_contato
FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(btrim(nome)) BETWEEN 2 AND 120
  AND char_length(email) BETWEEN 3 AND 320
  AND email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
  AND (telefone IS NULL OR char_length(telefone) <= 30)
  AND char_length(btrim(mensagem)) BETWEEN 2 AND 5000
);