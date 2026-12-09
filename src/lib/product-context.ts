type SaleStatus = { vendido: boolean; a_venda: boolean };

export function canPurchase(item: SaleStatus): boolean {
  return item.a_venda === true && item.vendido === false;
}

// Keep origins in the URL so a reload/shared URL preserves the return destination.
export function productReturnLink(origin: string) {
  if (origin === '/acervo') return { to: '/acervo' as const, label: 'Voltar ao Acervo' };
  if (origin === '/museu') return { to: '/museu' as const, label: 'Voltar ao Museu' };
  const category = origin.match(/^\/museu\/([a-z0-9-]+)$/);
  const slug = category?.[1];
  if (slug) return { to: '/museu/$slug' as const, params: { slug }, label: 'Voltar ao Museu' };
  if (origin === '/loja') return { to: '/loja' as const, label: 'Voltar à loja' };
  if (origin === '/do-lixo-a-arte') return { to: '/do-lixo-a-arte' as const, label: 'Voltar ao Do Lixo à Arte' };
  return { to: '/' as const, label: 'Voltar ao início' };
}

export function categoryProductPhoto<T extends { categoria_slug: string; imagem_url: string | null; imagens: string[] }>(items: T[], slug: string): T | undefined {
  return items.find(item => item.categoria_slug === slug && (item.imagem_url || item.imagens.some(Boolean)));
}

export const REAL_PHOTO_CATEGORIES = new Set(['cedulas', 'objetos-domesticos', 'restauradas', 'brinquedos', 'ferramentas']);