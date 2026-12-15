"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { saveSupplier } from "@/app/admin/proveedores/actions";
import type { AdminSupplier } from "./suppliers-table";

type SupplierFormModalProps = {
  onClose: () => void;
  supplier: AdminSupplier | null;
};

export function SupplierFormModal({ onClose, supplier }: SupplierFormModalProps) {
  const router = useRouter();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    nameInputRef.current?.focus();

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) onClose();
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isSubmitting, onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    const result = await saveSupplier(new FormData(event.currentTarget));

    if (!result.success) {
      setErrorMessage(result.message);
      setIsSubmitting(false);
      return;
    }

    router.refresh();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="supplier-form-title"
        className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-lg border border-border bg-surface shadow-2xl shadow-black/40 sm:rounded-lg"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface/95 px-4 py-4 backdrop-blur-sm sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              Gestión de proveedores
            </p>
            <h2 id="supplier-form-title" className="mt-1 text-2xl font-extrabold">
              {supplier ? "Modificar proveedor" : "Nuevo proveedor"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Cerrar formulario"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-border text-xl text-muted transition-colors hover:bg-surface-elevated hover:text-title"
          >
            ×
          </button>
        </header>

        <form className="space-y-6 p-4 sm:p-6" onSubmit={handleSubmit}>
          {supplier ? <input type="hidden" name="id" value={supplier.id} /> : null}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="supplier-name" className="mb-2 block text-sm font-bold text-title">
                Nombre comercial <span aria-hidden="true">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="supplier-name"
                name="name"
                type="text"
                required
                maxLength={160}
                defaultValue={supplier?.name ?? ""}
                disabled={isSubmitting}
                className="min-h-12 w-full bg-background px-4 text-foreground"
              />
            </div>
            <div>
              <label htmlFor="supplier-legal-name" className="mb-2 block text-sm font-bold text-title">
                Razón social
              </label>
              <input
                id="supplier-legal-name"
                name="legal_name"
                type="text"
                defaultValue={supplier?.legalName ?? ""}
                disabled={isSubmitting}
                className="min-h-12 w-full bg-background px-4 text-foreground"
              />
            </div>
            <div>
              <label htmlFor="supplier-tax-id" className="mb-2 block text-sm font-bold text-title">
                RTN / identificación tributaria
              </label>
              <input
                id="supplier-tax-id"
                name="tax_id"
                type="text"
                defaultValue={supplier?.taxId ?? ""}
                disabled={isSubmitting}
                className="min-h-12 w-full bg-background px-4 text-foreground"
              />
            </div>
            <div>
              <span className="mb-2 block text-sm font-bold text-title">Estado</span>
              <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-sm border border-border bg-background px-4">
                <span className="text-sm font-semibold text-foreground">Proveedor activo</span>
                <input
                  name="is_active"
                  type="checkbox"
                  defaultChecked={supplier?.isActive ?? true}
                  disabled={isSubmitting}
                  className="size-5 accent-field"
                />
              </label>
            </div>
          </div>

          <fieldset className="space-y-5 rounded-md border border-border p-4">
            <legend className="px-2 text-sm font-bold text-title">Información de contacto</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="supplier-contact" className="mb-2 block text-sm font-bold text-title">
                  Persona de contacto
                </label>
                <input
                  id="supplier-contact"
                  name="contact_name"
                  type="text"
                  defaultValue={supplier?.contactName ?? ""}
                  disabled={isSubmitting}
                  className="min-h-12 w-full bg-background px-4 text-foreground"
                />
              </div>
              <div>
                <label htmlFor="supplier-phone" className="mb-2 block text-sm font-bold text-title">
                  Teléfono
                </label>
                <input
                  id="supplier-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  defaultValue={supplier?.phone ?? ""}
                  disabled={isSubmitting}
                  className="min-h-12 w-full bg-background px-4 text-foreground"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="supplier-email" className="mb-2 block text-sm font-bold text-title">
                  Correo electrónico
                </label>
                <input
                  id="supplier-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue={supplier?.email ?? ""}
                  disabled={isSubmitting}
                  className="min-h-12 w-full bg-background px-4 text-foreground"
                />
              </div>
            </div>
          </fieldset>

          <div>
            <label htmlFor="supplier-address" className="mb-2 block text-sm font-bold text-title">
              Dirección
            </label>
            <textarea
              id="supplier-address"
              name="address"
              rows={3}
              defaultValue={supplier?.address ?? ""}
              disabled={isSubmitting}
              className="w-full resize-y bg-background px-4 py-3 text-foreground"
            />
          </div>

          <div>
            <label htmlFor="supplier-notes" className="mb-2 block text-sm font-bold text-title">
              Notas administrativas
            </label>
            <textarea
              id="supplier-notes"
              name="notes"
              rows={3}
              defaultValue={supplier?.notes ?? ""}
              disabled={isSubmitting}
              className="w-full resize-y bg-background px-4 py-3 text-foreground"
            />
          </div>

          {errorMessage ? (
            <p role="alert" className="rounded-md border border-warning bg-warning/15 px-4 py-3 text-sm text-foreground">
              {errorMessage}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-border px-5 text-sm font-bold text-foreground transition-colors hover:bg-surface-elevated"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-12 items-center justify-center rounded-md bg-field px-5 text-sm font-bold text-on-field transition-colors hover:bg-field-hover disabled:cursor-wait disabled:opacity-70"
            >
              {isSubmitting ? "Guardando…" : supplier ? "Guardar cambios" : "Crear proveedor"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
