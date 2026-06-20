import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import arte from "@/assets/cat-arte.jpg";
import maquinas from "@/assets/cat-maquinas.jpg";
import radios from "@/assets/cat-radios.jpg";

export const Route = createFileRoute("/do-lixo-a-arte")({
  head: () => ({
    meta: [
      { title: "Do Lixo à Arte — Arte Sustentável | Relíquias do Carminho" },
      { name: "description", content: "Objetos descartados transformados em arte. Esculturas exclusivas feitas com peças antigas, engrenagens e ferragens resgatadas." },
    ],
  }),
  component: DoLixoArte,
});

const projetos = [
  {
    titulo: "Memória Mecânica",
    antes: maquinas,
    depois: arte,
    processo: "Engrenagens de relógios parados, chaves esquecidas e parafusos enferrujados foram limpos, soldados e tratados para compor uma escultura assinada.",
  },
  {
    titulo: "Voz do Tempo",
    antes: radios,
    depois: arte,
    processo: "Carcaça de rádio valvulado dos anos 50 foi reaproveitada como base para uma luminária artística com componentes originais visíveis.",
  },
];

function DoLixoArte() {
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-coffee py-20 text-parchment">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Diferencial</p>
          <h1 className="mt-3 font-display text-5xl md:text-6xl">Do Lixo à Arte</h1>
          <p className="mt-5 max-w-2xl text-sm text-parchment/85">
            Onde alguns enxergam descarte, vemos matéria-prima para a memória.
            Cada peça do nosso atelier nasce de objetos resgatados — restaurados, repensados
            e devolvidos ao mundo como arte única.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-16 lg:px-8">
        <div className="space-y-16">
          {projetos.map((p) => (
            <article key={p.titulo} className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
              <div className="grid grid-cols-2 gap-2">
                <figure>
                  <div className="aspect-square overflow-hidden rounded-md border border-border">
                    <img src={p.antes} alt="Antes" className="h-full w-full object-cover grayscale" loading="lazy" />
                  </div>
                  <figcaption className="mt-2 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Antes</figcaption>
                </figure>
                <figure>
                  <div className="aspect-square overflow-hidden rounded-md border border-gold/60">
                    <img src={p.depois} alt="Depois" className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  <figcaption className="mt-2 text-center text-[10px] uppercase tracking-[0.3em] text-gold">Depois</figcaption>
                </figure>
              </div>
              <div className="flex flex-col justify-center">
                <h2 className="font-display text-3xl text-coffee">{p.titulo}</h2>
                <p className="mt-4 text-sm leading-relaxed text-foreground/85">{p.processo}</p>
                <p className="mt-6 text-xs uppercase tracking-[0.25em] text-gold">Peça única · Disponível para venda</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}