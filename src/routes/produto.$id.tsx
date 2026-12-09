import { pageHead } from "@/lib/seo";
import { productMetadata } from "@/lib/seo.functions";
import { supabase } from "@/integrations/supabase/client";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { buscarProduto, resolveGaleria, resolveVideoEmbed } from "@/lib/produtos";
import { Instagram, MessageCircle, ArrowLeft, ExternalLink } from "lucide-react";
import { canPurchase, productReturnLink } from "@/lib/product-context";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/produto/$id")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>): { origem?: string } => typeof search['origem'] === 'string' ? { origem: search['origem'] } : {},
  loader: ({ params }) => productMetadata({ data: params.id }),
  head: ({ params, loaderData }) => pageHead(
    `/produto/${encodeURIComponent(params.id)}`,
    `${loaderData?.titulo ?? "Peça não encontrada"} — Relíquias do Carminho`,
    loaderData?.descricao || "Peça do acervo do Relíquias do Carminho.",
    "product",
    !loaderData,
  ),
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
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-4xl text-coffee">Peça não encontrada</h1>
        <Link to="/loja" className="mt-6 inline-block text-sm text-gold underline">Voltar à Loja</Link>
      </div>
    </SiteLayout>
  ),
  component: Produto,
});

function Produto() {
  const { id } = Route.useParams();
  const { origem } = Route.useSearch();
  const { label: returnLabel, ...returnLink } = productReturnLink(origem ?? '');
  const [open, setOpen] = useState(false);
  const [ativo, setAtivo] = useState(0);

  const { data, isLoading, error } = useQuery({
    queryKey: ["produto", id],
    queryFn: async () => {
      const peca = await buscarProduto(id);
      if (!peca) return null;
      const galeria = await resolveGaleria(peca);
      return { peca, galeria };
    },
  });

  if (isLoading) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-2xl px-5 py-24 text-center text-sm text-muted-foreground">Carregando…</div>
      </SiteLayout>
    );
  }
  if (error) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-2xl px-5 py-24 text-center">
          <h1 className="font-display text-3xl text-coffee">Algo deu errado</h1>
          <p className="mt-3 text-sm text-muted-foreground">{(error as Error).message}</p>
        </div>
      </SiteLayout>
    );
  }
  if (!data) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-2xl px-5 py-24 text-center">
          <h1 className="font-display text-4xl text-coffee">Peça não encontrada</h1>
          <Link {...returnLink} className="mt-6 inline-block text-sm text-gold underline">{returnLabel}</Link>
        </div>
      </SiteLayout>
    );
  }
  const { peca, galeria } = data;
  const capa = galeria[ativo] ?? galeria[0];
  const detalhes = peca.detalhes ?? {};
  const video = resolveVideoEmbed(peca.video_url);
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-5 py-10 lg:px-8">
        <Link {...returnLink} className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-coffee">
          <ArrowLeft className="h-3 w-3" /> {returnLabel}
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="overflow-hidden rounded-lg border border-border bg-muted aspect-[4/3] p-3">
              {capa ? (
                <img src={capa} alt={peca.titulo} className="h-full w-full object-contain" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">Sem imagem</div>
              )}
            </div>
            {galeria.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {galeria.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setAtivo(i)}
                    className={`overflow-hidden rounded-md border ${i === ativo ? "border-gold" : "border-border"}`}
                  >
                    <img src={src} alt={`${peca.titulo} — foto ${i + 1}`} className="aspect-square h-full w-full bg-muted object-contain p-1" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
            {video && (
              <div className="mt-5">
                <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-gold">Vídeo</p>
                <div className="overflow-hidden rounded-lg border border-border bg-black aspect-video">
                  {video.tipo === "iframe" ? (
                    <iframe
                      src={video.src}
                      title={`${peca.titulo} — vídeo`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  ) : (
                    <video src={video.src} controls className="h-full w-full" />
                  )}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              {peca.ano && <span>{peca.ano}</span>}
              {peca.raridade && <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{peca.raridade}</span>}
            </div>
            <h1 className="mt-3 font-display text-4xl text-coffee md:text-5xl">{peca.titulo}</h1>
            {peca.fabricante && <p className="mt-2 text-sm text-muted-foreground">{peca.fabricante}</p>}

            {peca.preco !== null && (
              <p className="mt-6 font-display text-3xl text-coffee">
                R$ {Number(peca.preco).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
            )}

            {peca.descricao && (
              <p className="mt-6 text-sm leading-relaxed text-foreground/85">{peca.descricao}</p>
            )}

            {peca.curiosidade && (
              <div className="mt-6 rounded-lg border border-gold/40 bg-secondary/50 p-4">
                <p className="text-[10px] uppercase tracking-[0.25em] text-gold">Curiosidade</p>
                <p className="mt-2 text-sm italic text-foreground/85">{peca.curiosidade}</p>
              </div>
            )}

            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              {peca.estado && (
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Estado</dt>
                  <dd className="mt-1 text-foreground">{peca.estado}</dd>
                </div>
              )}
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Disponibilidade</dt>
                <dd className="mt-1 text-foreground">{peca.vendido ? "Vendido" : "Disponível"}</dd>
              </div>
              {Object.entries(detalhes)
                .filter(([, v]) => v !== null && v !== "" && v !== undefined)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{k}</dt>
                    <dd className="mt-1 text-foreground">{String(v)}</dd>
                  </div>
                ))}
            </dl>

            {canPurchase(peca) && <Button
              onClick={() => setOpen(true)}
              className="mt-8 inline-flex h-auto w-full items-center justify-center gap-2 rounded-full bg-coffee px-6 py-4 text-sm font-medium text-parchment hover:bg-coffee/90"
            >
              Quero Comprar
            </Button>}
            {(peca.link_mercado_livre || peca.link_shopee) && (
              <div className="mt-4">
                <p className="text-[10px] uppercase tracking-[0.3em] text-gold">Também à venda em</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {peca.link_mercado_livre && (
                    <a
                      href={peca.link_mercado_livre}
                      target="_blank"
                      rel="noreferrer nofollow"
                      className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-4 py-2 text-xs text-coffee hover:bg-gold/10"
                    >
                      Mercado Livre <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {peca.link_shopee && (
                    <a
                      href={peca.link_shopee}
                      target="_blank"
                      rel="noreferrer nofollow"
                      className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-4 py-2 text-xs text-coffee hover:bg-gold/10"
                    >
                      Shopee <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Frete pelos Correios (PAC / SEDEX / Mini Envios) calculado após o contato. Envio para todo o Brasil.
            </p>
          </div>
        </div>
      </div>

      {open && canPurchase(peca) && <CompraModal peca={peca.titulo} produtoId={peca.id} onClose={() => setOpen(false)} />}
    </SiteLayout>
  );
}

const WHATSAPP = "5562991479604";

function CompraModal({ peca, produtoId, onClose }: { peca: string; produtoId: string; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const [nomeEnviado, setNomeEnviado] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim() || null;
    const nome = v("nome") ?? "";
    setEnviando(true);
    const { error } = await supabase.from("pedidos").insert({
      produto_id: produtoId,
      produto_titulo: peca,
      nome,
      email: v("email"),
      telefone: v("telefone"),
      instagram: v("instagram"),
      cidade: v("cidade"),
      estado: v("estado"),
      cep: v("cep"),
    });
    setEnviando(false);
    if (error) {
      setErro("Não foi possível enviar seu pedido. Verifique os dados e tente novamente.");
      return;
    }
    setNomeEnviado(nome);
    setSent(true);
  }
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Olá! Sou ${nomeEnviado} e acabei de fazer um pedido da peça "${peca}" no site Relíquias do Carminho. Gostaria de confirmar.`)}`;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-coffee/70 p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-xl border border-border bg-parchment p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {sent ? (
          <div className="py-6 text-center">
            <h2 className="font-display text-3xl text-coffee">Pedido enviado!</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Em breve entraremos em contato para pagamento e envio.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href={waLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-coffee px-4 py-2 text-xs text-parchment">
                <MessageCircle className="h-4 w-4" /> Confirmar pedido no WhatsApp
              </a>
              <a href="https://instagram.com/reliquiasdocarminho" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-coffee px-4 py-2 text-xs text-parchment">
                <Instagram className="h-4 w-4" /> Instagram
              </a>
              <button onClick={onClose} className="rounded-full border border-border px-4 py-2 text-xs">Fechar</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h2 className="font-display text-2xl text-coffee">Quero comprar</h2>
            <p className="mt-1 text-xs text-muted-foreground">{peca}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                { name: "nome", label: "Nome completo", full: true },
                { name: "email", label: "E-mail", type: "email" },
                { name: "telefone", label: "Telefone / WhatsApp" },
                { name: "instagram", label: "Instagram" },
                { name: "cidade", label: "Cidade" },
                { name: "estado", label: "Estado" },
                { name: "cep", label: "CEP" },
              ].map((f) => (
                <label key={f.name} className={`block text-xs ${f.full ? "sm:col-span-2" : ""}`}>
                  <span className="text-muted-foreground">{f.label}</span>
                  <input required name={f.name} type={f.type ?? "text"} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground" />
                </label>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-red-700" role="alert">{erro}</p>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="rounded-full border border-border px-4 py-2 text-xs">Cancelar</button>
                <button type="submit" disabled={enviando} className="rounded-full bg-coffee px-5 py-2 text-xs text-parchment disabled:opacity-60">{enviando ? "Enviando…" : "Enviar pedido"}</button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}