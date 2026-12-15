"use client";

import { useMemo, useState } from "react";

import { formatMoney } from "@/lib/format-money";
import { ProductFormModal } from "./product-form-modal";

export type AdminCategory = {
  id: string;
  name: string;
  parentId: string | null;
};

export type AdminProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  isActive: boolean;
  categories: AdminCategory[];
};

type ProductsTableProps = {
  businessName: string;
  categories: AdminCategory[];
  currencySymbol: string;
  decimalSeparator: string;
  products: AdminProduct[];
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es")
    .trim();
}

function ProductActions({
  onEdit,
}: {
  onEdit: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 md:justify-end">
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex min-h-10 items-center justify-center rounded-sm border border-border px-3 text-xs font-bold text-title transition-colors hover:bg-surface-elevated"
      >
        Modificar
      </button>
      <button
        type="button"
        disabled
        title="La eliminación se implementará en un siguiente paso"
        className="inline-flex min-h-10 items-center justify-center rounded-sm border border-border px-3 text-xs font-bold text-foreground disabled:cursor-not-allowed disabled:opacity-60"
      >
        Eliminar
      </button>
    </div>
  );
}

function CategoryBadges({ categories }: { categories: AdminCategory[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {categories.map((category) => (
        <span
          key={category.id}
          className="rounded-full bg-label px-2 py-1 text-[0.7rem] font-bold text-on-label"
        >
          {category.name}
        </span>
      ))}
    </div>
  );
}

export function ProductsTable({
  businessName,
  categories,
  currencySymbol,
  decimalSeparator,
  products,
}: ProductsTableProps) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalize(query);

    return products.filter((product) => {
      const matchesName =
        normalizedQuery.length === 0 || normalize(product.name).includes(normalizedQuery);
      const matchesCategory =
        categoryId.length === 0 ||
        product.categories.some((category) => category.id === categoryId);

      return matchesName && matchesCategory;
    });
  }, [categoryId, products, query]);

  return (
    <section aria-labelledby="products-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
            Catálogo · {businessName}
          </p>
          <h1 id="products-title" className="mt-2 text-3xl font-extrabold">
            Productos
          </h1>
          <p className="mt-2 text-sm text-muted">
            {products.length} {products.length === 1 ? "producto registrado" : "productos registrados"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setIsProductModalOpen(true);
          }}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-field px-4 text-sm font-bold text-on-field transition-colors hover:bg-field-hover"
        >
          + Nuevo producto
        </button>
      </div>

      <div className="mt-7 grid gap-4 rounded-lg border border-border bg-surface p-4 md:grid-cols-2">
        <div>
          <label htmlFor="product-search" className="mb-2 block text-sm font-bold text-title">
            Buscar por nombre
          </label>
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ej. cemento, bloque o varilla"
            className="min-h-11 w-full bg-background px-3 text-foreground placeholder:text-muted"
          />
        </div>
        <div>
          <label htmlFor="category-filter" className="mb-2 block text-sm font-bold text-title">
            Filtrar por categoría
          </label>
          <select
            id="category-filter"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="min-h-11 w-full bg-background px-3 text-foreground"
          >
            <option value="">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.parentId ? `— ${category.name}` : category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {filteredProducts.length} {filteredProducts.length === 1 ? "coincidencia" : "coincidencias"}
      </p>

      {filteredProducts.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <h2 className="text-lg font-bold">No encontramos productos</h2>
          <p className="mt-2 text-sm text-muted">Prueba otro nombre o cambia la categoría.</p>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-3 md:hidden">
            {filteredProducts.map((product) => (
              <article key={product.id} className="rounded-lg border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-title">{product.name}</h2>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {formatMoney(product.price, currencySymbol, decimalSeparator)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-bold ${
                      product.isActive
                        ? "bg-field text-on-field"
                        : "bg-warning text-on-warning"
                    }`}
                  >
                    {product.isActive ? "Activo" : "Inactivo"}
                  </span>
                </div>
                <div className="mt-3">
                  <CategoryBadges categories={product.categories} />
                </div>
                <div className="mt-4 border-t border-border pt-4">
                  <ProductActions
                    onEdit={() => {
                      setEditingProduct(product);
                      setIsProductModalOpen(true);
                    }}
                  />
                </div>
              </article>
            ))}
          </div>

          <div className="mt-4 hidden overflow-x-auto rounded-lg border border-border md:block">
            <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
              <thead className="bg-surface-elevated text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-bold">Producto</th>
                  <th className="px-4 py-3 font-bold">Categorías</th>
                  <th className="px-4 py-3 font-bold">Precio</th>
                  <th className="px-4 py-3 font-bold">Estado</th>
                  <th className="px-4 py-3 text-right font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="max-w-xs px-4 py-4 align-top">
                      <p className="font-bold text-title">{product.name}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">
                        {product.description}
                      </p>
                    </td>
                    <td className="max-w-xs px-4 py-4 align-top">
                      <CategoryBadges categories={product.categories} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 align-top font-semibold">
                      {formatMoney(product.price, currencySymbol, decimalSeparator)}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-bold ${
                          product.isActive
                            ? "bg-field text-on-field"
                            : "bg-warning text-on-warning"
                        }`}
                      >
                        {product.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <ProductActions
                        onEdit={() => {
                          setEditingProduct(product);
                          setIsProductModalOpen(true);
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {isProductModalOpen ? (
        <ProductFormModal
          categories={categories}
          currencySymbol={currencySymbol}
          product={editingProduct}
          onClose={() => {
            setIsProductModalOpen(false);
            setEditingProduct(null);
          }}
        />
      ) : null}
    </section>
  );
}
