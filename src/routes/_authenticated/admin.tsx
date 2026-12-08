import { pageHead } from "@/lib/seo";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";
import { categorias as staticCategorias } from "@/lib/catalog";
import { AdminCuriosidades } from "@/components/AdminCuriosidades";
import { AdminPedidos } from "@/components/AdminPedidos";
import { AdminMensagens } from "@/components/AdminMensagens";
import { gerarTextoIA } from "@/lib/ia.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  component: AdminPage,
  head: () => pageHead("/admin", "Painel Administrativo — Relíquias do Carminho", "Administração do acervo Relíquias do Carminho.", "website", true),
});

type Produto = {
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
  detalhes: Record<string, unknown>;
  a_venda: boolean;
  vendido: boolean;
  destaque: boolean;
};

type Categoria = { slug: string; nome: string; descricao: string | null; imagem_url?: string | null };

type CampoTipo = "text" | "textarea" | "number" | "date" | "url" | "select" | "boolean";
type CampoDef = {
  id: string;
  categoria_slug: string;
  chave: string;
  rotulo: string;
  tipo: CampoTipo;
  obrigatorio: boolean;
  opcoes: string[];
  ordem: number;
  ajuda: string | null;
};

const TIPOS_CAMPO: { value: CampoTipo; label: string }[] = [
  { value: "text", label: "Texto curto" },
  { value: "textarea", label: "Texto longo" },
  { value: "number", label: "Número" },
  { value: "date", label: "Data" },
  { value: "url", label: "URL/Link" },
  { value: "select", label: "Seleção (opções)" },
  { value: "boolean", label: "Sim/Não" },
];

const RARIDADES = ["Comum", "Pouco Comum", "Raro", "Muito Raro", "Peça Única"];

const emptyProduto: Omit<Produto, "id"> = {
  titulo: "",
  categoria_slug: "",
  ano: "",
  fabricante: "",
  estado: "",
  raridade: "Comum",
  preco: null,
  imagem_url: "",
  imagens: [],
  imagens_antes: [],
  video_url: "",
  link_mercado_livre: "",
  link_shopee: "",
  descricao: "",
  curiosidade: "",
  detalhes: {},
  a_venda: true,
  vendido: false,
  destaque: false,
};

