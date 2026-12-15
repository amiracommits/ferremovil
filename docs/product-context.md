# Contexto de producto: Ferre Móvil

## Visión

Ferre Móvil es una ferretería especializada en materiales de construcción. El producto
será un e-commerce mono-tenant, inicialmente dedicado a un solo comercio, con una
experiencia profesional, confiable, sencilla y mobile-first.

El objetivo actual es entregar un MVP con arquitectura limpia, sin construir de forma
anticipada capacidades de una plataforma multi-tenant.

## Usuarios y experiencia

La experiencia primaria está pensada para clientes que consultan y compran desde un
teléfono. Debe facilitar encontrar materiales, entender su precio, modificar cantidades
y completar un pedido con el mínimo de pasos posible.

La interfaz debe transmitir solidez y confianza. La dirección visual puede combinar
azul marino con acentos industriales naranjas o amarillos y fondos claros, siempre que
mantenga contraste accesible y consistencia.

## Alcance del MVP

1. **Catálogo:** listado de materiales con fotografía, nombre, precio, categoría y
   descripción breve.
2. **Carrito:** agregar y eliminar productos, además de modificar cantidades.
3. **Checkout:** capturar nombre de quien recibe, dirección detallada y método de pago.
4. **Pago:** únicamente selección entre opciones manuales, inicialmente efectivo al
   recibir o transferencia. No hay pasarela de pago.
5. **Confirmación:** guardar el pedido en Supabase y mostrar un resultado exitoso claro.

No se controla stock durante el MVP. Todos los productos publicados se consideran
disponibles.

## Stack y criterios arquitectónicos

- Next.js con App Router, React y TypeScript.
- Tailwind CSS; se pueden incorporar primitivas de shadcn/ui si aportan valor real.
- Supabase para PostgreSQL, autenticación y almacenamiento.
- Zustand o React Context para el carrito, eligiendo la solución más simple cuando se
  implemente.
- Server Components por defecto y Client Components solo para interacción de navegador.
- Componentes genéricos en `components/ui` y componentes del negocio en
  `components/ferreteria`.

## Modelo de datos inicial

### `products`

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` | Clave primaria |
| `name` | `text` | Nombre comercial |
| `description` | `text` | Descripción del producto |
| `price` | `numeric` | Precio vigente |
| `image_url` | `text` | Imagen del producto |
| `is_active` | `boolean` | Activo por defecto; controla su aparición en el catálogo |

### `categories`

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` | Clave primaria |
| `name` | `text` | Nombre único sin distinguir mayúsculas |
| `description` | `text` | Descripción de la categoría |
| `is_active` | `boolean` | Controla su aparición pública |
| `parent_id` | `uuid` | Categoría superior; nulo para macrocategorías |
| `created_at` | `timestamptz` | Fecha de creación |

### `product_categories`

| Campo | Tipo | Notas |
| --- | --- | --- |
| `product_id` | `uuid` | Referencia a `products` |
| `category_id` | `uuid` | Referencia a `categories` |
| `created_at` | `timestamptz` | Fecha de asociación |

Cada producto debe estar asociado con una o varias categorías.

### `app_settings`

Configuración global de la instalación mono-tenant. Solo admite el registro con `id = 1`.

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | `smallint` | Siempre `1` |
| `trade_name` | `text` | Nombre comercial para interfaz y facturación |
| `currency_code` | `text` | Código ISO 4217; inicialmente `HNL` |
| `currency_symbol` | `text` | Inicialmente `L.` |
| `decimal_separator` | `text` | Punto o coma; inicialmente `.` |
| `timezone` | `text` | Zona IANA; inicialmente `America/Tegucigalpa` |
| `updated_at` | `timestamptz` | Última actualización |

### `orders`

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` | Clave primaria |
| `created_at` | `timestamp` | Fecha de creación |
| `receiver_name` | `text` | Persona que recibe |
| `delivery_address` | `text` | Dirección detallada |
| `payment_method` | `text` | Método manual elegido |
| `total_amount` | `numeric` | Total confirmado por servidor |
| `status` | `text` | Inicialmente `pending` |
| `accounted_at` | `timestamptz` | Nulo mientras permanezca en Órdenes del día |
| `accounted_by` | `uuid` | Administrador que trasladó la orden al histórico |

### `order_items`

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` | Clave primaria |
| `order_id` | `uuid` | Referencia a `orders` |
| `product_id` | `uuid` | Referencia a `products` |
| `quantity` | `integer` | Cantidad positiva |
| `price_at_purchase` | `numeric` | Precio congelado al comprar |

