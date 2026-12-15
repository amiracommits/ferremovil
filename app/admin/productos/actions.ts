"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";

export type SaveProductResult =
  | { success: true; productId: string }
  | { success: false; message: string };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function saveProduct(formData: FormData): Promise<SaveProductResult> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const rawPrice = String(formData.get("price") ?? "").trim();
  const imageUrl = String(formData.get("image_url") ?? "").trim();
  const isActive = formData.get("is_active") === "on";
  const categoryIds = formData
    .getAll("category_ids")
    .map(String)
    .filter((categoryId) => UUID_PATTERN.test(categoryId));

  if (id && !UUID_PATTERN.test(id)) {
    return { success: false, message: "El identificador del producto no es válido." };
  }

  if (!name) {
    return { success: false, message: "El nombre del producto es obligatorio." };
  }

  if (name.length > 160) {
    return { success: false, message: "El nombre no puede superar 160 caracteres." };
  }

  const price = Number(rawPrice);

  if (!rawPrice || !Number.isFinite(price) || price < 0 || price > 9_999_999_999.99) {
    return { success: false, message: "Ingresa un precio válido mayor o igual a cero." };
  }

  if (categoryIds.length === 0) {
    return { success: false, message: "Selecciona al menos una categoría." };
  }

  if (imageUrl) {
    try {
      const parsedImageUrl = new URL(imageUrl);

      if (!["http:", "https:"].includes(parsedImageUrl.protocol)) {
        throw new Error("Unsupported image protocol");
      }
    } catch {
      return { success: false, message: "La URL de la imagen no es válida." };
    }
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("save_product", {
    p_category_ids: [...new Set(categoryIds)],
    p_description: description,
    p_id: id || null,
    p_image_url: imageUrl || null,
    p_is_active: isActive,
    p_name: name,
    p_price: price,
  });

  if (error || typeof data !== "string") {
    return {
      success: false,
      message: "No pudimos guardar el producto. Revisa los datos e intenta nuevamente.",
    };
  }

  revalidatePath("/admin/productos");
  revalidatePath("/");

  return { success: true, productId: data };
}
