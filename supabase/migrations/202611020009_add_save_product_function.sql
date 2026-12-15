begin;

create or replace function public.save_product(
  p_name text,
  p_description text,
  p_price numeric,
  p_image_url text,
  p_is_active boolean,
  p_category_ids uuid[],
  p_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved_product_id uuid;
  requested_category_count integer;
  existing_category_count integer;
begin
  if not public.is_admin() then
    raise exception 'No autorizado.' using errcode = '42501';
  end if;

  if p_name is null or length(btrim(p_name)) = 0 then
    raise exception 'El nombre del producto es obligatorio.' using errcode = '23514';
  end if;

  if p_price is null or p_price < 0 then
    raise exception 'El precio debe ser un valor mayor o igual a cero.' using errcode = '23514';
  end if;

  select count(*)
  into requested_category_count
  from (
    select distinct category_id
    from unnest(coalesce(p_category_ids, array[]::uuid[])) as category_id
  ) as requested_categories;

  if requested_category_count = 0 then
    raise exception 'Selecciona al menos una categoría.' using errcode = '23514';
  end if;

  select count(*)
  into existing_category_count
  from public.categories
  where id in (
    select distinct category_id
    from unnest(p_category_ids) as category_id
  );

  if existing_category_count <> requested_category_count then
    raise exception 'Una o más categorías no existen.' using errcode = '23503';
  end if;

  if p_id is null then
    insert into public.products (
      name,
      description,
      price,
      image_url,
      is_active
    )
    values (
      btrim(p_name),
      coalesce(btrim(p_description), ''),
      p_price,
      nullif(btrim(p_image_url), ''),
      coalesce(p_is_active, true)
    )
    returning id into saved_product_id;
  else
    update public.products
    set
      name = btrim(p_name),
      description = coalesce(btrim(p_description), ''),
      price = p_price,
      image_url = nullif(btrim(p_image_url), ''),
      is_active = coalesce(p_is_active, true)
    where id = p_id
    returning id into saved_product_id;

    if saved_product_id is null then
      raise exception 'El producto indicado no existe.' using errcode = 'P0002';
    end if;

    delete from public.product_categories
    where product_id = saved_product_id;
  end if;

  insert into public.product_categories (product_id, category_id)
  select saved_product_id, category_id
  from (
    select distinct category_id
    from unnest(p_category_ids) as category_id
  ) as requested_categories;

  return saved_product_id;
end;
$$;

revoke all on function public.save_product(text, text, numeric, text, boolean, uuid[], uuid)
  from public, anon;
grant execute on function public.save_product(text, text, numeric, text, boolean, uuid[], uuid)
  to authenticated;

commit;
