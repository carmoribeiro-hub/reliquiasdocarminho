import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { resolveImagens } from "@/lib/produtos";
import { slugify, type CuriosidadeDB } from "@/lib/curiosidades";

const inputCls = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm";

type Form = Omit<CuriosidadeDB, "id" | "created_at"> & { id?: string };

const vazio: Form = {
  slug: "",
  titulo: "",
  resumo: "",
  conteudo: "",
  categoria: "",
  epoca: "",
  imagem_url: "",
  imagens: [],
  video_url: "",
  autor: "",
  fonte_nome: "",
  fonte_url: "",
  creditos: "",
  destaque: false,
  ativo: true,
  ordem: 0,
};

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={"block " + (className ?? "")}>
      <span className="text-xs uppercase tracking-wider text-coffee">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function AdminCuriosidades() {
  const [itens, setItens] = useState<CuriosidadeDB[]>([]);
  const [editing, setEditing] = useState<Form | null>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string[]>([]);

  async function refresh() {
    const { data } = await supabase.from("curiosidades").select("*").order("created_at", { ascending: false });
    setItens((data ?? []) as CuriosidadeDB[]);
  }

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    (async () => {
      if (!editing) return setPreview([]);
      setPreview(await resolveImagens(editing.imagens));
    })();
  }, [editing?.imagens]);

  async function salvar() {
    if (!editing) return;
    if (!editing.titulo.trim()) return alert("Informe o título da publicação.");
    const slug = (editing.slug || slugify(editing.titulo)) || `pub-${Date.now()}`;
    const payload = {
      slug,
      titulo: editing.titulo,
      resumo: editing.resumo || null,
      conteudo: editing.conteudo || null,
      categoria: editing.categoria || null,
      epoca: editing.epoca || null,
      imagem_url: editing.imagem_url || null,
      imagens: editing.imagens ?? [],
      video_url: editing.video_url || null,
      autor: editing.autor || null,
      fonte_nome: editing.fonte_nome || null,
      fonte_url: editing.fonte_url || null,
      creditos: editing.creditos || null,
      destaque: editing.destaque,
      ativo: editing.ativo,
      ordem: Number(editing.ordem) || 0,
    };
    const { error } = editing.id
      ? await supabase.from("curiosidades").update(payload).eq("id", editing.id)
      : await supabase.from("curiosidades").insert(payload);
    if (error) return alert(error.message);
    setEditing(null);
    await refresh();
  }

  async function remover(id: string) {
    if (!confirm("Excluir esta publicação definitivamente?")) return;
    const { error } = await supabase.from("curiosidades").delete().eq("id", id);
    if (error) return alert(error.message);
    await refresh();
  }

  async function alternarAtivo(item: CuriosidadeDB) {
    const { error } = await supabase.from("curiosidades").update({ ativo: !item.ativo }).eq("id", item.id);
    if (error) return alert(error.message);
    await refresh();
  }

  async function uploadImagens(files: FileList | null) {
    if (!files || !editing) return;
    setUploading(true);
    try {
      const novas: string[] = [];
      for (const file of Array.from(files)) {
        const ext = file.name.split(".").pop() ?? "jpg";
        const path = `curiosidades/${editing.id ?? "nova"}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await supabase.storage.from("produtos").upload(path, file, { cacheControl: "3600" });
        if (error) {
          alert(`Falha ao enviar ${file.name}: ${error.message}`);
          continue;
        }
        novas.push(path);
      }
      if (novas.length) setEditing({ ...editing, imagens: [...(editing.imagens ?? []), ...novas] });
    } finally {
      setUploading(false);
    }
  }

  async function removerImagem(path: string) {
    if (!editing) return;
    if (!confirm("Remover esta foto?")) return;
    await supabase.storage.from("produtos").remove([path]);
    setEditing({ ...editing, imagens: (editing.imagens ?? []).filter((p) => p !== path) });
  }

  const ativos = useMemo(() => itens.filter((i) => i.ativo).length, [itens]);

  return (
    <div className="mt-10 rounded-lg border border-border bg-parchment/40 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-coffee">Curiosidades & Blog</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {itens.length} publicação(ões) · {ativos} ativa(s). Publicações inativas ficam ocultas no site.
          </p>
        </div>
        <button onClick={() => setEditing({ ...vazio })} className="rounded-md bg-coffee px-4 py-2 text-sm text-parchment">
          + Nova publicação
        </button>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="py-2">Título</th>
              <th className="py-2">Categoria</th>
              <th className="py-2">Fonte</th>
              <th className="py-2">Status</th>
              <th className="py-2 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {itens.length === 0 && (
              <tr><td colSpan={5} className="py-4 text-xs text-muted-foreground">Nenhuma publicação cadastrada ainda.</td></tr>
            )}
            {itens.map((i) => (
              <tr key={i.id} className="border-b border-border/60">
                <td className="py-2 pr-3">
                  <strong className="text-coffee">{i.titulo}</strong>
                  {i.destaque && <span className="ml-2 rounded-full border border-gold/60 px-2 py-0.5 text-[10px] text-gold">destaque</span>}
                </td>
                <td className="py-2 pr-3 text-muted-foreground">{i.categoria ?? "—"}</td>
                <td className="py-2 pr-3 text-muted-foreground">
                  {i.fonte_url ? (
                    <a href={i.fonte_url} target="_blank" rel="noopener noreferrer nofollow" className="underline">
                      {i.fonte_nome || "link"}
                    </a>
                  ) : "própria"}
                </td>
                <td className="py-2 pr-3">
                  <span className={i.ativo ? "text-green-800" : "text-muted-foreground"}>{i.ativo ? "Ativa" : "Inativa"}</span>
                </td>
                <td className="py-2 text-right">
                  <button onClick={() => alternarAtivo(i)} className="text-xs underline">{i.ativo ? "desativar" : "ativar"}</button>
                  <button onClick={() => setEditing({ ...i })} className="ml-3 text-xs underline">editar</button>
                  <button onClick={() => remover(i.id)} className="ml-3 text-xs text-red-700 underline">excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-coffee/50 p-4">
          <div className="mx-auto max-w-3xl rounded-lg border border-border bg-background p-6 shadow-xl">
            <h3 className="font-display text-2xl text-coffee">
              {editing.id ? "Editar publicação" : "Nova publicação"}
            </h3>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Título" className="sm:col-span-2">
                <input value={editing.titulo} onChange={(e) => setEditing({ ...editing, titulo: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Categoria (ex: Numismática)">
                <input value={editing.categoria ?? ""} onChange={(e) => setEditing({ ...editing, categoria: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Época (ex: Anos 80)">
                <input value={editing.epoca ?? ""} onChange={(e) => setEditing({ ...editing, epoca: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Resumo (aparece na listagem)" className="sm:col-span-2">
                <textarea rows={2} value={editing.resumo ?? ""} onChange={(e) => setEditing({ ...editing, resumo: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Descrição / conteúdo completo" className="sm:col-span-2">
                <textarea rows={8} value={editing.conteudo ?? ""} onChange={(e) => setEditing({ ...editing, conteudo: e.target.value })} className={inputCls} />
              </Field>

              <Field label="Fotos" className="sm:col-span-2">
                <input type="file" accept="image/*" multiple onChange={(e) => uploadImagens(e.target.files)} className="text-sm" />
                {uploading && <p className="mt-1 text-xs text-muted-foreground">Enviando…</p>}
                {preview.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(editing.imagens ?? []).map((p, idx) => (
                      <div key={p} className="relative h-24 w-24 overflow-hidden rounded border border-border bg-secondary/40">
                        {preview[idx] && <img src={preview[idx]} alt="" className="h-full w-full object-contain" />}
                        <button onClick={() => removerImagem(p)} className="absolute right-0 top-0 bg-coffee/80 px-1 text-[10px] text-parchment">x</button>
                      </div>
                    ))}
                  </div>
                )}
              </Field>
              <Field label="Ou URL de imagem externa" className="sm:col-span-2">
                <input type="url" placeholder="https://…" value={editing.imagem_url ?? ""} onChange={(e) => setEditing({ ...editing, imagem_url: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Vídeo (YouTube, Vimeo ou mp4)" className="sm:col-span-2">
                <input type="url" placeholder="https://youtube.com/watch?v=…" value={editing.video_url ?? ""} onChange={(e) => setEditing({ ...editing, video_url: e.target.value })} className={inputCls} />
              </Field>

              <div className="sm:col-span-2 rounded-md border border-gold/40 bg-parchment/50 p-3">
                <p className="text-xs uppercase tracking-wider text-coffee">Créditos / matéria de terceiros</p>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <Field label="Autor">
                    <input value={editing.autor ?? ""} onChange={(e) => setEditing({ ...editing, autor: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Veículo / site da fonte">
                    <input value={editing.fonte_nome ?? ""} onChange={(e) => setEditing({ ...editing, fonte_nome: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Link original" className="sm:col-span-2">
                    <input type="url" placeholder="https://…" value={editing.fonte_url ?? ""} onChange={(e) => setEditing({ ...editing, fonte_url: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Observação de crédito (opcional)" className="sm:col-span-2">
                    <input placeholder="Ex: Reprodução autorizada por…" value={editing.creditos ?? ""} onChange={(e) => setEditing({ ...editing, creditos: e.target.value })} className={inputCls} />
                  </Field>
                </div>
              </div>

              <Field label="Ordem de exibição">
                <input type="number" value={editing.ordem} onChange={(e) => setEditing({ ...editing, ordem: Number(e.target.value) })} className={inputCls} />
              </Field>
              <div className="flex items-end gap-5">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editing.ativo} onChange={(e) => setEditing({ ...editing, ativo: e.target.checked })} />
                  Publicação ativa
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editing.destaque} onChange={(e) => setEditing({ ...editing, destaque: e.target.checked })} />
                  Destaque
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button onClick={() => setEditing(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancelar</button>
              <button onClick={salvar} className="rounded-md bg-coffee px-4 py-2 text-sm text-parchment">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
