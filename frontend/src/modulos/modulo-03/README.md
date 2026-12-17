# Módulo 3 · Gestión de matrícula

Frontend del módulo 3, solo maquetación con datos ficticios locales y sin backend.
Fuente del diseño: Figma "diseño del modulo 3", páginas **Módulo 3 · Director** y **Módulo 3 · Padre y apoderado**.
Regla del equipo: **100 % fiel al Figma, no inventar nada**. Si algo falta en el diseño, se pregunta al equipo de diseño.

El módulo tiene **dos portales**, cada uno con su propia base:

| Portal | Ruta | Carpeta | Base | Prefijo CSS |
|---|---|---|---|---|
| Dirección (Director) | `#direccion/...` | `direccion/` | M3-01 | `m3d-` |
| Padres y apoderados | `#familia/...` | `familia/` | M3-06 | `m3f-` (base), uno propio por carpeta |

`frontend/src/app/App.tsx` solo deriva `#direccion` a `AppDireccion` y `#familia` a `AppFamilia`. **Nadie más edita App.tsx.**

## Cómo agregar tu entregable

1. Crea tu carpeta (ver tabla de abajo) con tus pantallas y un `registro.tsx`.
2. El `registro.tsx` se descubre solo (`import.meta.glob`). No edites `AppDireccion.tsx`, `AppFamilia.tsx`, `rutas.ts` ni el menú.
3. Usa una ruta del catálogo (`CATALOGO_DIRECCION` o `CATALOGO_FAMILIA` en `base/rutas.ts`). Mientras no exista tu vista, esa ruta muestra "En construcción · M3-XX".
4. Usa tu propio prefijo CSS (ej. `m3d-cal-`, `m3f-tra-`) para no chocar con otros.

Director:

```tsx
// direccion/calendario/registro.tsx
import type { RegistroDireccion } from '../base/rutas'
import Calendario from './Calendario'
import Vacantes from './Vacantes'

export const registro: RegistroDireccion = {
  entregable: 'M3-02',
  rutas: {
    calendario: { vista: Calendario },
    vacantes: { vista: Vacantes },
  },
}
```

Portal familiar (igual, con `RegistroFamilia`). Hay dos ventanas globales del layout: `cerrar-sesion` (botón del menú, la agrega M3-09) y `avisos` (campana de la barra, la agrega M3-10). Ejemplo de M3-09:

```tsx
export const registro: RegistroFamilia = {
  entregable: 'M3-09',
  rutas: { perfil: { vista: MiPerfil }, 'sesion-cerrada': { vista: SesionCerrada } },
  ventanas: { 'cerrar-sesion': VentanaCerrarSesion }, // recibe { onCerrar }
}
```

Navegación: `hrefDireccion('siagie', { codigo: 'MAT-105' })` → `#direccion/siagie?codigo=MAT-105`; `irDireccion(...)` cambia de página.
En familia: `hrefFamilia`, `irFamilia` y `useParametrosFamilia()` (ej. `?id=lucia`).

## Carpetas y responsables

| Entregable | Responsable | Carpeta (sugerida) | Rutas |
|---|---|---|---|
| M3-01 Base Director, panel y planificación | Mariano | `direccion/base/`, `direccion/planificacion/` | `panel`, `planificacion`, `perfil`, `sesion-cerrada` |
| M3-02 Calendario y vacantes | Jharen | `direccion/calendario/` | `calendario`, `vacantes` |
| M3-03 Atención excepcional y validación | Álvaro | `direccion/atencion/` | `atencion-excepcional`, `validacion-academica` |
| M3-04 Gestión SIAGIE | Álvaro | `direccion/siagie/` | `siagie` |
| M3-05 Retiros, traslados y reportes | Álvaro | `direccion/retiros/` | `retiros-traslados`, `reportes` |
| M3-06 Base Portal familiar, Inicio y Mis hijos | Mariano | `familia/base/`, `familia/inicio/`, `familia/mis-hijos/` | `inicio`, `hijos`, `hijos/ficha`, `vincular`, `vincular/pendiente`, `vincular/corregir` |
| M3-07 Nuevo ingreso y ratificación | Jharen | `familia/matricula/` | `nuevo-ingreso`, `ratificacion` |
| M3-08 Mis trámites | Álvaro | `familia/tramites/` | `tramites`, `tramites/detalle` |
| M3-09 Corrección, formalización y perfil | Jharen | `familia/cuenta/` | `datos`, `corregir-documento`, `perfil`, `sesion-cerrada` + ventana `cerrar-sesion` |
| M3-10 Calendario, vacantes y consultas (familia) | Mariano | `familia/consultas/` | `calendario` (`?periodo=2026\|2028`, `?id=<hijo>`), `calendario/traslado`, `calendario/excepcional`, `calendario/excepcional/recibida`, `vacantes`, `avisos`, `consultas`, `consultas/registrada`, `contactos` + ventana `avisos` |

