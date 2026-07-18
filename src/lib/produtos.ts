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
  const map: Record<string, string> = {};
  if (paths.length === 0) return map;
  const { data } = await supabase.storage
    .from("produtos")
    .createSignedUrls(paths, 60 * 60 * 24);
  (data ?? []).forEach((s) => {
    if (s.path && s.signedUrl) map[s.path] = s.signedUrl;
  });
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