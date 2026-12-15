import type { Metadata } from "next";

import {
  SuppliersTable,
  type AdminSupplier,
} from "@/components/ferreteria/admin/suppliers-table";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Administrar proveedores",
};

export default async function AdminSuppliersPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("suppliers")
    .select(
      "id, code, name, legal_name, tax_id, contact_name, phone, email, address, notes, is_active",
    )
    .order("is_active", { ascending: false })
    .order("name");

  if (error) {
    return (
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="rounded-lg border border-border bg-surface p-6">
          <h1 className="text-2xl font-extrabold">No pudimos cargar los proveedores</h1>
          <p className="mt-2 text-sm text-muted">
            Verifica la migración de proveedores y vuelve a intentar.
          </p>
        </div>
      </main>
    );
  }

  const suppliers: AdminSupplier[] = (data ?? []).map((supplier) => ({
    id: supplier.id,
    code: Number(supplier.code),
    name: supplier.name,
    legalName: supplier.legal_name,
    taxId: supplier.tax_id,
    contactName: supplier.contact_name,
    phone: supplier.phone,
    email: supplier.email,
    address: supplier.address,
    notes: supplier.notes,
    isActive: supplier.is_active,
  }));

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <SuppliersTable suppliers={suppliers} />
    </main>
  );
}
