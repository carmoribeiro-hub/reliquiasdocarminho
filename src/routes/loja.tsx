import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { pecas } from "@/lib/catalog";

export const Route = createFileRoute("/loja")({
  head: () => ({
    meta: [
      { title: "Loja Online — Relíquias do Carminho" },
      { name: "description", content: "Loja de colecionáveis, antiguidades, arte sustentável e peças restauradas. Envio para todo o Brasil." },
    ],
  }),
  component: Loja,
});

function Loja() {
  const produtos = pecas.filter((p) => p.preco !== undefined && !p.vendido);
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Loja Online</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">Peças à venda</h1>
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
            Clique em uma peça para enviar seu interesse. Em breve teremos pagamento online,
            cálculo de frete pelos Correios e checkout completo. Por ora, fechamos cada venda
            de forma personalizada, como sempre foi feito em um bom antiquário.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {produtos.map((p) => (
            <Link
              key={p.id}
              to="/produto/$id"
              params={{ id: p.id }}
              className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img src={p.imagem} alt={p.titulo} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                  <span>{p.ano}</span>
                  <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{p.raridade}</span>
                </div>
                <h2 className="mt-3 font-display text-xl text-coffee">{p.titulo}</h2>
                <p className="mt-3 text-lg font-medium text-coffee">
                  R$ {p.preco!.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}