import logo from '@/assets/logo-fundo-branco.asset.json';

export const SITE_URL = 'https://reliquiasdocarminho.lovable.app';
export const BRAND_IMAGE_URL = new URL(logo.url, SITE_URL).href;

export function pageHead(path: string, title: string, description: string, type = 'website', noindex = false) {
  const url = new URL(path, SITE_URL).href;
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: type },
      { property: 'og:url', content: url },
      { property: 'og:image', content: BRAND_IMAGE_URL },
      { property: 'og:image:width', content: '1320' },
      { property: 'og:image:height', content: '1320' },
      { property: 'og:image:alt', content: 'Logomarca oficial Relíquias do Carminho — Relembrando o passado' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: BRAND_IMAGE_URL },
      ...(noindex ? [{ name: 'robots', content: 'noindex, follow' }] : []),
    ],
    links: [{ rel: 'canonical', href: url }],
  };
}
