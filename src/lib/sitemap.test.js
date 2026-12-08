import { describe, test, expect } from 'bun:test';
import { collectSitemapRows, isSitemapRouteIncluded, sitemapXML } from './sitemap';

describe('Sitemap public content', () => {
  test('collects multiple batches until the empty page', async () => {
    const offsets = [];
    const rows = await collectSitemapRows(async (offset) => {
      offsets.push(offset);
      return [{ id: 1 }, { id: 2 }, { id: 3 }].slice(offset, offset + 2);
    }, 2);
    expect(rows.map(row => row.id)).toEqual([1, 2, 3]);
    expect(offsets).toEqual([0, 2, 3]);
  });
  test('rejects a later batch failure instead of returning partial rows', async () => {
    await expect(collectSitemapRows(async (offset) => {
      if (offset) throw new Error('second page failed');
      return [{ id: 1 }];
    })).rejects.toThrow('second page failed');
  });
  test('excluded private ancestor cannot be overridden by a child', () => {
    expect(isSitemapRouteIncluded({ options: { staticData: { sitemap: true } }, parentRoute: { options: { staticData: { sitemap: 'exclude-subtree' } } } })).toBe(false);
  });
  test('omits dates without an authoritative page-specific timestamp', () => {
    const xml = sitemapXML('https://reliquiasdocarminho.lovable.app', [{ path: '/loja' }, { path: '/loja' }]);
    expect(xml.match(/<loc>/g)).toHaveLength(1);
    expect(xml).not.toContain('<lastmod>');
    expect(xml).toContain('https://reliquiasdocarminho.lovable.app/loja');
  });
});
