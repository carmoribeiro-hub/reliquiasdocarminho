import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { categorias as staticCategorias } from "@/lib/catalog";
import { listarCategorias, listarTodosProdutos, resolveImagens } from "@/lib/produtos";
import { REAL_PHOTO_CATEGORIES, categoryProductPhoto } from "@/lib/product-context";

export const Route = createFileRoute("/museu/")({
  staticData: { sitemap: true },
  head: () => pageHead("/museu", "Museu Digital — Relíquias do Carminho", "Acervo categorizado: moedas, cédulas, videogames, calculadoras, vinis, rádios, máquinas, brinquedos e arte sustentável."),
  component: MuseuIndex,
});

function MuseuIndex() {
  const { data } = useQuery({
    queryKey: ["museu-index"],
    queryFn: async () => {
      const [cats, produtos] = await Promise.all([listarCategorias(), listarTodosProdutos()]);
      const contagem: Record<string, number> = {};
      for (const p of produtos) contagem[p.categoria_slug] = (contagem[p.categoria_slug] ?? 0) + 1;
      const map = new Map<string, { slug: string; nome: string; descricao: string | null; imagem?: string }>();
      staticCategorias.forEach((c) => map.set(c.slug, { slug: c.slug, nome: c.nome, descricao: c.descricao, imagem: c.imagem }));

      // capa definida no painel (upload/URL) tem prioridade; senão usa a arte padrão;
      // senão, cai na primeira foto de uma peça da categoria.
      const brutos: string[] = [];
      const capaBruta: Record<string, string> = {};
      cats.forEach((c) => {
        if (c.imagem_url) capaBruta[c.slug] = c.imagem_url;
      });
      for (const p of produtos) {
        if (capaBruta[p.categoria_slug]) continue;
        if (map.get(p.categoria_slug)?.imagem) continue;
        const foto = p.imagem_url || (p.imagens ?? []).find(Boolean);
        if (foto) capaBruta[p.categoria_slug] = foto;
      }
      for (const slug of REAL_PHOTO_CATEGORIES) {
        const produto = categoryProductPhoto(produtos, slug);
        const foto = produto?.imagem_url || produto?.imagens.find(Boolean);
        if (foto) capaBruta[slug] = foto;
      }
      Object.values(capaBruta).forEach((v) => brutos.push(v));
      const porBruto: Record<string, string> = {};
      for (const b of brutos) {
        if (/^https?:\/\//i.test(b)) porBruto[b] = b;
        else {
          const [assinada] = await resolveImagens([b]);
          if (assinada) porBruto[b] = assinada;
        }
      }

      cats.forEach((c) => {
        const prev = map.get(c.slug);
        map.set(c.slug, { slug: c.slug, nome: c.nome, descricao: c.descricao ?? prev?.descricao ?? null, imagem: prev?.imagem });
      });
      const lista = Array.from(map.values()).map((c) => {
        const bruto = capaBruta[c.slug];
        const resolvida = bruto ? porBruto[bruto] : "";
        return { ...c, imagem: resolvida || c.imagem };
      });
      return { categorias: lista, contagem };
    },
  });
  const categorias = data?.categorias ?? staticCategorias.map((c) => ({ slug: c.slug, nome: c.nome, descricao: c.descricao, imagem: c.imagem }));
  const contagem = data?.contagem ?? {};
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5 text-center lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Museu Digital</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">Gabinetes de Curiosidades</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm text-muted-foreground">
            Explore o acervo organizado por categoria. Cada peça é catalogada com ano,
            estado de conservação, raridade e a curiosidade que torna seu lugar na história único.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-16 sm:grid-cols-2 lg:grid-cols-3 lg:px-8">
        {categorias.map((c) => (
          <Link key={c.slug} to="/museu/$slug" params={{ slug: c.slug }} className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm">
            {c.imagem ? (
              <div className="aspect-[4/3] overflow-hidden">
                <img src={c.imagem} alt={c.nome} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
              </div>
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center bg-secondary/40 font-display text-3xl text-coffee">
                {c.nome}
              </div>
            )}
            <div className="p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl text-coffee">{c.nome}</h2>
                <span className="text-[10px] uppercase tracking-[0.25em] text-gold">
                  {contagem[c.slug] ?? 0} {(contagem[c.slug] ?? 0) === 1 ? "peça" : "peças"}
                </span>
              </div>
              {c.descricao && <p className="mt-2 text-sm text-muted-foreground">{c.descricao}</p>}
            </div>
          </Link>
        ))}
      </div>
    </SiteLayout>
  );
}