### `suppliers`

Catálogo administrativo de proveedores para apoyar decisiones estratégicas de compra.

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` | Clave primaria |
| `code` | `bigint identity` | Código interno autogenerado |
| `name` | `text` | Nombre comercial obligatorio |
| `legal_name` | `text` | Razón social opcional |
| `tax_id` | `text` | RTN o identificación tributaria única |
| `contact_name` | `text` | Persona de contacto |
| `phone` | `text` | Teléfono |
| `email` | `text` | Correo electrónico |
| `address` | `text` | Dirección |
| `notes` | `text` | Información administrativa |
| `is_active` | `boolean` | Disponibilidad para nuevas compras |
| `created_at` | `timestamptz` | Fecha de creación |
| `updated_at` | `timestamptz` | Última actualización |

### `product_supplier_prices`

Relación muchos-a-muchos e historial de precios entre productos y proveedores. Una fila
nueva representa un precio obtenido en una compra o documento de referencia; los valores
anteriores no deben sobrescribirse para conservar evidencia comparativa.

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` | Clave primaria del registro histórico |
| `product_id` | `uuid` | Referencia a `products` |
| `supplier_id` | `uuid` | Referencia a `suppliers` |
| `unit_purchase_price` | `numeric` | Precio unitario positivo |
| `currency_code` | `text` | Código ISO 4217; inicialmente `HNL` |
| `purchase_date` | `date` | Fecha de compra o precio obtenido |
| `quantity` | `numeric` | Volumen opcional asociado al precio |
| `reference` | `text` | Factura, cotización u orden de compra |
| `notes` | `text` | Contexto adicional |
| `created_at` | `timestamptz` | Fecha de registro en el sistema |

La comparación del “mejor proveedor” debe considerar moneda, fecha, precio unitario,
volumen y vigencia del proveedor; no debe basarse únicamente en el menor valor histórico.

La administración de datos maestros de proveedores se realiza en
`/admin/proveedores`. Permite crear, consultar, modificar, activar, desactivar y eliminar
proveedores sin historial. Cuando existe historial de precios, la baja debe ser lógica
mediante `is_active = false` para conservar la trazabilidad.

El esquema es una base de trabajo, no una migración definitiva. Antes de crear la base
de datos se deben concretar restricciones, índices, políticas RLS y estrategia para
crear pedidos de manera atómica.

## Secuencia sugerida

1. Definir fundamentos visuales y configurar Supabase mediante variables de entorno.
2. Crear migraciones, políticas y tipos TypeScript del modelo de datos.
3. Implementar primitivas UI y estructura global mobile-first.
4. Construir catálogo y estados de carga, vacío y error.
5. Implementar el carrito y su persistencia local si se requiere.
6. Crear checkout validado y escritura segura del pedido en el servidor.
7. Añadir confirmación y pulir accesibilidad, responsive design y rendimiento.

## Estrategia administrativa de órdenes

- Toda compra completada desde el carrito crea una orden con `accounted_at = null`.
- **Órdenes del día** es la cola operativa de órdenes no contabilizadas. No se limita al
  día calendario: una orden permanece allí hasta que un administrador la contabilice,
  evitando perder pendientes al cambiar de fecha.
- Las métricas operativas excluyen órdenes canceladas de totales, unidades y productos
  más vendidos, aunque estas continúan visibles en el detalle.
- Al contabilizar una orden se establecerán `accounted_at` y `accounted_by` de forma
  atómica.
- La futura vista **Histórico de órdenes** consultará órdenes con
  `accounted_at is not null` y permitirá análisis por rango de fechas.
- El checkout y la contabilización deben implementarse mediante operaciones
  transaccionales en el servidor; el frontend nunca debe decidir precios o totales.

## Decisiones pendientes

- Identidad visual definitiva, logotipo y recursos fotográficos.
- Moneda, formato regional, impuestos y reglas de entrega.
- Necesidad de autenticación para compradores o administradores.
- Proveedor concreto del catálogo inicial y proceso de administración.
- Persistencia elegida para el carrito.
