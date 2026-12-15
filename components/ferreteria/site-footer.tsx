import Link from "next/link";

import { BrandMark } from "./brand-mark";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid w-full max-w-[var(--content-max-width)] gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:px-8">
        <div className="max-w-sm">
          <BrandMark />
          <p className="mt-3 text-sm leading-6 text-muted">
            Materiales y herramientas para construir tus proyectos, con una compra
            sencilla desde tu teléfono.
          </p>
        </div>

        <nav aria-label="Navegación del pie de página" className="sm:justify-self-end">
          <h2 className="text-sm font-bold uppercase tracking-wider text-title">
            Explorar
          </h2>
          <ul className="mt-3 flex flex-col items-start gap-1 text-sm">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-sm text-foreground underline-offset-4 hover:text-title hover:underline"
              >
                Inicio
              </Link>
            </li>
            <li>
              <Link
                href="/#catalogo"
                className="inline-flex min-h-11 items-center rounded-sm text-foreground underline-offset-4 hover:text-title hover:underline"
              >
                Catálogo
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <p className="mx-auto w-full max-w-[var(--content-max-width)] px-4 py-4 text-xs text-muted sm:px-6 lg:px-8">
          © Ferre Móvil. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
