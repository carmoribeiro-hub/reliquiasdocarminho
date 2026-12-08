import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { categorias as staticCategorias } from "@/lib/catalog";
import { supabase } from "@/integrations/supabase/client";
import { listarPorCategoria, resolveCapas, type ProdutoDB } from "@/lib/produtos";
import { ProdutosFiltro } from "@/components/ProdutosFiltro";

export const Route = createFileRoute("/museu/$slug")({
  staticData: { sitemap: true },
  head: ({ params }) => {
    const cat = staticCategorias.find((c) => c.slug === params.slug);
    return pageHead(`/museu/${encodeURIComponent(params.slug)}`,
      `${cat?.nome ?? params.slug} — Museu Digital | Relíquias do Carminho`,
      cat?.descricao ?? "Categoria do acervo do Relíquias do Carminho.");
  },
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-coffee">Algo deu errado</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error instanceof Error ? error.message : String(error)}</p>
      </div>
    </SiteLayout>
  ),
  component: Categoria,
});

function Categoria() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["museu-categoria", slug],
    queryFn: async () => {
      const [{ data: cat }, itens] = await Promise.all([
        supabase.from("categorias").select("slug, nome, descricao").eq("slug", slug).maybeSingle(),
        listarPorCategoria(slug),
      ]);
      const fallback = staticCategorias.find((c) => c.slug === slug);
      const categoria = cat
        ? { slug: cat.slug, nome: cat.nome, descricao: cat.descricao ?? fallback?.descricao ?? null }
        : fallback
          ? { slug: fallback.slug, nome: fallback.nome, descricao: fallback.descricao }
          : { slug, nome: slug, descricao: null };
      const capas = await resolveCapas(itens);
      return { categoria, itens, capas };
    },
  });
  if (isLoading || !data) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-2xl px-5 py-24 text-center text-sm text-muted-foreground">Carregando…</div>
      </SiteLayout>
    );
  }
  const { categoria, itens, capas } = data as { categoria: { slug: string; nome: string; descricao: string | null }; itens: ProdutoDB[]; capas: Record<string, string> };
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-12">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <Link to="/museu" className="text-xs uppercase tracking-[0.3em] text-gold">← Museu Digital</Link>
          <h1 className="mt-3 font-display text-5xl text-coffee">{categoria.nome}</h1>
          {categoria.descricao && <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{categoria.descricao}</p>}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        {itens.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-card p-12 text-center">
            <p className="font-display text-2xl text-coffee">Acervo em catalogação</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Peças desta categoria serão exibidas em breve. Acompanhe pelo Instagram.
            </p>
          </div>
        ) : (
          <ProdutosFiltro
            produtos={itens}
            capas={capas}
            categorias={[{ slug: categoria.slug, nome: categoria.nome, descricao: categoria.descricao, imagem_url: null }]}
            categoriaFixa={categoria.slug}
          />
        )}
      </div>
    </SiteLayout>
  );
}