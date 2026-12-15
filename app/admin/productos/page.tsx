import type { Metadata } from "next";

import {
  ProductsTable,
  type AdminCategory,
  type AdminProduct,
} from "@/components/ferreteria/admin/products-table";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Administrar productos",
};

type ProductQueryRow = {
  id: string;
  name: string;
  description: string;
  price: number | string;
  image_url: string | null;
  is_active: boolean;
  product_categories: Array<{
    category_id: string;
    categories: {
      id: string;
      name: string;
      parent_id: string | null;
    } | null;
  }>;
};

export default async function AdminProductsPage() {
  await requireAdmin();

  const supabase = await createClient();
  const [
    { data: productRows, error: productsError },
    { data: categoryRows, error: categoriesError },
    { data: settings, error: settingsError },
  ] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, name, description, price, image_url, is_active, product_categories(category_id, categories(id, name, parent_id))",
      )
      .order("name"),
    supabase.from("categories").select("id, name, parent_id").order("name"),
    supabase
      .from("app_settings")
      .select("trade_name, currency_symbol, decimal_separator")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  if (productsError || categoriesError || settingsError || !settings) {
    return (
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="rounded-lg border border-border bg-surface p-6">
          <h1 className="text-2xl font-extrabold">No pudimos cargar el catálogo</h1>
          <p className="mt-2 text-sm text-muted">
            Verifica las migraciones y vuelve a intentar en unos minutos.
          </p>
        </div>
      </main>
    );
  }

  const categories: AdminCategory[] = (categoryRows ?? []).map((category) => ({
    id: category.id,
    name: category.name,
    parentId: category.parent_id,
  }));

  const products: AdminProduct[] = ((productRows ?? []) as ProductQueryRow[]).map(
    (product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      imageUrl: product.image_url,
      isActive: product.is_active,
      categories: product.product_categories.flatMap((relation) =>
        relation.categories
          ? [
              {
                id: relation.categories.id,
                name: relation.categories.name,
                parentId: relation.categories.parent_id,
              },
            ]
          : [],
      ),
    }),
  );

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <ProductsTable
        businessName={settings.trade_name}
        categories={categories}
        currencySymbol={settings.currency_symbol}
        decimalSeparator={settings.decimal_separator}
        products={products}
      />
    </main>
  );
}
