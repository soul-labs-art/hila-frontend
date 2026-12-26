# Arquitectura del frontend

Hila usa **Screaming Architecture organizada por funcionalidades**: las carpetas dicen de qué trata el producto, no qué tipo de archivo contienen. Es una versión reducida de Feature-Sliced Design.

```text
src/
├── app/        rutas, sesión, menú (shell) y orden de los estilos
├── features/   una carpeta por área del producto
├── shared/     lo que conoce el dominio de Hila y usan varias áreas
├── ui/         piezas visuales que no saben nada del dominio
└── api/        cliente HTTP, tipos generados y lectura de errores
```

## Regla de dependencias

`app → features → shared → ui`, y `api` como base que todas pueden usar.

- Una funcionalidad **no importa de otra**. Si dos necesitan lo mismo, sube a `shared` o a `ui`.
- Cuando una pantalla debe mostrar algo de otra área, `app` se lo entrega. Ejemplo: `App.tsx` pasa el resumen de necesidades a `OrganizationDetail` con `summary`.
- `npm run lint` lo comprueba con `scripts/check-architecture.mjs`, también en CI. No detecta código copiado: eso se revisa en cada pull request.

## Dónde va cada cosa

| Lo que necesitas | Lugar |
|---|---|
| Una pantalla o algo que solo usa un área | `features/<área>/` |
| Algo que habla de actividades, organizaciones o perfiles y usan varias áreas | `shared/activity/`, `shared/organization/`, `shared/profile/` |
| Un control o patrón visual sin datos de Hila | `ui/`, exportado desde `ui/index.ts` |
| Fechas, cifras y plurales | `shared/format.ts` |
| Leer o armar errores de la API | `api/errors.ts` |
| Activar o desactivar un área | `shared/feature-flags.ts` |

## Antes de crear un componente

Busca primero en `ui/index.ts` y en `shared/`. Estas piezas ya existen y se copiaban con frecuencia:

| Situación | Usa |
|---|---|
| Fecha, lugar o cupos con icono | `MetaList`, `Meta` |
| Ventana de confirmación o formulario corto | `Dialog` |
| Error de carga con «Volver a intentar» | `RetryMessage` |
| Lista mientras carga | `SkeletonList`, `SkeletonLine` |
| Estado, con o sin icono | `StatusBadge` |
| Errores de un formulario largo | `ErrorSummary` |
| Encabezado de gestión de una actividad | `ActivityHeader` |

Dos cosas parecidas no siempre son la misma. Las tarjetas de Explorar, Mi actividad y Necesidades muestran información distinta y se mantienen separadas.

## Estilos

- `app/styles.css` carga una vez, y en orden, los estilos de `ui` y `shared`. Están disponibles en todas las pantallas.
- Cada funcionalidad importa solo su propia hoja y no define clases para otras áreas.
- El orden del CSS puede cambiar entre desarrollo y la versión compilada. Un cambio que mueva estilos se revisa también con `npm run build` y `npm run preview`.
