begin;

-- El bucket debe existir previamente en Supabase Storage con el nombre exacto
-- img_de_productos y estar configurado como público.
do $$
begin
  if not exists (
    select 1
    from storage.buckets
    where id = 'img_de_productos'
  ) then
    raise exception 'El bucket img_de_productos no existe.';
  end if;

  update storage.buckets
  set
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png']
  where id = 'img_de_productos';
end;
$$;

create policy "Public can read product images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'img_de_productos');

create policy "Admins can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'img_de_productos'
    and (storage.foldername(name))[1] = 'products'
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png')
    and (select public.is_admin())
  );

create policy "Admins can update product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'img_de_productos'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'img_de_productos'
    and (storage.foldername(name))[1] = 'products'
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png')
    and (select public.is_admin())
  );

create policy "Admins can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'img_de_productos'
    and (select public.is_admin())
  );

commit;
