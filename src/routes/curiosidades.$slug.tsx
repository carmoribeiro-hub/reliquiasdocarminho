import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { buscarCuriosidade } from "@/lib/curiosidades";
import { resolveImagens, resolveVideoEmbed } from "@/lib/produtos";

export const Route = createFileRoute("/curiosidades/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `Curiosidade — Relíquias do Carminho` },
      { name: "description", content: `Publicação ${params.slug} do blog Relíquias do Carminho: história, memória e colecionismo.` },
      { property: "og:title", content: "Curiosidade — Relíquias do Carminho" },
      { property: "og:description", content: "História, memória e colecionismo no blog do Relíquias do Carminho." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-coffee">Algo deu errado</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error.message}</p>
      </div>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center text-sm text-muted-foreground">Publicação não encontrada.</div>
    </SiteLayout>
  ),
  component: Publicacao,
});

function Publicacao() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["curiosidade", slug],
    queryFn: async () => {
      const item = await buscarCuriosidade(slug);
      if (!item) return { item: null, fotos: [] as string[] };
      const fotos = [
        ...(item.imagem_url ? [item.imagem_url] : []),
        ...(await resolveImagens(item.imagens)),
      ];
      return { item, fotos };
    },
  });

  if (isLoading) {
    return <SiteLayout><div className="mx-auto max-w-3xl px-5 py-24 text-center text-sm text-muted-foreground">Carregando…</div></SiteLayout>;
  }
  const item = data?.item;
  if (!item || !item.ativo) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-2xl px-5 py-24 text-center">
          <h1 className="font-display text-3xl text-coffee">Publicação indisponível</h1>
          <Link to="/curiosidades" className="mt-4 inline-block text-sm underline">Voltar às curiosidades</Link>
        </div>
      </SiteLayout>
    );
  }
  const fotos = data?.fotos ?? [];
  const video = resolveVideoEmbed(item.video_url);

  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-5 py-14 lg:px-8">
        <Link to="/curiosidades" className="text-xs uppercase tracking-widest text-muted-foreground underline">← Curiosidades</Link>
        <p className="mt-6 text-[11px] uppercase tracking-[0.3em] text-gold">
          {[item.categoria, item.epoca].filter(Boolean).join(" · ") || "Curiosidade"}
        </p>
        <h1 className="mt-3 font-display text-4xl text-coffee md:text-5xl">{item.titulo}</h1>
        {item.resumo && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{item.resumo}</p>}

        {fotos[0] && (
          <div className="mt-8 flex justify-center overflow-hidden rounded-lg border border-border bg-secondary/30">
            <img src={fotos[0]} alt={item.titulo} className="max-h-[70vh] w-full object-contain" />
          </div>
        )}

        {video && (
          <div className="mt-8 aspect-video overflow-hidden rounded-lg border border-border bg-black">
            {video.tipo === "iframe" ? (
              <iframe src={video.src} title={item.titulo} allowFullScreen className="h-full w-full" />
            ) : (
              <video src={video.src} controls className="h-full w-full" />
            )}
          </div>
        )}

        {item.conteudo && (
          <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-foreground">
            {item.conteudo.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
          </div>
        )}

        {fotos.length > 1 && (
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {fotos.slice(1).map((f) => (
              <div key={f} className="flex aspect-square items-center justify-center overflow-hidden rounded border border-border bg-secondary/30">
                <img src={f} alt={item.titulo} className="h-full w-full object-contain" loading="lazy" />
              </div>
            ))}
          </div>
        )}

        {(item.autor || item.fonte_nome || item.fonte_url || item.creditos) && (
          <footer className="mt-12 rounded-lg border border-gold/40 bg-parchment/50 p-5 text-sm text-muted-foreground">
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Créditos</p>
            {item.autor && <p className="mt-2">Autor: <strong className="text-coffee">{item.autor}</strong></p>}
            {item.fonte_nome && <p className="mt-1">Publicado originalmente em: {item.fonte_nome}</p>}
            {item.fonte_url && (
              <p className="mt-1">
                <a href={item.fonte_url} target="_blank" rel="noopener noreferrer nofollow" className="underline">Ver matéria original</a>
              </p>
            )}
            {item.creditos && <p className="mt-2 italic">{item.creditos}</p>}
          </footer>
        )}
      </article>
    </SiteLayout>
  );
}
