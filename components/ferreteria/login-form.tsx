"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setErrorMessage("El correo o la contraseña no son correctos.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMessage("No pudimos conectar con el servicio. Intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-bold text-title">
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          disabled={isSubmitting}
          placeholder="nombre@correo.com"
          className="min-h-12 w-full border-border bg-background px-4 text-foreground placeholder:text-muted"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-bold text-title">
          Contraseña
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            disabled={isSubmitting}
            placeholder="Ingresa tu contraseña"
            className="min-h-12 w-full border-border bg-background py-2 pl-4 pr-14 text-foreground placeholder:text-muted"
          />
          <button
            type="button"
            onClick={() => setShowPassword((isVisible) => !isVisible)}
            disabled={isSubmitting}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 inline-flex min-w-12 items-center justify-center rounded-r-sm text-muted transition-colors hover:text-title"
          >
            {showPassword ? (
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
                <path d="m3 3 18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c5.5 0 9.5 5.2 9.5 8a7.2 7.2 0 0 1-1.3 2.8" />
                <path d="M6.6 6.6C4 8.2 2.5 10.5 2.5 12c0 2.8 4 8 9.5 8 1.4 0 2.7-.3 3.8-.8" />
              </svg>
            ) : (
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
                <path d="M2.5 12S6 4 12 4s9.5 8 9.5 8-3.5 8-9.5 8-9.5-8-9.5-8Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-md border border-title/40 bg-label/60 px-4 py-3 text-sm text-foreground"
        >
          {errorMessage}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-field px-5 text-sm font-bold text-on-field transition-colors hover:bg-field-hover disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting ? "Validando…" : "Ingresar"}
      </button>
    </form>
  );
}
