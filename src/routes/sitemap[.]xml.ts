import { createFileRoute } from '@tanstack/react-router';
import { getRouterInstance } from '@tanstack/react-start';
import { SITE_URL } from '@/lib/seo';
import { collectSitemapRows, isSitemapRouteIncluded, sitemapPathForLocation, sitemapStaticPaths, sitemapXML, type SitemapEntry } from '@/lib/sitemap';

export const Route = createFileRoute('/sitemap.xml')({
  staticData: { sitemap: false },
  server: { handlers: { GET: async () => {
    try {
      const router = await getRouterInstance();
      const entries: SitemapEntry[] = sitemapStaticPaths(router).map(path => ({ path }));
      const { createPublicContentClient } = await import('@/lib/public-content.server');
      const client = createPublicContentClient();
      if (isSitemapRouteIncluded(router.routesById['/produto/$id'])) {
        const rows = await collectSitemapRows(async (offset, size) => {
          const { data, error } = await client.from('produtos').select('id').order('id').range(offset, offset + size - 1);
          if (error) throw error;
          return data ?? [];
        });
        for (const row of rows) {
          const location = router.buildLocation({ to: '/produto/$id', params: { id: row.id }, search: () => ({}), hash: '' });
          const path = sitemapPathForLocation(router, location, '/produto/$id');
          if (path) entries.push({ path });
        }
      }
      if (isSitemapRouteIncluded(router.routesById['/curiosidades/$slug'])) {
        const rows = await collectSitemapRows(async (offset, size) => {
          const { data, error } = await client.from('curiosidades').select('slug').eq('ativo', true).order('id').range(offset, offset + size - 1);
          if (error) throw error;
          return data ?? [];
        });
        for (const row of rows) {
          const location = router.buildLocation({ to: '/curiosidades/$slug', params: { slug: row.slug }, search: () => ({}), hash: '' });
          const path = sitemapPathForLocation(router, location, '/curiosidades/$slug');
          if (path) entries.push({ path });
        }
      }
      if (isSitemapRouteIncluded(router.routesById['/museu/$slug'])) {
        const rows = await collectSitemapRows(async (offset, size) => {
          const { data, error } = await client.from('categorias').select('slug').order('slug').range(offset, offset + size - 1);
          if (error) throw error;
          return data ?? [];
        });
        const { categorias } = await import('@/lib/catalog');
        const slugs = new Set([...rows.map(row => row.slug), ...categorias.map(row => row.slug)]);
        for (const slug of slugs) {
          const location = router.buildLocation({ to: '/museu/$slug', params: { slug }, search: () => ({}), hash: '' });
          const path = sitemapPathForLocation(router, location, '/museu/$slug');
          if (path) entries.push({ path });
        }
      }
      return new Response(sitemapXML(SITE_URL, entries), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
    } catch (error) {
      console.error('Falha ao gerar sitemap', error);
      return new Response('Não foi possível gerar o mapa do site.', { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
  } } },
});
