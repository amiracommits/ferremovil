# Base de datos de Ferre Móvil

Las migraciones SQL se encuentran en `supabase/migrations` y deben ejecutarse en
orden ascendente:

1. `202610280001_create_commerce_tables.sql` crea tablas, restricciones, relaciones
   e índices.
2. `202610280002_enable_row_level_security.sql` habilita Row Level Security y permite
   la lectura pública del catálogo.
3. `202610280003_add_products_is_active.sql` añade el estado activo de los productos
   y limita el catálogo público a los productos activos.
4. `202610290004_create_user_profiles.sql` crea los perfiles de gestión y el trigger
   que sincroniza nuevas identidades de Supabase Auth.
5. `202610310005_create_product_categories.sql` normaliza las categorías existentes,
   crea la relación muchos-a-muchos y exige al menos una categoría por producto.
6. `202610310006_add_category_hierarchy.sql` permite organizar categorías específicas
   bajo una macrocategoría mediante `parent_id`.
7. `202610310007_add_admin_product_policies.sql` añade la función de autorización y
   las políticas RLS para que administradores gestionen productos y categorías.
8. `202611020008_create_app_settings.sql` crea la configuración global singleton para
   el nombre comercial, moneda y formato decimal de esta instalación.
9. `202611020009_add_save_product_function.sql` crea la operación RPC transaccional
   para que administradores creen o actualicen productos junto con sus categorías.
10. `202611020010_add_product_image_storage_policies.sql` permite lectura pública y
    restringe la gestión de imágenes del bucket `img_de_productos` a administradores.
11. `202611030011_add_daily_orders_workflow.sql` añade trazabilidad de contabilización,
    zona horaria operativa y acceso administrativo a órdenes y partidas.
12. `202611100012_create_suppliers_and_purchase_prices.sql` crea el catálogo de
    proveedores y el historial de precios de compra por producto.

## Proveedores y precios de compra

- `suppliers` almacena identidad comercial, contacto, RTN/identificación tributaria,
  dirección, notas y estado del proveedor.
- `product_supplier_prices` funciona como relación muchos-a-muchos y como historial:
  cada precio obtenido se registra en una fila nueva sin reemplazar precios anteriores.
- El historial es append-only para administradores: permite lectura e inserción, pero no
  actualización o eliminación mediante la API normal.
- `unit_purchase_price` representa el precio unitario; `quantity` conserva opcionalmente
  el volumen de la compra que originó ese precio.
- `currency_code` conserva la moneda histórica, inicialmente `HNL`.
- `reference` puede almacenar una factura, cotización u orden de compra.
- Las claves foráneas usan `ON DELETE RESTRICT` para impedir la eliminación de productos
  o proveedores con evidencia histórica asociada.
- Los índices permiten buscar el menor precio de un producto y consultar el historial de
  un proveedor eficientemente.

## Categorías de productos

- `categories` contiene el catálogo administrable de categorías.
- Una categoría con `parent_id` nulo es una macrocategoría; las categorías específicas
  apuntan a su categoría superior.
- `product_categories` relaciona cada producto con una o varias categorías.
- Los valores existentes de `products.category` se migran automáticamente y la columna
  textual se elimina para evitar información duplicada.
- El catálogo público solo puede consultar categorías activas y sus relaciones.

La creación de un producto y sus relaciones en `product_categories` debe realizarse en
una misma transacción. Los triggers diferidos rechazan productos sin categoría y evitan
quitar la última categoría de un producto. Para escrituras mediante la API se recomienda
una función RPC transaccional en lugar de solicitudes independientes.

## Datos iniciales

`supabase/seed.sql` crea categorías habituales para la ferretería. Incluye la
macrocategoría **Materiales de construcción** y sus categorías específicas, como
**Bloques de concreto**, **Varillas** y **Canaletas**. El script es idempotente y no
duplica categorías al ejecutarse nuevamente.

Con Supabase CLI puede aplicarse durante un reinicio local:

```bash
supabase db reset
```

En un proyecto remoto, después de aplicar las migraciones, puede copiarse el contenido
del seed en el SQL Editor.

### Productos de demostración

Los datos de productos están separados para conservar un orden explícito:

1. `supabase/seed.sql`: crea categorías y su jerarquía.
2. `supabase/seeds/202610310001_products.sql`: crea productos y los vincula con la
   macrocategoría **Materiales de construcción**.
3. `supabase/seeds/202610310002_product_categories.sql`: añade a cada producto su
   categoría hija específica.

Los scripts son idempotentes y resuelven los UUID por nombre. Los precios incluidos son
únicamente datos de referencia para desarrollo; deben revisarse cuando se defina la
moneda y la lista comercial.

En el SQL Editor deben ejecutarse en el orden anterior. Los seeds de productos se
mantienen separados del seed automático principal para que no se carguen datos de
demostración accidentalmente en todos los entornos.

### Proveedores de referencia

`supabase/seeds/202611100004_suppliers.sql` agrega cinco proveedores conocidos del
sector ferretero y de materiales de construcción en Honduras. Es idempotente y no
duplica nombres existentes sin distinguir mayúsculas o minúsculas.

El seed no inventa RTN, teléfonos, correos ni direcciones. Estos datos deben confirmarse
con cada empresa antes de utilizar el catálogo para decisiones reales de compra.

### Configuración global

Después de aplicar las migraciones, ejecuta
`supabase/seeds/202611020003_app_settings.sql`. Crea el único registro permitido en
`app_settings` con estos valores:

- Nombre comercial: `Ferre Móvil`.
- Moneda: lempira hondureño (`HNL`).
- Símbolo: `L.`.
- Separador decimal: punto (`.`).

La restricción `app_settings_singleton` impide agregar más de un registro. El seed usa
`ON CONFLICT DO NOTHING` para no sobrescribir cambios de configuración posteriores.

## Usuarios y roles

Las credenciales permanecen en `auth.users`; `public.user_profiles` contiene únicamente
el código interno, nombre, rol y fecha de creación. El inicio de sesión utiliza correo y
contraseña mediante Supabase Auth.

El rol predeterminado es `admin` por requerimiento temporal. Antes de habilitar el
registro público debe cambiarse a un rol de privilegio mínimo, como `visitor`, y deben
revisarse todas las políticas de autorización. Un rol almacenado en la tabla no concede
permisos por sí solo: cada operación sensible debe comprobarlo en el servidor.

## Integridad referencial

- Al eliminar un pedido se eliminan sus partidas mediante `ON DELETE CASCADE`.
- No se puede eliminar un producto utilizado por una partida debido a
  `ON DELETE RESTRICT`.
- Un producto solo puede aparecer una vez en cada pedido; su cantidad concentra el
  número de unidades.
- Cantidades, precios y totales no admiten valores inválidos.

## Aplicación

Con Supabase CLI configurado y vinculado al proyecto:

```bash
supabase db push
```

También pueden copiarse en el SQL Editor de Supabase y ejecutarse respetando el orden.

La escritura pública de pedidos permanece bloqueada intencionalmente. Antes de
implementar el checkout debe añadirse una migración con una función transaccional que
recalcule los precios desde `products` y cree `orders` y `order_items` juntos.
