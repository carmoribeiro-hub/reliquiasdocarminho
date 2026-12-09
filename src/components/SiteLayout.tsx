import { BrandLogo } from "@/components/BrandLogo";
import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X, Instagram, Mail } from "lucide-react";

const nav = [
  { to: "/", label: "Início" },
  { to: "/acervo", label: "Acervo" },
  { to: "/museu", label: "Museu Digital" },
  { to: "/loja", label: "Loja" },
  { to: "/curiosidades", label: "Curiosidades" },
  { to: "/do-lixo-a-arte", label: "Do Lixo à Arte" },
  { to: "/sobre", label: "Sobre" },
  { to: "/contato", label: "Contato" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <BrandLogo className="h-12 w-12 shrink-0 object-contain" />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-display text-lg text-coffee">Relíquias do Carminho</span>
            <span className="text-[10px] uppercase tracking-normal text-muted-foreground">
              <span className="text-carmine">Relembrando o passado</span>
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              activeProps={{ className: "text-coffee bg-secondary/70" }}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-coffee"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <button
          aria-label="Abrir menu"
          onClick={() => setOpen((s) => !s)}
          className="rounded-md border border-border p-2 text-coffee xl:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-parchment xl:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-5 py-3">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                activeOptions={{ exact: n.to === "/" }}
                activeProps={{ className: "text-coffee" }}
                className="border-b border-border/40 py-3 text-sm font-medium text-muted-foreground last:border-0"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/60 bg-coffee text-parchment">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-4">
            <BrandLogo surface="dark" className="h-16 w-16 shrink-0 object-contain" />
            <div>
              <h3 className="font-display text-2xl text-gold">Relíquias do Carminho</h3>
              <p className="text-xs uppercase tracking-[0.3em] text-parchment/70">Relembrando o passado</p>
            </div>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-parchment/80">
            Guardando histórias. Compartilhando memórias. Cada peça preservada
            representa uma parte da história que merece continuar viva.
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href="https://instagram.com/reliquiasdocarminho"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-parchment/30 px-4 py-2 text-xs text-parchment/90 transition-colors hover:bg-parchment/10"
            >
              <Instagram className="h-4 w-4" /> @reliquiasdocarminho
            </a>
            <a
              href="mailto:contato@reliquiasdocarminho.com.br"
              className="inline-flex items-center gap-2 rounded-full border border-parchment/30 px-4 py-2 text-xs text-parchment/90 transition-colors hover:bg-parchment/10"
            >
              <Mail className="h-4 w-4" /> E-mail
            </a>
          </div>
        </div>
        <div>
          <h4 className="font-display text-base text-gold">Navegar</h4>
          <ul className="mt-3 space-y-2 text-sm text-parchment/80">
            {nav.slice(0, 5).map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="hover:text-gold">{n.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-display text-base text-gold">Institucional</h4>
          <ul className="mt-3 space-y-2 text-sm text-parchment/80">
            {nav.slice(5).map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="hover:text-gold">{n.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-parchment/15 py-5 text-center text-xs text-parchment/60">
        © {new Date().getFullYear()} Relíquias do Carminho · Todos os direitos reservados ·{" "}
        <Link to="/auth" className="hover:text-gold">Acesso administrativo</Link>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}