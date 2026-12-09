import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { listarPorCategoria, resolveImagens, type ProdutoDB } from "@/lib/produtos";

const SLUG = "do-lixo-a-arte";

export const Route = createFileRoute("/do-lixo-a-arte")({
  staticData: { sitemap: true },
  head: () => pageHead("/do-lixo-a-arte", "Do Lixo à Arte — Arte Sustentável | Relíquias do Carminho", "Objetos descartados transformados em arte. Esculturas exclusivas feitas com peças antigas, engrenagens e ferragens resgatadas."),
  component: DoLixoArte,
});

function precoBR(v: number | null) {
  if (v === null || v === undefined) return null;
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function DoLixoArte() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["do-lixo-a-arte"],
    queryFn: async () => {
      const produtos = await listarPorCategoria(SLUG);
      const pares = await Promise.all(
        produtos.map(async (p: ProdutoDB) => ({
          produto: p,
          antes: await resolveImagens(p.imagens_antes),
          depois: await resolveImagens([p.imagem_url ?? "", ...(p.imagens ?? [])]),
        })),
      );
      return pares;
    },
  });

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
        {isLoading && <p className="text-sm text-muted-foreground">Carregando obras…</p>}
        {error && <p className="text-sm text-destructive">Não foi possível carregar as obras.</p>}
        {!isLoading && !error && (data?.length ?? 0) === 0 && (
          <p className="text-sm italic text-muted-foreground">
            Nenhuma obra cadastrada ainda. Cadastre uma peça na categoria “Do Lixo à Arte” no painel administrativo.
          </p>
        )}
        <div className="space-y-16">
          {(data ?? []).map(({ produto: p, antes, depois }) => (
            <article key={p.id} className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
              <div className="grid grid-cols-2 gap-2">
                <figure>
                  <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md border border-border bg-secondary/40 p-2">
                    {antes[0] ? (
                      <img src={antes[0]} alt={`${p.titulo} — antes da transformação`} className="h-full w-full object-contain grayscale" loading="lazy" />
                    ) : (
                      <span className="px-2 text-center text-[10px] uppercase tracking-widest text-muted-foreground">sem foto</span>
                    )}
                  </div>
                  <figcaption className="mt-2 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Antes</figcaption>
                  {antes.length > 1 && (
                    <div className="mt-2 grid grid-cols-3 gap-1">
                      {antes.slice(1, 4).map((src) => (
                        <img key={src} src={src} alt="" loading="lazy" className="aspect-square w-full rounded border border-border object-contain grayscale" />
                      ))}
                    </div>
                  )}
                </figure>
                <figure>
                  <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md border border-gold/60 bg-secondary/40 p-2">
                    {depois[0] ? (
                      <img src={depois[0]} alt={`${p.titulo} — depois da transformação`} className="h-full w-full object-contain" loading="lazy" />
                    ) : (
                      <span className="px-2 text-center text-[10px] uppercase tracking-widest text-muted-foreground">sem foto</span>
                    )}
                  </div>
                  <figcaption className="mt-2 text-center text-[10px] uppercase tracking-[0.3em] text-gold">Depois</figcaption>
                  {depois.length > 1 && (
                    <div className="mt-2 grid grid-cols-3 gap-1">
                      {depois.slice(1, 4).map((src) => (
                        <img key={src} src={src} alt="" loading="lazy" className="aspect-square w-full rounded border border-gold/40 bg-secondary/40 object-contain p-1" />
                      ))}
                    </div>
                  )}
                </figure>
              </div>
              <div className="flex flex-col justify-center">
                <h2 className="font-display text-3xl text-coffee">{p.titulo}</h2>
                {p.descricao && <p className="mt-4 text-sm leading-relaxed text-foreground/85">{p.descricao}</p>}
                {p.curiosidade && (
                  <p className="mt-4 border-l-2 border-gold/60 pl-3 text-sm italic leading-relaxed text-foreground/75">
                    {p.curiosidade}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {p.vendido ? (
                    <span className="rounded-full border border-border px-3 py-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">Vendido</span>
                  ) : p.a_venda ? (
                    <>
                      <span className="text-xs uppercase tracking-[0.25em] text-gold">
                        {p.preco !== null ? `À venda · ${precoBR(p.preco)}` : "Disponível para venda"}
                      </span>
                      <Link
                        to="/produto/$id"
                        params={{ id: p.id }}
                        search={{ origem: '/do-lixo-a-arte' }}
                        className="rounded-md bg-coffee px-4 py-2 text-xs uppercase tracking-widest text-parchment"
                      >
                        Ver na loja
                      </Link>
                    </>
                  ) : (
                    <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Acervo · não está à venda</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}