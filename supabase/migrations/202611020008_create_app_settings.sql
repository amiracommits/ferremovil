begin;

create table public.app_settings (
  id smallint primary key default 1,
  trade_name text not null,
  currency_code text not null,
  currency_symbol text not null,
  decimal_separator text not null default '.',
  updated_at timestamptz not null default now(),

  constraint app_settings_singleton
    check (id = 1),
  constraint app_settings_trade_name_not_blank
    check (length(btrim(trade_name)) > 0),
  constraint app_settings_currency_code_iso
    check (currency_code ~ '^[A-Z]{3}$'),
  constraint app_settings_currency_symbol_not_blank
    check (length(btrim(currency_symbol)) > 0),
  constraint app_settings_decimal_separator_allowed
    check (decimal_separator in ('.', ','))
);

comment on table public.app_settings is
  'Configuración global singleton para esta instalación mono-tenant.';

comment on column public.app_settings.trade_name is
  'Nombre comercial utilizado por la interfaz y futura emisión de facturas.';

comment on column public.app_settings.currency_code is
  'Código ISO 4217 de la moneda de operación.';

alter table public.app_settings enable row level security;

grant select on table public.app_settings to anon, authenticated;
grant update on table public.app_settings to authenticated;

create policy "Public can read app settings"
  on public.app_settings
  for select
  to anon, authenticated
  using (id = 1);

create policy "Admins can update app settings"
  on public.app_settings
  for update
  to authenticated
  using ((select public.is_admin()))
  with check (id = 1 and (select public.is_admin()));

create or replace function public.set_app_settings_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_app_settings_updated_at() from public, anon, authenticated;

create trigger set_app_settings_updated_at
  before update on public.app_settings
  for each row execute function public.set_app_settings_updated_at();

commit;
