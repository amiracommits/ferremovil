# Sistema visual de Ferre Móvil

## Paleta de marca

| Uso de marca | Valor | Token CSS | Clase Tailwind |
| --- | --- | --- | --- |
| Fondo | `#092328` | `--brand-background` | `bg-background` |
| Títulos | `#8BBB92` | `--brand-title` | `text-title` |
| Labels/acento oscuro | `#12544F` | `--brand-label` | `bg-label` |
| Campos/acción | `#2A835F` | `--brand-field` | `bg-field` |

Los valores originales viven exclusivamente en `app/globals.css`. Los componentes deben
usar los tokens semánticos y no repetir valores hexadecimales.

## Tokens semánticos

- `background` y `foreground`: fondo principal y texto de lectura.
- `surface` y `surface-elevated`: tarjetas, navegación y bloques elevados.
- `title`: encabezados y contenido destacado.
- `muted`: texto secundario.
- `label` / `on-label`: superficie para etiquetas y su texto de contraste.
- `field` / `on-field`: controles, acciones principales y su texto.
- `border`: divisores y bordes de controles.
- `focus`: indicador de foco visible.

Los colores `label` y `field` son superficies, no colores recomendados para texto sobre
el fondo principal. Deben combinarse con `on-label` y `on-field` para mantener contraste.

## Ejemplo

```tsx
<section className="rounded-lg border border-border bg-surface p-4">
  <span className="rounded-sm bg-label px-2 py-1 text-on-label">Categoría</span>
  <h2 className="mt-3 text-title">Producto</h2>
  <button className="mt-4 min-h-11 rounded-md bg-field px-4 text-on-field">
    Agregar al carrito
  </button>
</section>
```

Todo control interactivo debe conservar un área táctil mínima de 44 × 44 px y un estado
de foco visible. Los estilos globales ya proporcionan una base para campos, selección de
texto, reducción de movimiento y foco por teclado.

## Identidad visual

El logo horizontal oficial se encuentra en `public/FerreMovilLogoHorizontal.png` y se integra mediante
`components/ferreteria/brand-mark.tsx`. Header y footer deben reutilizar `BrandMark` en
lugar de referenciar directamente el archivo, para mantener tamaño, accesibilidad y
comportamiento de navegación consistentes.
