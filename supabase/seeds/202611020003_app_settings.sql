begin;

insert into public.app_settings (
  id,
  trade_name,
  currency_code,
  currency_symbol,
  decimal_separator
)
values (
  1,
  'Ferre Móvil',
  'HNL',
  'L.',
  '.'
)
on conflict (id) do nothing;

commit;
