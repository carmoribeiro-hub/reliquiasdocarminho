import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { listarProdutosAVenda, listarCategorias, resolveCapas } from "@/lib/produtos";
import { ProdutosFiltro } from "@/components/ProdutosFiltro";

export const Route = createFileRoute("/loja")({
  staticData: { sitemap: true },
  head: () => pageHead("/loja", "Loja Online — Relíquias do Carminho", "Loja de colecionáveis, antiguidades, arte sustentável e peças restauradas. Envio para todo o Brasil."),
  component: Loja,
});

function Loja() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["loja", "produtos"],
    queryFn: async () => {
      const [produtos, cats] = await Promise.all([listarProdutosAVenda(), listarCategorias()]);
      const capas = await resolveCapas(produtos);
      return { produtos, cats, capas };
    },
  });
  const produtos = data?.produtos ?? [];
  const cats = data?.cats ?? [];
  const capas = data?.capas ?? {};
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Loja Online</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">Peças à venda</h1>
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
            Busque pelo nome ou filtre por categoria, raridade e preço. Clique em uma peça para
            enviar seu interesse — o checkout completo com frete dos Correios chega em breve.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        {isLoading && <p className="text-sm text-muted-foreground">Carregando peças…</p>}
        {error && <p className="text-sm text-destructive">Não foi possível carregar as peças.</p>}
        {!isLoading && !error && (
          <ProdutosFiltro produtos={produtos} capas={capas} categorias={cats} mostrarPreco />
        )}
      </div>
    </SiteLayout>
  );
}