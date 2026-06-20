import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, BookOpen, Hammer } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import hero from "@/assets/hero-reliquias.jpg";
import { categorias, pecas, artigos } from "@/lib/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Relíquias do Carminho — Antiquário, Museu e Loja de Colecionáveis" },
      { name: "description", content: "Objetos antigos, curiosidades, colecionismo e arte feita a partir da história. Guardando histórias, compartilhando memórias." },
      { property: "og:title", content: "Relíquias do Carminho" },
      { property: "og:description", content: "Antiquário digital, museu virtual e loja de colecionáveis raros." },
    ],
  }),
  component: Index,
});

function Index() {
  const destaque = pecas.slice(0, 6);
  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src={hero}
            alt="Coleção de moedas, cédulas, videogame, vinil e rádio antigo sobre mesa de madeira"
            className="h-full w-full object-cover"
            width={1920}
            height={1280}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-coffee/80 via-coffee/55 to-background" />
        </div>

        <div className="mx-auto flex min-h-[88vh] max-w-6xl flex-col items-center justify-center px-5 py-24 text-center lg:px-8">
          <span className="ornament-divider mb-6 w-full max-w-xs text-[10px] uppercase tracking-[0.4em]">
            Est. Carminho
          </span>
          <h1 className="font-display text-5xl leading-[1.05] text-parchment sm:text-6xl md:text-7xl lg:text-[5.5rem]">
            Relíquias do <em className="text-gold not-italic">Carminho</em>
          </h1>
          <p className="mt-6 max-w-2xl text-base text-parchment/85 sm:text-lg">
            Objetos antigos, curiosidades, colecionismo e arte feita a partir da história.
            Cada peça carrega um pedaço de memória que recusa o esquecimento.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/museu"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-coffee shadow-lg shadow-coffee/40 transition-transform hover:-translate-y-0.5"
            >
              Explorar Acervo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/loja"
              className="inline-flex items-center gap-2 rounded-full border border-parchment/60 px-6 py-3 text-sm font-medium text-parchment transition-colors hover:bg-parchment/10"
            >
              Loja Online
            </Link>
          </div>
          <p className="mt-12 font-display text-sm italic text-parchment/70">
            "Guardando histórias. Compartilhando memórias."
          </p>
        </div>
      </section>

      {/* PILARES */}
      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: BookOpen, t: "Cada peça tem uma história", d: "Descrições, época, fabricante, curiosidades e raridade documentadas." },
            { icon: Sparkles, t: "Museu Digital", d: "Acervo categorizado em moedas, cédulas, videogames, vinis, calculadoras e mais." },
            { icon: Hammer, t: "Do Lixo à Arte", d: "Objetos descartados ganham nova vida em esculturas e peças únicas." },
          ].map(({ icon: Icon, t, d }) => (
            <article key={t} className="rounded-lg border border-border bg-card p-6 shadow-sm">
              <Icon className="h-7 w-7 text-gold" />
              <h3 className="mt-4 font-display text-2xl text-coffee">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="border-y border-border/60 bg-secondary/40 py-20">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-gold">Em destaque</p>
              <h2 className="mt-2 font-display text-4xl text-coffee md:text-5xl">Peças do acervo</h2>
            </div>
            <Link to="/museu" className="text-sm font-medium text-coffee underline-offset-4 hover:underline">
              Ver tudo →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destaque.map((p) => (
              <article key={p.id} className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  <img src={p.imagem} alt={p.titulo} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    <span>{p.ano}</span>
                    <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{p.raridade}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl text-coffee">{p.titulo}</h3>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{p.descricao}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">Museu Digital</p>
          <h2 className="mt-2 font-display text-4xl text-coffee md:text-5xl">Categorias do acervo</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground">
            Onze gabinetes de curiosidades, cada um dedicado a uma família de objetos que
            atravessou o tempo.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categorias.slice(0, 8).map((c) => (
            <Link key={c.slug} to="/museu/$slug" params={{ slug: c.slug }} className="group relative block overflow-hidden rounded-lg border border-border">
              <div className="aspect-square overflow-hidden">
                <img src={c.imagem} alt={c.nome} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-coffee/95 via-coffee/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="font-display text-lg text-parchment">{c.nome}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CURIOSIDADES / BLOG */}
      <section className="bg-coffee py-20 text-parchment">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-gold">Cada peça tem uma história</p>
              <h2 className="mt-2 font-display text-4xl md:text-5xl">Curiosidades & história</h2>
            </div>
            <Link to="/curiosidades" className="text-sm font-medium text-gold underline-offset-4 hover:underline">
              Ler todos →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {artigos.map((a) => (
              <article key={a.slug} className="group overflow-hidden rounded-lg border border-parchment/15 bg-coffee/40">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={a.imagem} alt={a.titulo} className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                </div>
                <div className="p-5">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-gold">{a.categoria} · {a.epoca}</p>
                  <h3 className="mt-2 font-display text-lg leading-snug">{a.titulo}</h3>
                  <p className="mt-2 text-xs text-parchment/70 line-clamp-3">{a.resumo}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Do Lixo à Arte */}
      <section className="mx-auto max-w-6xl px-5 py-24 lg:px-8">
        <div className="grid items-center gap-10 rounded-2xl border border-border bg-card p-8 md:grid-cols-2 md:p-12">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-gold">Diferencial</p>
            <h2 className="mt-3 font-display text-4xl text-coffee md:text-5xl">Do Lixo à Arte</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Engrenagens enferrujadas, chaves esquecidas, peças de máquinas que pararam no
              tempo. Em nosso atelier, o que seria descarte vira escultura, vira história
              recontada com as mãos.
            </p>
            <Link to="/do-lixo-a-arte" className="mt-6 inline-flex items-center gap-2 rounded-full bg-coffee px-6 py-3 text-sm font-medium text-parchment hover:bg-coffee/90">
              Conhecer o atelier <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="overflow-hidden rounded-xl border border-border">
            <img src={categorias[11].imagem} alt="Escultura de arte sustentável feita com engrenagens" className="h-full w-full object-cover" loading="lazy" />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
