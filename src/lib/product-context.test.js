import { describe, test, expect } from 'bun:test';
import { canPurchase, productReturnLink, categoryProductPhoto } from './product-context';

describe('Product sale rules', () => {
  test('sold pieces cannot be purchased even when flagged for sale', () => {
    expect(canPurchase({ vendido: true, a_venda: true })).toBe(false);
  });
  test('pieces outside sale cannot be purchased', () => {
    expect(canPurchase({ vendido: false, a_venda: false })).toBe(false);
  });
  test('unsold pieces for sale can still be purchased', () => {
    expect(canPurchase({ vendido: false, a_venda: true })).toBe(true);
  });
});
describe('Product origins', () => {
  test('Acervo returns to Acervo', () => expect(productReturnLink('/acervo').to).toBe('/acervo'));
  test('Museum category returns to the same category', () => {
    const link = productReturnLink('/museu/brinquedos');
    expect(link.to).toBe('/museu/$slug');
    expect(link.params).toEqual({ slug: 'brinquedos' });
  });
  test('Loja returns to Loja', () => expect(productReturnLink('/loja').to).toBe('/loja'));
  test('untrusted origins do not redirect externally or assume Loja', () => {
    expect(productReturnLink('https://other.example').to).toBe('/');
  });
});
describe('Real category photos', () => {
  test('skips missing photos and never borrows another category photo', () => {
    const items = [
      { categoria_slug: 'cedulas', imagem_url: null, imagens: [] },
      { categoria_slug: 'brinquedos', imagem_url: 'toy.jpg', imagens: [] },
      { categoria_slug: 'cedulas', imagem_url: null, imagens: ['note.jpg'] },
    ];
    expect(categoryProductPhoto(items, 'cedulas')?.imagens).toEqual(['note.jpg']);
    expect(categoryProductPhoto(items, 'restauradas')).toBeUndefined();
  });
});