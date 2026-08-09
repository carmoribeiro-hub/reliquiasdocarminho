import { supabase } from "@/integrations/supabase/client";

export type CuriosidadeDB = {
  id: string;
  slug: string;
  titulo: string;
  resumo: string | null;
  conteudo: string | null;
  categoria: string | null;
  epoca: string | null;
  imagem_url: string | null;
  imagens: string[];
  video_url: string | null;
  autor: string | null;
  fonte_nome: string | null;
  fonte_url: string | null;
  creditos: string | null;
  destaque: boolean;
  ativo: boolean;
  ordem: number;
  created_at: string;
};

export function slugify(v: string): string {
  return v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function listarCuriosidadesPublicas(): Promise<CuriosidadeDB[]> {
  const { data, error } = await supabase
    .from("curiosidades")
    .select("*")
    .eq("ativo", true)
    .order("destaque", { ascending: false })
    .order("ordem")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as CuriosidadeDB[];
}

export async function buscarCuriosidade(slug: string): Promise<CuriosidadeDB | null> {
  const { data, error } = await supabase
    .from("curiosidades")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as CuriosidadeDB | null) ?? null;
}

export async function listarTodasCuriosidades(): Promise<CuriosidadeDB[]> {
  const { data, error } = await supabase
    .from("curiosidades")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as CuriosidadeDB[];
}
