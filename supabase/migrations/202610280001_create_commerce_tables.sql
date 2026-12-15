begin;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(12, 2) not null,
  image_url text,
  category text not null,

  constraint products_name_not_blank
    check (length(btrim(name)) > 0),
  constraint products_price_non_negative
    check (price >= 0),
  constraint products_category_not_blank
    check (length(btrim(category)) > 0)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  receiver_name text not null,
  delivery_address text not null,
  payment_method text not null,
  total_amount numeric(12, 2) not null,
  status text not null default 'pending',

  constraint orders_receiver_name_not_blank
    check (length(btrim(receiver_name)) > 0),
  constraint orders_delivery_address_not_blank
    check (length(btrim(delivery_address)) > 0),
  constraint orders_payment_method_allowed
    check (payment_method in ('cash_on_delivery', 'bank_transfer')),
  constraint orders_total_amount_non_negative
    check (total_amount >= 0),
  constraint orders_status_allowed
    check (status in ('pending', 'confirmed', 'cancelled', 'delivered'))
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null,
  product_id uuid not null,
  quantity integer not null,
  price_at_purchase numeric(12, 2) not null,

  constraint order_items_order_product_unique
    unique (order_id, product_id),
  constraint order_items_quantity_positive
    check (quantity > 0),
  constraint order_items_price_non_negative
    check (price_at_purchase >= 0),
  constraint order_items_order_id_fkey
    foreign key (order_id)
    references public.orders (id)
    on update cascade
    on delete cascade,
  constraint order_items_product_id_fkey
    foreign key (product_id)
    references public.products (id)
    on update cascade
    on delete restrict
);

-- PostgreSQL no crea índices automáticamente para las columnas que referencian
-- claves foráneas. Estos índices aceleran joins y validaciones de integridad.
create index order_items_order_id_idx
  on public.order_items (order_id);

create index order_items_product_id_idx
  on public.order_items (product_id);

create index products_category_idx
  on public.products (category);

create index orders_created_at_idx
  on public.orders (created_at desc);

commit;
