import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { categorias } from "@/lib/catalog";

export const Route = createFileRoute("/museu")({
  head: () => ({
    meta: [
      { title: "Museu Digital — Relíquias do Carminho" },
      { name: "description", content: "Acervo categorizado: moedas, cédulas, videogames, calculadoras, vinis, rádios, máquinas, brinquedos e arte sustentável." },
    ],
  }),
  component: MuseuIndex,
});

function MuseuIndex() {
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
            <div className="aspect-[4/3] overflow-hidden">
              <img src={c.imagem} alt={c.nome} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
            </div>
            <div className="p-5">
              <h2 className="font-display text-2xl text-coffee">{c.nome}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{c.descricao}</p>
            </div>
          </Link>
        ))}
      </div>
    </SiteLayout>
  );
}