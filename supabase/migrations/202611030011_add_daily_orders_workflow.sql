begin;

alter table public.orders
  add column accounted_at timestamptz,
  add column accounted_by uuid;

alter table public.orders
  add constraint orders_accounted_by_fkey
    foreign key (accounted_by)
    references auth.users (id)
    on update cascade
    on delete set null,
  add constraint orders_accounting_consistency
    check (
      (accounted_at is null and accounted_by is null)
      or accounted_at is not null
    );

comment on column public.orders.accounted_at is
  'Fecha en que la orden salió de la cola operativa y pasó al histórico.';

comment on column public.orders.accounted_by is
  'Usuario administrativo que contabilizó la orden.';

create index orders_accounting_queue_idx
  on public.orders (accounted_at, created_at desc);

alter table public.app_settings
  add column timezone text not null default 'America/Tegucigalpa';

comment on column public.app_settings.timezone is
  'Zona horaria IANA usada para presentar fechas operativas.';

grant select, update on table public.orders to authenticated;
grant select on table public.order_items to authenticated;

create policy "Admins can read all orders"
  on public.orders
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins can update orders"
  on public.orders
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can read all order items"
  on public.order_items
  for select
  to authenticated
  using ((select public.is_admin()));

commit;
