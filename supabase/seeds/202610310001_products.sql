begin;

do $$
begin
  if not exists (
    select 1
    from public.categories
    where lower(btrim(name)) = lower('Materiales de construcción')
  ) then
    raise exception 'Ejecuta supabase/seed.sql antes del seed de productos.';
  end if;
end;
$$;

-- Precios de referencia para desarrollo. Deben ajustarse a la moneda y lista de
-- precios definitivas antes de utilizar estos datos fuera de un entorno de prueba.
insert into public.products (name, description, price, image_url, is_active)
select seed.name, seed.description, seed.price, null, true
from (
  values
    ('Cemento Portland gris 42,5 kg', 'Cemento de uso general para concreto, morteros y trabajos de albañilería.', 12.50::numeric),
    ('Bloque de concreto 15 cm', 'Bloque resistente para paredes, cerramientos y proyectos de mampostería.', 1.20::numeric),
    ('Varilla corrugada 3/8 pulg. x 12 m', 'Acero corrugado para refuerzo de columnas, vigas y losas.', 8.75::numeric),
    ('Canaleta PVC 3 m', 'Canaleta liviana para conducción de agua y sistemas de drenaje.', 6.90::numeric),
    ('Arena lavada por m³', 'Arena limpia para mezclas de concreto, frisos y morteros.', 24.00::numeric),
    ('Grava triturada por m³', 'Agregado grueso para concreto, rellenos y trabajos de compactación.', 28.00::numeric),
    ('Ladrillo rojo de arcilla', 'Ladrillo tradicional para muros, divisiones y acabados aparentes.', 0.65::numeric),
    ('Mortero premezclado 25 kg', 'Mezcla lista para pegar bloques, nivelar y realizar reparaciones.', 7.80::numeric),
    ('Lámina galvanizada para techo', 'Lámina resistente para cubiertas y cerramientos exteriores.', 18.50::numeric),
    ('Malla electrosoldada 2,4 x 6 m', 'Malla de acero para refuerzo de pisos, placas y losas.', 42.00::numeric),
    ('Impermeabilizante elastomérico 5 gal', 'Recubrimiento flexible para proteger techos y superficies de la humedad.', 32.00::numeric)
) as seed(name, description, price)
where not exists (
  select 1
  from public.products as product
  where lower(btrim(product.name)) = lower(btrim(seed.name))
);

-- La restricción diferida exige una categoría antes de confirmar. Todos los
-- productos del seed reciben primero la macrocategoría Materiales de construcción.
insert into public.product_categories (product_id, category_id)
select product.id, category.id
from public.products as product
join public.categories as category
  on lower(btrim(category.name)) = lower('Materiales de construcción')
where lower(btrim(product.name)) in (
  lower('Cemento Portland gris 42,5 kg'),
  lower('Bloque de concreto 15 cm'),
  lower('Varilla corrugada 3/8 pulg. x 12 m'),
  lower('Canaleta PVC 3 m'),
  lower('Arena lavada por m³'),
  lower('Grava triturada por m³'),
  lower('Ladrillo rojo de arcilla'),
  lower('Mortero premezclado 25 kg'),
  lower('Lámina galvanizada para techo'),
  lower('Malla electrosoldada 2,4 x 6 m'),
  lower('Impermeabilizante elastomérico 5 gal')
)
on conflict (product_id, category_id) do nothing;

commit;
