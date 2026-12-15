begin;

create table public.user_profiles (
  id uuid primary key,
  code bigint generated always as identity,
  name text not null,
  role text not null default 'admin',
  created_at timestamptz not null default now(),

  constraint user_profiles_code_unique unique (code),
  constraint user_profiles_name_not_blank
    check (length(btrim(name)) > 0),
  constraint user_profiles_role_allowed
    check (role in ('admin', 'user', 'client', 'visitor')),
  constraint user_profiles_id_fkey
    foreign key (id)
    references auth.users (id)
    on update cascade
    on delete cascade
);

comment on table public.user_profiles is
  'Datos públicos de gestión asociados a las identidades de Supabase Auth.';

comment on column public.user_profiles.code is
  'Código interno numérico generado automáticamente.';

comment on column public.user_profiles.role is
  'Rol de aplicación. El valor admin es temporal y debe endurecerse antes de habilitar registros públicos.';

alter table public.user_profiles enable row level security;

create policy "Users can read their own profile"
  on public.user_profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

grant select on table public.user_profiles to authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_profiles (id, name)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Usuario'
    )
  );

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public;
revoke all on function public.handle_new_auth_user() from anon;
revoke all on function public.handle_new_auth_user() from authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Crea perfiles para identidades existentes antes de esta migración.
insert into public.user_profiles (id, name)
select
  auth_user.id,
  coalesce(
    nullif(btrim(auth_user.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(auth_user.email, ''), '@', 1), ''),
    'Usuario'
  )
from auth.users as auth_user
on conflict (id) do nothing;

commit;
