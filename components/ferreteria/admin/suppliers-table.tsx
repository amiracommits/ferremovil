"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { deleteSupplier } from "@/app/admin/proveedores/actions";
import { SupplierFormModal } from "./supplier-form-modal";

export type AdminSupplier = {
  id: string;
  code: number;
  name: string;
  legalName: string | null;
  taxId: string | null;
  contactName: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  isActive: boolean;
};

type SuppliersTableProps = {
  suppliers: AdminSupplier[];
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es")
    .trim();
}

export function SuppliersTable({ suppliers }: SuppliersTableProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [editingSupplier, setEditingSupplier] = useState<AdminSupplier | null>(null);
  const [supplierToDelete, setSupplierToDelete] = useState<AdminSupplier | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const filteredSuppliers = useMemo(() => {
    const normalizedQuery = normalize(query);

    return suppliers.filter((supplier) => {
      const searchable = [
        supplier.name,
        supplier.legalName,
        supplier.taxId,
        supplier.contactName,
      ]
        .filter(Boolean)
        .join(" ");
      const matchesQuery =
        !normalizedQuery || normalize(searchable).includes(normalizedQuery);
      const matchesStatus =
        status === "all" ||
        (status === "active" ? supplier.isActive : !supplier.isActive);

      return matchesQuery && matchesStatus;
    });
  }, [query, status, suppliers]);

  async function confirmDelete() {
    if (!supplierToDelete || isDeleting) return;

    setIsDeleting(true);
    setErrorMessage(null);
    const result = await deleteSupplier(supplierToDelete.id);

    if (!result.success) {
      setErrorMessage(result.message);
      setSupplierToDelete(null);
      setIsDeleting(false);
      return;
    }

    setSupplierToDelete(null);
    setIsDeleting(false);
    router.refresh();
  }

  return (
    <section aria-labelledby="suppliers-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
            Compras estratégicas
          </p>
          <h1 id="suppliers-title" className="mt-2 text-3xl font-extrabold">
            Proveedores
          </h1>
          <p className="mt-2 text-sm text-muted">
            {suppliers.length} {suppliers.length === 1 ? "proveedor registrado" : "proveedores registrados"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingSupplier(null);
            setIsFormOpen(true);
          }}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-field px-4 text-sm font-bold text-on-field transition-colors hover:bg-field-hover"
        >
          + Nuevo proveedor
        </button>
      </div>

      <div className="mt-7 grid gap-4 rounded-lg border border-border bg-surface p-4 md:grid-cols-2">
        <div>
          <label htmlFor="supplier-search" className="mb-2 block text-sm font-bold text-title">
            Buscar proveedor
          </label>
          <input
            id="supplier-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nombre, RTN o contacto"
            className="min-h-11 w-full bg-background px-3 text-foreground placeholder:text-muted"
          />
        </div>
        <div>
          <label htmlFor="supplier-status" className="mb-2 block text-sm font-bold text-title">
            Estado
          </label>
          <select
            id="supplier-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="min-h-11 w-full bg-background px-3 text-foreground"
          >
            <option value="all">Todos</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </div>
      </div>

      {errorMessage ? (
        <p role="alert" className="mt-4 rounded-md border border-warning bg-warning/15 px-4 py-3 text-sm text-foreground">
          {errorMessage}
        </p>
      ) : null}

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {filteredSuppliers.length} {filteredSuppliers.length === 1 ? "coincidencia" : "coincidencias"}
      </p>

      {filteredSuppliers.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <h2 className="text-lg font-bold">No encontramos proveedores</h2>
          <p className="mt-2 text-sm text-muted">Cambia los filtros o registra uno nuevo.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredSuppliers.map((supplier) => (
            <article key={supplier.id} className="rounded-lg border border-border bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-muted">
                    PRV-{String(supplier.code).padStart(5, "0")}
                  </p>
                  <h2 className="mt-1 truncate text-lg font-bold text-title">{supplier.name}</h2>
                  {supplier.legalName ? (
                    <p className="mt-1 truncate text-xs text-muted">{supplier.legalName}</p>
                  ) : null}
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-xs font-bold ${
                    supplier.isActive
                      ? "bg-field text-on-field"
                      : "bg-warning text-on-warning"
                  }`}
                >
                  {supplier.isActive ? "Activo" : "Inactivo"}
                </span>
              </div>

              <dl className="mt-5 grid gap-3 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-muted">RTN</dt>
                  <dd className="mt-1 text-foreground">{supplier.taxId ?? "No registrado"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-muted">Contacto</dt>
                  <dd className="mt-1 text-foreground">
                    {supplier.contactName ?? supplier.phone ?? "No registrado"}
                  </dd>
                </div>
                {supplier.email ? (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-muted">Correo</dt>
                    <dd className="mt-1 truncate text-foreground">{supplier.email}</dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-5 flex gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingSupplier(supplier);
                    setIsFormOpen(true);
                  }}
                  className="inline-flex min-h-10 flex-1 items-center justify-center rounded-sm border border-border px-3 text-xs font-bold text-title transition-colors hover:bg-surface-elevated"
                >
                  Modificar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    setSupplierToDelete(supplier);
                  }}
                  className="inline-flex min-h-10 flex-1 items-center justify-center rounded-sm border border-warning px-3 text-xs font-bold text-warning transition-colors hover:bg-warning/10"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {isFormOpen ? (
        <SupplierFormModal
          supplier={editingSupplier}
          onClose={() => {
            setIsFormOpen(false);
            setEditingSupplier(null);
          }}
        />
      ) : null}

      {supplierToDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-supplier-title"
            className="w-full max-w-md rounded-lg border border-border bg-surface p-6 shadow-2xl shadow-black/40"
          >
            <h2 id="delete-supplier-title" className="text-2xl font-extrabold">
              Eliminar proveedor
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              ¿Deseas eliminar a <strong className="text-foreground">{supplierToDelete.name}</strong>?
              Esta acción solo será posible si no tiene precios históricos asociados.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSupplierToDelete(null)}
                disabled={isDeleting}
                className="inline-flex min-h-11 items-center justify-center rounded-md border border-border px-4 text-sm font-bold text-foreground"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-warning px-4 text-sm font-bold text-on-warning disabled:cursor-wait disabled:opacity-70"
              >
                {isDeleting ? "Eliminando…" : "Sí, eliminar"}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
