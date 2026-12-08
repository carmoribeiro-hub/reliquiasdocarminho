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
- Shared brand seals use the BrandSeal SVG component and global semantic color tokens, so header and footer stay consistent across themes.
