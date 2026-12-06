import { assinarImagens } from "./storage.functions";
import { supabase } from "@/integrations/supabase/client";

export type ProdutoDB = {
  id: string;
  titulo: string;
  categoria_slug: string;
  ano: string | null;
  fabricante: string | null;
  estado: string | null;
  raridade: string | null;
  preco: number | null;
  imagem_url: string | null;
  imagens: string[];
  imagens_antes: string[];
  video_url: string | null;
  link_mercado_livre: string | null;
  link_shopee: string | null;
  descricao: string | null;
  curiosidade: string | null;
  a_venda: boolean;
  vendido: boolean;
  destaque: boolean;
  detalhes: Record<string, unknown>;
};

function isHttpUrl(v: string | null | undefined): v is string {
  return !!v && /^https?:\/\//i.test(v);
}

async function signPaths(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  let map: Record<string, string> = {};
  try {
    map = await assinarImagens({ data: { paths } });
  } catch {
    map = {};
  }
  // Arquivos ainda não salvos (pré-visualização do admin): assina direto, permitido só a admins.
  const faltando = paths.filter((p) => !map[p]);
  if (faltando.length && typeof window !== "undefined") {
    const { data } = await supabase.storage.from("produtos").createSignedUrls(faltando, 60 * 60 * 24);
    (data ?? []).forEach((s) => {
      if (s.path && s.signedUrl) map[s.path] = s.signedUrl;
    });
  }
  return map;
}

/** Resolve todas as imagens de um produto (capa + galeria) para URLs públicas. */
export async function resolveGaleria(p: Pick<ProdutoDB, "imagem_url" | "imagens">): Promise<string[]> {
  const paths = (p.imagens ?? []).filter((x) => x && !isHttpUrl(x));
  const signed = await signPaths(paths);
  const galeria: string[] = [];
  if (isHttpUrl(p.imagem_url)) galeria.push(p.imagem_url!);
  for (const item of p.imagens ?? []) {
    if (!item) continue;
    if (isHttpUrl(item)) galeria.push(item);
    else if (signed[item]) galeria.push(signed[item]);
  }
  return Array.from(new Set(galeria));
}

/** Resolve uma lista arbitrária de caminhos/URLs para URLs exibíveis. */
export async function resolveImagens(itens: string[] | null | undefined): Promise<string[]> {
  const lista = (itens ?? []).filter(Boolean);
  const paths = lista.filter((x) => !isHttpUrl(x));
  const signed = await signPaths(paths);
  const out: string[] = [];
  for (const item of lista) {
    if (isHttpUrl(item)) out.push(item);
    else if (signed[item]) out.push(signed[item]);
  }
  return Array.from(new Set(out));
}

/** Resolve caminhos e URLs preservando a associação com cada referência original. */
export async function resolveMapaImagens(itens: string[] | null | undefined): Promise<Record<string, string>> {
  const lista = Array.from(new Set((itens ?? []).filter(Boolean)));
  const paths = lista.filter((x) => !isHttpUrl(x));
  const signed = await signPaths(paths);
  const map: Record<string, string> = {};
  for (const item of lista) {
    if (isHttpUrl(item)) map[item] = item;
    else if (signed[item]) map[item] = signed[item];
  }
  return map;
}

/** Resolve apenas a capa (para listagem). */
export async function resolveCapas(produtos: ProdutoDB[]): Promise<Record<string, string>> {
  const pathsPorProduto: Record<string, string> = {};
  const pathsParaAssinar: string[] = [];
  for (const p of produtos) {
    if (isHttpUrl(p.imagem_url)) {
      pathsPorProduto[p.id] = p.imagem_url!;
      continue;
    }
    const primeira = (p.imagens ?? []).find((x) => !!x);
    if (!primeira) continue;
    if (isHttpUrl(primeira)) {
      pathsPorProduto[p.id] = primeira;
    } else {
      pathsParaAssinar.push(primeira);
      pathsPorProduto[p.id] = primeira; // será substituída
    }
  }
  const signed = await signPaths(pathsParaAssinar);
  for (const id of Object.keys(pathsPorProduto)) {
    const v = pathsPorProduto[id];
    if (signed[v]) pathsPorProduto[id] = signed[v];
  }
  return pathsPorProduto;
}

export async function listarProdutosAVenda(): Promise<ProdutoDB[]> {
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .eq("a_venda", true)
    .eq("vendido", false)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ProdutoDB[];
}

export async function buscarProduto(id: string): Promise<ProdutoDB | null> {
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as ProdutoDB | null) ?? null;
}

export async function listarTodosProdutos(): Promise<ProdutoDB[]> {
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ProdutoDB[];
}

export async function listarPorCategoria(slug: string): Promise<ProdutoDB[]> {
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .eq("categoria_slug", slug)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ProdutoDB[];
}

export type CategoriaDB = { slug: string; nome: string; descricao: string | null; imagem_url: string | null };

export async function listarCategorias(): Promise<CategoriaDB[]> {
  const { data, error } = await supabase
    .from("categorias")
    .select("slug, nome, descricao, imagem_url")
    .order("nome");
  if (error) throw error;
  return (data ?? []) as CategoriaDB[];
}

/** Converte um link de YouTube/Vimeo/mp4 num src <iframe|video> ou null. */
export function resolveVideoEmbed(url: string | null | undefined): { tipo: "iframe" | "video"; src: string } | null {
  if (!url) return null;
  const v = url.trim();
  if (!v) return null;
  // YouTube
  const yt = v.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
  if (yt) return { tipo: "iframe", src: `https://www.youtube.com/embed/${yt[1]}` };
  // Vimeo
  const vm = v.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { tipo: "iframe", src: `https://player.vimeo.com/video/${vm[1]}` };
  // Arquivo direto
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(v)) return { tipo: "video", src: v };
  // fallback iframe genérico
  return { tipo: "iframe", src: v };
}