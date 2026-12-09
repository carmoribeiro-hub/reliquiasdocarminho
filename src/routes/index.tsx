import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Sparkles, BookOpen, Hammer } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import hero from "@/assets/hero-reliquias.jpg";
import { categorias as categoriasEstaticas } from "@/lib/catalog";
import { listarCuriosidadesPublicas } from "@/lib/curiosidades";
import { REAL_PHOTO_CATEGORIES, categoryProductPhoto } from "@/lib/product-context";
import {
  listarCategorias,
  listarTodosProdutos,
  resolveCapas,
  resolveMapaImagens,
  type ProdutoDB,
} from "@/lib/produtos";

const homeQueryOptions = queryOptions({
  queryKey: ["home", "acervo"],
  queryFn: async () => {
    const [produtos, artigos, cats] = await Promise.all([
      listarTodosProdutos(),
      listarCuriosidadesPublicas(),
      listarCategorias(),
    ]);
    const destaques = produtos.slice(0, 6);
    const publicacoes = artigos.slice(0, 4);
    const primeiroPorCategoria = new Map<string, ProdutoDB>();
    for (const produto of produtos) {
      if (!primeiroPorCategoria.has(produto.categoria_slug)) {
        primeiroPorCategoria.set(produto.categoria_slug, produto);
      }
    }
    for (const categoria of categoriasEstaticas) {
      if (!REAL_PHOTO_CATEGORIES.has(categoria.slug)) continue;
      const produto = categoryProductPhoto(produtos, categoria.slug);
      if (produto) primeiroPorCategoria.set(categoria.slug, produto);
    }
    const produtosParaCapa = Array.from(
      new Map(
        [...destaques, ...primeiroPorCategoria.values()].map((produto) => [produto.id, produto]),
      ).values(),
    );
    const capasPecas = await resolveCapas(produtosParaCapa);
    const categoriasBase = categoriasEstaticas.map((categoria) => {
      const cadastrada = cats.find((item) => item.slug === categoria.slug);
      return {
        ...categoria,
        descricao: cadastrada?.descricao ?? categoria.descricao,
        imagem_url: cadastrada?.imagem_url ?? null,
      };
    });
    const referenciasCategorias: Record<string, string> = {};
    const referenciasArtigos: Record<string, string> = {};
    for (const categoria of categoriasBase) {
      if (categoria.imagem_url) referenciasCategorias[categoria.slug] = categoria.imagem_url;
    }
    for (const artigo of publicacoes) {
      const referencia = artigo.imagem_url || artigo.imagens.find(Boolean);
      if (referencia) referenciasArtigos[artigo.id] = referencia;
    }
    const imagensResolvidas = await resolveMapaImagens([
      ...Object.values(referenciasCategorias),
      ...Object.values(referenciasArtigos),
    ]);
    const imagensUsadas = new Set<string>();
    const categorias = categoriasBase.map((categoria) => {
      const referencia = referenciasCategorias[categoria.slug];
      const produto = primeiroPorCategoria.get(categoria.slug);
      let imagem =
        (referencia ? imagensResolvidas[referencia] : undefined) ||
        (produto ? capasPecas[produto.id] : undefined);
      if (REAL_PHOTO_CATEGORIES.has(categoria.slug) && produto && capasPecas[produto.id]) imagem = capasPecas[produto.id];
      if (!imagem && !imagensUsadas.has(categoria.imagem)) imagem = categoria.imagem;
      if (imagem) imagensUsadas.add(imagem);
      return {
        slug: categoria.slug,
        nome: categoria.nome,
        descricao: categoria.descricao,
        imagem,
      };
    });
    const capasArtigos: Record<string, string> = {};
    for (const [id, referencia] of Object.entries(referenciasArtigos)) {
      const imagem = imagensResolvidas[referencia];
      if (imagem) capasArtigos[id] = imagem;
    }
    return { destaques, publicacoes, categorias, capasPecas, capasArtigos };
  },
});

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => pageHead("/", "Relíquias do Carminho — Antiquário, Museu e Loja de Colecionáveis", "Objetos antigos, curiosidades, colecionismo e arte feita a partir da história. Guardando histórias, compartilhando memórias."),
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQueryOptions),
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-coffee">Não foi possível carregar o acervo</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error instanceof Error ? error.message : String(error)}</p>
      </div>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center text-sm text-muted-foreground">Página não encontrada.</div>
    </SiteLayout>
  ),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(homeQueryOptions);
  const { destaques, publicacoes, categorias, capasPecas, capasArtigos } = data;
  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src={hero}
            alt="Coleção de moedas, cédulas, videogame, vinil e rádio antigo sobre mesa de madeira"
            className="h-full w-full object-cover"
            width={1920}
            height={1280}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-coffee/80 via-coffee/55 to-background" />
        </div>

        <div className="mx-auto flex min-h-[88vh] max-w-6xl flex-col items-center justify-center px-5 py-24 text-center lg:px-8">
          <span className="ornament-divider mb-6 w-full max-w-xs text-[10px] uppercase tracking-[0.4em]">
            Est. Carminho
          </span>
          <h1 className="font-display text-5xl leading-[1.05] text-parchment sm:text-6xl md:text-7xl lg:text-[5.5rem]">
            Relíquias do <em className="text-gold not-italic">Carminho</em>
          </h1>
          <p className="mt-6 max-w-2xl text-base text-parchment/85 sm:text-lg">
            Objetos antigos, curiosidades, colecionismo e arte feita a partir da história.
            Cada peça carrega um pedaço de memória que recusa o esquecimento.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/museu"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-coffee shadow-lg shadow-coffee/40 transition-transform hover:-translate-y-0.5"
            >
              Explorar Acervo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/loja"
              className="inline-flex items-center gap-2 rounded-full border border-parchment/60 px-6 py-3 text-sm font-medium text-parchment transition-colors hover:bg-parchment/10"
            >
              Loja Online
            </Link>
          </div>
          <p className="mt-12 font-display text-sm italic text-parchment/70">
            "Guardando histórias. Compartilhando memórias."
          </p>
        </div>
      </section>

      {/* PILARES */}
      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: BookOpen, t: "Cada peça tem uma história", d: "Descrições, época, fabricante, curiosidades e raridade documentadas." },
            { icon: Sparkles, t: "Museu Digital", d: "Acervo categorizado em moedas, cédulas, videogames, vinis, calculadoras e mais." },
            { icon: Hammer, t: "Do Lixo à Arte", d: "Objetos descartados ganham nova vida em esculturas e peças únicas." },
          ].map(({ icon: Icon, t, d }) => (
            <article key={t} className="rounded-lg border border-border bg-card p-6 shadow-sm">
              <Icon className="h-7 w-7 text-gold" />
              <h3 className="mt-4 font-display text-2xl text-coffee">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="border-y border-border/60 bg-secondary/40 py-20">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-gold">Em destaque</p>
              <h2 className="mt-2 font-display text-4xl text-coffee md:text-5xl">Peças do acervo</h2>
            </div>
            <Link to="/museu" className="text-sm font-medium text-coffee underline-offset-4 hover:underline">
              Ver tudo →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destaques.map((p) => (
              <article key={p.id} className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                <Link to="/produto/$id" params={{ id: p.id }} search={{ origem: '/' }} className="block">
                  <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-muted">
                    {capasPecas[p.id] ? (
                      <img src={capasPecas[p.id]} alt={p.titulo} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                    ) : (
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">Sem imagem</span>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                      <span>{p.ano}</span>
                      {p.raridade && <span className="rounded-full border border-gold/60 px-2 py-0.5 text-gold">{p.raridade}</span>}
                    </div>
                    <h3 className="mt-3 font-display text-xl text-coffee">{p.titulo}</h3>
                    {p.descricao && <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{p.descricao}</p>}
                    {p.preco !== null && (
                      <p className="mt-3 font-display text-xl text-coffee">
                        R$ {Number(p.preco).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </p>
                    )}
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">Museu Digital</p>
          <h2 className="mt-2 font-display text-4xl text-coffee md:text-5xl">Categorias do acervo</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground">
            {categorias.length} gabinetes de curiosidades, cada um dedicado a uma família de objetos que
            atravessou o tempo.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categorias.map((c) => (
            <Link key={c.slug} to="/museu/$slug" params={{ slug: c.slug }} className="group relative block overflow-hidden rounded-lg border border-border">
              <div className="flex aspect-square items-center justify-center overflow-hidden bg-muted">
                {c.imagem ? (
                  <img src={c.imagem} alt={c.nome} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                ) : (
                  <span className="p-4 text-center font-display text-xl text-coffee">{c.nome}</span>
                )}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-coffee/95 via-coffee/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="font-display text-lg text-parchment">{c.nome}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CURIOSIDADES / BLOG */}
      <section className="bg-coffee py-20 text-parchment">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-gold">Cada peça tem uma história</p>
              <h2 className="mt-2 font-display text-4xl md:text-5xl">Curiosidades & história</h2>
            </div>
            <Link to="/curiosidades" className="text-sm font-medium text-gold underline-offset-4 hover:underline">
              Ler todos →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {publicacoes.length === 0 && (
              <p className="text-sm text-parchment/70">Nenhuma publicação cadastrada ainda.</p>
            )}
            {publicacoes.map((a) => (
              <article key={a.id} className="group overflow-hidden rounded-lg border border-parchment/15 bg-coffee/40">
                <Link to="/curiosidades/$slug" params={{ slug: a.slug }} className="block">
                  <div className="flex aspect-[4/3] items-center justify-center overflow-hidden">
                    {capasArtigos[a.id] ? (
                      <img src={capasArtigos[a.id]} alt={a.titulo} className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                    ) : (
                      <span className="text-xs uppercase tracking-widest text-parchment/70">Sem imagem</span>
                    )}
                  </div>
                  <div className="p-5">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-gold">{[a.categoria, a.epoca].filter(Boolean).join(" · ") || "Curiosidade"}</p>
                    <h3 className="mt-2 font-display text-lg leading-snug">{a.titulo}</h3>
                    {(a.resumo || a.conteudo) && <p className="mt-2 text-xs text-parchment/70 line-clamp-3">{a.resumo || a.conteudo}</p>}
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Do Lixo à Arte */}
      <section className="mx-auto max-w-6xl px-5 py-24 lg:px-8">
        <div className="grid items-center gap-10 rounded-2xl border border-border bg-card p-8 md:grid-cols-2 md:p-12">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-gold">Diferencial</p>
            <h2 className="mt-3 font-display text-4xl text-coffee md:text-5xl">Do Lixo à Arte</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Engrenagens enferrujadas, chaves esquecidas, peças de máquinas que pararam no
              tempo. Em nosso atelier, o que seria descarte vira escultura, vira história
              recontada com as mãos.
            </p>
            <Link to="/do-lixo-a-arte" className="mt-6 inline-flex items-center gap-2 rounded-full bg-coffee px-6 py-3 text-sm font-medium text-parchment hover:bg-coffee/90">
              Conhecer o atelier <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="overflow-hidden rounded-xl border border-border">
            <img src={categoriasEstaticas[11].imagem} alt="Escultura de arte sustentável feita com engrenagens" className="h-full w-full object-cover" loading="lazy" />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
