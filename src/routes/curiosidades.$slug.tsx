import { useEffect, useState } from "react";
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
        <p className="mt-3 text-sm text-muted-foreground">{error instanceof Error ? error.message : String(error)}</p>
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
  return <PublicacaoConteudo />;
}

function Galeria({ fotos, titulo }: { fotos: string[]; titulo: string }) {
  const [ativa, setAtiva] = useState(0);
  const [zoom, setZoom] = useState(false);
  const atual = fotos[Math.min(ativa, fotos.length - 1)];

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(false);
      if (e.key === "ArrowRight") setAtiva((i) => (i + 1) % fotos.length);
      if (e.key === "ArrowLeft") setAtiva((i) => (i - 1 + fotos.length) % fotos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom, fotos.length]);

  return (
    <div className="mt-8">
      <div className="relative flex justify-center overflow-hidden rounded-lg border border-border bg-secondary/30">
        <button type="button" onClick={() => setZoom(true)} className="w-full cursor-zoom-in">
          <img src={atual} alt={titulo} className="max-h-[70vh] w-full object-contain p-2" />
        </button>
        {fotos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              onClick={() => setAtiva((i) => (i - 1 + fotos.length) % fotos.length)}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-coffee/70 px-3 py-2 text-parchment"
            >‹</button>
            <button
              type="button"
              aria-label="Próxima foto"
              onClick={() => setAtiva((i) => (i + 1) % fotos.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-coffee/70 px-3 py-2 text-parchment"
            >›</button>
            <span className="absolute bottom-2 right-3 rounded bg-coffee/70 px-2 py-0.5 text-[11px] text-parchment">
              {ativa + 1}/{fotos.length}
            </span>
          </>
        )}
      </div>

      {fotos.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {fotos.map((f, i) => (
            <button
              key={f + i}
              type="button"
              onClick={() => setAtiva(i)}
              aria-label={`Ver foto ${i + 1}`}
              className={
                "flex aspect-square items-center justify-center overflow-hidden rounded border bg-secondary/30 " +
                (i === ativa ? "border-gold ring-1 ring-gold" : "border-border")
              }
            >
              <img src={f} alt={`${titulo} — foto ${i + 1}`} loading="lazy" className="h-full w-full object-contain p-1" />
            </button>
          ))}
        </div>
      )}

      {zoom && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-coffee/90 p-4"
          onClick={() => setZoom(false)}
        >
          <img src={atual} alt={titulo} className="max-h-[90vh] max-w-full object-contain" />
          <button type="button" aria-label="Fechar" className="absolute right-4 top-4 text-2xl text-parchment">×</button>
        </div>
      )}
    </div>
  );
}

function PublicacaoConteudo() {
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

        {fotos.length > 0 && <Galeria fotos={fotos} titulo={item.titulo} />}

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
