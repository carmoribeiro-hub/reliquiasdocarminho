import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { listarTodosProdutos, listarCategorias, resolveCapas } from "@/lib/produtos";
import { ProdutosFiltro } from "@/components/ProdutosFiltro";

export const Route = createFileRoute("/acervo")({
  staticData: { sitemap: true },
  head: () => pageHead("/acervo", "Acervo Histórico — Relíquias do Carminho", "Acervo histórico completo: peças catalogadas com ano, fabricante, estado de conservação e raridade."),
  component: Acervo,
});

function Acervo() {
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
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Acervo Histórico</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">Cada peça tem uma história</h1>
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
            Catálogo aberto do acervo. Busque pelo nome, filtre por categoria, raridade ou estado de conservação.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        {isLoading ? (
          <p className="text-center text-sm text-muted-foreground">Carregando acervo…</p>
        ) : (
          <ProdutosFiltro produtos={produtos} capas={capas} categorias={cats} mostrarPreco={false} legendaCard="acervo pessoal" />
        )}
      </div>
    </SiteLayout>
  );
}