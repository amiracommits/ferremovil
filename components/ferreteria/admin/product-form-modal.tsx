"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { saveProduct } from "@/app/admin/productos/actions";
import { createClient } from "@/lib/supabase/client";
import type { AdminCategory, AdminProduct } from "./products-table";

const PRODUCT_IMAGES_BUCKET = "img_de_productos";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png"]);

function getStoredImagePath(publicUrl: string) {
  const marker = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;
  const markerIndex = publicUrl.indexOf(marker);

  if (markerIndex === -1) return null;

  try {
    return decodeURIComponent(publicUrl.slice(markerIndex + marker.length));
  } catch {
    return null;
  }
}

type ProductFormModalProps = {
  categories: AdminCategory[];
  currencySymbol: string;
  onClose: () => void;
  product: AdminProduct | null;
};

export function ProductFormModal({
  categories,
  currencySymbol,
  onClose,
  product,
}: ProductFormModalProps) {
  const router = useRouter();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<Set<string>>(
    () => {
      const initialIds = new Set<string>();

      product?.categories.forEach((category) => {
        initialIds.add(category.id);
        if (category.parentId) initialIds.add(category.parentId);
      });

      return initialIds;
    },
  );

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

  useEffect(() => {
    if (!imageFile) {
      setImagePreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  function toggleCategory(category: AdminCategory, checked: boolean) {
    setSelectedCategoryIds((current) => {
      const next = new Set(current);

      if (checked) {
        next.add(category.id);
        if (category.parentId) next.add(category.parentId);
      } else {
        next.delete(category.id);

        if (!category.parentId) {
          categories
            .filter((candidate) => candidate.parentId === category.id)
            .forEach((child) => next.delete(child.id));
        }
      }

      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    if (selectedCategoryIds.size === 0) {
      setErrorMessage("Selecciona al menos una categoría.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    selectedCategoryIds.forEach((categoryId) => {
      formData.append("category_ids", categoryId);
    });

    setIsSubmitting(true);
    setErrorMessage(null);

    const supabase = createClient();
    let uploadedPath: string | null = null;

    try {
      if (imageFile) {
        const extension = imageFile.type === "image/png" ? "png" : "jpg";
        uploadedPath = `products/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .upload(uploadedPath, imageFile, {
            cacheControl: "31536000",
            contentType: imageFile.type,
            upsert: false,
          });

        if (uploadError) {
          setErrorMessage("No pudimos subir la imagen. Verifica el archivo e intenta nuevamente.");
          setIsSubmitting(false);
          return;
        }

        const { data: publicUrlData } = supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .getPublicUrl(uploadedPath);

        formData.set("image_url", publicUrlData.publicUrl);
      }

      const result = await saveProduct(formData);

      if (!result.success) {
        if (uploadedPath) {
          await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([uploadedPath]);
        }

        setErrorMessage(result.message);
        setIsSubmitting(false);
        return;
      }

      if (uploadedPath && product?.imageUrl) {
        const previousImagePath = getStoredImagePath(product.imageUrl);

        if (previousImagePath && previousImagePath !== uploadedPath) {
          await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([previousImagePath]);
        }
      }

      router.refresh();
      onClose();
    } catch {
      if (uploadedPath) {
        await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([uploadedPath]);
      }

      setErrorMessage("Ocurrió un error al guardar el producto. Intenta nuevamente.");
      setIsSubmitting(false);
    }
  }

  function handleImageChange(file: File | null) {
    setErrorMessage(null);

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setImageFile(null);
      setErrorMessage("Selecciona una imagen JPG, JPEG o PNG.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageFile(null);
      setErrorMessage("La imagen no puede superar 5 MB.");
      return;
    }

    setImageFile(file);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-lg border border-border bg-surface shadow-2xl shadow-black/40 sm:rounded-lg"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface/95 px-4 py-4 backdrop-blur-sm sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              {product ? "Editar catálogo" : "Agregar al catálogo"}
            </p>
            <h2 id="product-form-title" className="mt-1 text-2xl font-extrabold">
              {product ? "Modificar producto" : "Nuevo producto"}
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
        </div>

        <form className="space-y-6 p-4 sm:p-6" onSubmit={handleSubmit}>
          {product ? <input type="hidden" name="id" value={product.id} /> : null}
          <input type="hidden" name="image_url" value={product?.imageUrl ?? ""} />

          <div>
            <label htmlFor="product-name" className="mb-2 block text-sm font-bold text-title">
              Nombre del producto <span aria-hidden="true">*</span>
            </label>
            <input
              ref={nameInputRef}
              id="product-name"
              name="name"
              type="text"
              required
              maxLength={160}
              defaultValue={product?.name ?? ""}
              disabled={isSubmitting}
              placeholder="Ej. Cemento Portland gris 42,5 kg"
              className="min-h-12 w-full bg-background px-4 text-foreground placeholder:text-muted"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="product-price" className="mb-2 block text-sm font-bold text-title">
                Precio ({currencySymbol}) <span aria-hidden="true">*</span>
              </label>
              <input
                id="product-price"
                name="price"
                type="number"
                required
                min="0"
                step="0.01"
                inputMode="decimal"
                defaultValue={product?.price.toFixed(2) ?? ""}
                disabled={isSubmitting}
                placeholder="0.00"
                className="min-h-12 w-full bg-background px-4 text-foreground placeholder:text-muted"
              />
            </div>

            <div>
              <span className="mb-2 block text-sm font-bold text-title">Estado</span>
              <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-sm border border-border bg-background px-4">
                <span className="text-sm font-semibold text-foreground">Producto activo</span>
                <input
                  name="is_active"
                  type="checkbox"
                  defaultChecked={product?.isActive ?? true}
                  disabled={isSubmitting}
                  className="size-5 accent-field"
                />
              </label>
            </div>
          </div>

          <div>
            <label
              htmlFor="product-description"
              className="mb-2 block text-sm font-bold text-title"
            >
              Descripción
            </label>
            <textarea
              id="product-description"
              name="description"
              rows={4}
              defaultValue={product?.description ?? ""}
              disabled={isSubmitting}
              placeholder="Describe las características principales del producto"
              className="w-full resize-y bg-background px-4 py-3 text-foreground placeholder:text-muted"
            />
          </div>

          <div>
            <label htmlFor="product-image" className="mb-2 block text-sm font-bold text-title">
              Imagen del producto
            </label>
            <div className="grid gap-4 rounded-md border border-border bg-background p-4 sm:grid-cols-[8rem_1fr] sm:items-center">
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md border border-border bg-surface-elevated">
                {imagePreviewUrl || product?.imageUrl ? (
                  // La vista previa también admite object URLs locales antes de subir.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreviewUrl ?? product?.imageUrl ?? ""}
                    alt="Vista previa del producto"
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="px-3 text-center text-xs font-semibold text-muted">
                    Sin imagen
                  </span>
                )}
              </div>
              <div>
                <input
                  id="product-image"
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  disabled={isSubmitting}
                  onChange={(event) => handleImageChange(event.target.files?.[0] ?? null)}
                  className="block min-h-11 w-full cursor-pointer rounded-sm border border-border bg-surface text-sm text-foreground file:mr-3 file:min-h-11 file:border-0 file:bg-field file:px-4 file:font-bold file:text-on-field"
                />
                <p className="mt-2 text-xs leading-5 text-muted">
                  Formatos JPG, JPEG o PNG. Tamaño máximo: 5 MB.
                </p>
                {imageFile ? (
                  <p className="mt-1 truncate text-xs font-semibold text-title">
                    {imageFile.name}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <fieldset>
            <legend className="text-sm font-bold text-title">
              Categorías <span aria-hidden="true">*</span>
            </legend>
            <p className="mt-1 text-xs leading-5 text-muted">
              Al elegir una categoría específica también se seleccionará su macrocategoría.
            </p>
            <div className="mt-3 grid max-h-56 gap-2 overflow-y-auto rounded-md border border-border bg-background p-3 sm:grid-cols-2">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2 text-sm transition-colors hover:bg-surface-elevated"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategoryIds.has(category.id)}
                    onChange={(event) => toggleCategory(category, event.target.checked)}
                    disabled={isSubmitting}
                    className="size-5 shrink-0 accent-field"
                  />
                  <span className={category.parentId ? "text-muted" : "font-bold text-foreground"}>
                    {category.parentId ? `↳ ${category.name}` : category.name}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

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
              {isSubmitting ? "Guardando…" : product ? "Guardar cambios" : "Crear producto"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
