import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { categorias as staticCategorias } from "@/lib/catalog";
import { supabase } from "@/integrations/supabase/client";
import { listarPorCategoria, resolveCapas, type ProdutoDB } from "@/lib/produtos";

export const Route = createFileRoute("/museu/$slug")({
  head: ({ params }) => {
    const cat = staticCategorias.find((c) => c.slug === params.slug);
    return {
      meta: [
        { title: `${cat?.nome ?? params.slug} — Museu Digital | Relíquias do Carminho` },
        { name: "description", content: cat?.descricao ?? "Categoria do acervo do Relíquias do Carminho." },
      ],
    };
  },
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-coffee">Algo deu errado</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error.message}</p>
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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {itens.map((p) => (
              <Link
                to="/produto/$id"
                params={{ id: p.id }}
                key={p.id}
                className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm transition hover:border-gold"
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  {capas[p.id] ? (
                    <img src={capas[p.id]} alt={p.titulo} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">Sem imagem</div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    <span>{p.ano ?? ""}</span>
                    {p.raridade && <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{p.raridade}</span>}
                  </div>
                  <h2 className="mt-3 font-display text-xl text-coffee">{p.titulo}</h2>
                  {p.fabricante && <p className="mt-1 text-xs text-muted-foreground">{p.fabricante}</p>}
                  {p.descricao && <p className="mt-3 text-sm leading-relaxed text-foreground/85 line-clamp-3">{p.descricao}</p>}
                  {p.curiosidade && (
                    <p className="mt-3 border-l-2 border-gold/60 pl-3 text-xs italic text-muted-foreground line-clamp-2">
                      {p.curiosidade}
                    </p>
                  )}
                  {p.estado && (
                    <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      Estado: <span className="text-foreground">{p.estado}</span>
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}