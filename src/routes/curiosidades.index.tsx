import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { listarCuriosidadesPublicas, type CuriosidadeDB } from "@/lib/curiosidades";
import { resolveImagens } from "@/lib/produtos";

export const Route = createFileRoute("/curiosidades/")({
  head: () => ({
    meta: [
      { title: "Curiosidades & Blog — Relíquias do Carminho" },
      { name: "description", content: "Artigos sobre numismática, colecionismo, videogames retrô, história do Brasil, restauração e arte sustentável." },
      { property: "og:title", content: "Curiosidades & Blog — Relíquias do Carminho" },
      { property: "og:description", content: "A história por trás das peças: artigos, memórias e curiosidades do acervo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-coffee">Algo deu errado</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error instanceof Error ? error.message : String(error)}</p>
      </div>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center text-sm text-muted-foreground">Página não encontrada.</div>
    </SiteLayout>
  ),
  component: Curiosidades,
});

function Curiosidades() {
  const { data, isLoading } = useQuery({
    queryKey: ["curiosidades"],
    queryFn: async () => {
      const itens = await listarCuriosidadesPublicas();
      const capas: Record<string, string> = {};
      for (const i of itens) {
        if (i.imagem_url) capas[i.id] = i.imagem_url;
        else if (i.imagens?.[0]) {
          const [u] = await resolveImagens([i.imagens[0]]);
          if (u) capas[i.id] = u;
        }
      }
      return { itens, capas };
    },
  });

  const itens: CuriosidadeDB[] = data?.itens ?? [];
  const capas = data?.capas ?? {};

  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Blog & Curiosidades</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">A história por trás das peças</h1>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        {isLoading && <p className="text-sm text-muted-foreground">Carregando…</p>}
        {!isLoading && itens.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhuma publicação no ar ainda. Em breve, novas histórias.</p>
        )}
        <div className="grid gap-8 md:grid-cols-2">
          {itens.map((a) => (
            <article key={a.id} className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm">
              <Link to="/curiosidades/$slug" params={{ slug: a.slug }} className="block">
                {(capas[a.id] || a.video_url) && (
                  <div className="flex aspect-[16/9] items-center justify-center overflow-hidden bg-secondary/40">
                    {capas[a.id] ? (
                      <img src={capas[a.id]} alt={a.titulo} className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                    ) : (
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">Vídeo</span>
                    )}
                  </div>
                )}
                <div className="p-6">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-gold">
                    {[a.categoria, a.epoca].filter(Boolean).join(" · ") || "Curiosidade"}
                  </p>
                  <h2 className="mt-3 font-display text-2xl text-coffee">{a.titulo}</h2>
                  {a.resumo && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a.resumo}</p>}
                  {a.fonte_nome && (
                    <p className="mt-3 text-[11px] text-muted-foreground">Fonte: {a.fonte_nome}{a.autor ? ` · ${a.autor}` : ""}</p>
                  )}
                  <p className="mt-4 text-xs uppercase tracking-widest text-coffee underline">Ler publicação</p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
