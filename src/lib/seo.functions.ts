import { createServerFn } from '@tanstack/react-start';

export const productMetadata = createServerFn({ method: 'GET' })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
    const { createPublicContentClient } = await import('./public-content.server');
    const { data, error } = await createPublicContentClient().from('produtos')
      .select('titulo, descricao').eq('id', id).maybeSingle();
    if (error) throw new Error('Não foi possível carregar os dados da peça.');
    return data;
  });

export const articleMetadata = createServerFn({ method: 'GET' })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const { createPublicContentClient } = await import('./public-content.server');
    const { data, error } = await createPublicContentClient().from('curiosidades')
      .select('titulo, resumo, conteudo').eq('slug', slug).eq('ativo', true).maybeSingle();
    if (error) throw new Error('Não foi possível carregar os dados da publicação.');
    return data;
  });
