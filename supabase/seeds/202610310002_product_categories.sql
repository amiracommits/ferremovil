begin;

-- Añade a cada producto su categoría hija. La relación con la macrocategoría
-- Materiales de construcción se crea en el seed de productos.
insert into public.product_categories (product_id, category_id)
select product.id, category.id
from (
  values
    ('Cemento Portland gris 42,5 kg', 'Cemento'),
    ('Bloque de concreto 15 cm', 'Bloques de concreto'),
    ('Varilla corrugada 3/8 pulg. x 12 m', 'Varillas'),
    ('Canaleta PVC 3 m', 'Canaletas'),
    ('Arena lavada por m³', 'Arena y agregados'),
    ('Grava triturada por m³', 'Arena y agregados'),
    ('Ladrillo rojo de arcilla', 'Ladrillos'),
    ('Mortero premezclado 25 kg', 'Morteros y mezclas'),
    ('Lámina galvanizada para techo', 'Láminas y techos'),
    ('Malla electrosoldada 2,4 x 6 m', 'Mallas de refuerzo'),
    ('Impermeabilizante elastomérico 5 gal', 'Impermeabilizantes')
) as relation(product_name, category_name)
join public.products as product
  on lower(btrim(product.name)) = lower(btrim(relation.product_name))
join public.categories as category
  on lower(btrim(category.name)) = lower(btrim(relation.category_name))
on conflict (product_id, category_id) do nothing;

commit;
