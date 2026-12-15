"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";

type SupplierActionResult =
  | { success: true }
  | { success: false; message: string };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function optionalValue(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();
  return value || null;
}

export async function saveSupplier(formData: FormData): Promise<SupplierActionResult> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const email = optionalValue(formData, "email");

  if (id && !UUID_PATTERN.test(id)) {
    return { success: false, message: "El identificador del proveedor no es válido." };
  }

  if (!name) {
    return { success: false, message: "El nombre comercial es obligatorio." };
  }

  if (name.length > 160) {
    return { success: false, message: "El nombre no puede superar 160 caracteres." };
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, message: "Ingresa un correo electrónico válido." };
  }

  const values = {
    address: optionalValue(formData, "address"),
    contact_name: optionalValue(formData, "contact_name"),
    email,
    is_active: formData.get("is_active") === "on",
    legal_name: optionalValue(formData, "legal_name"),
    name,
    notes: optionalValue(formData, "notes"),
    phone: optionalValue(formData, "phone"),
    tax_id: optionalValue(formData, "tax_id"),
  };

  const supabase = await createClient();
  const query = id
    ? supabase.from("suppliers").update(values).eq("id", id)
    : supabase.from("suppliers").insert(values);
  const { error } = await query;

  if (error?.code === "23505") {
    return { success: false, message: "Ya existe un proveedor con ese RTN o identificación." };
  }

  if (error) {
    return { success: false, message: "No pudimos guardar el proveedor. Intenta nuevamente." };
  }

  revalidatePath("/admin/proveedores");
  return { success: true };
}

export async function deleteSupplier(id: string): Promise<SupplierActionResult> {
  await requireAdmin();

  if (!UUID_PATTERN.test(id)) {
    return { success: false, message: "El identificador del proveedor no es válido." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("suppliers").delete().eq("id", id);

  if (error?.code === "23503") {
    return {
      success: false,
      message: "Este proveedor tiene precios históricos asociados y no puede eliminarse. Puedes marcarlo como inactivo.",
    };
  }

  if (error) {
    return { success: false, message: "No pudimos eliminar el proveedor." };
  }

  revalidatePath("/admin/proveedores");
  return { success: true };
}
