import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { listarTodosProdutos, listarCategorias, resolveCapas } from "@/lib/produtos";

export const Route = createFileRoute("/acervo")({
  head: () => ({
    meta: [
      { title: "Acervo Histórico — Relíquias do Carminho" },
      { name: "description", content: "Acervo histórico completo: peças catalogadas com ano, fabricante, estado de conservação e raridade." },
    ],
  }),
  component: Acervo,
});

function Acervo() {
  const [filtro, setFiltro] = useState<string>("");
  const { data, isLoading } = useQuery({
    queryKey: ["acervo"],
    queryFn: async () => {
      const [produtos, cats] = await Promise.all([listarTodosProdutos(), listarCategorias()]);
      const capas = await resolveCapas(produtos);
      return { produtos, cats, capas };
    },
  });
  const produtos = data?.produtos ?? [];
  const cats = data?.cats ?? [];
  const capas = data?.capas ?? {};
  const visiveis = filtro ? produtos.filter((p) => p.categoria_slug === filtro) : produtos;
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Acervo Histórico</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">Cada peça tem uma história</h1>
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
            Catálogo aberto do acervo. Filtre por categoria ou navegue por todas as peças abaixo.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() => setFiltro("")}
              className={`rounded-full border px-3 py-1 text-xs ${filtro === "" ? "border-gold bg-gold/10 text-coffee" : "border-border bg-background text-muted-foreground hover:border-gold"}`}
            >
              Todas ({produtos.length})
            </button>
            {cats.map((c) => {
              const total = produtos.filter((p) => p.categoria_slug === c.slug).length;
              if (total === 0) return null;
              return (
                <button
                  key={c.slug}
                  onClick={() => setFiltro(c.slug)}
                  className={`rounded-full border px-3 py-1 text-xs ${filtro === c.slug ? "border-gold bg-gold/10 text-coffee" : "border-border bg-background text-muted-foreground hover:border-gold"}`}
                >
                  {c.nome} ({total})
                </button>
              );
            })}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        {isLoading ? (
          <p className="text-center text-sm text-muted-foreground">Carregando acervo…</p>
        ) : visiveis.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-card p-12 text-center">
            <p className="font-display text-2xl text-coffee">Nenhuma peça cadastrada nesta categoria ainda.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visiveis.map((p) => (
              <Link
                to="/produto/$id"
                params={{ id: p.id }}
                key={p.id}
                className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm transition hover:border-gold"
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  {capas[p.id] ? (
                    <img src={capas[p.id]} alt={p.titulo} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">Sem imagem</div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    <span>{p.ano ?? ""}</span>
                    {p.raridade && <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{p.raridade}</span>}
                  </div>
                  <h2 className="mt-3 font-display text-xl text-coffee">{p.titulo}</h2>
                  {p.descricao && <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{p.descricao}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}