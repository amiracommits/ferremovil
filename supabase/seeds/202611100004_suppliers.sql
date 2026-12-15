begin;

-- Datos iniciales de referencia para desarrollo. La información fiscal, contactos,
-- cobertura y condiciones comerciales debe verificarse directamente con cada empresa
-- antes de utilizarse en compras reales.
insert into public.suppliers (
  name,
  notes,
  is_active
)
select
  seed.name,
  seed.notes,
  true
from (
  values
    (
      'Larach & Cía.',
      'Ferretería y proveedor de materiales para construcción. Completar contactos y condiciones comerciales verificadas.'
    ),
    (
      'Ferretería Monterroso',
      'Ferretería hondureña con oferta de herramientas y materiales. Completar información fiscal y de contacto.'
    ),
    (
      'Cementos del Norte (CENOSA)',
      'Proveedor de cemento y soluciones para construcción. Confirmar presentaciones, cobertura y precios vigentes.'
    ),
    (
      'Duracreto',
      'Proveedor de concreto y soluciones para construcción. Validar razón social, cobertura y condiciones de entrega.'
    ),
    (
      'Alutech Honduras',
      'Proveedor de láminas, cubiertas y materiales para construcción. Completar datos fiscales y comerciales.'
    )
) as seed(name, notes)
where not exists (
  select 1
  from public.suppliers as supplier
  where lower(btrim(supplier.name)) = lower(btrim(seed.name))
);

commit;
