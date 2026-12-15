begin;

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  code bigint generated always as identity,
  name text not null,
  legal_name text,
  tax_id text,
  contact_name text,
  phone text,
  email text,
  address text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint suppliers_code_unique
    unique (code),
  constraint suppliers_name_not_blank
    check (length(btrim(name)) > 0),
  constraint suppliers_legal_name_not_blank
    check (legal_name is null or length(btrim(legal_name)) > 0),
  constraint suppliers_tax_id_not_blank
    check (tax_id is null or length(btrim(tax_id)) > 0),
  constraint suppliers_email_not_blank
    check (email is null or length(btrim(email)) > 0)
);

create unique index suppliers_tax_id_unique_idx
  on public.suppliers (lower(btrim(tax_id)))
  where tax_id is not null;

create index suppliers_name_idx
  on public.suppliers (lower(btrim(name)));

create table public.product_supplier_prices (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null,
  supplier_id uuid not null,
  unit_purchase_price numeric(12, 2) not null,
  currency_code text not null default 'HNL',
  purchase_date date not null,
  quantity numeric(12, 3),
  reference text,
  notes text,
  created_at timestamptz not null default now(),

  constraint product_supplier_prices_product_id_fkey
    foreign key (product_id)
    references public.products (id)
    on update cascade
    on delete restrict,
  constraint product_supplier_prices_supplier_id_fkey
    foreign key (supplier_id)
    references public.suppliers (id)
    on update cascade
    on delete restrict,
  constraint product_supplier_prices_price_positive
    check (unit_purchase_price > 0),
  constraint product_supplier_prices_currency_code_iso
    check (currency_code ~ '^[A-Z]{3}$'),
  constraint product_supplier_prices_quantity_positive
    check (quantity is null or quantity > 0),
  constraint product_supplier_prices_reference_not_blank
    check (reference is null or length(btrim(reference)) > 0)
);

-- Optimiza la comparación del mejor precio de cada producto y conserva la fecha
-- como criterio secundario cuando dos proveedores ofrecen el mismo precio.
create index product_supplier_prices_best_price_idx
  on public.product_supplier_prices (
    product_id,
    currency_code,
    unit_purchase_price,
    purchase_date desc
  );

create index product_supplier_prices_supplier_history_idx
  on public.product_supplier_prices (supplier_id, purchase_date desc);

create index product_supplier_prices_product_history_idx
  on public.product_supplier_prices (product_id, purchase_date desc);

comment on table public.suppliers is
  'Catálogo de proveedores disponibles para decisiones de compra.';

comment on table public.product_supplier_prices is
  'Historial inmutable de precios unitarios obtenidos por producto y proveedor.';

comment on column public.product_supplier_prices.reference is
  'Número de factura, cotización, orden de compra u otra referencia externa.';

create or replace function public.set_supplier_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_supplier_updated_at() from public, anon, authenticated;

create trigger set_supplier_updated_at
  before update on public.suppliers
  for each row execute function public.set_supplier_updated_at();

alter table public.suppliers enable row level security;
alter table public.product_supplier_prices enable row level security;

grant select, insert, update, delete on table public.suppliers to authenticated;
grant usage, select on sequence public.suppliers_code_seq to authenticated;
grant select, insert on table public.product_supplier_prices to authenticated;

create policy "Admins can read suppliers"
  on public.suppliers for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can insert suppliers"
  on public.suppliers for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins can update suppliers"
  on public.suppliers for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete suppliers"
  on public.suppliers for delete to authenticated
  using ((select public.is_admin()));

create policy "Admins can read supplier prices"
  on public.product_supplier_prices for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can insert supplier prices"
  on public.product_supplier_prices for insert to authenticated
  with check ((select public.is_admin()));

commit;
