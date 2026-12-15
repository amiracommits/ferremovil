import Link from "next/link";

const previewProducts = [
  {
    name: "Cemento gris",
    category: "Construcción",
    description: "Material esencial para mezclas, bases y trabajos de obra.",
    shortName: "CG",
  },
  {
    name: "Bloque de concreto",
    category: "Mampostería",
    description: "Solución resistente para paredes y cerramientos.",
    shortName: "BC",
  },
  {
    name: "Herramientas manuales",
    category: "Herramientas",
    description: "Equipos confiables para cada etapa de tu proyecto.",
    shortName: "HM",
  },
];

const categories = [
  "Construcción",
  "Mampostería",
  "Herramientas",
  "Plomería",
];

export default function Home() {
  return (
    <main className="flex-1">
      <section className="overflow-hidden border-b border-border">
        <div className="mx-auto grid w-full max-w-[var(--content-max-width)] gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex rounded-full bg-label px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-on-label">
              Todo para construir
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Tu ferretería, ahora más cerca de tu obra
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              Encuentra materiales y herramientas, arma tu pedido desde el teléfono y
              recibe atención para llevar adelante tu próximo proyecto.
            </p>

            <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
              <Link
                href="#catalogo"
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-field px-5 text-sm font-bold text-on-field transition-colors hover:bg-field-hover"
              >
                Explorar catálogo
              </Link>
              <Link
                href="#como-comprar"
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-border bg-surface px-5 text-sm font-bold text-foreground transition-colors hover:bg-surface-elevated"
              >
                ¿Cómo comprar?
              </Link>
            </div>
          </div>

          <div
            className="relative min-h-72 overflow-hidden rounded-lg border border-border bg-surface p-5 sm:min-h-80 sm:p-8"
            aria-label="Resumen de la experiencia de compra"
          >
            <div className="absolute -right-16 -top-16 size-52 rounded-full bg-field/25 blur-3xl" />
            <div className="relative flex h-full flex-col justify-between gap-12">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-semibold text-muted">Ferre Móvil</span>
                <span className="rounded-full bg-label px-3 py-1 text-xs font-bold text-on-label">
                  Mobile-first
                </span>
              </div>

              <div>
                <p className="text-5xl font-black tracking-tight text-title sm:text-6xl">
                  Fácil.
                </p>
                <p className="text-5xl font-black tracking-tight text-foreground sm:text-6xl">
                  Rápido.
                </p>
                <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
                  Elige tus productos, confirma la entrega y completa tu pedido en pocos
                  pasos.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="catalogo"
        className="scroll-mt-24 bg-surface/35 py-12 sm:py-16"
        aria-labelledby="catalogo-title"
      >
        <div className="mx-auto w-full max-w-[var(--content-max-width)] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-muted">
              Vista preliminar
            </p>
            <h2 id="catalogo-title" className="mt-2 text-3xl font-extrabold sm:text-4xl">
              Materiales para cada proyecto
            </h2>
            <p className="mt-3 leading-7 text-muted">
              Esta selección demuestra la futura apariencia del catálogo. Los productos
              reales se cargarán desde Supabase.
            </p>
          </div>

          <div className="mt-6 flex gap-2 overflow-x-auto pb-2" aria-label="Categorías">
            {categories.map((category, index) => (
              <span
                key={category}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                  index === 0
                    ? "bg-field text-on-field"
                    : "border border-border bg-surface text-foreground"
                }`}
              >
                {category}
              </span>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {previewProducts.map((product) => (
              <article
                key={product.name}
                className="overflow-hidden rounded-lg border border-border bg-surface"
              >
                <div className="flex aspect-[4/3] items-center justify-center bg-surface-elevated">
                  <span className="text-5xl font-black tracking-tighter text-title/80">
                    {product.shortName}
                  </span>
                </div>
                <div className="p-5">
                  <span className="inline-flex rounded-full bg-label px-2.5 py-1 text-xs font-bold text-on-label">
                    {product.category}
                  </span>
                  <h3 className="mt-3 text-xl font-bold">{product.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{product.description}</p>
                  <button
                    type="button"
                    disabled
                    className="mt-5 inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-md bg-field px-4 text-sm font-bold text-on-field opacity-75"
                  >
                    Próximamente
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="como-comprar"
        className="scroll-mt-24 py-12 sm:py-16"
        aria-labelledby="steps-title"
      >
        <div className="mx-auto w-full max-w-[var(--content-max-width)] px-4 sm:px-6 lg:px-8">
          <h2 id="steps-title" className="text-3xl font-extrabold sm:text-4xl">
            Comprar será muy sencillo
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["01", "Elige", "Explora el catálogo y agrega los materiales que necesites."],
              ["02", "Confirma", "Indica quién recibe, la dirección y el método de pago."],
              ["03", "Recibe", "Enviaremos la confirmación de tu pedido para coordinar la entrega."],
            ].map(([number, title, description]) => (
              <article key={number} className="rounded-lg border border-border bg-surface p-5">
                <span className="text-sm font-black text-title">{number}</span>
                <h3 className="mt-5 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
