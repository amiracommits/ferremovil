begin;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),

  constraint categories_name_not_blank
    check (length(btrim(name)) > 0)
);

-- Evita categorías duplicadas aunque varíen mayúsculas o minúsculas.
create unique index categories_name_unique_idx
  on public.categories (lower(btrim(name)));

create table public.product_categories (
  product_id uuid not null,
  category_id uuid not null,
  created_at timestamptz not null default now(),

  constraint product_categories_pkey
    primary key (product_id, category_id),
  constraint product_categories_product_id_fkey
    foreign key (product_id)
    references public.products (id)
    on update cascade
    on delete cascade,
  constraint product_categories_category_id_fkey
    foreign key (category_id)
    references public.categories (id)
    on update cascade
    on delete cascade
);

create index product_categories_category_id_idx
  on public.product_categories (category_id);

-- Convierte el catálogo textual existente antes de retirar products.category.
insert into public.categories (name)
select distinct btrim(product.category)
from public.products as product;

insert into public.product_categories (product_id, category_id)
select product.id, category.id
from public.products as product
join public.categories as category
  on lower(btrim(category.name)) = lower(btrim(product.category));

alter table public.products
  drop column category;

alter table public.categories enable row level security;
alter table public.product_categories enable row level security;

create policy "Public can read active categories"
  on public.categories
  for select
  to anon, authenticated
  using (is_active = true);

create policy "Public can read active product categories"
  on public.product_categories
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.categories as category
      where category.id = product_categories.category_id
        and category.is_active = true
    )
    and exists (
      select 1
      from public.products as product
      where product.id = product_categories.product_id
        and product.is_active = true
    )
  );

-- Se ejecuta al confirmar la transacción para permitir crear primero el producto
-- y después sus relaciones, siempre dentro de la misma transacción.
create or replace function public.ensure_product_has_category()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.products
    where id = new.id
  ) and not exists (
    select 1
    from public.product_categories
    where product_id = new.id
  ) then
    raise exception 'El producto % debe pertenecer al menos a una categoría.', new.id
      using errcode = '23514';
  end if;

  return new;
end;
$$;

create or replace function public.ensure_product_keeps_category()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.products
    where id = old.product_id
  ) and not exists (
    select 1
    from public.product_categories
    where product_id = old.product_id
  ) then
    raise exception 'El producto % debe conservar al menos una categoría.', old.product_id
      using errcode = '23514';
  end if;

  return old;
end;
$$;

revoke all on function public.ensure_product_has_category() from public, anon, authenticated;
revoke all on function public.ensure_product_keeps_category() from public, anon, authenticated;

create constraint trigger products_require_category
  after insert or update of id on public.products
  deferrable initially deferred
  for each row execute function public.ensure_product_has_category();

create constraint trigger products_keep_category
  after delete or update of product_id on public.product_categories
  deferrable initially deferred
  for each row execute function public.ensure_product_keeps_category();

commit;
