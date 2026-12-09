import { useMemo, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import type { ProdutoDB, CategoriaDB } from "@/lib/produtos";

type Props = {
  produtos: ProdutoDB[];
  capas: Record<string, string>;
  categorias: CategoriaDB[];
  mostrarPreco?: boolean;
  categoriaFixa?: string;
  legendaCard?: string;
};

export function ProdutosFiltro({
  produtos,
  capas,
  categorias,
  mostrarPreco = false,
  categoriaFixa,
  legendaCard,
}: Props) {
  const origin = useLocation({ select: location => location.pathname });
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<string>(categoriaFixa ?? "");
  const [raridade, setRaridade] = useState("");
  const [estado, setEstado] = useState("");
  const [ordem, setOrdem] = useState<"recentes" | "az" | "preco_asc" | "preco_desc" | "ano_asc" | "ano_desc">("recentes");

  const raridades = useMemo(
    () => Array.from(new Set(produtos.map((p) => p.raridade).filter(Boolean) as string[])).sort(),
    [produtos],
  );
  const estados = useMemo(
    () => Array.from(new Set(produtos.map((p) => p.estado).filter(Boolean) as string[])).sort(),
    [produtos],
  );

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    let lista = produtos.filter((p) => {
      if (categoria && p.categoria_slug !== categoria) return false;
      if (raridade && p.raridade !== raridade) return false;
      if (estado && p.estado !== estado) return false;
      if (!q) return true;
      const alvo = [
        p.titulo,
        p.fabricante,
        p.descricao,
        p.curiosidade,
        p.ano,
        p.raridade,
        p.estado,
        p.categoria_slug,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return alvo.includes(q);
    });
    const parseAno = (a: string | null) => {
      if (!a) return 0;
      const m = a.match(/\d{3,4}/);
      return m ? Number(m[0]) : 0;
    };
    lista = [...lista].sort((a, b) => {
      switch (ordem) {
        case "az":
          return a.titulo.localeCompare(b.titulo, "pt-BR");
        case "preco_asc":
          return (a.preco ?? Infinity) - (b.preco ?? Infinity);
        case "preco_desc":
          return (b.preco ?? -Infinity) - (a.preco ?? -Infinity);
        case "ano_asc":
          return parseAno(a.ano) - parseAno(b.ano);
        case "ano_desc":
          return parseAno(b.ano) - parseAno(a.ano);
        default:
          return 0;
      }
    });
    return lista;
  }, [produtos, busca, categoria, raridade, estado, ordem]);

  const limpar = () => {
    setBusca("");
    if (!categoriaFixa) setCategoria("");
    setRaridade("");
    setEstado("");
    setOrdem("recentes");
  };

  const temFiltro = busca || (!categoriaFixa && categoria) || raridade || estado || ordem !== "recentes";

  return (
    <div>
      <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por título, fabricante, ano, descrição…"
              className="w-full rounded-md border border-border bg-background px-4 py-2.5 pr-10 text-sm outline-none focus:border-gold"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">⌕</span>
          </div>
          <select
            value={ordem}
            onChange={(e) => setOrdem(e.target.value as typeof ordem)}
            className="rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-gold"
          >
            <option value="recentes">Mais recentes</option>
            <option value="az">A – Z</option>
            {mostrarPreco && <option value="preco_asc">Menor preço</option>}
            {mostrarPreco && <option value="preco_desc">Maior preço</option>}
            <option value="ano_asc">Ano (mais antigo)</option>
            <option value="ano_desc">Ano (mais recente)</option>
          </select>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {!categoriaFixa && (
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-gold"
            >
              <option value="">Todas as categorias</option>
              {categorias.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.nome}
                </option>
              ))}
            </select>
          )}
          <select
            value={raridade}
            onChange={(e) => setRaridade(e.target.value)}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-gold"
            disabled={raridades.length === 0}
          >
            <option value="">Todas as raridades</option>
            {raridades.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-gold"
            disabled={estados.length === 0}
          >
            <option value="">Qualquer estado</option>
            {estados.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {filtrados.length} {filtrados.length === 1 ? "peça encontrada" : "peças encontradas"}
          </span>
          {temFiltro && (
            <button onClick={limpar} className="text-gold hover:underline">
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      <div className="mt-8">
        {filtrados.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-card p-12 text-center">
            <p className="font-display text-2xl text-coffee">Nenhuma peça encontrada</p>
            <p className="mt-2 text-sm text-muted-foreground">Ajuste a busca ou limpe os filtros.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtrados.map((p) => (
              <Link
                key={p.id}
                to="/produto/$id"
                params={{ id: p.id }}
                search={{ origem: origin }}
                className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm transition hover:border-gold hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted p-2">
                  {capas[p.id] ? (
                    <img
                      src={capas[p.id]}
                      alt={p.titulo}
                      className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                      Sem imagem
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    <span>{p.ano ?? ""}</span>
                    {p.raridade && (
                      <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{p.raridade}</span>
                    )}
                  </div>
                  <h2 className="mt-3 font-display text-xl text-coffee">{p.titulo}</h2>
                  {p.fabricante && <p className="mt-1 text-xs text-muted-foreground">{p.fabricante}</p>}
                  {mostrarPreco && p.preco !== null && (
                    <p className="mt-3 text-lg font-medium text-coffee">
                      R$ {Number(p.preco).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                  )}
                  {!mostrarPreco && p.descricao && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{p.descricao}</p>
                  )}
                  {legendaCard && <p className="mt-3 text-[11px] text-muted-foreground">{legendaCard}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}