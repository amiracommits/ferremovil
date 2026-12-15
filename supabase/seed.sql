begin;

-- Macrocategorías. ON CONFLICT permite ejecutar el seed más de una vez sin
-- duplicar nombres, incluyendo diferencias entre mayúsculas y minúsculas.
insert into public.categories (name, description)
values
  ('Materiales de construcción', 'Materiales esenciales para obra gris, estructuras y cerramientos.'),
  ('Herramientas', 'Herramientas manuales, eléctricas y accesorios para obra.'),
  ('Plomería', 'Tuberías, conexiones, grifería y soluciones hidráulicas.'),
  ('Electricidad', 'Materiales, accesorios y dispositivos para instalaciones eléctricas.'),
  ('Pinturas y acabados', 'Pinturas, recubrimientos y productos para terminaciones.'),
  ('Fijaciones', 'Tornillos, clavos, anclajes y elementos de sujeción.'),
  ('Seguridad industrial', 'Equipos de protección personal y señalización para obra.')
on conflict do nothing;

-- Categorías específicas de materiales de construcción.
insert into public.categories (name, description)
values
  ('Bloques de concreto', 'Bloques para paredes, cerramientos y proyectos estructurales.'),
  ('Varillas', 'Acero de refuerzo para estructuras y elementos de concreto.'),
  ('Canaletas', 'Canaletas y accesorios para conducción y drenaje de agua.'),
  ('Cemento', 'Cementos para mezclas, morteros y trabajos generales de construcción.'),
  ('Arena y agregados', 'Arena, grava y agregados para mezclas y rellenos.'),
  ('Ladrillos', 'Ladrillos para mampostería, divisiones y acabados.'),
  ('Morteros y mezclas', 'Mezclas preparadas para pegar, nivelar y revestir.'),
  ('Láminas y techos', 'Láminas, cubiertas y accesorios para sistemas de techo.'),
  ('Mallas de refuerzo', 'Mallas metálicas para pisos, losas y refuerzo estructural.'),
  ('Impermeabilizantes', 'Productos para proteger superficies contra humedad y filtraciones.')
on conflict do nothing;

-- Vincula las categorías específicas con su macrocategoría. No depende de UUID
-- fijos, por lo que funciona en instalaciones locales y remotas.
update public.categories as child
set parent_id = parent.id
from public.categories as parent
where lower(btrim(parent.name)) = lower('Materiales de construcción')
  and lower(btrim(child.name)) in (
    lower('Bloques de concreto'),
    lower('Varillas'),
    lower('Canaletas'),
    lower('Cemento'),
    lower('Arena y agregados'),
    lower('Ladrillos'),
    lower('Morteros y mezclas'),
    lower('Láminas y techos'),
    lower('Mallas de refuerzo'),
    lower('Impermeabilizantes')
  )
  and child.id <> parent.id
  and child.parent_id is null;

commit;
