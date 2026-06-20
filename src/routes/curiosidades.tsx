import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { artigos } from "@/lib/catalog";

export const Route = createFileRoute("/curiosidades")({
  head: () => ({
    meta: [
      { title: "Curiosidades & Blog — Relíquias do Carminho" },
      { name: "description", content: "Artigos sobre numismática, colecionismo, videogames retrô, história do Brasil, restauração e arte sustentável." },
    ],
  }),
  component: Curiosidades,
});

function Curiosidades() {
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Blog & Curiosidades</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">A história por trás das peças</h1>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-2 lg:px-8">
        {artigos.map((a) => (
          <article key={a.slug} className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm">
            <div className="aspect-[16/9] overflow-hidden">
              <img src={a.imagem} alt={a.titulo} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
            </div>
            <div className="p-6">
              <p className="text-[10px] uppercase tracking-[0.3em] text-gold">{a.categoria} · {a.epoca}</p>
              <h2 className="mt-3 font-display text-2xl text-coffee">{a.titulo}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a.resumo}</p>
              <p className="mt-4 text-xs italic text-muted-foreground">Em breve disponível na íntegra.</p>
            </div>
          </article>
        ))}
      </div>
    </SiteLayout>
  );
}