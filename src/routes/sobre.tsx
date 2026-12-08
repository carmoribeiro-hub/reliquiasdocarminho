import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import hero from "@/assets/hero-reliquias.jpg";

export const Route = createFileRoute("/sobre")({
  staticData: { sitemap: true },
  head: () => pageHead("/sobre", "Sobre o Carminho — Relíquias do Carminho", "A história por trás do projeto: paixão por objetos que carregam memórias e merecem continuar vivos."),
  component: Sobre,
});

function Sobre() {
  return (
    <SiteLayout>
      <section className="relative isolate overflow-hidden border-b border-border/60">
        <img src={hero} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30" loading="lazy" />
        <div className="absolute inset-0 -z-10 bg-parchment/70" />
        <div className="mx-auto max-w-3xl px-5 py-24 text-center lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Sobre</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">A paixão por guardar memórias</h1>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-5 py-16 text-lg leading-relaxed text-foreground/85 lg:px-8">
        <p className="first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-none first-letter:text-gold">
          Relíquias do Carminho nasceu da paixão por objetos que carregam memórias.
          Cada peça preservada representa uma parte da história que merece continuar viva.
        </p>
        <p className="mt-6">
          O que começou como um cantinho de coisas guardadas com afeto se tornou um
          antiquário digital, um museu virtual e uma loja para colecionadores —
          unindo numismática, colecionismo retrô, restauração e arte sustentável.
        </p>
        <p className="mt-6">
          Trabalhamos com curadoria cuidadosa: cada item é fotografado, catalogado
          e contextualizado. Você não compra apenas um objeto — leva consigo uma história
          que atravessou décadas para chegar até suas mãos.
        </p>
        <p className="mt-10 font-display text-2xl italic text-coffee">
          "Guardando histórias. Compartilhando memórias."
        </p>
      </article>
    </SiteLayout>
  );
}