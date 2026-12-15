import Link from "next/link";

export default function CartPage() {
  return (
    <main className="flex flex-1 items-center">
      <section className="mx-auto w-full max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-label text-on-label">
          <svg
            aria-hidden="true"
            className="size-7"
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
        </div>
        <h1 className="mt-6 text-3xl font-extrabold sm:text-4xl">Tu carrito está vacío</h1>
        <p className="mx-auto mt-3 max-w-md leading-7 text-muted">
          Cuando agregues productos al pedido, podrás revisar aquí sus cantidades y el
          total antes de continuar.
        </p>
        <Link
          href="/#catalogo"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-md bg-field px-5 text-sm font-bold text-on-field transition-colors hover:bg-field-hover"
        >
          Explorar catálogo
        </Link>
      </section>
    </main>
  );
}
