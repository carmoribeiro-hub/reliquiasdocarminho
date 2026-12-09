<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Purchase orders: stored in `pedidos` via direct anon insert (RLS insert-only, status must be novo); admin-only read/update. Why: no visitor can read leads.
- Contact messages: stored in `mensagens_contato` (anon insert-only, admin read/delete). Owner emails wait on a verified sender domain. Why: leads are never lost even without email.
- Shared brand logos use the BrandLogo component with immutable uploaded originals selected by surface; why: header and footer preserve the supplied artwork without redrawing it.
- Leaf route metadata uses the shared SEO helper and public, session-free server reads for item titles; why: crawlers receive real names without changing page content or exposing private data.
- The router-derived sitemap requires an explicit staticData.sitemap decision on every route and paginates public collections; why: new pages stay discoverable while private pages and incomplete query results are excluded.
- Social metadata references the uploaded official logo unchanged on leaf routes only; why: previews preserve the exact supplied artwork and avoid inherited image overrides.
- Product links carry a validated origin in search parameters and purchase visibility uses the shared sale-status predicate; why: return destinations survive reloads and unavailable pieces never open the order form.
- Requested category covers select a photographed product from that category before any fallback; why: public category cards show existing collection photos without creating or editing records.
