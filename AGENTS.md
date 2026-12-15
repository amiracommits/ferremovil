<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Ferre Móvil — guía para agentes

## Fuente de verdad

- Lee `docs/product-context.md` antes de planificar o implementar una funcionalidad.
- Este repositorio contiene el MVP mono-tenant de comercio electrónico de Ferre Móvil.
- Si una solicitud contradice el contexto del producto, detente y pide confirmación.
- No amplíes el alcance del MVP sin una instrucción explícita.

## Stack confirmado

- Next.js 16 con App Router y TypeScript estricto.
- React 19.
- Tailwind CSS 4.
- Supabase para PostgreSQL, autenticación y almacenamiento (pendiente de configurar).
- El estado del carrito se resolverá con Zustand o React Context cuando se implemente.

Antes de modificar código de Next.js, consulta la guía pertinente en
`node_modules/next/dist/docs/`. No asumas que las APIs de versiones anteriores siguen
vigentes.

## Principios de implementación

1. Usa Server Components por defecto. Añade `"use client"` únicamente donde exista
   interactividad, estado del navegador o una API exclusiva del cliente.
2. Mantén la lógica de acceso a datos en el servidor. Nunca expongas secretos ni la
   service role key de Supabase al cliente.
3. Separa UI genérica (`components/ui`) de componentes del negocio
   (`components/ferreteria`).
4. Mantén tipos compartidos en `types`, utilidades e integraciones en `lib` y estado
   global de cliente en `stores`.
5. Valida entradas en el límite del sistema. Las operaciones de checkout deben
   verificar productos, cantidades y precios en el servidor.
6. Para este MVP no existe control de inventario: todos los productos publicados se
   consideran disponibles.
7. Prefiere cambios pequeños, legibles y comprobables; evita abstracciones prematuras.

## Mobile-first

- Diseña primero para un viewport de 320 px y amplía con breakpoints `sm`, `md`, etc.
- La experiencia principal debe funcionar con una sola mano y sin hover.
- Usa objetivos táctiles de al menos 44 × 44 px, tipografía legible y foco visible.
- Evita scroll horizontal y contenido esencial oculto detrás de interacciones hover.
- Prioriza en móvil: búsqueda/navegación, catálogo, cantidad, carrito y acción de compra.
- El checkout debe ser lineal, breve y utilizar tipos de input y autocompletado adecuados.
- Conserva contraste accesible y respeta `prefers-reduced-motion`.
- Verifica al menos vistas de 320, 375, 768 y 1280 px antes de cerrar trabajo visual.

## Organización esperada

```text
app/                    Rutas, layouts, loading/error states y Server Actions
  (shop)/               Rutas públicas de catálogo y compra
components/
  ui/                   Primitivas visuales reutilizables y accesibles
  ferreteria/           Componentes propios del dominio
lib/
  supabase/             Clientes y helpers de Supabase por entorno
stores/                 Estado global exclusivamente del cliente
types/                  Tipos de dominio compartidos
docs/                   Contexto y decisiones técnicas duraderas
public/                 Recursos estáticos
```

Coloca pruebas junto al módulo probado o en una carpeta `tests` cuando se incorpore
infraestructura de testing. No crees rutas o módulos vacíos solo para satisfacer el
árbol anterior.

## Alcance funcional del MVP

- Catálogo de productos con imagen, nombre, precio, categoría y descripción breve.
- Carrito con altas, bajas y modificación de cantidades.
- Checkout con receptor, dirección y método de pago manual.
- Persistencia de pedidos y sus partidas en Supabase.
- Confirmación clara después de crear el pedido.

No incluye pasarela de pago, reservas de inventario, multi-tenancy ni panel de
administración, salvo que el usuario cambie explícitamente el alcance.

## Calidad y cierre

- Sigue el estilo existente y evita dependencias nuevas sin una necesidad concreta.
- Ejecuta `npm run lint` y `npm run build` tras cambios funcionales cuando sea viable.
- Revisa estados de carga, vacío, error y éxito en cada flujo que los requiera.
- No declares una tarea terminada si la interacción principal no funciona con teclado
  y en una pantalla móvil.
