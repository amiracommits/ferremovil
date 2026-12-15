import Link from "next/link";

import { BrandMark } from "./brand-mark";

type SiteHeaderProps = {
  cartItemCount?: number;
};

export function SiteHeader({ cartItemCount = 0 }: SiteHeaderProps) {
  const accessibleCartCount = Math.max(0, cartItemCount);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-16 w-full max-w-[var(--content-max-width)] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrandMark />

        <nav aria-label="Navegación principal" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/"
            className="hidden min-h-11 items-center rounded-md px-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-elevated sm:inline-flex"
          >
            Inicio
          </Link>
          <Link
            href="/#catalogo"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-elevated sm:px-3"
            aria-label="Catálogo de productos"
          >
            <svg
              aria-hidden="true"
              className="size-5 sm:hidden"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            <span className="hidden sm:inline">Catálogo</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-elevated sm:px-3"
            aria-label="Acceso administrativo"
          >
            <svg
              aria-hidden="true"
              className="size-5 sm:hidden"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 21a8 8 0 0 0-16 0" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span className="hidden sm:inline">Acceso</span>
          </Link>
          <Link
            href="/carrito"
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md bg-field px-3 font-semibold text-on-field transition-colors hover:bg-field-hover"
            aria-label={`Carrito, ${accessibleCartCount} productos`}
          >
            <svg
              aria-hidden="true"
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="20" r="1" />
              <circle cx="19" cy="20" r="1" />
              <path d="M3 4h2l2.4 10.4A2 2 0 0 0 9.35 16H18a2 2 0 0 0 1.9-1.37L21 8H6" />
            </svg>
            <span className="hidden text-sm sm:inline">Carrito</span>
            {accessibleCartCount > 0 ? (
              <span className="flex min-w-5 items-center justify-center rounded-full bg-background px-1 text-xs leading-5 text-title">
                {accessibleCartCount > 99 ? "99+" : accessibleCartCount}
              </span>
            ) : null}
          </Link>
        </nav>
      </div>
    </header>
  );
}