## Componentes base

- **Director** (`direccion/base/componentes`): `EncabezadoDireccion`, `BotonDireccion`, `InsigniaDireccion`, `AvisoDireccion`, `TarjetaDireccion`, `DatosDireccion`, `TablaDireccion` + `AccionTabla`, `ModalDireccion` + `CampoModal`, `EnConstruccionDireccion`.
- **Familia** (`familia/base/componentes`): `EncabezadoFamilia`, `BotonFamilia`, `EnlaceBotonFamilia`, `AccionesFamilia`, `EstadoEtiqueta`, `TarjetaFamilia`, `AvisoFamilia`, `CampoFamilia`, `FormularioFamilia`, `ModalFamilia`, `IconoFamilia`, `EnConstruccionFamilia`.
- Íconos del portal familiar: SVG sacados del Figma en `familia/base/recursos/iconos/`. Si te falta uno, agrégalo ahí y súmalo al tipo `IconoFamilia`.

## Datos ficticios compartidos

- `direccion/base/datos`: previsión G1–G5 y planificación 2027, cronograma, secciones y vacantes, propuestas de apertura, casos (EX-027…EX-035, MAT-105, MAT-106, TR-018, TR-021, RE-013, AN-006, UB-008, RE-042, AP-016, DOC-012…), resumen por grado, pendientes e indicadores del panel. `casoPorCodigo('MAT-105')`.
- `familia/base/datos`: apoderada Rosa Mendoza, proceso 2027, hijos (lucia, mateo, valeria, santiago), vinculación de Camila y avisos de Inicio. `hijoPorId('lucia')`.
- Los textos salen del Figma. Si tu pantalla necesita un dato nuevo, agrégalo en tu propia carpeta. Si lo necesitan varios, avisa al líder y se suma a `base/datos`.
- `crearAlmacen` (igual que en M2) guarda cambios en memoria mientras dura la sesión, por ejemplo el estado "Plan aprobado".

## Responsive

- **Portal familiar**: el Figma trae versión Celular (390 × 844). Hay tres modos de menú: escritorio ≥ 1024 px con menú de 256 px; 761–1023 px con menú contraído; ≤ 760 px con cabecera "Portal familiar" y menú "Menú" encima de la pantalla. Cada pantalla debe verse bien en escritorio y celular.
- **Director**: el Figma solo tiene escritorio (1440). La adaptación es **temporal** hasta que diseño la actualice: bajo 1024 px el menú pasa a un panel que se abre con ☰, y las tablas se desplazan en horizontal.

## Pendiente de diseño

- El menú contraído del portal familiar no tiene frame en el Figma. Por ahora es una barra de 72 px que muestra solo los íconos.
- La adaptación responsive del Director es provisional (ver arriba).
- "¿Cerrar sesión?" del portal familiar lo agrega M3-09. Hasta entonces el menú muestra un aviso.
- Traslado de ingreso (`#familia/calendario/traslado`) y los periodos 2026 y 2028 del calendario no tienen botón de entrada en el Figma. M3-07 puede enlazar el traslado desde Nuevo ingreso.
