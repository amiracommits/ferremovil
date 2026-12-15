begin;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

grant select, insert, update, delete on table public.products to authenticated;
grant select, insert, update, delete on table public.categories to authenticated;
grant select, insert, update, delete on table public.product_categories to authenticated;

create policy "Admins can read all products"
  on public.products for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can insert products"
  on public.products for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins can update products"
  on public.products for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete products"
  on public.products for delete to authenticated
  using ((select public.is_admin()));

create policy "Admins can read all categories"
  on public.categories for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can insert categories"
  on public.categories for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins can update categories"
  on public.categories for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete categories"
  on public.categories for delete to authenticated
  using ((select public.is_admin()));

create policy "Admins can read all product categories"
  on public.product_categories for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can insert product categories"
  on public.product_categories for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins can update product categories"
  on public.product_categories for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete product categories"
  on public.product_categories for delete to authenticated
  using ((select public.is_admin()));

commit;
