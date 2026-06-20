import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { pecas, categorias } from "@/lib/catalog";

export const Route = createFileRoute("/acervo")({
  head: () => ({
    meta: [
      { title: "Acervo Histórico — Relíquias do Carminho" },
      { name: "description", content: "Acervo histórico completo: peças catalogadas com ano, fabricante, estado de conservação e raridade." },
    ],
  }),
  component: Acervo,
});

function Acervo() {
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Acervo Histórico</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">Cada peça tem uma história</h1>
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
            Catálogo aberto do acervo. Use os filtros por categoria no Museu Digital ou
            navegue por todas as peças abaixo.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {categorias.slice(0, 8).map((c) => (
              <Link key={c.slug} to="/museu/$slug" params={{ slug: c.slug }} className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground hover:border-gold hover:text-coffee">
                {c.nome}
              </Link>
            ))}
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-14 sm:grid-cols-2 lg:grid-cols-3 lg:px-8">
        {pecas.map((p) => (
          <article key={p.id} className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
            <div className="aspect-[4/3] overflow-hidden">
              <img src={p.imagem} alt={p.titulo} className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                <span>{p.ano}</span>
                <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{p.raridade}</span>
              </div>
              <h2 className="mt-3 font-display text-xl text-coffee">{p.titulo}</h2>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{p.descricao}</p>
            </div>
          </article>
        ))}
      </div>
    </SiteLayout>
  );
}