function AdminPage() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [userId, setUserId] = useState<string>("");
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [campos, setCampos] = useState<CampoDef[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminJaExiste, setAdminJaExiste] = useState(false);
  const [editing, setEditing] = useState<Produto | (Omit<Produto, "id"> & { id?: string }) | null>(null);
  const [novaCat, setNovaCat] = useState({ slug: "", nome: "", descricao: "" });
  const [capaCat, setCapaCat] = useState<Record<string, string>>({});
  const [extraField, setExtraField] = useState({ key: "", value: "" });
  const [campoCatSel, setCampoCatSel] = useState<string>("");
  const [novoCampo, setNovoCampo] = useState<{
    chave: string; rotulo: string; tipo: CampoTipo; obrigatorio: boolean; opcoes: string; ajuda: string;
  }>({ chave: "", rotulo: "", tipo: "text", obrigatorio: false, opcoes: "", ajuda: "" });
  const [uploading, setUploading] = useState(false);
  const [galeriaUrls, setGaleriaUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      setUserId(u.user.id);
      setUserEmail(u.user.email ?? "");
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", u.user.id);
      setIsAdmin(!!roles?.some((r) => r.role === "admin"));
      const { data: existe } = await supabase.rpc("admin_exists");
      setAdminJaExiste(!!existe);
      await refresh();
      setLoading(false);
    })();
  }, []);

  async function refresh() {
    const [{ data: p }, { data: c }, { data: f }] = await Promise.all([
      supabase.from("produtos").select("*").order("created_at", { ascending: false }),
      supabase.from("categorias").select("*").order("nome"),
      supabase.from("categoria_campos").select("*").order("categoria_slug").order("ordem"),
    ]);
    setProdutos((p ?? []) as Produto[]);
    setCategorias((c ?? []) as Categoria[]);
    setCampos(((f ?? []) as unknown as CampoDef[]).map((x) => ({
      ...x,
      opcoes: Array.isArray(x.opcoes) ? (x.opcoes as unknown as string[]) : [],
    })));
  }

  const todasCategorias = useMemo(() => {
    const map = new Map<string, { slug: string; nome: string }>();
    staticCategorias.forEach((c) => map.set(c.slug, { slug: c.slug, nome: c.nome }));
    categorias.forEach((c) => map.set(c.slug, { slug: c.slug, nome: c.nome }));
    return Array.from(map.values()).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [categorias]);

  async function bootstrapAdmin() {
    if (!userId) return;
    if (adminJaExiste) {
      alert("Já existe um administrador. Peça ao admin atual para promover sua conta.");
      return;
    }
    const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: "admin" });
    if (error) {
      alert("Não foi possível promover: " + error.message);
      return;
    }
    setIsAdmin(true);
  }

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  async function salvar() {
    if (!editing) return;
    // valida campos obrigatórios definidos para a categoria
    const camposCat = campos.filter((c) => c.categoria_slug === editing.categoria_slug);
    const det = (editing.detalhes ?? {}) as Record<string, unknown>;
    for (const c of camposCat) {
      if (c.obrigatorio) {
        const v = det[c.chave];
        if (v === undefined || v === null || v === "") {
          return alert(`O campo "${c.rotulo}" é obrigatório para esta categoria.`);
        }
      }
    }
    const payload = {
      titulo: editing.titulo,
      categoria_slug: editing.categoria_slug,
      ano: editing.ano || null,
      fabricante: editing.fabricante || null,
      estado: editing.estado || null,
      raridade: editing.raridade || null,
      preco: editing.preco,
      imagem_url: editing.imagem_url || null,
      imagens: editing.imagens ?? [],
      imagens_antes: editing.imagens_antes ?? [],
      video_url: editing.video_url || null,
      link_mercado_livre: editing.link_mercado_livre || null,
      link_shopee: editing.link_shopee || null,
      descricao: editing.descricao || null,
      curiosidade: editing.curiosidade || null,
      detalhes: (editing.detalhes ?? {}) as never,
      a_venda: editing.a_venda,
      vendido: editing.vendido,
      destaque: editing.destaque,
    };
    const { error } = editing.id
      ? await supabase.from("produtos").update(payload).eq("id", editing.id)
      : await supabase.from("produtos").insert(payload);
    if (error) return alert(error.message);
    setEditing(null);
    await refresh();
  }

  async function remover(id: string) {
    if (!confirm("Remover esta peça do acervo?")) return;
    const { error } = await supabase.from("produtos").delete().eq("id", id);
    if (error) return alert(error.message);
    await refresh();
  }

  function exportarCSV() {
    const cols = [
      "id","titulo","categoria_slug","ano","fabricante","estado","raridade","preco",
      "imagem_url","imagens","video_url","link_mercado_livre","link_shopee",
      "descricao","curiosidade","a_venda","vendido","destaque","detalhes",
    ];
    const esc = (v: unknown) => {
      if (v === null || v === undefined) return "";
      const s = Array.isArray(v) ? v.join(" | ") : typeof v === "object" ? JSON.stringify(v) : String(v);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const linhas = [cols.join(",")].concat(
      produtos.map((p) => cols.map((c) => esc((p as unknown as Record<string, unknown>)[c])).join(",")),
    );
    const blob = new Blob(["\uFEFF" + linhas.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reliquias-do-carminho-acervo-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function criarCategoria() {
    if (!novaCat.slug || !novaCat.nome) return;
    const { error } = await supabase.from("categorias").insert(novaCat);
    if (error) return alert(error.message);
    setNovaCat({ slug: "", nome: "", descricao: "" });
    await refresh();
  }

  async function enviarCapaCategoria(slug: string, files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `categorias/${slug}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("produtos").upload(path, file, { cacheControl: "3600" });
      if (error) return alert(error.message);
      const { error: e2 } = await supabase.from("categorias").update({ imagem_url: path }).eq("slug", slug);
      if (e2) return alert(e2.message);
      await refresh();
    } finally {
      setUploading(false);
    }
  }

  async function definirCapaUrl(slug: string) {
    const url = capaCat[slug]?.trim();
    const { error } = await supabase.from("categorias").update({ imagem_url: url || null }).eq("slug", slug);
    if (error) return alert(error.message);
    await refresh();
  }

  async function criarCampo() {
    if (!campoCatSel || !novoCampo.chave || !novoCampo.rotulo) {
      return alert("Selecione a categoria e preencha chave e rótulo.");
    }
    const opcoes = novoCampo.tipo === "select"
      ? novoCampo.opcoes.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const { error } = await supabase.from("categoria_campos").insert({
      categoria_slug: campoCatSel,
      chave: novoCampo.chave.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
      rotulo: novoCampo.rotulo,
      tipo: novoCampo.tipo,
      obrigatorio: novoCampo.obrigatorio,
      opcoes: opcoes as never,
      ajuda: novoCampo.ajuda || null,
      ordem: campos.filter((c) => c.categoria_slug === campoCatSel).length,
    });
    if (error) return alert(error.message);
    setNovoCampo({ chave: "", rotulo: "", tipo: "text", obrigatorio: false, opcoes: "", ajuda: "" });
    await refresh();
  }

  async function removerCampo(id: string) {
    if (!confirm("Remover este campo? Os valores já gravados nas peças permanecem em 'Detalhes adicionais'.")) return;
    const { error } = await supabase.from("categoria_campos").delete().eq("id", id);
    if (error) return alert(error.message);
    await refresh();
  }

  // Upload de múltiplas fotos para a galeria (ou para o "antes")
  async function uploadImagens(files: FileList | null, campo: "imagens" | "imagens_antes" = "imagens") {
    if (!files || !editing) return;
    setUploading(true);
    try {
      const novasPaths: string[] = [];
      for (const file of Array.from(files)) {
        const ext = file.name.split(".").pop() ?? "jpg";
        const path = `${editing.id ?? "novo"}/${campo === "imagens_antes" ? "antes-" : ""}${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await supabase.storage.from("produtos").upload(path, file, {
          cacheControl: "3600",
          upsert: false,
        });
        if (error) {
          alert(`Falha ao enviar ${file.name}: ${error.message}`);
          continue;
        }
        novasPaths.push(path);
      }
      if (novasPaths.length > 0) {
        setEditing({
          ...editing,
          [campo]: [...((editing[campo] as string[]) ?? []), ...novasPaths],
        });
      }
    } finally {
      setUploading(false);
    }
  }

  async function removerImagem(path: string, campo: "imagens" | "imagens_antes" = "imagens") {
    if (!editing) return;
    if (!confirm("Remover esta foto?")) return;
    await supabase.storage.from("produtos").remove([path]);
    setEditing({
      ...editing,
      [campo]: (((editing[campo] as string[]) ?? []).filter((p) => p !== path)),
    });
  }

  // Gera URLs assinadas para exibir a galeria no painel
  useEffect(() => {
    const todas = [...(editing?.imagens ?? []), ...(editing?.imagens_antes ?? [])];
    if (!editing || todas.length === 0) {
      setGaleriaUrls({});
      return;
    }
    (async () => {
      const pendentes = todas.filter((p) => !galeriaUrls[p]);
      if (pendentes.length === 0) return;
      const { data } = await supabase.storage.from("produtos").createSignedUrls(pendentes, 60 * 60 * 24);
      const novo: Record<string, string> = { ...galeriaUrls };
      (data ?? []).forEach((s) => {
        if (s.path && s.signedUrl) novo[s.path] = s.signedUrl;
      });
      setGaleriaUrls(novo);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing?.imagens, editing?.imagens_antes]);

  const camposDaCategoriaAtiva = useMemo(() => {
    if (!editing) return [];
    return campos
      .filter((c) => c.categoria_slug === editing.categoria_slug)
      .sort((a, b) => a.ordem - b.ordem);
  }, [editing, campos]);

  if (loading) {
    return <SiteLayout><div className="mx-auto max-w-5xl px-5 py-20">Carregando…</div></SiteLayout>;
  }

  if (!isAdmin) {
    return (
      <SiteLayout>
        <section className="mx-auto max-w-xl px-5 py-20">
          <h1 className="font-display text-3xl text-coffee">Acesso administrativo</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Sua conta <strong>{userEmail}</strong> ainda não tem permissão de administrador.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {adminJaExiste
              ? "Um administrador já foi cadastrado. Se essa conta deveria ter acesso, peça ao admin atual para promovê-la, ou entre com a conta administradora principal."
              : "Se você é o(a) dono(a) do acervo e nenhum admin foi criado ainda, clique abaixo para se tornar o primeiro administrador."}
          </p>
          <div className="mt-6 flex gap-3">
            {!adminJaExiste && (
              <button onClick={bootstrapAdmin} className="rounded-md bg-coffee px-4 py-2 text-sm text-parchment">
                Tornar-me administrador
              </button>
            )}
            <button onClick={signOut} className="rounded-md border border-border px-4 py-2 text-sm">
              Sair
            </button>
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-5 py-12 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Painel</p>
            <h1 className="font-display text-3xl text-coffee">Gestão do Acervo</h1>
            <p className="mt-1 text-sm text-muted-foreground">Logado como {userEmail}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setEditing({ ...emptyProduto, categoria_slug: todasCategorias[0]?.slug ?? "" })}
              className="rounded-md bg-coffee px-4 py-2 text-sm text-parchment"
            >
              + Nova peça
            </button>
            <button onClick={exportarCSV} className="rounded-md border border-gold/60 px-3 py-2 text-sm text-coffee">
              Exportar CSV
            </button>
            <button onClick={signOut} className="rounded-md border border-border px-3 py-2 text-sm">
              Sair
            </button>
          </div>
        </div>

        {/* Categorias */}
        <div className="mt-10 rounded-lg border border-border bg-parchment/40 p-5">
          <h2 className="font-display text-xl text-coffee">Categorias</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Categorias padrão estão pré-cadastradas. Você pode adicionar novas a qualquer momento.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Cada categoria pode ter uma <strong>capa</strong> (a foto que aparece no card do Museu Digital).
            Se você não definir nenhuma, o site usa automaticamente a arte padrão da categoria ou a primeira foto de uma peça cadastrada nela.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {todasCategorias.map((c) => {
              const db = categorias.find((x) => x.slug === c.slug);
              return (
                <div key={c.slug} className="rounded-md border border-border bg-background p-3">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-coffee">{c.nome}</strong>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {db?.imagem_url ? "capa definida" : "capa automática"}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => enviarCapaCategoria(c.slug, e.target.files)}
                      className="text-xs"
                      disabled={!db}
                    />
                    {db?.imagem_url && (
                      <button
                        onClick={() => { setCapaCat({ ...capaCat, [c.slug]: "" }); definirCapaUrl(c.slug); }}
                        className="text-xs text-red-700 underline"
                      >
                        remover capa
                      </button>
                    )}
                  </div>
                  {db && (
                    <div className="mt-2 flex gap-2">
                      <input
                        type="url"
                        placeholder="ou cole uma URL de imagem"
                        value={capaCat[c.slug] ?? ""}
                        onChange={(e) => setCapaCat({ ...capaCat, [c.slug]: e.target.value })}
                        className="flex-1 rounded border border-border bg-background px-2 py-1 text-xs"
                      />
                      <button onClick={() => definirCapaUrl(c.slug)} className="rounded bg-coffee px-3 py-1 text-xs text-parchment">
                        salvar
                      </button>
                    </div>
                  )}
                  {!db && (
                    <p className="mt-2 text-[11px] text-muted-foreground">Categoria padrão do site (já possui arte própria).</p>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_2fr_auto]">
            <input
              placeholder="slug (ex: relogios)"
              value={novaCat.slug}
              onChange={(e) => setNovaCat({ ...novaCat, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
            <input
              placeholder="Nome"
              value={novaCat.nome}
              onChange={(e) => setNovaCat({ ...novaCat, nome: e.target.value })}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
            <input
              placeholder="Descrição (opcional)"
              value={novaCat.descricao}
              onChange={(e) => setNovaCat({ ...novaCat, descricao: e.target.value })}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
            <button onClick={criarCategoria} className="rounded-md bg-coffee px-4 py-2 text-sm text-parchment">
              Adicionar
            </button>
          </div>
        </div>

        {/* Campos personalizados por categoria */}
        <div className="mt-10 rounded-lg border border-border bg-parchment/40 p-5">
          <h2 className="font-display text-xl text-coffee">Campos por categoria</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Defina atributos específicos por categoria (ex.: <em>quilometragem</em> para máquinas, <em>tiragem</em> para vinis).
            Eles aparecem automaticamente no formulário de peças e são salvos dentro de <code>detalhes</code> — adicionar ou remover campos não quebra nada do que já existe.
          </p>

          <div className="mt-5 grid gap-4 lg:grid-cols-[260px_1fr]">
            <div>
              <label className="text-xs uppercase tracking-wider text-coffee">Categoria</label>
              <select
                value={campoCatSel}
                onChange={(e) => setCampoCatSel(e.target.value)}
                className={"mt-1 " + inputCls}
              >
                <option value="">— selecione —</option>
                {todasCategorias.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.nome}</option>
                ))}
              </select>

              {campoCatSel && (
                <ul className="mt-4 space-y-1 text-sm">
                  {campos.filter((c) => c.categoria_slug === campoCatSel).length === 0 && (
                    <li className="text-xs text-muted-foreground">Nenhum campo cadastrado ainda.</li>
                  )}
                  {campos
                    .filter((c) => c.categoria_slug === campoCatSel)
                    .map((c) => (
                      <li key={c.id} className="flex items-center justify-between gap-2 rounded border border-border bg-background px-2 py-1">
                        <span className="truncate">
                          <strong>{c.rotulo}</strong>{" "}
                          <span className="text-xs text-muted-foreground">({c.chave} · {c.tipo}{c.obrigatorio ? " · obrig." : ""})</span>
                        </span>
                        <button onClick={() => removerCampo(c.id)} className="text-xs text-red-700 underline">remover</button>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            <div className={"rounded-md border border-border bg-background p-3 " + (campoCatSel ? "" : "opacity-60 pointer-events-none")}>
              <p className="text-xs uppercase tracking-wider text-coffee">Novo campo</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <input
                  placeholder="Rótulo (ex: Quilometragem)"
                  value={novoCampo.rotulo}
                  onChange={(e) => setNovoCampo({ ...novoCampo, rotulo: e.target.value, chave: novoCampo.chave || e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "_") })}
                  className={inputCls}
                />
                <input
                  placeholder="chave (ex: quilometragem)"
                  value={novoCampo.chave}
                  onChange={(e) => setNovoCampo({ ...novoCampo, chave: e.target.value })}
                  className={inputCls}
                />
                <select
                  value={novoCampo.tipo}
                  onChange={(e) => setNovoCampo({ ...novoCampo, tipo: e.target.value as CampoTipo })}
                  className={inputCls}
                >
                  {TIPOS_CAMPO.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={novoCampo.obrigatorio}
                    onChange={(e) => setNovoCampo({ ...novoCampo, obrigatorio: e.target.checked })}
                  />
                  Obrigatório
                </label>
                {novoCampo.tipo === "select" && (
                  <input
                    placeholder="Opções separadas por vírgula"
                    value={novoCampo.opcoes}
                    onChange={(e) => setNovoCampo({ ...novoCampo, opcoes: e.target.value })}
                    className={inputCls + " sm:col-span-2"}
                  />
                )}
                <input
                  placeholder="Texto de ajuda (opcional)"
                  value={novoCampo.ajuda}
                  onChange={(e) => setNovoCampo({ ...novoCampo, ajuda: e.target.value })}
                  className={inputCls + " sm:col-span-2"}
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button onClick={criarCampo} className="rounded-md bg-coffee px-4 py-2 text-sm text-parchment">
                  Adicionar campo
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Pedidos */}
        <AdminPedidos />
        <AdminMensagens />

        {/* Curiosidades / Blog */}
        <AdminCuriosidades />

        {/* Lista de produtos */}
        <div className="mt-10">
          <h2 className="font-display text-xl text-coffee">Peças cadastradas ({produtos.length})</h2>
          {produtos.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Nenhuma peça cadastrada ainda. Clique em <strong>+ Nova peça</strong> para começar.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wider text-coffee">
                  <tr>
                    <th className="px-3 py-2">Título</th>
                    <th className="px-3 py-2">Categoria</th>
                    <th className="px-3 py-2">Preço</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {produtos.map((p) => (
                    <tr key={p.id} className="border-t border-border">
                      <td className="px-3 py-2">{p.titulo}</td>
                      <td className="px-3 py-2 text-muted-foreground">{p.categoria_slug}</td>
                      <td className="px-3 py-2">{p.preco ? `R$ ${Number(p.preco).toFixed(2)}` : "—"}</td>
                      <td className="px-3 py-2 text-xs">
                        {p.vendido ? "Vendido" : p.a_venda ? "À venda" : "Acervo"}
                        {p.destaque ? " · ⭐" : ""}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button onClick={() => setEditing(p)} className="text-xs underline">Editar</button>
                        <button onClick={() => remover(p.id)} className="ml-3 text-xs text-red-700 underline">Remover</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal de edição */}
        {editing && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-10">
            <div className="w-full max-w-2xl rounded-lg border border-border bg-parchment p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="font-display text-2xl text-coffee">
                  {editing.id ? "Editar peça" : "Nova peça"}
                </h3>
                <button onClick={() => setEditing(null)} className="text-sm text-muted-foreground">Fechar ✕</button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field label="Título" className="sm:col-span-2">
                  <input value={editing.titulo} onChange={(e) => setEditing({ ...editing, titulo: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Categoria">
                  <select
                    value={editing.categoria_slug}
                    onChange={(e) => setEditing({ ...editing, categoria_slug: e.target.value })}
                    className={inputCls}
                  >
                    {todasCategorias.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.nome}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Raridade">
                  <select
                    value={editing.raridade ?? ""}
                    onChange={(e) => setEditing({ ...editing, raridade: e.target.value })}
                    className={inputCls}
                  >
                    {RARIDADES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </Field>
                <Field label="Ano">
                  <input value={editing.ano ?? ""} onChange={(e) => setEditing({ ...editing, ano: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Fabricante">
                  <input value={editing.fabricante ?? ""} onChange={(e) => setEditing({ ...editing, fabricante: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Estado de conservação" className="sm:col-span-2">
                  <input value={editing.estado ?? ""} onChange={(e) => setEditing({ ...editing, estado: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Preço (R$)">
                  <input
                    type="number"
                    step="0.01"
                    value={editing.preco ?? ""}
                    onChange={(e) => setEditing({ ...editing, preco: e.target.value === "" ? null : Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                <Field label="URL da imagem (provisório)">
                  <input value={editing.imagem_url ?? ""} onChange={(e) => setEditing({ ...editing, imagem_url: e.target.value })} className={inputCls} placeholder="https://…" />
                </Field>
                <Field label="Vídeo (YouTube, Vimeo ou link .mp4)" className="sm:col-span-2">
                  <input
                    value={editing.video_url ?? ""}
                    onChange={(e) => setEditing({ ...editing, video_url: e.target.value })}
                    className={inputCls}
                    placeholder="https://youtu.be/…  ou  https://…/video.mp4"
                  />
                </Field>
                <Field label="Link no Mercado Livre">
                  <input
                    value={editing.link_mercado_livre ?? ""}
                    onChange={(e) => setEditing({ ...editing, link_mercado_livre: e.target.value })}
                    className={inputCls}
                    placeholder="https://produto.mercadolivre.com.br/…"
                  />
                </Field>
                <Field label="Link na Shopee">
                  <input
                    value={editing.link_shopee ?? ""}
                    onChange={(e) => setEditing({ ...editing, link_shopee: e.target.value })}
                    className={inputCls}
                    placeholder="https://shopee.com.br/…"
                  />
                </Field>

                {/* Fotos do ANTES (arte sustentável) */}
                {editing.categoria_slug === "do-lixo-a-arte" && (
                  <div className="sm:col-span-2 rounded-md border border-border bg-secondary/30 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs uppercase tracking-wider text-coffee">
                        Fotos do ANTES {editing.imagens_antes?.length ? `(${editing.imagens_antes.length})` : ""}
                      </p>
                      <label className="cursor-pointer rounded-md bg-coffee px-3 py-1.5 text-xs text-parchment">
                        {uploading ? "Enviando…" : "+ Adicionar fotos do antes"}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          disabled={uploading}
                          onChange={(e) => {
                            uploadImagens(e.target.files, "imagens_antes");
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Estado original da peça, antes da restauração/transformação. Aparece no lado <em>Antes</em> da página “Do Lixo à Arte”.
                    </p>
                    {editing.imagens_antes?.length ? (
                      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {editing.imagens_antes.map((path) => (
                          <div key={path} className="group relative overflow-hidden rounded border border-border bg-background">
                            {galeriaUrls[path] ? (
                              <img src={galeriaUrls[path]} alt="" className="aspect-square w-full object-cover" />
                            ) : (
                              <div className="aspect-square w-full animate-pulse bg-muted" />
                            )}
                            <button
                              type="button"
                              onClick={() => removerImagem(path, "imagens_antes")}
                              className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white opacity-0 group-hover:opacity-100"
                            >
                              remover
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs italic text-muted-foreground">Nenhuma foto do “antes” ainda.</p>
                    )}
                  </div>
                )}

                {/* Galeria de fotos (múltiplas) */}
                <div className="sm:col-span-2 rounded-md border border-gold/60 bg-gold/5 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase tracking-wider text-coffee">
                      {editing.categoria_slug === "do-lixo-a-arte" ? "Fotos do DEPOIS (peça pronta)" : "Galeria de fotos"} {editing.imagens?.length ? `(${editing.imagens.length})` : ""}
                    </p>
                    <label className="cursor-pointer rounded-md bg-coffee px-3 py-1.5 text-xs text-parchment">
                      {uploading ? "Enviando…" : "+ Adicionar fotos"}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        disabled={uploading}
                        onChange={(e) => {
                          uploadImagens(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Selecione várias imagens de uma vez. A primeira do campo <em>URL da imagem</em> continua sendo a capa; a galeria aparece na página da peça.
                  </p>
                  {editing.imagens?.length ? (
                    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {editing.imagens.map((path) => (
                        <div key={path} className="group relative overflow-hidden rounded border border-border bg-background">
                          {galeriaUrls[path] ? (
                            <img src={galeriaUrls[path]} alt="" className="aspect-square w-full object-cover" />
                          ) : (
                            <div className="aspect-square w-full animate-pulse bg-muted" />
                          )}
                          <button
                            type="button"
                            onClick={() => removerImagem(path)}
                            className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white opacity-0 group-hover:opacity-100"
                          >
                            remover
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs italic text-muted-foreground">Nenhuma foto na galeria ainda.</p>
                  )}
                </div>

                <Field label="Descrição" className="sm:col-span-2">
                  <BotaoIA tipo="descricao" editing={editing} categoriaNome={categorias.find((c) => c.slug === editing.categoria_slug)?.nome} onTexto={(t) => setEditing({ ...editing, descricao: t })} />
                  <textarea rows={3} value={editing.descricao ?? ""} onChange={(e) => setEditing({ ...editing, descricao: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Curiosidade histórica" className="sm:col-span-2">
                  <BotaoIA tipo="curiosidade" editing={editing} categoriaNome={categorias.find((c) => c.slug === editing.categoria_slug)?.nome} onTexto={(t) => setEditing({ ...editing, curiosidade: t })} />
                  <textarea rows={2} value={editing.curiosidade ?? ""} onChange={(e) => setEditing({ ...editing, curiosidade: e.target.value })} className={inputCls} />
                </Field>

                {/* Campos dinâmicos da categoria */}
                {camposDaCategoriaAtiva.length > 0 && (
                  <div className="sm:col-span-2 rounded-md border border-gold/60 bg-gold/5 p-3">
                    <p className="text-xs uppercase tracking-wider text-coffee">
                      Campos da categoria
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Atributos específicos definidos para esta categoria.
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {camposDaCategoriaAtiva.map((c) => (
                        <DynamicField
                          key={c.id}
                          def={c}
                          value={(editing.detalhes ?? {})[c.chave]}
                          onChange={(v) =>
                            setEditing({
                              ...editing,
                              detalhes: { ...(editing.detalhes ?? {}), [c.chave]: v },
                            })
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Detalhes extras (chaves livres) */}
                <div className="sm:col-span-2 rounded-md border border-border bg-background/60 p-3">
                  <p className="text-xs uppercase tracking-wider text-coffee">Detalhes adicionais</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Campos avulsos sem definição prévia. Para algo recorrente, prefira cadastrar em <em>Campos por categoria</em>.
                  </p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {Object.entries(editing.detalhes ?? {})
                      .filter(([k]) => !camposDaCategoriaAtiva.some((c) => c.chave === k))
                      .map(([k, v]) => (
                      <li key={k} className="flex items-center justify-between gap-2">
                        <span><strong>{k}:</strong> {String(v)}</span>
                        <button
                          onClick={() => {
                            const d = { ...editing.detalhes };
                            delete d[k];
                            setEditing({ ...editing, detalhes: d });
                          }}
                          className="text-xs text-red-700 underline"
                        >
                          remover
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                    <input placeholder="campo" value={extraField.key} onChange={(e) => setExtraField({ ...extraField, key: e.target.value })} className={inputCls} />
                    <input placeholder="valor" value={extraField.value} onChange={(e) => setExtraField({ ...extraField, value: e.target.value })} className={inputCls} />
                    <button
                      onClick={() => {
                        if (!extraField.key) return;
                        setEditing({
                          ...editing,
                          detalhes: { ...(editing.detalhes ?? {}), [extraField.key]: extraField.value },
                        });
                        setExtraField({ key: "", value: "" });
                      }}
                      className="rounded-md bg-coffee px-3 py-2 text-xs text-parchment"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>

                <Field label="Flags" className="sm:col-span-2">
                  <div className="flex flex-wrap gap-4 text-sm">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={editing.a_venda} onChange={(e) => setEditing({ ...editing, a_venda: e.target.checked })} />
                      À venda
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={editing.vendido} onChange={(e) => setEditing({ ...editing, vendido: e.target.checked })} />
                      Vendido
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={editing.destaque} onChange={(e) => setEditing({ ...editing, destaque: e.target.checked })} />
                      Destaque na home
                    </label>
                  </div>
                </Field>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
                <button onClick={() => setEditing(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancelar</button>
                <button onClick={salvar} className="rounded-md bg-coffee px-4 py-2 text-sm text-parchment">Salvar</button>
              </div>
            </div>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

const inputCls = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm";

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={"block " + (className ?? "")}>
      <span className="text-xs uppercase tracking-wider text-coffee">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function DynamicField({
  def,
  value,
  onChange,
}: {
  def: CampoDef;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const labelEl = (
    <span className="text-xs uppercase tracking-wider text-coffee">
      {def.rotulo} {def.obrigatorio && <span className="text-red-700">*</span>}
    </span>
  );
  let input: React.ReactNode;
  switch (def.tipo) {
    case "textarea":
      input = <textarea rows={3} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
      break;
    case "number":
      input = (
        <input type="number" value={(value as number | string) ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
          className={inputCls} />
      );
      break;
    case "date":
      input = <input type="date" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
      break;
    case "url":
      input = <input type="url" placeholder="https://…" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
      break;
    case "select":
      input = (
        <select value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={inputCls}>
          <option value="">— selecione —</option>
          {def.opcoes.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
      break;
    case "boolean":
      input = (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          Sim
        </label>
      );
      break;
    default:
      input = <input value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
  }
  return (
    <label className={"block " + (def.tipo === "textarea" ? "sm:col-span-2" : "")}>
      {labelEl}
      <div className="mt-1">{input}</div>
      {def.ajuda && <p className="mt-1 text-[11px] text-muted-foreground">{def.ajuda}</p>}
    </label>
  );
}

function BotaoIA({ tipo, editing, categoriaNome, onTexto }: {
  tipo: "descricao" | "curiosidade";
  editing: { titulo?: string | null; ano?: string | null; fabricante?: string | null; estado?: string | null; raridade?: string | null; descricao?: string | null; categoria_slug?: string | null };
  categoriaNome?: string;
  onTexto: (t: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  async function gerar() {
    setErro(null);
    if (!editing.titulo?.trim()) { setErro("Preencha o título primeiro."); return; }
    setLoading(true);
    try {
      const r = await gerarTextoIA({ data: {
        tipo,
        titulo: editing.titulo,
        categoria: categoriaNome ?? editing.categoria_slug ?? "",
        ano: editing.ano ?? "",
        fabricante: editing.fabricante ?? "",
        estado: editing.estado ?? "",
        raridade: editing.raridade ?? "",
        notas: tipo === "curiosidade" ? (editing.descricao ?? "") : "",
      } });
      onTexto(r.texto);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao gerar texto.");
    } finally { setLoading(false); }
  }
  return (
    <div className="mb-1 flex items-center gap-3">
      <button type="button" onClick={gerar} disabled={loading}
        className="rounded border border-gold/60 bg-gold/10 px-3 py-1 text-xs text-coffee hover:bg-gold/20 disabled:opacity-50">
        {loading ? "Escrevendo…" : "✨ Gerar com IA"}
      </button>
      {erro && <span className="text-xs text-destructive">{erro}</span>}
    </div>
  );
}
