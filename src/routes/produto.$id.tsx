import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { pecas } from "@/lib/catalog";
import { Instagram, Mail, MessageCircle, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/produto/$id")({
  head: ({ params }) => {
    const p = pecas.find((x) => x.id === params.id);
    return {
      meta: [
        { title: `${p?.titulo ?? "Peça"} — Relíquias do Carminho` },
        { name: "description", content: p?.descricao ?? "Peça do acervo." },
        { property: "og:image", content: p?.imagem ?? "" },
      ],
    };
  },
  loader: ({ params }) => {
    const peca = pecas.find((p) => p.id === params.id);
    if (!peca) throw notFound();
    return { peca };
  },
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-4xl text-coffee">Peça não encontrada</h1>
        <Link to="/loja" className="mt-6 inline-block text-sm text-gold underline">Voltar à Loja</Link>
      </div>
    </SiteLayout>
  ),
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-coffee">Algo deu errado</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error.message}</p>
      </div>
    </SiteLayout>
  ),
  component: Produto,
});

function Produto() {
  const { peca } = Route.useLoaderData();
  const [open, setOpen] = useState(false);
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-5 py-10 lg:px-8">
        <Link to="/loja" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-coffee">
          <ArrowLeft className="h-3 w-3" /> Voltar à loja
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="overflow-hidden rounded-lg border border-border bg-muted">
            <img src={peca.imagem} alt={peca.titulo} className="h-full w-full object-cover" />
          </div>

          <div>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              <span>{peca.ano}</span>
              <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{peca.raridade}</span>
            </div>
            <h1 className="mt-3 font-display text-4xl text-coffee md:text-5xl">{peca.titulo}</h1>
            {peca.fabricante && <p className="mt-2 text-sm text-muted-foreground">{peca.fabricante}</p>}

            {peca.preco !== undefined && (
              <p className="mt-6 font-display text-3xl text-coffee">
                R$ {peca.preco.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
            )}

            <p className="mt-6 text-sm leading-relaxed text-foreground/85">{peca.descricao}</p>

            <div className="mt-6 rounded-lg border border-gold/40 bg-secondary/50 p-4">
              <p className="text-[10px] uppercase tracking-[0.25em] text-gold">Curiosidade</p>
              <p className="mt-2 text-sm italic text-foreground/85">{peca.curiosidade}</p>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Estado</dt>
                <dd className="mt-1 text-foreground">{peca.estado}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Disponibilidade</dt>
                <dd className="mt-1 text-foreground">{peca.vendido ? "Vendido" : "Disponível"}</dd>
              </div>
            </dl>

            <button
              onClick={() => setOpen(true)}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-coffee px-6 py-4 text-sm font-medium text-parchment hover:bg-coffee/90"
            >
              Quero Comprar
            </button>
            <p className="mt-3 text-xs text-muted-foreground">
              Frete pelos Correios (PAC / SEDEX / Mini Envios) calculado após o contato. Envio para todo o Brasil.
            </p>
          </div>
        </div>
      </div>

      {open && <CompraModal peca={peca.titulo} onClose={() => setOpen(false)} />}
    </SiteLayout>
  );
}

function CompraModal({ peca, onClose }: { peca: string; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-coffee/70 p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-xl border border-border bg-parchment p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {sent ? (
          <div className="py-6 text-center">
            <h2 className="font-display text-3xl text-coffee">Pedido enviado!</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Em breve entraremos em contato para pagamento e envio.
            </p>
            <div className="mt-6 flex justify-center gap-3">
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
              <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <MessageCircle className="h-3 w-3" /> Encaminhamos para WhatsApp, Instagram e e-mail.
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="rounded-full border border-border px-4 py-2 text-xs">Cancelar</button>
                <button type="submit" className="rounded-full bg-coffee px-5 py-2 text-xs text-parchment">Enviar pedido</button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}