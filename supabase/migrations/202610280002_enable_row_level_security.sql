begin;

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- El catálogo es público para los clientes anónimos y autenticados.
create policy "Public can read products"
  on public.products
  for select
  to anon, authenticated
  using (true);

-- No se crean políticas públicas de escritura para pedidos. Con RLS habilitado,
-- orders y order_items quedan denegadas por defecto para anon/authenticated.
-- El checkout deberá crear ambos registros de forma atómica mediante una función
-- RPC segura o un backend autorizado que valide productos, precios y totales.

commit;
