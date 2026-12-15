import type { Metadata } from "next";

import { LoginForm } from "@/components/ferreteria/login-form";

export const metadata: Metadata = {
  title: "Acceso",
  description: "Acceso al área de gestión de Ferre Móvil.",
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center py-10 sm:py-16">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <section className="rounded-lg border border-border bg-surface p-6 shadow-2xl shadow-black/20 sm:p-8 lg:rounded-r-none lg:p-10">
          <span className="inline-flex rounded-full bg-label px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-on-label">
            Área privada
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Bienvenido de nuevo
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted sm:text-base">
            Ingresa tus credenciales para acceder a la gestión de productos de Ferre
            Móvil.
          </p>

          <LoginForm />
        </section>

        <aside className="relative hidden overflow-hidden rounded-r-lg border border-l-0 border-border bg-surface-elevated p-10 lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-20 -top-20 size-72 rounded-full bg-field/30 blur-3xl" />
          <div className="absolute -bottom-24 -left-20 size-72 rounded-full bg-title/15 blur-3xl" />

          <div className="relative">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-title">
              Gestión centralizada
            </p>
            <h2 className="mt-5 max-w-md text-4xl font-black leading-tight text-foreground">
              Tus pedidos, organizados en un solo lugar.
            </h2>
          </div>

          <div className="relative grid gap-3">
            {[
              "Consulta el catálogo completo",
              "Organiza productos y categorías",
              "Controla qué productos están activos",
            ].map((benefit) => (
              <div
                key={benefit}
                className="flex items-center gap-3 rounded-md border border-border bg-background/45 p-4"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-field text-sm font-black text-on-field">
                  ✓
                </span>
                <span className="text-sm font-semibold text-foreground">{benefit}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
