import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { categorias, pecas, type Peca } from "@/lib/catalog";

export const Route = createFileRoute("/museu/$slug")({
  head: ({ params }) => {
    const cat = categorias.find((c) => c.slug === params.slug);
    return {
      meta: [
        { title: `${cat?.nome ?? "Categoria"} — Museu Digital | Relíquias do Carminho` },
        { name: "description", content: cat?.descricao ?? "Categoria do acervo." },
      ],
    };
  },
  loader: ({ params }) => {
    const categoria = categorias.find((c) => c.slug === params.slug);
    if (!categoria) throw notFound();
    const itens: Peca[] = pecas.filter((p) => p.categoria === params.slug);
    return { categoria, itens };
  },
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-4xl text-coffee">Categoria não encontrada</h1>
        <Link to="/museu" className="mt-6 inline-block text-sm text-gold underline">Voltar ao Museu</Link>
      </div>
    </SiteLayout>
  ),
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
  const data = Route.useLoaderData() as { categoria: typeof categorias[number]; itens: Peca[] };
  const { categoria, itens } = data;
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-12">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <Link to="/museu" className="text-xs uppercase tracking-[0.3em] text-gold">← Museu Digital</Link>
          <h1 className="mt-3 font-display text-5xl text-coffee">{categoria.nome}</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{categoria.descricao}</p>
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
              <article key={p.id} className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  <img src={p.imagem} alt={p.titulo} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    <span>{p.ano}</span>
                    <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{p.raridade}</span>
                  </div>
                  <h2 className="mt-3 font-display text-xl text-coffee">{p.titulo}</h2>
                  {p.fabricante && <p className="mt-1 text-xs text-muted-foreground">{p.fabricante}</p>}
                  <p className="mt-3 text-sm leading-relaxed text-foreground/85">{p.descricao}</p>
                  <p className="mt-3 border-l-2 border-gold/60 pl-3 text-xs italic text-muted-foreground">
                    {p.curiosidade}
                  </p>
                  <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                    Estado: <span className="text-foreground">{p.estado}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}