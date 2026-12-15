begin;

alter table public.products
  add column is_active boolean not null default true;

comment on column public.products.is_active is
  'Determina si el producto está disponible para mostrarse en el catálogo.';

-- Sustituye la política abierta para evitar exponer productos desactivados en el
-- catálogo público. service_role continúa omitiendo RLS para tareas administrativas.
drop policy "Public can read products" on public.products;

create policy "Public can read active products"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true);

-- Ayuda a las consultas habituales del catálogo por categoría sin indexar los
-- productos desactivados.
create index products_active_category_idx
  on public.products (category)
  where is_active = true;

commit;
